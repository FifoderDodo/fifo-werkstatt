// kameraSteuerung.js – Modulares Kamera- & Interaktions-Subsystem
export let _startMitte = { x: 0, y: 0 };
export const _zielPanOffset = { x: 0, y: 0 };
export const _aktuellePanOffset = { x: 0, y: 0 };
import { easeInOutCubic, starteLinienWachstum, erzeugeInteraktiveReiselinie } from "./katalogDaten.js";
import { highlightSternbilderIn3D } from "./himmel.js";
import { justiereSternbildLichtstreuung } from "./atmosphaere.js";
import { Store, Events } from "./SceneBootstrap.js";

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
let _fokusKoronaGruppe = null;
let _spikesTextur = null;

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

function getZielVector(target) {
  if (!target) return new THREE.Vector3(0, 0, 0);
  if (target instanceof THREE.Vector3) return target;
  if (target.position instanceof THREE.Vector3) return target.position;
  if (typeof target.x === "number" && typeof target.y === "number" && typeof target.z === "number") {
    return new THREE.Vector3(target.x, target.y, target.z);
  }
  return new THREE.Vector3(0, 0, 0);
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
  if (!_kamera || !_steuerZiel || !kameraEnde || !weltZentrum) return;
  const startZielPos = getZielVector(_steuerZiel).clone();
  const endeKameraPos = kameraEnde.clone ? kameraEnde.clone() : new THREE.Vector3(kameraEnde.x || 0, kameraEnde.y || 0, kameraEnde.z || 0);
  const endeZielPos = weltZentrum.clone ? weltZentrum.clone() : new THREE.Vector3(weltZentrum.x || 0, weltZentrum.y || 0, weltZentrum.z || 0);
  
  _kameraAnim = {
    startKamera: _kamera.position.clone(),
    startZiel: startZielPos,
    endeKamera: endeKameraPos,
    endeZiel: endeZielPos,
    dauer,
    startZeit: performance.now() / 1000
  };
}

function erzeugeAuraTextur() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0.0, "rgba(255, 255, 255, 0.24)");
  g.addColorStop(0.32, "rgba(210, 235, 255, 0.16)");
  g.addColorStop(0.62, "rgba(130, 195, 255, 0.08)");
  g.addColorStop(0.85, "rgba(90, 160, 255, 0.03)");
  g.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function erzeugeSpikesTextur() {
  if (_spikesTextur) return _spikesTextur;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const m = 128;

  // Kompakter, brillanter Airy-Disk-Kern ohne breiten Klumpen-Halo
  const g = ctx.createRadialGradient(m, m, 0, m, m, 34);
  g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  g.addColorStop(0.14, "rgba(255, 255, 255, 0.85)");
  g.addColorStop(0.32, "rgba(210, 238, 255, 0.34)");
  g.addColorStop(0.65, "rgba(160, 215, 255, 0.08)");
  g.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  const zeichneNadelStrahl = (winkel, laenge, breiteMitte, alpha) => {
    ctx.save();
    ctx.translate(m, m);
    ctx.rotate(winkel);
    const lg = ctx.createLinearGradient(-laenge, 0, laenge, 0);
    lg.addColorStop(0.0, "rgba(255, 255, 255, 0.0)");
    lg.addColorStop(0.22, `rgba(210, 238, 255, ${alpha * 0.28})`);
    lg.addColorStop(0.42, `rgba(245, 252, 255, ${alpha * 0.82})`);
    lg.addColorStop(0.5, `rgba(255, 255, 255, ${alpha})`);
    lg.addColorStop(0.58, `rgba(245, 252, 255, ${alpha * 0.82})`);
    lg.addColorStop(0.78, `rgba(210, 238, 255, ${alpha * 0.28})`);
    lg.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-laenge, 0);
    ctx.lineTo(0, -breiteMitte * 0.5);
    ctx.lineTo(laenge, 0);
    ctx.lineTo(0, breiteMitte * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Klare, nadelscharfe 4-fach Beugungs-Spikes
  zeichneNadelStrahl(0, 122, 5.2, 0.94);
  zeichneNadelStrahl(Math.PI * 0.5, 122, 5.2, 0.94);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  _spikesTextur = tex;
  return tex;
}

function erzeugeBogenLinie(radius, startW, endeW, zTiefe, mat) {
  const schritte = 24;
  const pts = [];
  for (let i = 0; i <= schritte; i++) {
    const w = startW + (endeW - startW) * (i / schritte);
    pts.push(new THREE.Vector3(Math.cos(w) * radius, Math.sin(w) * radius, zTiefe));
  }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
}

function erzeugeRetikelMesh(radius, farbe) {
  const gruppe = new THREE.Group();
  const alleMaterialien = [];
  const regMat = (m, basisOpacity = 0.85) => {
    m.userData = { ...(m.userData || {}), basisOpacity };
    alleMaterialien.push(m);
    return m;
  };

  const mat = regMat(new THREE.LineBasicMaterial({
    color: farbe,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), 0.28);

  // Dezente Fokus-Aura hinter dem Sternbild
  const auraMat = regMat(new THREE.SpriteMaterial({
    map: erzeugeAuraTextur(),
    color: farbe,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), 0.14);
  const auraSprite = new THREE.Sprite(auraMat);
  auraSprite.scale.set(radius * 2.2, radius * 2.2, 1);
  auraSprite.position.z = -radius * 0.08;
  gruppe.add(auraSprite);

  const segmente = 64;
  const aussen = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    aussen.push(new THREE.Vector3(Math.cos(w) * radius, Math.sin(w) * radius, 0));
  }
  const aussenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(aussen), mat);
  gruppe.add(aussenRing);

  // Zwei zarte äußere Orbital-Bögen
  const auraBoegen = new THREE.Group();
  const bogenMatAussen = regMat(new THREE.LineBasicMaterial({
    color: farbe, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
  }), 0.22);
  for (let i = 0; i < 2; i++) {
    const w0 = i * Math.PI + 0.3;
    auraBoegen.add(erzeugeBogenLinie(radius * 1.09, w0, w0 + Math.PI * 0.38, radius * 0.04, bogenMatAussen));
  }
  gruppe.add(auraBoegen);

  const markMat = regMat(mat.clone(), 0.56);
  const marken = new THREE.Group();
  for (let m = 0; m < 4; m++) {
    const w = (m / 4) * Math.PI * 2;
    const r = radius * 1.04;
    const dx = Math.cos(w), dy = Math.sin(w);
    const px = -dy * radius * 0.036, py = dx * radius * 0.036;
    const punkte = [
      new THREE.Vector3(dx * r * 0.94, dy * r * 0.94, 0),
      new THREE.Vector3(dx * r * 1.02 + px, dy * r * 1.02 + py, 0),
      new THREE.Vector3(dx * r * 1.10, dy * r * 1.10, 0),
      new THREE.Vector3(dx * r * 1.02 - px, dy * r * 1.02 - py, 0),
      new THREE.Vector3(dx * r * 0.94, dy * r * 0.94, 0)
    ];
    marken.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(punkte), regMat(markMat.clone(), 0.56)));
  }
  gruppe.add(marken);
  gruppe.userData = {
    aussenRing, marken, auraSprite, auraBoegen,
    basisRadius: radius, alleMaterialien
  };
  return gruppe;
}

function erzeugeFokusKoronas(sternbild) {
  if (!sternbild?.indices || !_sternPositionen) return null;
  const gruppe = new THREE.Group();
  const tex = erzeugeSpikesTextur();
  const colAttr = _sternMesh?.geometry?.attributes?.color;
  const groesseAttr = _sternMesh?.geometry?.attributes?.aGroesse;
  const gesehene = new Set();

  for (const [a, b] of sternbild.indices) {
    for (const idx of [a, b]) {
      if (gesehene.has(idx)) continue;
      gesehene.add(idx);
      const pos = _sternPositionen[idx];
      if (!pos) continue;

      const farbe = colAttr
        ? new THREE.Color(colAttr.getX(idx), colAttr.getY(idx), colAttr.getZ(idx))
        : new THREE.Color(sternbild.farbe || 0x88ccff);
      const hsl = { h: 0, s: 0, l: 0 };
      farbe.getHSL(hsl);
      farbe.setHSL(hsl.h, Math.min(1.0, hsl.s * 1.55 + 0.32), Math.max(0.58, Math.min(0.76, hsl.l)));

      const gWert = groesseAttr ? groesseAttr.getX(idx) : 1.6;
      const basisSkala = 2.6 + Math.min(2.2, Math.max(0.7, gWert)) * 0.72;

      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: farbe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      if (sp?.position && pos) sp.position.copy(pos);
      sp.scale.set(basisSkala, basisSkala, 1);
      sp.renderOrder = 6;
      sp.userData = { basisOpacity: 0.92, basisSkala, phase: idx * 0.73 };
      gruppe.add(sp);
    }
  }

  const ziel = _linienGruppe || _szene;
  if (ziel) ziel.add(gruppe);
  return gruppe;
}

export function zeigeFokusRetikel(sternbild, radius) {
  entferneFokusRetikel(false);
  const farbe = sternbild.farbe || (sternbild.name === "Der Himmlische Nusssammler" ? 0xffdf88 : 0x88ccff);
  _fokusRetikel = erzeugeRetikelMesh(radius, farbe);
  _fokusKoronaGruppe = erzeugeFokusKoronas(sternbild);
  const rotY = _linienGruppe ? _linienGruppe.rotation.y : 0;
  const zentrumWelt = berechneSternbildZentrum(sternbild).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  if (_fokusRetikel?.position && zentrumWelt) {
    _fokusRetikel.position.copy(zentrumWelt);
  }
  if (_fokusRetikel?.quaternion && _kamera?.quaternion) {
    _fokusRetikel.quaternion.copy(_kamera.quaternion);
  }
  _szene.add(_fokusRetikel);
  _retikelSternbild = sternbild;
  _retikelWinkel = 0;
  _retikelEinblendStart = performance.now() / 1000;
}

export function entferneFokusRetikel(animiert = true) {
  if (_fokusKoronaGruppe) {
    const koronaAlt = _fokusKoronaGruppe;
    _fokusKoronaGruppe = null;
    koronaAlt.parent?.remove(koronaAlt);
    koronaAlt.children.forEach(c => c.material?.dispose());
  }
  if (!_fokusRetikel) return;
  const alt = _fokusRetikel;
  _fokusRetikel = null;
  _retikelSternbild = null;
  if (!animiert) {
    _szene.remove(alt);
    return;
  }
  const mats = alt.userData.alleMaterialien || [alt.userData.aussenRing.material, alt.userData.innenRing.material, ...alt.userData.marken.children.map(m => m.material)];
  const start = performance.now() / 1000;
  const fade = () => {
    const f = Math.min(1, (performance.now() / 1000 - start) / 0.3);
    mats.forEach(m => {
      const basis = m.userData?.basisOpacity ?? 0.85;
      m.opacity = (1 - easeInOutCubic(f)) * basis;
    });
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

  const spektralKey = (sternbild.spektralKlasse || sternbild.hauptSternKlasse || "G") ? (sternbild.spektralKlasse || sternbild.hauptSternKlasse || "G")[0].toUpperCase() : "G";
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

export function dreheKamera(deltaYaw, deltaPitch) {
  if (!_kamera || !_steuerZiel) return;
  const zielVector = getZielVector(_steuerZiel);
  const pos = _kamera.position.clone().sub(zielVector);
  if (pos.lengthSq() < 0.0001) pos.set(0, 0, 1);

  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), deltaYaw);
  pos.applyQuaternion(qYaw);

  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(_kamera.quaternion).normalize();
  if (right.lengthSq() > 0.5) {
    const qPitch = new THREE.Quaternion().setFromAxisAngle(right, deltaPitch);
    pos.applyQuaternion(qPitch);
  }

  _kamera.position.copy(zielVector).add(pos);
  _kamera.lookAt(zielVector);
  _kamera.updateMatrixWorld();
}

export function pruefeKameraKonsistenz() {
  if (!_kamera) return;
  if (!Number.isFinite(_kamera.position.x) || !Number.isFinite(_kamera.position.y) || !Number.isFinite(_kamera.position.z)) {
    _kamera.position.set(0, 32, fernDistanz);
  }
  if (!_steuerZiel) {
    _steuerZiel = new THREE.Vector3(0, 0, 0);
  }
  const targetPos = getZielVector(_steuerZiel);
  if (!Number.isFinite(targetPos.x) || !Number.isFinite(targetPos.y) || !Number.isFinite(targetPos.z)) {
    if (typeof _steuerZiel.set === 'function') _steuerZiel.set(0, 0, 0);
    else if (_steuerZiel.position?.set) _steuerZiel.position.set(0, 0, 0);
  }
}

function sichereZielPos(pos) {
  if (!_steuerZiel || !pos) return;
  if (typeof _steuerZiel.copy === 'function') _steuerZiel.copy(pos);
  else if (_steuerZiel.position?.copy) _steuerZiel.position.copy(pos);
}

export function waehleSternbild(sternbild, istTour = false) {
  if (!sternbild) return;
  
  // M279: Fokusdistanz-Berechnung für adaptiven Tiefen-Fokus
  const zentrum = berechneSternbildZentrum(sternbild);
  const camDist = _kamera ? _kamera.position.distanceTo(zentrum) : 180;
  import("./atmosphaere.js").then(m => {
    const p = m.getPipe();
    if (p) {
      p.updateUniform("uFokusDistanz", camDist);
      // Fokus langsam einblenden (über RenderLoop in index.html gesteuert)
    }
  });

  const altesSternbild = Store.get("fokus.sternbild");
  Store.set("fokus.sternbild", sternbild);
  highlightSternbilderIn3D([sternbild]);
  
  if (_linienProSternbild) {
    for (const [name, linien] of _linienProSternbild.entries()) {
      const basis = linien.userData.basisOpazitaet || 0.42;
      const istZiel = name === sternbild.name;
      const zielOpazitaet = istZiel ? 0.96 : Math.max(0.08, basis * 0.22);
      linien.material.opacity = zielOpazitaet;
      if (istZiel) {
        starteLinienWachstum(linien);
        justiereSternbildLichtstreuung(name, { weichheit: 0.55, kernKontrast: 1.25, bloomFaktor: 1.1 });
      }
    }
  }

  // M257: Animierter Lichtpfad zwischen altem und neuen Sternbild-Zentrum
  if (altesSternbild && altesSternbild.name !== sternbild.name && _szene) {
    const startPos = berechneSternbildZentrum(altesSternbild);
    const zielPos = zentrum;
    const rotY = _linienGruppe ? _linienGruppe.rotation.y : 0;
    startPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    zielPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    import("./katalogDaten.js").then(mod => {
      mod.erzeugeInteraktiveReiselinie(startPos, zielPos, _szene);
    });
  }

  Store.emit(Events.BESUCHT_AENDERUNG, { name: sternbild.name, besucht: true });
  const { weltZentrum, kameraEnde, rahmenRadius } = berechneFokusDaten(sternbild, zentrum);
  const dist = _kamera ? _kamera.position.distanceTo(kameraEnde) : 50;
  const dauer = Math.max(1.35, Math.min(2.8, dist / 35.0));
  starteKameraAnimation(weltZentrum, kameraEnde, dauer);
  zeigeFokusRetikel(sternbild, Math.max(rahmenRadius * 1.15, 4.2));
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
  _steuerZiel = steuerZiel || new THREE.Vector3(0, 0, 0);
  _sternPositionen = sternPositionen;
  _linienGruppe = linienGruppe;
  _linienProSternbild = linienProSternbild;
  _sternMesh = sternMesh;
  _sternZuSternbild = sternZuSternbild;

  if (_kamera) {
    _kamera.position.set(0, 32, fernDistanz);
    _kamera.lookAt(_steuerZiel);
    window.__himmelsKamera = _kamera;
  }

  // Tour-Katalog (gefiltert auf Highlights für die Rundreise)
  _tourSternbilder = (sternbilder || []).filter(sb => 
    ["Orion", "Grosse Baerin", "Kassiopeia", "Schwan", "Zwillinge", "Stier", "Andromeda", "Adler"].includes(sb.name)
  );

  // Tour Button
  _reiseBtn = document.createElement("button");
  _reiseBtn.id = "sternen-reise-ui";
  _reiseBtn.className = "hud-glas hud-knopf";
  _reiseBtn.style.cssText = "position:fixed;top:12px;right:12px;z-index:900;padding:3px 9px;font-size:0.65rem;";
  _reiseBtn.textContent = "✦ Sternen-Reise starten";
  _reiseBtn.addEventListener("click", () => {
    holeAudioContext();
    if (_tourAktiv) stoppeSternenReise();
    else starteSternenReise();
  });
  document.body.appendChild(_reiseBtn);

    // M218: Touch-Handling mit Pointer-Zonen & Delta-Glättung
  renderer.domElement.style.touchAction = "none";
  renderer.domElement.addEventListener("pointerdown", (e) => {
    holeAudioContext();
    _aktivePunkte.set(e.pointerId, { x: e.clientX, y: e.clientY, zeit: performance.now() });
    
    if (_aktivePunkte.size === 1) {
      _letzterZeiger = { x: e.clientX, y: e.clientY };
      _zeigerStart = { x: e.clientX, y: e.clientY };
    } else if (_aktivePunkte.size === 2) {
      const p = Array.from(_aktivePunkte.values());
      _startAbstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      _startMitte = { x: (p[0].x + p[1].x) * 0.5, y: (p[0].y + p[1].y) * 0.5 };
      _letzterZeiger = null;
    }
  }, { passive: false });

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (_aktivePunkte.has(e.pointerId)) {
      const punkt = _aktivePunkte.get(e.pointerId);
      const jetzt = performance.now();
      const dt = Math.max(0.001, (jetzt - (punkt.zeit || jetzt)) / 1000);
      punkt.x = e.clientX;
      punkt.y = e.clientY;
      punkt.zeit = jetzt;
      
      if (_aktivePunkte.size === 1 && _letzterZeiger) {
        e.preventDefault();
        const dx = e.clientX - _letzterZeiger.x;
        const dy = e.clientY - _letzterZeiger.y;
        
        // Geglättete Velocity für mobile Endgeräte
        _velocity.x = (dx / (dt * 1000)) * 0.15;
        _velocity.y = (dy / (dt * 1000)) * 0.15;
        
        const empfindlichkeit = 0.0035;
        dreheKamera(-dx * empfindlichkeit, -dy * empfindlichkeit);
        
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
      if (dt > 0 && dt < 0.2) {
        _velocity.x = (e.clientX - (_letzterZeiger?.x || 0)) / (dt * 1000) * 0.25;
        _velocity.y = (e.clientY - (_letzterZeiger?.y || 0)) / (dt * 1000) * 0.25;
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

// M175: Vignetten-Export Logik bleibt hier zentral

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
  if (!_kamera || !_steuerZiel) return;
  pruefeKameraKonsistenz();

  // M279: Adaptive Schärfentiefe-Animation (Tiefen-Fokus)
  const istFokussiert = !!Store.get("fokus.sternbild");
  const p = (window.APP_PIPELINE || (_szene?.userData?.pipeline)); 
  if (p) {
    const uStaerke = p.getUniform("uUnschaerfeStaerke");
    if (uStaerke) {
      const ziel = istFokussiert ? 0.94 : 0.0;
      // Sanftere Transition für atmosphärisches Bokeh
      uStaerke.value += (ziel - uStaerke.value) * Math.min(1.0, dt * 2.2);
    }
    // Kontinuierliche Fokus-Distanz-Nachführung während Kamerafahrt
    if (istFokussiert && _kamera) {
      const zentrum = berechneSternbildZentrum(Store.get("fokus.sternbild"));
      const camDist = _kamera.position.distanceTo(zentrum);
      p.updateUniform("uFokusDistanz", camDist);
    }
  }
  const jetzt = performance.now() / 1000;

  // Kamera-Transition mit Drift-Kompensation
  if (_kameraAnim) {
    const fortschritt = Math.min((jetzt - _kameraAnim.startZeit) / _kameraAnim.dauer, 1);
    const eased = easeInOutCubic(fortschritt);
    const zPos = new THREE.Vector3().lerpVectors(_kameraAnim.startZiel, _kameraAnim.endeZiel, eased);
    sichereZielPos(zPos);
    _kamera.position.lerpVectors(_kameraAnim.startKamera, _kameraAnim.endeKamera, eased);
    _kamera.lookAt(getZielVector(_steuerZiel));
    if (fortschritt >= 1) {
      _kameraAnim = null;
      _velocity.set(0, 0); 
    }
  }

  // Inertia: Single-Finger-Drag Nachlauf über Quaternionen
  if (_velocity.lengthSq() > 0.0001 && _aktivePunkte.size === 0 && !_kameraAnim) {
    const empfindlichkeit = 0.004;
    dreheKamera(-_velocity.x * empfindlichkeit * dt * 60, -_velocity.y * empfindlichkeit * dt * 60);
    
    // Dämpfung
    _velocity.multiplyScalar(Math.pow(TRÄGHEIT_DÄMPFUNG, dt * 60));
    if (_velocity.lengthSq() < 0.0001) _velocity.set(0, 0);
  }

  // Gesten (Zoom & Pan)
  _aktuelleZoomFaktor += (_zielZoomFaktor - _aktuelleZoomFaktor) * Math.min(1, dt * 10.0);
  if (Math.abs(_aktuelleZoomFaktor - 1.0) > 0.001) {
    const zielVec = getZielVector(_steuerZiel);
    const distanz = (_kamera?.position && zielVec) ? _kamera.position.distanceTo(zielVec) : NaN;
    if (!Number.isNaN(distanz) && distanz > 0.001 && _kamera?.position) {
      const zielDist = Math.max(14.0, Math.min(220.0, distanz * _aktuelleZoomFaktor));
      const richtung = _kamera.position.clone().sub(zielVec).normalize();
      _kamera.position.copy(zielVec).addScaledVector(richtung, zielDist);
    }
    _zielZoomFaktor = 1.0;
    _aktuelleZoomFaktor = 1.0;
  }
  _aktuellePanOffset.x += (_zielPanOffset.x - _aktuellePanOffset.x) * Math.min(1, dt * 8.0);
  _aktuellePanOffset.y += (_zielPanOffset.y - _aktuellePanOffset.y) * Math.min(1, dt * 8.0);
  if (Math.abs(_aktuellePanOffset.x) > 0.0001 || Math.abs(_aktuellePanOffset.y) > 0.0001) {
    const quer = new THREE.Vector3(-1, 0, 0).applyQuaternion(_kamera.quaternion);
    const hoch = new THREE.Vector3(0, 1, 0).applyQuaternion(_kamera.quaternion);
    const zielVec = getZielVector(_steuerZiel).clone();
    zielVec.addScaledVector(quer, _aktuellePanOffset.x * dt);
    zielVec.addScaledVector(hoch, _aktuellePanOffset.y * dt);
    sichereZielPos(zielVec);
    _kamera.position.addScaledVector(quer, _aktuellePanOffset.x * dt);
    _kamera.position.addScaledVector(hoch, _aktuellePanOffset.y * dt);
    _zielPanOffset.x *= 0.82; _zielPanOffset.y *= 0.82;
    _aktuellePanOffset.x *= 0.82; _aktuellePanOffset.y *= 0.82;
  }

  // Retikel-, Aura- & Tiefen-Animation
    if (_fokusRetikel && _retikelSternbild && _kamera) {
      const ud = _fokusRetikel.userData;
      if (_retikelEinblendStart > 0) {
        const f = Math.min(1, (jetzt - _retikelEinblendStart) / RETIKEL_EINBLEND_DAUER);
        const eased = easeInOutCubic(f);
        const mats = ud?.alleMaterialien || [ud?.aussenRing?.material].filter(Boolean);
        mats.forEach(m => {
          if (!m) return;
          const basis = m.userData?.basisOpacity ?? 0.85;
          m.opacity = eased * basis;
        });
        if (f >= 1) _retikelEinblendStart = 0;
      }
      _retikelWinkel += dt * 0.4;
      if (_linienGruppe && _fokusRetikel.position) {
        const zentrumWelt = berechneSternbildZentrum(_retikelSternbild).applyAxisAngle(new THREE.Vector3(0, 1, 0), _linienGruppe.rotation.y);
        _fokusRetikel.position.lerp(zentrumWelt, 0.12);
      }
      if (_fokusRetikel?.quaternion && _kamera?.quaternion) {
        _fokusRetikel.quaternion.copy(_kamera.quaternion);
      }
      if (ud?.aussenRing) ud.aussenRing.rotation.z = _retikelWinkel * 0.45;
      if (ud?.marken) ud.marken.rotation.z = _retikelWinkel * 0.45;
    const puls = 1 + Math.sin(jetzt * 2.2) * 0.03;
    if (ud?.aussenRing?.scale) ud.aussenRing.scale.setScalar(puls);
    if (ud?.marken?.scale) ud.marken.scale.setScalar(puls * 1.01);

    if (ud?.auraSprite?.scale) {
      const auraPuls = 1 + Math.sin(jetzt * 1.8) * 0.06;
      const rBasis = (ud.basisRadius || 5) * 2.4 * auraPuls;
      ud.auraSprite.scale.set(rBasis, rBasis, 1);
      if (_retikelEinblendStart === 0 && ud.auraSprite.material) {
        ud.auraSprite.material.opacity = (ud.auraSprite.material.userData?.basisOpacity ?? 0.14) * (0.86 + 0.14 * Math.sin(jetzt * 2.1));
      }
    }
    if (ud?.auraBoegen) {
      ud.auraBoegen.rotation.z = _retikelWinkel * 0.75;
      if (ud.auraBoegen.scale) ud.auraBoegen.scale.setScalar(1 + Math.sin(jetzt * 2.4) * 0.025);
    }
    if (_fokusKoronaGruppe) {
      const einblend = _retikelEinblendStart > 0
        ? easeInOutCubic(Math.min(1, (jetzt - _retikelEinblendStart) / RETIKEL_EINBLEND_DAUER))
        : 1;
      _fokusKoronaGruppe.children.forEach(sp => {
        if (!sp) return;
        const { basisOpacity = 0.92, basisSkala = 2.0, phase = 0 } = sp.userData || {};
        const funkeln = 0.88 + 0.12 * Math.sin(jetzt * 2.1 + phase);
        const s = basisSkala * (0.95 + 0.06 * Math.sin(jetzt * 1.7 + phase));
        if (sp.scale) sp.scale.set(s, s, 1);
        if (sp.material) sp.material.opacity = einblend * basisOpacity * funkeln;
      });
    }
  }
}