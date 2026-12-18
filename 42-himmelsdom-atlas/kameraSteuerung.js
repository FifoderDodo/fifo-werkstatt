// kameraSteuerung.js – Modulares Kamera- & Interaktions-Subsystem
export const _startMitte = { x: 0, y: 0 };
export const _zielPanOffset = { x: 0, y: 0 };
export const _aktuellePanOffset = { x: 0, y: 0 };
import { easeInOutCubic, starteLinienWachstum } from "./katalogDaten.js";
import { highlightSternbilderIn3D } from "./himmel.js";
import { justiereSternbildLichtstreuung } from "./atmosphaere.js";
import { Store, Events } from "./stateMachine.js";

export const fernDistanz = 200.0;
let _kamera = null;
let _szene = null;
let _renderer = null;
let _steuerZiel = null;
let _sternPositionen = null;
let _linienGruppe = null;
let _linienProSternbild = null;
let _sternMesh = null;
let _sternZuSternbild = null;

let _kameraAnim = null;
let _fokusRetikel = null;
let _retikelSternbild = null;
let _retikelWinkel = 0;
let _retikelEinblendStart = 0;
const RETIKEL_EINBLEND_DAUER = 0.55;

// Gesten-State
const _aktivePunkte = new Map();
let _startAbstand = 0;
let _zielZoomFaktor = 1.0;
let _aktuelleZoomFaktor = 1.0;

// Inertia & Single-Finger-Drag
const _velocity = new THREE.Vector2();
let _letzterZeiger = null;
let _letzterZeigerZeit = 0;
let _letzterTapZeit = 0;
const DOPPEL_TAP_MAX_MS = 300;
const TRÄGHEIT_DÄMPFUNG = 0.92;

// Raycaster
const _raycaster = new THREE.Raycaster();
_raycaster.params.Points.threshold = 3.5;
const _klickMaus = new THREE.Vector2();
let _zeigerStart = null;

// Tour-State
let _tourAktiv = false;
let _tourIdx = 0;
let _tourTimer = null;
let _tourSternbilder = [];
let _reiseBtn = null;

// Audio-Klang & Mythologie-Synthesizer
let _audioCtx = null;
const PENTATONIK = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
const SPEKTRAL_PROFILE = {
  O: { pitchShift: 12, oscType: "sine", filterFreq: 2400 },
  B: { pitchShift: 7,  oscType: "sine", filterFreq: 2000 },
  A: { pitchShift: 4,  oscType: "triangle", filterFreq: 1600 },
  F: { pitchShift: 2,  oscType: "triangle", filterFreq: 1400 },
  G: { pitchShift: 0,  oscType: "sine", filterFreq: 1200 },
  K: { pitchShift: -3, oscType: "triangle", filterFreq: 900 },
  M: { pitchShift: -5, oscType: "sine", filterFreq: 700 }
};

function holeAudioContext() {
  if (!_audioCtx) {
    const AudioKlasse = window.AudioContext || window.webkitAudioContext;
    if (AudioKlasse) _audioCtx = new AudioKlasse();
  }
  if (_audioCtx && _audioCtx.state === "suspended") _audioCtx.resume();
  return _audioCtx;
}

export function berechneSternbildZentrum(sternbild) {
  const zentrum = new THREE.Vector3();
  let anzahl = 0;
  if (sternbild && sternbild.indices && _sternPositionen) {
    for (const [a, b] of sternbild.indices) {
      if (_sternPositionen[a]) zentrum.add(_sternPositionen[a]);
      if (_sternPositionen[b]) zentrum.add(_sternPositionen[b]);
      anzahl += 2;
    }
  }
  if (anzahl > 0) zentrum.divideScalar(anzahl);
  return zentrum;
}

function berechneSternbildRadius(sternbild, zentrum) {
  let maxDist = 0;
  if (sternbild && sternbild.indices && _sternPositionen) {
    for (const [a, b] of sternbild.indices) {
      const pA = _sternPositionen[a];
      const pB = _sternPositionen[b];
      if (pA) maxDist = Math.max(maxDist, pA.distanceTo(zentrum));
      if (pB) maxDist = Math.max(maxDist, pB.distanceTo(zentrum));
    }
  }
  return maxDist || 5;
}

function berechneFokusDaten(sternbild, basisZentrum) {
  const rotY = _linienGruppe ? _linienGruppe.rotation.y : 0;
  const weltZentrum = basisZentrum.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  const rahmenRadius = berechneSternbildRadius(sternbild, basisZentrum);
  const maxRadius = rahmenRadius / 1.18;
  const istPolOderZenit = basisZentrum.lengthSq() < 0.1 || Math.abs(basisZentrum.y) > 30;
  const richtung = istPolOderZenit
    ? new THREE.Vector3(0, 1, 0)
    : (weltZentrum.lengthSq() > 0.001 ? weltZentrum.clone().normalize() : new THREE.Vector3(0, 0, 1));
  const optimalerAbstand = istPolOderZenit ? 60 : Math.max(16, Math.min(36, maxRadius * 2.5 + 10));
  const kameraEnde = weltZentrum.clone().addScaledVector(richtung, optimalerAbstand);
  return { weltZentrum, kameraEnde, rahmenRadius };
}

export function starteKameraAnimation(weltZentrum, kameraEnde, dauer = 1.55) {
  if (!_kamera || !_steuerZiel) return;
  _kameraAnim = {
    startKamera: _kamera.position.clone(),
    startZiel: _steuerZiel.clone(),
    endeKamera: kameraEnde,
    endeZiel: weltZentrum,
    dauer,
    startZeit: performance.now() / 1000
  };
}

function erzeugeRetikelMesh(radius, farbe) {
  const gruppe = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({
    color: farbe,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const segmente = 64;
  const aussen = [];
  const innen = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    aussen.push(new THREE.Vector3(Math.cos(w) * radius, Math.sin(w) * radius, 0));
    innen.push(new THREE.Vector3(Math.cos(w) * radius * 0.72, Math.sin(w) * radius * 0.72, 0));
  }
  const aussenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(aussen), mat);
  const innenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(innen), mat.clone());
  gruppe.add(aussenRing, innenRing);

  const markMat = mat.clone();
  const marken = new THREE.Group();
  for (let m = 0; m < 4; m++) {
    const w = (m / 4) * Math.PI * 2;
    const r = radius * 1.06;
    const dx = Math.cos(w), dy = Math.sin(w);
    const px = -dy * radius * 0.08, py = dx * radius * 0.08;
    const punkte = [
      new THREE.Vector3(dx * r * 0.88, dy * r * 0.88, 0),
      new THREE.Vector3(dx * r * 1.05 + px, dy * r * 1.05 + py, 0),
      new THREE.Vector3(dx * r * 1.22, dy * r * 1.22, 0),
      new THREE.Vector3(dx * r * 1.05 - px, dy * r * 1.05 - py, 0),
      new THREE.Vector3(dx * r * 0.88, dy * r * 0.88, 0)
    ];
    marken.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(punkte), markMat.clone()));
  }
  gruppe.add(marken);
  gruppe.userData = { aussenRing, innenRing, marken };
  return gruppe;
}

export function zeigeFokusRetikel(sternbild, radius) {
  entferneFokusRetikel(false);
  const farbe = sternbild.farbe || (sternbild.name === "Der Himmlische Nusssammler" ? 0xffdf88 : 0x88ccff);
  _fokusRetikel = erzeugeRetikelMesh(radius, farbe);
  const rotY = _linienGruppe ? _linienGruppe.rotation.y : 0;
  const zentrumWelt = berechneSternbildZentrum(sternbild).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  _fokusRetikel.position.copy(zentrumWelt);
  if (_kamera) _fokusRetikel.quaternion.copy(_kamera.quaternion);
  _szene.add(_fokusRetikel);
  _retikelSternbild = sternbild;
  _retikelWinkel = 0;
  _retikelEinblendStart = performance.now() / 1000;
}

export function entferneFokusRetikel(animiert = true) {
  if (!_fokusRetikel) return;
  const alt = _fokusRetikel;
  _fokusRetikel = null;
  _retikelSternbild = null;
  if (!animiert) {
    _szene.remove(alt);
    return;
  }
  const mats = [alt.userData.aussenRing.material, alt.userData.innenRing.material, ...alt.userData.marken.children.map(m => m.material)];
  const start = performance.now() / 1000;
  const fade = () => {
    const f = Math.min(1, (performance.now() / 1000 - start) / 0.3);
    mats.forEach(m => { m.opacity = (1 - easeInOutCubic(f)) * 0.85; });
    if (f < 1) requestAnimationFrame(fade);
    else _szene.remove(alt);
  };
  fade();
}

function spieleSternbildKlang(sternbild, istTour = false) {
  const ctx = holeAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  if (ctx.state !== "running") return;
  const jetzt = ctx.currentTime;
  const zentrum = berechneSternbildZentrum(sternbild);

  const azim = Math.atan2(zentrum.x, zentrum.z);
  const sektorIdx = Math.floor(((azim + Math.PI) / (Math.PI * 2)) * 12) % 12;

  const spektralKey = (sternbild.spektralKlasse || sternbild.hauptSternKlasse || "G")[0].toUpperCase();
  const spektral = SPEKTRAL_PROFILE[spektralKey] || SPEKTRAL_PROFILE.G;

  const hash = (sternbild.name || "Atlas").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const basisScaleIdx = (hash + sektorIdx) % (PENTATONIK.length - 4);
  const panWert = Math.max(-0.85, Math.min(0.85, zentrum.x / 42));

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, jetzt);
  masterGain.gain.linearRampToValueAtTime(istTour ? 0.085 : 0.065, jetzt + 0.1);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, jetzt + 2.4);

  if (ctx.createStereoPanner) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(panWert, jetzt);
    masterGain.connect(panner);
    panner.connect(ctx.destination);
  } else {
    masterGain.connect(ctx.destination);
  }

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(spektral.filterFreq, jetzt);
  filter.frequency.exponentialRampToValueAtTime(300, jetzt + 2.2);
  filter.connect(masterGain);

  const melodieStufen = [0, 2, 4, (sternbild.indices ? sternbild.indices.length : 5) % 5 + 2];
  melodieStufen.forEach((stufe, idx) => {
    const pIdx = Math.min(PENTATONIK.length - 1, Math.max(0, basisScaleIdx + stufe));
    const rawFreq = PENTATONIK[pIdx];
    const freq = rawFreq * Math.pow(2, spektral.pitchShift / 12);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const del = idx * 0.14;

    osc.type = spektral.oscType;
    osc.frequency.setValueAtTime(freq, jetzt + del);

    g.gain.setValueAtTime(0.0001, jetzt + del);
    g.gain.linearRampToValueAtTime(0.28 / (idx + 1), jetzt + del + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, jetzt + del + 1.4);

    osc.connect(g);
    g.connect(filter);

    osc.start(jetzt + del);
    osc.stop(jetzt + del + 1.5);
  });
}

export function gibKamera() {
  return _kamera;
}
export function gibSteuerZiel() {
  return _steuerZiel;
}

export function pruefeKameraKonsistenz() {
  if (!_kamera) return;
  if (Number.isNaN(_kamera.position.x) || Number.isNaN(_kamera.position.y) || Number.isNaN(_kamera.position.z)) {
    _kamera.position.set(0, 32, fernDistanz);
    if (_steuerZiel) _steuerZiel.set(0, 0, 0);
  }
}

export function waehleSternbild(sternbild, istTour = false) {
  if (!sternbild) return;
  Store.set("fokus.sternbild", sternbild);
  highlightSternbilderIn3D([sternbild]);
  if (_linienProSternbild) {
    for (const [name, linien] of _linienProSternbild.entries()) {
      const basis = linien.userData.basisOpazitaet || 0.42;
      const istZiel = name === sternbild.name;
      linien.material.opacity = istZiel ? 0.98 : Math.max(0.12, basis * 0.32);
      if (istZiel) starteLinienWachstum(linien);
    }
  }
  Store.emit(Events.BESUCHT_AENDERUNG, { name: sternbild.name, besucht: true });
  const zentrum = berechneSternbildZentrum(sternbild);
  const { weltZentrum, kameraEnde, rahmenRadius } = berechneFokusDaten(sternbild, zentrum);
  starteKameraAnimation(weltZentrum, kameraEnde);
  zeigeFokusRetikel(sternbild, Math.max(rahmenRadius * 1.15, 4.5));

  if (sternbild.name === "Der Himmlische Nusssammler") {
    justiereSternbildLichtstreuung(sternbild.name, { weichheit: 0.68, kernKontrast: 1.45, bloomFaktor: 1.15 });
  }
  spieleSternbildKlang(sternbild, istTour);
}

export function stoppeSternenReise() {
  _tourAktiv = false;
  Store.set("tour.aktiv", false, false);
  if (_tourTimer) clearTimeout(_tourTimer);
  _tourTimer = null;
  if (_reiseBtn) _reiseBtn.textContent = "✦ Sternen-Reise starten";
  Store.emit(Events.TOUR_STOPP, {});
}

export function starteSternenReise() {
  if (!_tourSternbilder.length) return;
  _tourAktiv = true;
  _tourIdx = 0;
  Store.set("tour.aktiv", true, false);
  if (_reiseBtn) _reiseBtn.textContent = "◼ Reise beenden";
  Store.emit(Events.TOUR_START, { index: 0 });
  schreiteTourVor();
}

function schreiteTourVor() {
  if (!_tourAktiv) return;
  const sb = _tourSternbilder[_tourIdx % _tourSternbilder.length];
  waehleSternbild(sb, true);
  
  // Mythologie-Popup einblenden
  const hinweis = document.getElementById("hinweisBox");
  if (hinweis) {
    hinweis.textContent = `Reise: ${sb.name} — ${sb.mythos || 'Ein kosmisches Wunder am Nachthimmel.'}`;
    hinweis.style.opacity = "1";
    setTimeout(() => { 
      if (_tourAktiv) hinweis.style.opacity = "0.7"; 
    }, 7000);
  }

  _tourIdx++;
  _tourTimer = setTimeout(schreiteTourVor, 11000); // Längere Verweildauer für Texte
}

export function initialisiereKameraSteuerung({ kamera, szene, renderer, steuerZiel, sternPositionen, linienGruppe, linienProSternbild, sternMesh, sternZuSternbild, sternbilder }) {
  _kamera = kamera;
  _szene = szene;
  _renderer = renderer;
  _steuerZiel = steuerZiel;
  _sternPositionen = sternPositionen;
  _linienGruppe = linienGruppe;
  _linienProSternbild = linienProSternbild;
  _sternMesh = sternMesh;
  _sternZuSternbild = sternZuSternbild;

  if (_kamera) {
    _kamera.position.set(0, 32, fernDistanz);
    _kamera.lookAt(0, 0, 0);
    window.__himmelsKamera = _kamera;
  }
  if (_steuerZiel) {
    _steuerZiel.set(0, 0, 0);
  }

  // Tour-Katalog (gefiltert auf Highlights für die Rundreise)
  _tourSternbilder = (sternbilder || []).filter(sb => 
    ["Orion", "Grosse Baerin", "Kassiopeia", "Schwan", "Zwillinge", "Stier", "Andromeda", "Adler"].includes(sb.name)
  );

  // Tour Button
  _reiseBtn = document.createElement("button");
  _reiseBtn.id = "sternen-reise-ui";
  _reiseBtn.className = "hud-glas hud-knopf";
  _reiseBtn.style.cssText = "position:fixed;top:24px;right:24px;z-index:900;padding:8px 16px;";
  _reiseBtn.textContent = "✦ Sternen-Reise starten";
  _reiseBtn.addEventListener("click", () => {
    holeAudioContext();
    if (_tourAktiv) stoppeSternenReise();
    else starteSternenReise();
  });
  document.body.appendChild(_reiseBtn);

  // Touch-Events
  renderer.domElement.style.touchAction = "none";
  renderer.domElement.addEventListener("pointerdown", (e) => {
    holeAudioContext();
    const jetzt = performance.now();
    
    // Double-Tap Erkennung für Sternbild-Fokus
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      const seitLetzemTap = jetzt - _letzterTapZeit;
      if (seitLetzemTap <= DOPPEL_TAP_MAX_MS) {
        // Double-Tap: Raycast für Sternbild-Fokus
        _klickMaus.x = (e.clientX / window.innerWidth) * 2 - 1;
        _klickMaus.y = -(e.clientY / window.innerHeight) * 2 + 1;
        _raycaster.setFromCamera(_klickMaus, _kamera);
        const treffer = _raycaster.intersectObject(_sternMesh);
        for (const p of treffer) {
          const sb = _sternZuSternbild.get(p.index);
          if (sb) {
            if (_tourAktiv) stoppeSternenReise();
            Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
            break;
          }
        }
        _letzterTapZeit = 0; // Verhindere Triple-Tap
      } else {
        _letzterTapZeit = jetzt;
      }
      
      _aktivePunkte.set(e.pointerId, { x: e.clientX, y: e.clientY, zeit: jetzt });
      if (_aktivePunkte.size === 1) {
        // Single-Finger: Start Drag für Rotation
        _letzterZeiger = { x: e.clientX, y: e.clientY };
        _letzterZeigerZeit = jetzt;
        _velocity.set(0, 0);
      }
      if (_aktivePunkte.size === 2) {
        const p = Array.from(_aktivePunkte.values());
        _startAbstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        _startMitte = { x: (p[0].x + p[1].x) * 0.5, y: (p[0].y + p[1].y) * 0.5 };
        _letzterZeiger = null; // Deaktiviere Single-Finger-Drag bei 2 Fingern
      }
    }
    if (e.button === 0) _zeigerStart = { x: e.clientX, y: e.clientY };
  }, { passive: false });

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (_aktivePunkte.has(e.pointerId)) {
      const punkt = _aktivePunkte.get(e.pointerId);
      const jetzt = performance.now();
      const dt = (jetzt - (punkt.zeit || jetzt)) / 1000;
      punkt.x = e.clientX;
      punkt.y = e.clientY;
      punkt.zeit = jetzt;
      
      if (_aktivePunkte.size === 1 && _letzterZeiger) {
        // Single-Finger-Drag: Kamerarotation mit Velocity-Tracking
        e.preventDefault();
        const dx = e.clientX - _letzterZeiger.x;
        const dy = e.clientY - _letzterZeiger.y;
        
        // Velocity für Inertia berechnen (pixel/ms -> normalisiert)
        _velocity.x = dx / Math.max(1, dt * 1000) * 0.5;
        _velocity.y = dy / Math.max(1, dt * 1000) * 0.5;
        
        // Direkte Rotation anwenden
        const empfindlichkeit = 0.004;
        _steuerZiel.rotationY = (_steuerZiel.rotationY || 0) - dx * empfindlichkeit;
        _steuerZiel.rotationX = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, (_steuerZiel.rotationX || 0) - dy * empfindlichkeit));
        
        _kamera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -dx * empfindlichkeit);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(_kamera.quaternion);
        _kamera.position.applyAxisAngle(right, -dy * empfindlichkeit);
        _kamera.lookAt(_steuerZiel);
        
        _letzterZeiger = { x: e.clientX, y: e.clientY };
      }
      else if (_aktivePunkte.size === 2) {
        e.preventDefault();
        const p = Array.from(_aktivePunkte.values());
        const abstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        const mitte = { x: (p[0].x + p[1].x) * 0.5, y: (p[0].y + p[1].y) * 0.5 };
        if (_startAbstand > 0) {
          _zielZoomFaktor *= Math.pow(_startAbstand / Math.max(1, abstand), 0.42);
          _zielZoomFaktor = Math.max(0.25, Math.min(3.2, _zielZoomFaktor));
          _startAbstand = abstand;
        }
        _zielPanOffset.x += (mitte.x - _startMitte.x) * 0.08;
        _zielPanOffset.y -= (mitte.y - _startMitte.y) * 0.08;
        _startMitte = mitte;
        _velocity.set(0, 0); // Velocity zurücksetzen bei Pinch
      }
    }
  }, { passive: false });

  const beendeTouch = (e) => {
    const punkt = _aktivePunkte.get(e.pointerId);
    if (punkt && _aktivePunkte.size === 1) {
      const jetzt = performance.now();
      const dt = (jetzt - (punkt.zeit || jetzt)) / 1000;
      if (dt > 0 && dt < 0.1) {
        _velocity.x = (e.clientX - (_letzterZeiger?.x || 0)) / (dt * 1000) * 0.5;
        _velocity.y = (e.clientY - (_letzterZeiger?.y || 0)) / (dt * 1000) * 0.5;
      }
    }
    _aktivePunkte.delete(e.pointerId);
    if (_aktivePunkte.size < 2) _startAbstand = 0;
    if (_aktivePunkte.size !== 1) _letzterZeiger = null;
  };
  renderer.domElement.addEventListener("pointerup", beendeTouch, { passive: false });
  renderer.domElement.addEventListener("pointercancel", beendeTouch, { passive: false });

  // Raycaster Klick
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!_zeigerStart) return;
    const dist = Math.hypot(e.clientX - _zeigerStart.x, e.clientY - _zeigerStart.y);
    _velocity.set((e.clientX - _zeigerStart.x) * 0.05, (e.clientY - _zeigerStart.y) * 0.05);
    _zeigerStart = null;
    if (dist > 6 || !_sternMesh) return;
    _klickMaus.x = (e.clientX / window.innerWidth) * 2 - 1;
    _klickMaus.y = -(e.clientY / window.innerHeight) * 2 + 1;
    _raycaster.setFromCamera(_klickMaus, _kamera);
    const treffer = _raycaster.intersectObject(_sternMesh);
    for (const p of treffer) {
      const sb = _sternZuSternbild.get(p.index);
      if (sb) {
        if (_tourAktiv) stoppeSternenReise();
        Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
        break;
      }
    }
  });

  // Store Subscriptions
  Store.subscribe("fokus:wechsel", (p) => {
    if (p && p.sternbild) {
      if (_tourAktiv) stoppeSternenReise();
      waehleSternbild(p.sternbild);
    }
  });
  Store.subscribe("tour:wechsel", (p) => { if (p && p.sternbild) waehleSternbild(p.sternbild, true); });
  Store.subscribe("vergleich:start", (p) => { if (p && p.sternbild) highlightSternbilderIn3D([p.sternbild]); });
  Store.subscribe("vergleich:stop", () => highlightSternbilderIn3D([]));
  Store.subscribe("ruhe:an", () => { if (_fokusRetikel) entferneFokusRetikel(true); });
}

// M175: Entschlackter Atlas-Vignetten-Export
export function erzeugeAtlasVignette(breite = 2048, hoehe = 2048, optionen = {}) {
  if (!_renderer || !_szene || !_kamera) return null;
  const { sternbild = null, mitLegende = true, qualitaet = 1.0 } = optionen;
  const zB = Math.floor(breite * qualitaet);
  const zH = Math.floor(hoehe * qualitaet);

  const renderTarget = new THREE.WebGLRenderTarget(zB, zH, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, encoding: THREE.sRGBEncoding
  });

  const altPos = _kamera.position.clone();
  const altQuat = _kamera.quaternion.clone();
  const altZiel = _steuerZiel ? _steuerZiel.clone() : new THREE.Vector3();

  if (sternbild && _sternZuSternbild) {
    const zentrum = berechneSternbildZentrum(sternbild);
    const { weltZentrum, kameraEnde } = berechneFokusDaten(sternbild, zentrum);
    _kamera.position.copy(kameraEnde);
    _kamera.lookAt(weltZentrum);
  }

  _renderer.setRenderTarget(renderTarget);
  _renderer.render(_szene, _kamera);
  _renderer.setRenderTarget(null);

  _kamera.position.copy(altPos);
  _kamera.quaternion.copy(altQuat);
  if (_steuerZiel) _steuerZiel.copy(altZiel);

  const canvas = document.createElement('canvas');
  canvas.width = zB; canvas.height = zH;
  const ctx = canvas.getContext('2d');
  const gl = _renderer.getContext();
  const pixels = new Uint8Array(zB * zH * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, renderTarget.framebuffer);
  gl.readPixels(0, 0, zB, zH, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const imgData = ctx.createImageData(zB, zH);
  for (let y = 0; y < zH; y++) {
    const srcY = zH - 1 - y;
    imgData.data.set(pixels.subarray(srcY * zB * 4, (srcY + 1) * zB * 4), y * zB * 4);
  }
  ctx.putImageData(imgData, 0, 0);

  if (mitLegende && sternbild) zeichneVignettenLegende(ctx, sternbild, zB, zH);
  renderTarget.dispose();
  return canvas.toDataURL('image/png', 0.95);
}

function zeichneVignettenLegende(ctx, sternbild, breite, hoehe) {
  const pad = Math.floor(breite * 0.03);
  const zH = Math.floor(hoehe * 0.025);
  let y = pad + zH;
  ctx.save();
  ctx.font = `${Math.floor(hoehe * 0.03)}px "Inter", sans-serif`;
  ctx.fillStyle = 'rgba(230, 242, 255, 0.95)';
  ctx.fillText(`${sternbild.name} — ${sternbild.latein || ''}`, pad, y);
  y += zH * 1.5;
  const z = berechneSternbildZentrum(sternbild);
  const ra = Math.atan2(z.x, z.z) * 180 / Math.PI * 12 / 180;
  const dec = Math.asin(Math.max(-1, Math.min(1, z.y / 99.4))) * 180 / Math.PI;
  ctx.fillText(`RA: ${Math.floor(ra)}h ${Math.floor((ra % 1) * 60)}m | Dec: ${dec >= 0 ? '+' : ''}${dec.toFixed(1)}°`, pad, y);
  ctx.restore();
}

export async function exportiereAtlasSerie(sternbilder, optionen = {}) {
  const { breite = 2048, hoehe = 2048, qualitaet = 1.0, verzögerung = 250, onProgress = null } = optionen;
  const gesamt = sternbilder.length;
  for (let i = 0; i < gesamt; i++) {
    const dataUrl = erzeugeAtlasVignette(breite, hoehe, { sternbild: sternbilder[i], mitLegende: true, qualitaet });
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `Atlas_${sternbilder[i].name}.png`;
      link.href = dataUrl;
      link.click();
    }
    if (onProgress) onProgress(i + 1, gesamt);
    await new Promise(r => setTimeout(r, verzögerung));
  }
}

export function aktualisiereKameraSteuerung(dt = 0.016) {
  if (!_kamera) return;
  pruefeKameraKonsistenz();
  const jetzt = performance.now() / 1000;

  // Kamera-Transition
  if (_kameraAnim) {
    const fortschritt = Math.min((jetzt - _kameraAnim.startZeit) / _kameraAnim.dauer, 1);
    const eased = easeInOutCubic(fortschritt);
    _steuerZiel.lerpVectors(_kameraAnim.startZiel, _kameraAnim.endeZiel, eased);
    _kamera.position.lerpVectors(_kameraAnim.startKamera, _kameraAnim.endeKamera, eased);
    if (fortschritt >= 1) _kameraAnim = null;
  }

  // Inertia: Single-Finger-Drag Nachlauf
  if (_velocity.lengthSq() > 0.0001 && _aktivePunkte.size === 0 && !_kameraAnim) {
    const empfindlichkeit = 0.004;
    _steuerZiel.rotationY = (_steuerZiel.rotationY || 0) - _velocity.x * empfindlichkeit * dt * 60;
    _steuerZiel.rotationX = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, (_steuerZiel.rotationX || 0) - _velocity.y * empfindlichkeit * dt * 60));
    
    _kamera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -_velocity.x * empfindlichkeit * dt * 60);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(_kamera.quaternion);
    _kamera.position.applyAxisAngle(right, -_velocity.y * empfindlichkeit * dt * 60);
    _kamera.lookAt(_steuerZiel);
    
    // Dämpfung
    _velocity.multiplyScalar(Math.pow(TRÄGHEIT_DÄMPFUNG, dt * 60));
    if (_velocity.lengthSq() < 0.0001) _velocity.set(0, 0);
  }

  // Gesten (Zoom & Pan)
  _aktuelleZoomFaktor += (_zielZoomFaktor - _aktuelleZoomFaktor) * Math.min(1, dt * 10.0);
  if (Math.abs(_aktuelleZoomFaktor - 1.0) > 0.001) {
    const distanz = _kamera.position.distanceTo(_steuerZiel);
    if (!Number.isNaN(distanz) && distanz > 0.001) {
      const zielDist = Math.max(14.0, Math.min(220.0, distanz * _aktuelleZoomFaktor));
      const richtung = _kamera.position.clone().sub(_steuerZiel).normalize();
      _kamera.position.copy(_steuerZiel).addScaledVector(richtung, zielDist);
    }
    _zielZoomFaktor = 1.0;
    _aktuelleZoomFaktor = 1.0;
  }
  _aktuellePanOffset.x += (_zielPanOffset.x - _aktuellePanOffset.x) * Math.min(1, dt * 8.0);
  _aktuellePanOffset.y += (_zielPanOffset.y - _aktuellePanOffset.y) * Math.min(1, dt * 8.0);
  if (Math.abs(_aktuellePanOffset.x) > 0.001 || Math.abs(_aktuellePanOffset.y) > 0.001) {
    const quer = new THREE.Vector3(-1, 0, 0).applyQuaternion(_kamera.quaternion);
    const hoch = new THREE.Vector3(0, 1, 0).applyQuaternion(_kamera.quaternion);
    _steuerZiel.addScaledVector(quer, _aktuellePanOffset.x * dt);
    _steuerZiel.addScaledVector(hoch, _aktuellePanOffset.y * dt);
    _kamera.position.addScaledVector(quer, _aktuellePanOffset.x * dt);
    _kamera.position.addScaledVector(hoch, _aktuellePanOffset.y * dt);
    _zielPanOffset.x *= 0.85; _zielPanOffset.y *= 0.85;
    _aktuellePanOffset.x *= 0.85; _aktuellePanOffset.y *= 0.85;
  }

  // Retikel-Animation
  if (_fokusRetikel && _retikelSternbild) {
    if (_retikelEinblendStart > 0) {
      const f = Math.min(1, (jetzt - _retikelEinblendStart) / RETIKEL_EINBLEND_DAUER);
      const mats = [_fokusRetikel.userData.aussenRing.material, _fokusRetikel.userData.innenRing.material, ..._fokusRetikel.userData.marken.children.map(m => m.material)];
      mats.forEach(m => { m.opacity = easeInOutCubic(f) * 0.85; });
      if (f >= 1) _retikelEinblendStart = 0;
    }
    _retikelWinkel += dt * 0.4;
    if (_linienGruppe) {
      const zentrumWelt = berechneSternbildZentrum(_retikelSternbild).applyAxisAngle(new THREE.Vector3(0, 1, 0), _linienGruppe.rotation.y);
      _fokusRetikel.position.lerp(zentrumWelt, 0.12);
    }
    _fokusRetikel.quaternion.copy(_kamera.quaternion);
    _fokusRetikel.userData.aussenRing.rotation.z = _retikelWinkel * 0.45;
    _fokusRetikel.userData.innenRing.rotation.z = -_retikelWinkel * 0.6;
    _fokusRetikel.userData.marken.rotation.z = _retikelWinkel * 0.45;
    const puls = 1 + Math.sin(jetzt * 2.2) * 0.04;
    _fokusRetikel.userData.aussenRing.scale.setScalar(puls);
    _fokusRetikel.userData.innenRing.scale.setScalar(puls * 0.95);
    _fokusRetikel.userData.marken.scale.setScalar(puls * 1.02);
  }
}