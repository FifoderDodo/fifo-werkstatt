// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x030714);

// Himmelsdom-Innenansicht: Kamera leicht versetzt vom Zentrum, damit steuerung() gültige Winkel berechnet
kamera.position.set(0, 2, 24);
kamera.lookAt(0, 0, 0);
kamera.near = 0.1;
kamera.far = 500;
kamera.updateProjectionMatrix();

// Himmels-Rotations-Gruppe (ganzer Sternenhimmel dreht sich um Beobachter)
const himmelRotation = new THREE.Group();
himmelRotation.name = "HimmelRotation";
szene.add(himmelRotation);

import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, aktualisiereHimmelHighlight, erzeugeSternenstaub, aktualisiereSternenstaub, erzeugeSternschnuppen, aktualisiereSternschnuppen, erzeugeDeepSpaceNebel, aktualisiereDeepSpaceNebel, aktualisiereHimmel } from "./himmel.js";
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
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js";
import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip, initialisiereAtlasExport } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung, gibKamera, gibSteuerZiel } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";
import { initialisiereSektorHighlights, erzeugeIAUGrenzen } from "./himmel.js";

window.__himmelsSzene = szene;
window.__himmelsKamera = kamera;
window.sternenSlerp = function(v1, v2, t) {
  const a = new THREE.Vector3(v1.x, v1.y, v1.z).normalize();
  const b = new THREE.Vector3(v2.x, v2.y, v2.z).normalize();
  const dot = Math.max(-1, Math.min(1, a.dot(b)));
  const omega = Math.acos(dot);
  if (omega < 0.0001) return a.clone().lerp(b, t).normalize();
  const sinOmega = Math.sin(omega);
  return a.multiplyScalar(Math.sin((1 - t) * omega) / sinOmega).add(b.multiplyScalar(Math.sin(t * omega) / sinOmega)).normalize();
};
new MutationObserver(() => {
  document.querySelectorAll("canvas").forEach((c) => { if (c !== renderer.domElement) c.remove(); });
}).observe(document.body, { childList: true });

// AmbientLight zur Aufhellung der Szene
const ambLight = new THREE.AmbientLight(0x404040, 2.0);
szene.add(ambLight);

// DirectionalLight für kräftigere Farben auf Nebel/Partikeln
const dirLight = new THREE.DirectionalLight(0x88aaff, 0.6);
dirLight.position.set(100, 200, 100);
szene.add(dirLight);

// Steuerziel im Zentrum (0,0,0) – Kamera leicht nach hinten versetzt für Überblick
const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

// Sterne visuell akzentuieren
konfiguriereSternLOD({ nahDistanz: 1.0, fernDistanz: 500.0, minOpazitaet: 1.0 });
konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.88 });

const sternMesh = erzeugeSternenfeld(szene, 5000);
sternMesh.frustumCulled = false;
sternMesh.visible = true;
himmelRotation.add(sternMesh);
erzeugeSternenstaub(himmelRotation, 1000);
erzeugeDeepSpaceNebel(himmelRotation);
erzeugeSternschnuppen(himmelRotation);

let mausOffset = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  mausOffset.x = (e.clientX / window.innerWidth) * 2 - 1;
  mausOffset.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

aktiviereSternFunkeln(sternMesh);
aktiviereSpektralFarben(true);

// M162: Optimierung der Punkt-Brillanz für verschiedene Display-Typen (DPR & Kontrast-Modus)
function aktualisiereDisplayBrillanz(kontrastHoch = false) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const dprFaktor = dpr > 1.5 ? 1.25 : 1.0;
  konfiguriereBloomUniforms({ bloomSchwelle: kontrastHoch ? 0.22 : 0.34, leuchtStaerke: (kontrastHoch ? 2.35 : 1.65) * dprFaktor });
  konfiguriereSternLOD({ nahDistanz: kontrastHoch ? 12.0 : 14.0, fernDistanz: kontrastHoch ? 440.0 : 380.0, minOpazitaet: kontrastHoch ? 0.98 : 0.88 });
  justiereClusterHalo({ weichheit: kontrastHoch ? 0.52 : 0.62, kernKontrast: kontrastHoch ? 1.65 : 1.38 });
}
aktualisiereDisplayBrillanz(Store.get("ansicht.kontrastHoch") || false);
Store.subscribe("ansicht:kontrast", (p) => aktualisiereDisplayBrillanz(Boolean(p?.aktiv)));

// M160-3: Dynamischer Meteor-Schauer & Kosmische Perturbationen mit Partikelstaub
const _meteorGruppe = new THREE.Group();
_meteorGruppe.name = "DynamischerMeteorSchauer";
szene.add(_meteorGruppe);

const MAX_METEORE = 7;
const _meteore = [];
const _meteorMat = new THREE.LineBasicMaterial({ color: 0xffe899, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
for (let i = 0; i < MAX_METEORE; i++) {
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const linie = new THREE.Line(geo, _meteorMat.clone());
  linie.visible = false;
  _meteorGruppe.add(linie);
  _meteore.push({
    linie,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    schweif: new THREE.Vector3(),
    dauer: 0,
    maxDauer: 1.2,
    aktiv: false,
    warte: 1.0 + Math.random() * 4.0
  });
}

// Physik-Partikelstaub für verglühende Meteorköpfe (sanft ausgeblendet)
const MAX_METEOR_STAUB = 90;
const _mStaubPos = new Float32Array(MAX_METEOR_STAUB * 3);
const _mStaubVel = [];
const _mStaubLeben = new Float32Array(MAX_METEOR_STAUB);
for (let i = 0; i < MAX_METEOR_STAUB; i++) {
  _mStaubVel.push(new THREE.Vector3());
  _mStaubPos[i * 3] = 99999.0;
  _mStaubPos[i * 3 + 1] = 99999.0;
  _mStaubPos[i * 3 + 2] = 99999.0;
}
const _mStaubGeo = new THREE.BufferGeometry();
_mStaubGeo.setAttribute("position", new THREE.BufferAttribute(_mStaubPos, 3));
const _mStaubMat = new THREE.ShaderMaterial({
  uniforms: {
    uFarbe: { value: new THREE.Color(0xa2dcff) }
  },
  vertexShader: `
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = clamp(140.0 / max(1.0, -mv.z), 1.5, 6.0);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    uniform vec3 uFarbe;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      if (d > 1.0) discard;
      float a = exp(-d * d * 4.0) * (1.0 - d);
      gl_FragColor = vec4(uFarbe, a * 0.75);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const _mStaubMesh = new THREE.Points(_mStaubGeo, _mStaubMat);
_meteorGruppe.add(_mStaubMesh);

let _staubZeiger = 0;
function stoesseMeteorStaub(x, y, z, baseVel) {
  const i = _staubZeiger;
  _mStaubPos[i * 3] = x; _mStaubPos[i * 3 + 1] = y; _mStaubPos[i * 3 + 2] = z;
  _mStaubVel[i].copy(baseVel).multiplyScalar(0.18).add(new THREE.Vector3((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4));
  _mStaubLeben[i] = 1.0;
  _staubZeiger = (_staubZeiger + 1) % MAX_METEOR_STAUB;
}

function spieleMeteorResonanz(pos) {
  try {
    const ctx = window.__audioCtx || (typeof sicherAudioCtx === 'function' ? sicherAudioCtx() : null);
    if (!ctx || ctx.state === 'suspended') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.positionX.setTargetAtTime(pos.x * 0.1, ctx.currentTime, 0.05);
    panner.positionZ.setTargetAtTime(pos.z * 0.1, ctx.currentTime, 0.05);
    osc.type = 'sine';
    const basisFreq = 740 + Math.random() * 200;
    osc.frequency.setValueAtTime(basisFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.72);
    gain.gain.setValueAtTime(0.0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.72);
    osc.connect(gain).connect(panner).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.8);
  } catch (e) {}
}

function starteMeteor(m) {
  const theta = (Math.random() - 0.5) * 1.2;
  m.pos.set((Math.random() - 0.5) * 80, 70 + Math.random() * 20, (Math.random() - 0.5) * 80);
  const zielDir = new THREE.Vector3(-m.pos.x * 0.5, -60, -m.pos.z * 0.5).normalize();
  const speed = 120.0 + Math.random() * 60.0;
  m.vel.copy(zielDir).multiplyScalar(speed);
  m.schweif.copy(m.pos);
  m.dauer = 0;
  m.maxDauer = 0.6 + Math.random() * 0.5;
  m.aktiv = true;
  m.linie.visible = true;
  m.linie.material.opacity = 0.9;
  m.linie.material.color.setHSL(0.55 + Math.random() * 0.1, 0.8, 0.7);
  spieleMeteorResonanz(m.pos);
}

function aktualisiereMeteorSchauer(dt) {
  const zeit = performance.now() * 0.001;
  _meteore.forEach((m, idx) => {
    if (!m.aktiv) {
      m.warte -= dt;
      if (m.warte <= 0) starteMeteor(m);
      return;
    }
    m.dauer += dt;
    const f = m.dauer / m.maxDauer;
    if (f >= 1.0) {
      m.aktiv = false;
      m.linie.visible = false;
      m.warte = 2.2 + Math.random() * 5.0;
      return;
    }
    // Kosmische Perturbationen (Gravitationswellen & magnetische Turbulenz)
    const pert = new THREE.Vector3(
      Math.sin(zeit * 4.2 + idx * 1.5) * 12.0,
      Math.cos(zeit * 3.6 + idx * 2.1) * 8.0,
      Math.sin(zeit * 5.0 + idx) * 12.0
    );
    m.vel.addScaledVector(pert, dt);
    m.schweif.lerp(m.pos, 0.42);
    m.pos.addScaledVector(m.vel, dt);

    const posAttr = m.linie.geometry.attributes.position;
    posAttr.setXYZ(0, m.pos.x, m.pos.y, m.pos.z);
    posAttr.setXYZ(1, m.schweif.x, m.schweif.y, m.schweif.z);
    posAttr.needsUpdate = true;
    m.linie.material.opacity = Math.sin(f * Math.PI) * 0.95;

    if (Math.random() < 0.68) stoesseMeteorStaub(m.pos.x, m.pos.y, m.pos.z, m.vel);
  });

  for (let i = 0; i < MAX_METEOR_STAUB; i++) {
    const idx3 = i * 3;
    if (_mStaubLeben[i] <= 0) {
      _mStaubPos[idx3] = 99999.0;
      _mStaubPos[idx3 + 1] = 99999.0;
      _mStaubPos[idx3 + 2] = 99999.0;
      continue;
    }
    _mStaubLeben[i] -= dt * 1.25;
    _mStaubPos[idx3] += _mStaubVel[i].x * dt;
    _mStaubPos[idx3 + 1] += _mStaubVel[i].y * dt;
    _mStaubPos[idx3 + 2] += _mStaubVel[i].z * dt;
  }
  _mStaubGeo.attributes.position.needsUpdate = true;
}

// Galaktische Kern-Dynamik & Resonanzringe (M121-4)
const _galaktischerKern = new THREE.Group();
_galaktischerKern.position.set(0, 16, -42);
_galaktischerKern.rotation.x = 0.45;
const _resonanzRinge = [];
const ringFarben = [0x3258a8, 0x4f3ea0, 0x247498];
[12, 19, 27].forEach((radius, i) => {
  const pts = [];
  for (let s = 0; s <= 64; s++) {
    const th = (s / 64) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(th) * radius, Math.sin(th) * radius * 0.72, 0));
  }
  const mat = new THREE.LineBasicMaterial({ color: ringFarben[i], transparent: true, opacity: 0.14 - i * 0.02, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
  ring.userData = { basisOpazitaet: mat.opacity, phase: i * 1.3 };
  _resonanzRinge.push(ring);
  _galaktischerKern.add(ring);
});
const kernHalo = new THREE.Mesh(new THREE.RingGeometry(1.5, 9.5, 32), new THREE.MeshBasicMaterial({ color: 0x284488, transparent: true, opacity: 0.07, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
_galaktischerKern.add(kernHalo);
szene.add(_galaktischerKern);

let _kernZeit = 0;
function aktualisiereGalaktischerKern(dt) {
  _kernZeit += dt;
  const audioWert = gibAudioResonanz();
  const resonanz = audioWert !== null ? audioWert : (Math.sin(_kernZeit * 1.4) * 0.5 + 0.5) * 0.35;
  _galaktischerKern.scale.setScalar(1.0 + resonanz * 0.06);
  _galaktischerKern.rotation.z += dt * 0.015;
  _resonanzRinge.forEach((ring, idx) => {
    ring.rotation.z += dt * (idx % 2 === 0 ? 0.015 : -0.012);
    const ringPuls = Math.sin(_kernZeit * 1.6 + ring.userData.phase) * 0.5 + 0.5;
    ring.scale.setScalar(1.0 + (ringPuls * 0.02 + resonanz * 0.028) * (1.0 + idx * 0.16));
    ring.material.opacity = Math.min(0.85, (ring.userData.basisOpazitaet || 0.15) * (0.8 + (resonanz * 0.5 + ringPuls * 0.35) * 0.5));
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
initialisiereSternenLabels(himmelRotation);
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

// M172: Atlas-Export-Buttons initialisieren
initialisiereAtlasExport(STERNBILDER, renderer, szene, kamera, _sternZuSternbild);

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

// Sicherstellen, dass die Kamera nicht direkt bei Start NaN-Werte bekommt
if (Number.isNaN(kamera.position.x)) {
    kamera.position.set(0, 0, 0);
    kamera.lookAt(0, 0, -1);
}

// An Store-Fokus koppeln
try {
  Store.on(Events.FOKUS_WECHSEL, (sternbild) => {
    if (sternbild && sternbild.name && typeof zeigePfadFuerSternbild !== 'undefined') {
      zeigePfadFuerSternbild(sternbild.name);
    }
  });
} catch (_) {}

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

let _letzteFrameZeit = performance.now() / 1000;
Store.hydriere();
hinweisBoxZuruecksetzen();

los((dt) => {
  window.__himmelsSzene = szene;
  window.__himmelsKamera = kamera;
  const cam = kamera;
  const jetzt = performance.now() / 1000;
  const dtSafe = Math.min(0.05, Math.max(0.001, dt || (jetzt - _letzteFrameZeit)));
  _letzteFrameZeit = jetzt;

  // Safety: Ensure star mesh is in scene and visible
  if (sternMesh && sternMesh.parent !== himmelRotation) {
    himmelRotation.add(sternMesh);
  }
  if (sternMesh) sternMesh.visible = true;

  aktualisiereHimmelsMechanik(cam, dtSafe, jetzt);
  
  // Explicit clear color to avoid black frame
  renderer.setClearColor(0x030714, 1);
  renderer.render(szene, cam);
});

/**
 * Optimierte Subsystem-Delegation (M150-3)
 * Reduziert die main.js Loop-Komplexität durch logische Kapselung.
 */
function aktualisiereHimmelsMechanik(cam, dt, jetzt) {
  const zeitBasis = Store.get("zeit.ephemeridenOffset") || 0;
  const himmelWinkel = zeitBasis + (jetzt * 0.0000727 * (Store.get("zeit.speed") || 1));
  himmelRotation.rotation.y = himmelWinkel;

  const _haloPuls = Math.sin(jetzt * 0.58) * 0.025;
  justiereClusterHalo({ 
    weichheit: 0.66 + _haloPuls, 
    kernKontrast: 1.32 - _haloPuls * 0.6 
  });

  aktualisiereKameraSteuerung(dt);
  aktualisiereHimmelsKompass(cam);
  aktualisiereSektorRadar(cam, himmelWinkel);
  aktualisiereSternenLabels(cam);
  aktualisiereAtmosphaere(cam, dt);
  aktualisiereHimmel(cam, mausOffset, dt);
  aktualisiereHimmelHighlight(dt);
  aktualisiereLinienWachstum(dt);
  aktualisiereGalaktischerKern(dt);
  aktualisiereMeteorSchauer(dt);
  if (typeof aktualisierePulsarSignale === 'function') aktualisierePulsarSignale(dt, jetzt);
}

function aktualisierePulsarSignale(dt, jetzt) {
  // Stub für zukünftige Pulsar-Visualisierung
}