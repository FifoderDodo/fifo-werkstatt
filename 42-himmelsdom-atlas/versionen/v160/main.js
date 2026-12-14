// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x02050a);
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, highlightSternbilderIn3D, aktualisiereHimmelHighlight, erzeugeSternenstaub, aktualisiereSternenstaub, erzeugeSternschnuppen, aktualisiereSternschnuppen, erzeugeDeepSpaceNebel, aktualisiereDeepSpaceNebel, aktualisiereHimmel } from "./himmel.js";
import {
  aktiviereSternFunkeln,
  verfeinereClusterLeuchten,
  konfiguriereBloomUniforms,
  konfiguriereSternLOD,
  konfiguriereTemporalStabilitaet,
  aktiviereSpektralFarben,
  justiereClusterHalo,
  aktualisiereAtmosphaere
} from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar } from "./himmelsKompass.js";
import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung, gibKamera, gibSteuerZiel } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";
import { initialisiereSektorHighlights } from "./himmel.js";

window.__himmelsSzene = szene;
kamera.position.set(0, 6, 142);
window.__himmelsKamera = kamera;
const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

// Zentrales Himmels-Karussell für alle rotierenden Elemente (M150-3)
const himmelRotation = new THREE.Group();
himmelRotation.name = "HimmelRotation";
szene.add(himmelRotation);

// Sterne visuell akzentuieren: klare Präsenz ohne Verwaschung oder Pixel-Rauschen
konfiguriereSternLOD({ nahDistanz: 8.0, fernDistanz: 380.0, minOpazitaet: 0.82 });
konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.88 });

const sternMesh = erzeugeSternenfeld(szene, 1800);
sternMesh.frustumCulled = false;
himmelRotation.add(sternMesh);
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
konfiguriereBloomUniforms({ bloomSchwelle: 0.32, leuchtStaerke: 2.15 });
justiereClusterHalo({ weichheit: 0.68, kernKontrast: 1.32 });

// Galaktische Kern-Dynamik & Resonanzringe (M121-4)
const _galaktischerKern = new THREE.Group();
_galaktischerKern.position.set(0, 16, -42);
// Sicherer Euler-Transfer mit Fallback gegen setFromEuler-Fehler
const _zielRotation = new THREE.Euler(0.45, 0, 0);
if (_galaktischerKern.rotation.copy) {
  _galaktischerKern.rotation.copy(_zielRotation);
} else {
  _galaktischerKern.rotation.x = 0.45;
}

const _resonanzRinge = [];
const ringFarben = [0x3258a8, 0x4f3ea0, 0x247498];
const ringRadien = [12, 19, 27];

ringRadien.forEach((radius, i) => {
  const segmente = 64;
  const punkte = [];
  for (let s = 0; s <= segmente; s++) {
    const theta = (s / segmente) * Math.PI * 2;
    punkte.push(new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius * 0.72, 0));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(punkte);
  const mat = new THREE.LineBasicMaterial({
    color: ringFarben[i],
    transparent: true,
    opacity: 0.14 - i * 0.02,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ring = new THREE.LineLoop(geo, mat);
  ring.userData = { basisOpazitaet: mat.opacity, phase: i * 1.3 };
  _resonanzRinge.push(ring);
  _galaktischerKern.add(ring);
});

const kernHaloGeo = new THREE.RingGeometry(1.5, 9.5, 32);
const kernHaloMat = new THREE.MeshBasicMaterial({
  color: 0x284488,
  transparent: true,
  opacity: 0.07,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const kernHalo = new THREE.Mesh(kernHaloGeo, kernHaloMat);
_galaktischerKern.add(kernHalo);
szene.add(_galaktischerKern);

let _kernZeit = 0;
function aktualisiereGalaktischerKern(dt) {
  _kernZeit += dt;
  const audioWert = gibAudioResonanz();
  const resonanz = audioWert !== null ? audioWert : (Math.sin(_kernZeit * 1.4) * 0.5 + 0.5) * 0.35;
  const puls = 1.0 + resonanz * 0.06;
  _galaktischerKern.scale.set(puls, puls, puls);
  _galaktischerKern.rotation.z += dt * 0.015;

  _resonanzRinge.forEach((ring, idx) => {
    ring.rotation.z += dt * (idx % 2 === 0 ? 0.015 : -0.012);
    ring.rotation.x = Math.sin(_kernZeit * 0.32 + idx * 1.25) * 0.038;
    ring.rotation.y = Math.cos(_kernZeit * 0.26 + idx * 0.95) * 0.030;
    const ringPuls = Math.sin(_kernZeit * 1.6 + ring.userData.phase) * 0.5 + 0.5;
    const ringSkalierung = 1.0 + (ringPuls * 0.020 + resonanz * 0.028) * (1.0 + idx * 0.16);
    ring.scale.set(ringSkalierung, ringSkalierung, ringSkalierung);
    const basisOpazitaet = ring.userData.basisOpazitaet || 0.15;
    ring.material.opacity = Math.min(0.85, basisOpazitaet * (0.8 + (resonanz * 0.5 + ringPuls * 0.35) * 0.5));
    if (ring.material.color) {
      const hue = 0.58 + Math.sin(_kernZeit * 0.38 + idx * 0.75) * 0.05 + resonanz * 0.06;
      ring.material.color.setHSL(hue, 0.68, 0.58 + resonanz * 0.15);
    }
  });
  kernHalo.material.opacity = 0.05 + resonanz * 0.03;
}

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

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
himmelRotation.add(sternbildLinienGruppe);

initialisiereHimmelsKompass();
const himmelsRinge = erzeugeHimmelsRinge(szene);
himmelRotation.add(himmelsRinge);
initialisiereSektorHighlights(szene);
initialisiereSektorRadar(STERNBILDER, sternPositionen);

// M131: Ekliptik-Projektion (Sonnenbahn)
const _ekliptikGruppe = new THREE.Group();
_ekliptikGruppe.rotation.z = 23.44 * (Math.PI / 180); // Schiefe der Ekliptik
const ekPts = [];
for (let i = 0; i <= 128; i++) {
  const th = (i / 128) * Math.PI * 2;
  ekPts.push(new THREE.Vector3(Math.cos(th) * 98.5, 0, Math.sin(th) * 98.5));
}
const ekGeo = new THREE.BufferGeometry().setFromPoints(ekPts);
const ekMat = new THREE.LineBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.12, depthWrite: false });
_ekliptikGruppe.add(new THREE.Line(ekGeo, ekMat));
himmelRotation.add(_ekliptikGruppe);

initialisiereKarte();

let katalogEl = document.getElementById("katalogContainer");
if (!katalogEl) {
  katalogEl = document.createElement("div");
  katalogEl.id = "katalogContainer";
  document.body.appendChild(katalogEl);
}

// Kamera-Subsystem initialisieren
initialisiereKameraSteuerung({
  kamera,
  szene,
  renderer,
  steuerZiel,
  sternPositionen,
  linienGruppe: sternbildLinienGruppe,
  linienProSternbild: _linienProSternbild,
  sternMesh,
  sternZuSternbild: _sternZuSternbild,
  sternbilder: STERNBILDER
});

initialisiereKatalog(STERNBILDER, katalogEl);
initialisiereHoverTooltip({
  renderer,
  kamera,
  sternMesh,
  sternZuSternbild: _sternZuSternbild,
  istZiehenAktiv: () => false
});

// Hinweis-Box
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

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "h") {
    const aktuell = Store.get("ruhe.aktiv") || false;
    Store.set("ruhe.aktiv", !aktuell);
    Store.emit(!aktuell ? "ruhe:an" : "ruhe:aus");
  }
  hinweisBoxZuruecksetzen();
});

renderer.domElement.addEventListener("pointerdown", () => versteckeHinweisBox());
renderer.domElement.addEventListener("pointermove", () => versteckeHinweisBox());

Store.subscribe(Events.SPEKTRAL_TOGGLE, (payload) => {
  aktiviereSpektralFarben(payload?.aktiv !== false);
});

Store.subscribe("ruhe:an", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    el.style.transition = "opacity 0.6s ease";
  });
});

Store.subscribe("ruhe:aus", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  });
  hinweisBoxZuruecksetzen();
});

let himmelWinkel = 0;
let _letzteFrameZeit = performance.now() / 1000;
Store.hydriere();
hinweisBoxZuruecksetzen();

const aktiveKamera = gibKamera() || kamera;
const aktivesZiel = gibSteuerZiel() || steuerZiel;

los(() => {
  if (renderer.domElement.clientWidth !== window.innerWidth || renderer.domElement.clientHeight !== window.innerHeight) {
    window.dispatchEvent(new Event("resize"));
  }
  const cam = gibKamera() || aktiveKamera;
  const jetzt = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0.001, jetzt - _letzteFrameZeit));
  _letzteFrameZeit = jetzt;

  aktualisiereHimmelsMechanik(cam, dt, jetzt);
});

/**
 * Optimierte Subsystem-Delegation (M150-3)
 * Reduziert die main.js Loop-Komplexität durch logische Kapselung.
 */
function aktualisiereHimmelsMechanik(cam, dt, jetzt) {
  const zeitBasis = Store.get("zeit.ephemeridenOffset") || 0;
  // M133: siderische Rotation (0.0000727 rad/s)
  const himmelWinkel = zeitBasis + (jetzt * 0.0000727 * (Store.get("zeit.speed") || 1));
  himmelRotation.rotation.y = himmelWinkel;

  // Atmosphärischer Flow für Sternbilder & seidige Halo-Atmung
  const _haloPuls = Math.sin(jetzt * 0.58) * 0.025;
  justiereClusterHalo({ 
    weichheit: 0.66 + _haloPuls, 
    kernKontrast: 1.32 - _haloPuls * 0.6 
  });

  aktualisiereKameraSteuerung(dt);
  aktualisiereHimmelsKompass(cam);
  aktualisiereSektorRadar(cam, himmelWinkel);
  aktualisiereAtmosphaere(cam, dt);
  aktualisiereHimmel(cam, mausOffset, dt);
  aktualisiereHimmelHighlight(dt);
  aktualisiereLinienWachstum(dt);
  aktualisiereGalaktischerKern(dt);
}