// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x040a1c);
import {
  erzeugeSternenfeld,
  setzeSternMeshRef,
  setzeSternbilderDaten,
  gibSternPositionen,
  highlightSternbilderIn3D,
  aktualisiereHimmelHighlight,
  rotiereHimmel,
  erzeugeSternenstaub,
  aktualisiereSternenstaub,
  erzeugeSternschnuppen,
  aktualisiereSternschnuppen
} from "./himmel.js";
import {
  aktiviereSternFunkeln,
  verfeinereClusterLeuchten,
  konfiguriereBloomUniforms,
  konfiguriereSternLOD,
  aktiviereSpektralFarben,
  justiereClusterHalo,
  aktualisiereAtmosphaere,
  justiereSternbildLichtstreuung
} from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise, istSternenReiseAktiv, stoppeSternenReise } from "./sternenReise.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, starteLinienWachstum, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";

kamera.position.set(0, 22, 118);
kamera.lookAt(0, 0, 0);
const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

konfiguriereSternLOD({ nahDistanz: 12.0, fernDistanz: 300.0, minOpazitaet: 0.65 });

const sternMesh = erzeugeSternenfeld(szene, 1800);
sternMesh.frustumCulled = false;
erzeugeSternenstaub(szene, 360);
const sternSchnuppen = erzeugeSternschnuppen(szene);

aktiviereSternFunkeln(sternMesh);
aktiviereSpektralFarben(true);
konfiguriereBloomUniforms({ bloomSchwelle: 0.78, leuchtStaerke: 2.05 });
justiereClusterHalo({ weichheit: 0.45, kernKontrast: 1.95 });

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

// Kamera-Animationsstate
let kameraAnim = null;
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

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
  // Äußerer Ring
  const aussenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    aussenPunkte.push(new THREE.Vector3(Math.cos(w) * radius, Math.sin(w) * radius, 0));
  }
  const aussenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(aussenPunkte), mat);
  gruppe.add(aussenRing);

  // Innerer Ring (etwas kleiner)
  const innenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    innenPunkte.push(new THREE.Vector3(Math.cos(w) * radius * 0.72, Math.sin(w) * radius * 0.72, 0));
  }
  const innenRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(innenPunkte), mat.clone());
  gruppe.add(innenRing);

  // Vier Markierungspunkte (N/S/O/W)
  const markMat = new THREE.LineBasicMaterial({
    color: farbe,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const marken = new THREE.Group();
  for (let m = 0; m < 4; m++) {
    const w = (m / 4) * Math.PI * 2;
    const r = radius * 1.05;
    const punkte = [
      new THREE.Vector3(Math.cos(w) * r * 0.9, Math.sin(w) * r * 0.9, 0),
      new THREE.Vector3(Math.cos(w) * r * 1.15, Math.sin(w) * r * 1.15, 0)
    ];
    const linie = new THREE.Line(new THREE.BufferGeometry().setFromPoints(punkte), markMat.clone());
    marken.add(linie);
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
  // Positioniere auf Sternbild-Zentrum (in Weltkoordinaten mit Rotation)
  const rotY = sternbildLinienGruppe ? sternbildLinienGruppe.rotation.y : 0;
  const zentrumWelt = berechneSternbildZentrum(sternbild).clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  _fokusRetikel.position.copy(zentrumWelt);
  // Initiale Billboard-Ausrichtung
  _fokusRetikel.quaternion.copy(kamera.quaternion);
  szene.add(_fokusRetikel);
  _retikelSternbild = sternbild;
  _retikelWinkel = 0;

  // Einblenden mit Animation
  const mats = [
    _fokusRetikel.userData.aussenRing.material,
    _fokusRetikel.userData.innenRing.material,
    ..._fokusRetikel.userData.marken.children.map(m => m.material)
  ];
  mats.forEach(mat => { mat.opacity = 0; });
  _retikelEinblendStart = performance.now() / 1000;
  // Initiale Billboard-Ausrichtung sofort setzen
  _fokusRetikel.quaternion.copy(kamera.quaternion);
}

let _retikelEinblendStart = 0;
const _retikelEinblendDauer = 0.6;

function aktualisiereFokusRetikel(dt) {
  if (!_fokusRetikel || !_retikelSternbild) return;

  const jetzt = performance.now() / 1000;

  // Einblend-Animation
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

  // Quaternion-Copy Kamera-Billboard & View-Raum Rotation/Pulsieren
  _retikelWinkel += dt * 0.35;
  if (kamera) {
    _fokusRetikel.quaternion.copy(kamera.quaternion);
    _fokusRetikel.rotateZ(_retikelWinkel * 0.5);
  } else {
    _fokusRetikel.rotation.z = _retikelWinkel * 0.5;
  }

  const puls = 1 + Math.sin(jetzt * 2.2) * 0.06;
  const basisR = _fokusRetikel.userData.basisRadius;
  _fokusRetikel.userData.aussenRing.scale.setScalar(puls);
  _fokusRetikel.userData.innenRing.scale.setScalar(puls * 0.92);
  _fokusRetikel.userData.marken.scale.setScalar(puls);

  // Retikel folgt der Himmelsrotation (mitdrehen mit Sternbild-Gruppe)
  if (sternbildLinienGruppe) {
    const rotY = sternbildLinienGruppe.rotation.y;
    const zentrumWelt = berechneSternbildZentrum(_retikelSternbild).clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    _fokusRetikel.position.lerp(zentrumWelt, 0.1);
    // Sauberes Billboarding: Quaternion der Kamera kopieren, dann lokale Z-Rotation (View-Achse) für Animation
    _fokusRetikel.quaternion.copy(kamera.quaternion);
    _fokusRetikel.rotateZ(_retikelWinkel * 0.5);
  }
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
setzeSternbilderDaten(STERNBILDER);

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

function waehleSternbild(sternbild) {
  if (!sternbild) return;
  highlightSternbilderIn3D([sternbild]);
  for (const [name, linien] of _linienProSternbild.entries()) {
    const basis = linien.userData.basisOpazitaet || 0.42;
    const istZiel = name === sternbild.name;
    linien.material.opacity = istZiel ? 0.95 : basis * 0.25;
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
}

let katalogEl = document.getElementById("katalogContainer");
if (!katalogEl) {
  katalogEl = document.createElement("div");
  katalogEl.id = "katalogContainer";
  document.body.appendChild(katalogEl);
}
Object.assign(katalogEl.style, {
  position: "fixed",
  top: "14px",
  left: "14px",
  width: "212px",
  zIndex: "900"
});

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
    waehleSternbild(payload.sternbild);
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

  himmelWinkel += 0.00025;
  rotiereHimmel(sternMesh, himmelWinkel);
  rotiereHimmel(sternbildLinienGruppe, himmelWinkel);
  if (himmelsRinge) rotiereHimmel(himmelsRinge, himmelWinkel);

  aktualisiereKameraAnimation();
  aktualisiereLinienWachstum(dt);
  aktualisiereAtmosphaere();
  aktualisiereHimmelHighlight();
  aktualisiereSternenstaub(kamera);
  aktualisiereSternschnuppen(sternSchnuppen, dt);
  aktualisiereHimmelsKompass(kamera);
  aktualisiereSternenReise();
  aktualisiereFokusRetikel(dt);
});