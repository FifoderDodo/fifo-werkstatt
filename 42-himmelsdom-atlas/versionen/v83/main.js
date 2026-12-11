// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x040a1c);
renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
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
import { initialisiereKatalog } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise, istSternenReiseAktiv, stoppeSternenReise } from "./sternenReise.js";
import { STERNBILDER } from "./katalogDaten.js";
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

// Sternbilder auf eigene, kompakte Himmelssektoren verteilen (verhindert Linien-Chaos über den ganzen Himmel)
function gruppiereSternbilderLokal(sternbilder, positionen, mesh) {
  if (!positionen || !mesh || !mesh.geometry) return;
  const posAttr = mesh.geometry.attributes.position;
  const colAttr = mesh.geometry.attributes.color;
  const belegt = new Set();
  let ersatzIdx = 500;
  const N = sternbilder.length;

  for (let i = 0; i < N; i++) {
    const sb = sternbilder[i];
    if (!sb.indices) continue;

    const y = 0.88 - (i / Math.max(1, N - 1)) * 1.76;
    const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
    const phi = i * 2.399963229728653;
    const normal = new THREE.Vector3(Math.cos(phi) * rXZ, y, Math.sin(phi) * rXZ).normalize();
    const schaleRadius = 58 + (i % 5) * 2.0;
    const zentrum = normal.clone().multiplyScalar(schaleRadius);

    const ref = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tangent = new THREE.Vector3().crossVectors(normal, ref).normalize();
    const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

    const ummap = new Map();
    for (const paar of sb.indices) {
      for (let k = 0; k < 2; k++) {
        const alt = paar[k];
        if (!ummap.has(alt)) {
          let neu = alt;
          if (belegt.has(neu)) {
            while (belegt.has(ersatzIdx) && ersatzIdx < positionen.length - 1) ersatzIdx++;
            neu = ersatzIdx;
          }
          belegt.add(neu);
          ummap.set(alt, neu);
        }
        paar[k] = ummap.get(alt);
      }
    }

    const sbFarbe = new THREE.Color(sb.farbe || 0x88bbff).lerp(new THREE.Color(0xffffff), 0.48);
    const sterne = [...ummap.values()];
    sterne.forEach((idx, sIdx) => {
      const winkel = (sIdx / Math.max(1, sterne.length)) * Math.PI * 2 + (i % 5) * 0.4;
      const radius = 2.8 + ((sIdx * 17 + i * 7) % 10) * 0.55;
      const p = zentrum.clone()
        .addScaledVector(tangent, Math.cos(winkel) * radius)
        .addScaledVector(bitangent, Math.sin(winkel) * radius);
      positionen[idx].copy(p);
      posAttr.setXYZ(idx, p.x, p.y, p.z);
      if (colAttr) colAttr.setXYZ(idx, sbFarbe.r, sbFarbe.g, sbFarbe.b);
    });
  }
  posAttr.needsUpdate = true;
  if (colAttr) colAttr.needsUpdate = true;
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

let _linienWachstum = null;

function stelleLinienVollWiederHer(linien) {
  const ziel = linien?.userData?.zielPunkte;
  if (!ziel) return;
  const posAttr = linien.geometry.attributes.position;
  posAttr.array.set(ziel);
  posAttr.needsUpdate = true;
}

function starteLinienWachstum(linien) {
  if (!linien?.userData?.zielPunkte) return;
  if (_linienWachstum && _linienWachstum.linien !== linien) {
    stelleLinienVollWiederHer(_linienWachstum.linien);
  }
  const ziel = linien.userData.zielPunkte;
  const anzahl = linien.userData.anzahlSegmente;
  const posAttr = linien.geometry.attributes.position;
  const arr = posAttr.array;
  for (let s = 0; s < anzahl; s++) {
    const b = s * 6;
    arr[b] = arr[b + 3] = ziel[b];
    arr[b + 1] = arr[b + 4] = ziel[b + 1];
    arr[b + 2] = arr[b + 5] = ziel[b + 2];
  }
  posAttr.needsUpdate = true;
  _linienWachstum = { linien, fortschritt: 0, dauer: 0.85 };
}

function aktualisiereLinienWachstum(dt) {
  if (!_linienWachstum) return;
  _linienWachstum.fortschritt = Math.min(1, _linienWachstum.fortschritt + dt / _linienWachstum.dauer);
  const eased = easeInOutCubic(_linienWachstum.fortschritt);
  const { linien } = _linienWachstum;
  const ziel = linien.userData.zielPunkte;
  const anzahl = linien.userData.anzahlSegmente;
  const posAttr = linien.geometry.attributes.position;
  const arr = posAttr.array;
  const gesamt = eased * anzahl;

  for (let s = 0; s < anzahl; s++) {
    const t = Math.max(0, Math.min(1, gesamt - s));
    const b = s * 6;
    arr[b] = ziel[b];
    arr[b + 1] = ziel[b + 1];
    arr[b + 2] = ziel[b + 2];
    arr[b + 3] = ziel[b] + (ziel[b + 3] - ziel[b]) * t;
    arr[b + 4] = ziel[b + 1] + (ziel[b + 4] - ziel[b + 1]) * t;
    arr[b + 5] = ziel[b + 2] + (ziel[b + 5] - ziel[b + 2]) * t;
  }
  posAttr.needsUpdate = true;
  if (_linienWachstum.fortschritt >= 1) _linienWachstum = null;
}

// Sternbild-Verbindungslinien aus Katalogdaten erzeugen
function erzeugeSternbildLinien(sternbilder, positionen) {
  const gruppe = new THREE.Group();
  gruppe.name = "SternbildLinien";

  sternbilder.forEach((sb, idx) => {
    if (!sb.indices || !positionen) return;
    const punkte = [];
    for (const [a, b] of sb.indices) {
      const pA = positionen[a];
      const pB = positionen[b];
      if (pA && pB) punkte.push(pA, pB);
    }
    if (punkte.length === 0) return;
    const geo = new THREE.BufferGeometry().setFromPoints(punkte);
    const basisOpazitaet = idx < 12 ? 0.35 : (idx % 3 === 0 ? 0.28 : 0.22);
    const linienFarbe = new THREE.Color(sb.farbe || 0x66aaff).lerp(new THREE.Color(0xdbeaff), 0.52);
    const mat = new THREE.LineBasicMaterial({
      color: linienFarbe,
      transparent: true,
      opacity: basisOpazitaet,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const linien = new THREE.LineSegments(geo, mat);
    linien.userData.basisOpazitaet = basisOpazitaet;
    linien.userData.zielPunkte = new Float32Array(geo.attributes.position.array);
    linien.userData.anzahlSegmente = punkte.length / 2;
    _linienProSternbild.set(sb.name, linien);
    gruppe.add(linien);
  });

  szene.add(gruppe);
  return gruppe;
}

const sternbildLinienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen);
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
  const { weltZentrum, kameraEnde } = berechneFokusDaten(sternbild, zentrum);
  starteKameraAnimation(weltZentrum, kameraEnde);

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

// Globale Steuerung für Ruhe-Modus
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "h") {
    const aktuell = Store.get("ruhe.aktiv") || false;
    Store.set("ruhe.aktiv", !aktuell);
    Store.emit(!aktuell ? "ruhe:an" : "ruhe:aus");
  }
});

// Store-Event-Subscriptions für Kamera-Fokus & Modi
Store.subscribe("fokus:wechsel", (payload) => {
  if (payload && payload.sternbild) {
    if (istSternenReiseAktiv()) stoppeSternenReise();
    waehleSternbild(payload.sternbild);
  }
});

Store.subscribe("tour:wechsel", (payload) => {
  if (payload && payload.sternbild) {
    waehleSternbild(payload.sternbild);
  }
});

Store.subscribe("vergleich:start", (payload) => {
  if (payload && payload.sternbild) {
    highlightSternbilderIn3D([payload.sternbild]);
    // Vergleichs-Highlight ohne Kamerafahrt
  }
});

Store.subscribe("vergleich:stop", () => {
  highlightSternbilderIn3D([]);
});

Store.subscribe("ruhe:an", () => {
  document.querySelectorAll(".hud-glas, .hinweis-box, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    el.style.transition = "opacity 0.6s ease";
  });
});

Store.subscribe("ruhe:aus", () => {
  document.querySelectorAll(".hud-glas, .hinweis-box, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  });
});

const _raycaster = new THREE.Raycaster();
_raycaster.params.Points.threshold = 3.5;
const _klickMaus = new THREE.Vector2();
let _zeigerStart = null;

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button === 0) _zeigerStart = { x: e.clientX, y: e.clientY };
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
});

let himmelWinkel = 0;
let _letzteFrameZeit = performance.now() / 1000;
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
});