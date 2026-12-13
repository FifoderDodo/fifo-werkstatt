// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x050d24);
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, highlightSternbilderIn3D, aktualisiereHimmelHighlight, rotiereHimmel, erzeugeSternenstaub, aktualisiereSternenstaub, erzeugeSternschnuppen, aktualisiereSternschnuppen, erzeugeDeepSpaceNebel, aktualisiereDeepSpaceNebel } from "./himmel.js";
import {
  aktiviereSternFunkeln,
  verfeinereClusterLeuchten,
  konfiguriereBloomUniforms,
  konfiguriereSternLOD,
  konfiguriereTemporalStabilitaet,
  aktiviereSpektralFarben,
  justiereClusterHalo,
  aktualisiereAtmosphaere,
  justiereSternbildLichtstreuung
} from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise, istSternenReiseAktiv, stoppeSternenReise } from "./sternenReise.js";
import { STERNBILDER, easeInOutCubic, gruppiereSternbilderLokal, erzeugeSternbildLinien, starteLinienWachstum, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";

kamera.position.set(0, 22, 118);
kamera.lookAt(0, 0, 0);
const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

konfiguriereSternLOD({ nahDistanz: 12.0, fernDistanz: 300.0, minOpazitaet: 0.55 });
konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.85 });

const sternMesh = erzeugeSternenfeld(szene, 1800);
sternMesh.frustumCulled = false;
erzeugeDeepSpaceNebel(szene);
erzeugeSternenstaub(szene, 360);
const sternSchnuppen = erzeugeSternschnuppen(szene);
let mausOffset = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  mausOffset.x = (e.clientX / window.innerWidth) * 2 - 1;
  mausOffset.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

aktiviereSternFunkeln(sternMesh);
aktiviereSpektralFarben(true);
konfiguriereBloomUniforms({ bloomSchwelle: 0.66, leuchtStaerke: 1.25 });
justiereClusterHalo({ weichheit: 0.54, kernKontrast: 1.7 });

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

// Kamera-Animationsstate
let kameraAnim = null;

function berechneSternbildZentrum(sternbild) {
  const zentrum = new THREE.Vector3();
  let anzahl = 0;
  if (sternbild.indices) {
    for (const [a, b] of sternbild.indices) {
      zentrum.add(sternPositionen[a]).add(sternPositionen[b]);
      anzahl += 2;
    }
  }
  if (anzahl > 0) zentrum.divideScalar(anzahl);
  return zentrum;
}

function berechneFokusDaten(sternbild, basisZentrum) {
  const rotY = sternbildLinienGruppe ? sternbildLinienGruppe.rotation.y : 0;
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

function berechneSternbildRadius(sternbild, zentrum) {
  let maxDist = 0;
  if (sternbild.indices) {
    for (const [a, b] of sternbild.indices) {
      const pA = sternPositionen[a];
      const pB = sternPositionen[b];
      if (pA) maxDist = Math.max(maxDist, pA.distanceTo(zentrum));
      if (pB) maxDist = Math.max(maxDist, pB.distanceTo(zentrum));
    }
  }
  return maxDist || 5;
}

function starteKameraAnimation(weltZentrum, kameraEnde, dauer = 1.55) {
  const startKamera = kamera.position.clone();
  const startZiel = steuerZiel.clone();
  const startZeit = performance.now() / 1000;
  kameraAnim = { startKamera, startZiel, endeKamera: kameraEnde, endeZiel: weltZentrum, dauer, startZeit };
}

function aktualisiereKameraAnimation() {
  if (!kameraAnim) return;
  const jetzt = performance.now() / 1000;
  const fortschritt = Math.min((jetzt - kameraAnim.startZeit) / kameraAnim.dauer, 1);
  const eased = easeInOutCubic(fortschritt);
  steuerZiel.lerpVectors(kameraAnim.startZiel, kameraAnim.endeZiel, eased);
  kamera.position.lerpVectors(kameraAnim.startKamera, kameraAnim.endeKamera, eased);
  if (fortschritt >= 1) kameraAnim = null;
}

// --- Fokus-Retikel (animierter Zielring) ---
let _fokusRetikel = null;
let _retikelSternbild = null;
let _retikelWinkel = 0;

function erzeugeFokusRetikel(radius, farbe = 0x88ccff) {
  const gruppe = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({
    color: farbe,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const segmente = 64;
  const aussenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    aussenPunkte.push(new THREE.Vector3(Math.cos(w) * radius, Math.sin(w) * radius, 0));
  }
  const aussenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(aussenPunkte), mat);
  gruppe.add(aussenRing);

  const innenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    innenPunkte.push(new THREE.Vector3(Math.cos(w) * radius * 0.72, Math.sin(w) * radius * 0.72, 0));
  }
  const innenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(innenPunkte), mat.clone());
  gruppe.add(innenRing);

  // Kardinale Rauten-Markierungen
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

  gruppe.userData = { aussenRing, innenRing, marken, basisRadius: radius, farbe };
  return gruppe;
}

function zeigeFokusRetikel(sternbild, radius) {
  if (_fokusRetikel) {
    szene.remove(_fokusRetikel);
    _fokusRetikel.userData.aussenRing.geometry.dispose();
    _fokusRetikel.userData.innenRing.geometry.dispose();
    _fokusRetikel.userData.marken.children.forEach(m => m.geometry.dispose());
  }
  _fokusRetikel = erzeugeFokusRetikel(radius, sternbild.farbe || 0x88ccff);
  const rotY = sternbildLinienGruppe ? sternbildLinienGruppe.rotation.y : 0;
  const zentrumWelt = berechneSternbildZentrum(sternbild).clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  _fokusRetikel.position.copy(zentrumWelt);
  _fokusRetikel.quaternion.copy(kamera.quaternion);
  szene.add(_fokusRetikel);
  _retikelSternbild = sternbild;
  _retikelWinkel = 0;

  const mats = [
    _fokusRetikel.userData.aussenRing.material,
    _fokusRetikel.userData.innenRing.material,
    ..._fokusRetikel.userData.marken.children.map(m => m.material)
  ];
  mats.forEach(mat => { mat.opacity = 0; });
  _retikelEinblendStart = performance.now() / 1000;
}

let _retikelEinblendStart = 0;
const _retikelEinblendDauer = 0.55;

function aktualisiereFokusRetikel(dt) {
  if (!_fokusRetikel || !_retikelSternbild) return;

  const jetzt = performance.now() / 1000;

  if (_retikelEinblendStart > 0) {
    const fortschritt = Math.min(1, (jetzt - _retikelEinblendStart) / _retikelEinblendDauer);
    const eased = easeInOutCubic(fortschritt);
    const mats = [
      _fokusRetikel.userData.aussenRing.material,
      _fokusRetikel.userData.innenRing.material,
      ..._fokusRetikel.userData.marken.children.map(m => m.material)
    ];
    mats.forEach(mat => { mat.opacity = eased * 0.85; });
    if (fortschritt >= 1) _retikelEinblendStart = 0;
  }

  _retikelWinkel += dt * 0.4;
  
  if (sternbildLinienGruppe) {
    const rotY = sternbildLinienGruppe.rotation.y;
    const zentrumWelt = berechneSternbildZentrum(_retikelSternbild).clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    _fokusRetikel.position.lerp(zentrumWelt, 0.12);
  }

  if (kamera) {
    _fokusRetikel.quaternion.copy(kamera.quaternion);
    _fokusRetikel.userData.aussenRing.rotation.z = _retikelWinkel * 0.45;
    _fokusRetikel.userData.innenRing.rotation.z = -_retikelWinkel * 0.6;
    _fokusRetikel.userData.marken.rotation.z = _retikelWinkel * 0.45;
  }

  const puls = 1 + Math.sin(jetzt * 2.2) * 0.04;
  _fokusRetikel.userData.aussenRing.scale.setScalar(puls);
  _fokusRetikel.userData.innenRing.scale.setScalar(puls * 0.95);
  _fokusRetikel.userData.marken.scale.setScalar(puls * 1.02);
}

function entferneFokusRetikel() {
  if (!_fokusRetikel) return;
  // Ausblenden
  const mats = [
    _fokusRetikel.userData.aussenRing.material,
    _fokusRetikel.userData.innenRing.material,
    ..._fokusRetikel.userData.marken.children.map(m => m.material)
  ];
  const start = performance.now() / 1000;
  const dauer = 0.35;
  const ausblenden = () => {
    const jetzt = performance.now() / 1000;
    const fortschritt = Math.min(1, (jetzt - start) / dauer);
    const eased = 1 - easeInOutCubic(fortschritt);
    mats.forEach(mat => { mat.opacity = eased * 0.85; });
    if (fortschritt < 1) requestAnimationFrame(ausblenden);
    else {
      szene.remove(_fokusRetikel);
      _fokusRetikel.userData.aussenRing.geometry.dispose();
      _fokusRetikel.userData.innenRing.geometry.dispose();
      _fokusRetikel.userData.marken.children.forEach(m => m.geometry.dispose());
      _fokusRetikel = null;
      _retikelSternbild = null;
    }
  };
  ausblenden();
}

gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
setzeSternMeshRef(sternMesh);

const _sternZuSternbild = new Map();
for (const sb of STERNBILDER) {
  if (!sb.indices) continue;
  for (const [a, b] of sb.indices) {
    _sternZuSternbild.set(a, sb);
    _sternZuSternbild.set(b, sb);
  }
}

const sternbildLinienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen, szene, _linienProSternbild);
verfeinereClusterLeuchten(sternbildLinienGruppe, sternMesh, STERNBILDER, sternPositionen);

initialisiereHimmelsKompass();
const himmelsRinge = erzeugeHimmelsRinge(szene);
initialisiereKarte();

// --- Generatives Sternbild-Audio-Klangbild ---
let _audioCtx = null;
function holeAudioContext() {
  if (!_audioCtx) {
    const AudioKlasse = window.AudioContext || window.webkitAudioContext;
    if (AudioKlasse) _audioCtx = new AudioKlasse();
  }
  if (_audioCtx && _audioCtx.state === "suspended") {
    _audioCtx.resume();
  }
  return _audioCtx;
}

const PENTATONIK_FREQS = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25];

function spieleSternbildKlang(sternbild, istTour = false) {
  const ctx = holeAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const jetzt = ctx.currentTime;
  const hash = (sternbild.name || "Atlas").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const sterneAnzahl = sternbild.indices ? sternbild.indices.length : 5;
  const basisIdx = hash % (PENTATONIK_FREQS.length - 4);

  const zentrum = berechneSternbildZentrum(sternbild);
  const panWert = Math.max(-0.85, Math.min(0.85, zentrum.x / 42));

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, jetzt);
  masterGain.gain.linearRampToValueAtTime(istTour ? 0.075 : 0.055, jetzt + 0.14);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, jetzt + (istTour ? 2.5 : 2.0));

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
  filter.frequency.setValueAtTime(istTour ? 1350 : 1050, jetzt);
  filter.frequency.exponentialRampToValueAtTime(260, jetzt + 1.9);
  filter.connect(masterGain);

  const toene = [
    PENTATONIK_FREQS[basisIdx],
    PENTATONIK_FREQS[basisIdx + 2],
    PENTATONIK_FREQS[basisIdx + (sterneAnzahl > 6 ? 4 : 3)]
  ];

  toene.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const verzoegerung = idx * 0.065;

    osc.type = idx === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, jetzt + verzoegerung);
    if (istTour) {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, jetzt + verzoegerung + 0.7);
    }

    oscGain.gain.setValueAtTime(0.0001, jetzt + verzoegerung);
    oscGain.gain.linearRampToValueAtTime(0.35 / (idx + 1), jetzt + verzoegerung + 0.16);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, jetzt + verzoegerung + 1.75);

    osc.connect(oscGain);
    oscGain.connect(filter);

    osc.start(jetzt + verzoegerung);
    osc.stop(jetzt + verzoegerung + 1.8);
  });
}

function waehleSternbild(sternbild, istTour = false) {
  if (!sternbild) return;
  highlightSternbilderIn3D([sternbild]);
  for (const [name, linien] of _linienProSternbild.entries()) {
    const basis = linien.userData.basisOpazitaet || 0.42;
    const istZiel = name === sternbild.name;
    linien.material.opacity = istZiel ? 0.98 : Math.max(0.12, basis * 0.32);
    if (istZiel) starteLinienWachstum(linien);
  }
  // Fortschritt im Store markieren (Besucht-Event)
  Store.emit(Events.BESUCHT_AENDERUNG, { name: sternbild.name, besucht: true });
  // Kamera-Fokus über Store-Event auslösen
  const zentrum = berechneSternbildZentrum(sternbild);
  const { weltZentrum, kameraEnde, rahmenRadius } = berechneFokusDaten(sternbild, zentrum);
  starteKameraAnimation(weltZentrum, kameraEnde);

  // Fokus-Retikel anzeigen
  const retikelRadius = Math.max(rahmenRadius * 1.15, 4.5);
  zeigeFokusRetikel(sternbild, retikelRadius);

  // Spezielle Lichtstreuung für Entdecker-Meilenstein „Der Himmlische Nusssammler“
  if (sternbild.name === "Der Himmlische Nusssammler" && typeof justiereSternbildLichtstreuung === "function") {
    justiereSternbildLichtstreuung(sternbild.name);
  }

  // Sanftes generatives Klangbild abspielen
  spieleSternbildKlang(sternbild, istTour);
}

let katalogEl = document.getElementById("katalogContainer");
if (!katalogEl) {
  katalogEl = document.createElement("div");
  katalogEl.id = "katalogContainer";
  document.body.appendChild(katalogEl);
}

// --- Touch- & Gesten-Steuerung (M45) ---
const _aktivePunkte = new Map();
let _startAbstand = 0;
let _startMitte = { x: 0, y: 0 };
let _zielZoomFaktor = 1.0;
let _aktuelleZoomFaktor = 1.0;
let _zielPanOffset = { x: 0, y: 0 };
let _aktuellePanOffset = { x: 0, y: 0 };

renderer.domElement.style.touchAction = "none";

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  _aktivePunkte.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (_aktivePunkte.size === 2) {
    const p = Array.from(_aktivePunkte.values());
    _startAbstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    _startMitte = { x: (p[0].x + p[1].x) * 0.5, y: (p[0].y + p[1].y) * 0.5 };
  }
}, { passive: false });

renderer.domElement.addEventListener("pointermove", (e) => {
  if (!_aktivePunkte.has(e.pointerId)) return;
  _aktivePunkte.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (_aktivePunkte.size === 2) {
    e.preventDefault();
    const p = Array.from(_aktivePunkte.values());
    const abstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    const mitte = { x: (p[0].x + p[1].x) * 0.5, y: (p[0].y + p[1].y) * 0.5 };

    if (_startAbstand > 0) {
      const deltaZoom = _startAbstand / Math.max(1, abstand);
      _zielZoomFaktor *= Math.pow(deltaZoom, 0.42);
      _zielZoomFaktor = Math.max(0.25, Math.min(3.2, _zielZoomFaktor));
      _startAbstand = abstand;
    }

    const dx = mitte.x - _startMitte.x;
    const dy = mitte.y - _startMitte.y;
    _zielPanOffset.x += dx * 0.08;
    _zielPanOffset.y -= dy * 0.08;
    _startMitte = mitte;
  }
}, { passive: false });

function beendeTouchPointer(e) {
  _aktivePunkte.delete(e.pointerId);
  if (_aktivePunkte.size < 2) _startAbstand = 0;
}
renderer.domElement.addEventListener("pointerup", beendeTouchPointer, { passive: false });
renderer.domElement.addEventListener("pointercancel", beendeTouchPointer, { passive: false });

function aktualisiereTouchGesten(dt) {
  if (!dt || Number.isNaN(dt)) dt = 0.016;
  _aktuelleZoomFaktor += (_zielZoomFaktor - _aktuelleZoomFaktor) * Math.min(1, dt * 10.0);
  if (Math.abs(_aktuelleZoomFaktor - 1.0) > 0.001) {
    const distanz = kamera.position.distanceTo(steuerZiel);
    if (!Number.isNaN(distanz) && distanz > 0.001) {
      const zielDistanz = Math.max(14.0, Math.min(220.0, distanz * _aktuelleZoomFaktor));
      const richtung = kamera.position.clone().sub(steuerZiel).normalize();
      kamera.position.copy(steuerZiel).addScaledVector(richtung, zielDistanz);
    }
    _zielZoomFaktor = 1.0;
    _aktuelleZoomFaktor = 1.0;
  }

  _aktuellePanOffset.x += (_zielPanOffset.x - _aktuellePanOffset.x) * Math.min(1, dt * 8.0);
  _aktuellePanOffset.y += (_zielPanOffset.y - _aktuellePanOffset.y) * Math.min(1, dt * 8.0);
  if (Math.abs(_aktuellePanOffset.x) > 0.001 || Math.abs(_aktuellePanOffset.y) > 0.001) {
    const quer = new THREE.Vector3(-1, 0, 0).applyQuaternion(kamera.quaternion);
    const hoch = new THREE.Vector3(0, 1, 0).applyQuaternion(kamera.quaternion);
    steuerZiel.addScaledVector(quer, _aktuellePanOffset.x * dt);
    steuerZiel.addScaledVector(hoch, _aktuellePanOffset.y * dt);
    kamera.position.addScaledVector(quer, _aktuellePanOffset.x * dt);
    kamera.position.addScaledVector(hoch, _aktuellePanOffset.y * dt);

    _zielPanOffset.x *= 0.85;
    _zielPanOffset.y *= 0.85;
    _aktuellePanOffset.x *= 0.85;
    _aktuellePanOffset.y *= 0.85;
  }
}

// Store-Event-basierte Initialisierung
initialisiereKatalog(STERNBILDER, katalogEl);
initialisiereSternenReise(STERNBILDER);
initialisiereHoverTooltip({ renderer, kamera, sternMesh, sternZuSternbild: _sternZuSternbild, istZiehenAktiv: () => Boolean(_zeigerStart) });

// Hinweis-Box: nach kurzer Zeit einblenden, bei Interaktion ausblenden
let _hinweisTimer = null;
const hinweisBox = document.getElementById("hinweisBox");
function zeigeHinweisBox() {
  if (!hinweisBox || Store.get("ruhe.aktiv")) return;
  hinweisBox.style.transition = "opacity 0.5s ease";
  hinweisBox.style.opacity = "0.85";
}
function versteckeHinweisBox() {
  if (!hinweisBox) return;
  hinweisBox.style.transition = "opacity 0.4s ease";
  hinweisBox.style.opacity = "0";
}
function hinweisBoxZuruecksetzen() {
  if (_hinweisTimer) clearTimeout(_hinweisTimer);
  _hinweisTimer = setTimeout(() => {
    if (!Store.get("ruhe.aktiv")) zeigeHinweisBox();
  }, 4000);
}

// Globale Steuerung für Ruhe-Modus
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "h") {
    const aktuell = Store.get("ruhe.aktiv") || false;
    Store.set("ruhe.aktiv", !aktuell);
    Store.emit(!aktuell ? "ruhe:an" : "ruhe:aus");
  }
  hinweisBoxZuruecksetzen();
});

// Maus/Touch-Interaktion blendet Hinweis aus
renderer.domElement.addEventListener("pointerdown", () => versteckeHinweisBox());
renderer.domElement.addEventListener("pointermove", () => versteckeHinweisBox());

// Store-Event-Subscriptions für Kamera-Fokus & Modi
Store.subscribe("fokus:wechsel", (payload) => {
  if (payload && payload.sternbild) {
    if (istSternenReiseAktiv()) stoppeSternenReise();
    waehleSternbild(payload.sternbild);
  }
  hinweisBoxZuruecksetzen();
});

Store.subscribe("tour:wechsel", (payload) => {
  if (payload && payload.sternbild) {
    waehleSternbild(payload.sternbild, true);
  }
  hinweisBoxZuruecksetzen();
});

Store.subscribe("vergleich:start", (payload) => {
  if (payload && payload.sternbild) {
    highlightSternbilderIn3D([payload.sternbild]);
    // Vergleichs-Highlight ohne Kamerafahrt
  }
  hinweisBoxZuruecksetzen();
});

Store.subscribe("vergleich:stop", () => {
  highlightSternbilderIn3D([]);
  hinweisBoxZuruecksetzen();
});

Store.subscribe(Events.SPEKTRAL_TOGGLE, (payload) => {
  aktiviereSpektralFarben(payload?.aktiv !== false);
});

Store.subscribe("ruhe:an", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    el.style.transition = "opacity 0.6s ease";
  });
  if (_fokusRetikel) entferneFokusRetikel();
});

Store.subscribe("ruhe:aus", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  });
  hinweisBoxZuruecksetzen();
});

const _raycaster = new THREE.Raycaster();
_raycaster.params.Points.threshold = 3.5;
const _klickMaus = new THREE.Vector2();
let _zeigerStart = null;

renderer.domElement.addEventListener("pointerdown", (e) => {
  holeAudioContext();
  if (e.button === 0) _zeigerStart = { x: e.clientX, y: e.clientY };
  hinweisBoxZuruecksetzen();
});

renderer.domElement.addEventListener("pointerup", (e) => {
  if (!_zeigerStart || e.button !== 0) return;
  const dist = Math.hypot(e.clientX - _zeigerStart.x, e.clientY - _zeigerStart.y);
  _zeigerStart = null;
  if (dist > 6) return;

  _klickMaus.x = (e.clientX / window.innerWidth) * 2 - 1;
  _klickMaus.y = -(e.clientY / window.innerHeight) * 2 + 1;
  _raycaster.setFromCamera(_klickMaus, kamera);
  const treffer = _raycaster.intersectObject(sternMesh);
  for (const punkt of treffer) {
    const sb = _sternZuSternbild.get(punkt.index);
    if (sb) {
      Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
      break;
    }
  }
  hinweisBoxZuruecksetzen();
});

let himmelWinkel = 0;
let _letzteFrameZeit = performance.now() / 1000;
// Initiale Hinweis-Box anzeigen
hinweisBoxZuruecksetzen();

los(() => {
  if (renderer.domElement.clientWidth !== window.innerWidth || renderer.domElement.clientHeight !== window.innerHeight) {
    window.dispatchEvent(new Event("resize"));
  }
  const jetzt = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0.001, jetzt - _letzteFrameZeit));
  _letzteFrameZeit = jetzt;

  // Kamera NaN-Schutz & Wiederherstellung
  if (Number.isNaN(kamera.position.x) || Number.isNaN(kamera.position.y) || Number.isNaN(kamera.position.z)) {
    kamera.position.set(0, 22, 118);
    steuerZiel.set(0, 0, 0);
  }

  himmelWinkel += 0.00025;
  rotiereHimmel(sternMesh, himmelWinkel);
  rotiereHimmel(sternbildLinienGruppe, himmelWinkel);
  if (himmelsRinge) rotiereHimmel(himmelsRinge, himmelWinkel);

  aktualisiereKameraAnimation();
  aktualisiereTouchGesten(dt);
  aktualisiereLinienWachstum(dt);
  aktualisiereAtmosphaere(kamera, dt);
  aktualisiereHimmelHighlight();
  aktualisiereSternenstaub(kamera);
  aktualisiereSternschnuppen(sternSchnuppen, dt);
  aktualisiereDeepSpaceNebel(kamera, mausOffset, dt);
  aktualisiereHimmelsKompass(kamera);
  aktualisiereSternenReise();
  aktualisiereFokusRetikel(dt);
});