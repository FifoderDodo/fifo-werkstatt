// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";
import {
  erzeugeSternenfeld,
  setzeSternMeshRef,
  setzeSternbilderDaten,
  gibSternPositionen,
  highlightSternbilderIn3D,
  aktualisiereHimmelHighlight,
  rotiereHimmel
} from "./himmel.js";
import {
  aktiviereSternFunkeln,
  verfeinereClusterLeuchten,
  konfiguriereBloomUniforms,
  konfiguriereSternLOD,
  aktiviereSpektralFarben,
  justiereClusterHalo,
  aktualisiereAtmosphaere
} from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte, zeigeInfoKarte } from "./infokarte.js";
import { initialisiereKatalog, markiereKatalogEintrag } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise, istSternenReiseAktiv, stoppeSternenReise } from "./sternenReise.js";
import { STERNBILDER } from "./katalogDaten.js";

const { szene, kamera, renderer, los } = buehne(0x050d1e);

kamera.position.set(0, 22, 112);
kamera.lookAt(0, 0, 0);
steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

konfiguriereSternLOD({ nahDistanz: 12.0, fernDistanz: 280.0, minOpazitaet: 0.45 });

const sternMesh = erzeugeSternenfeld(szene, 1600);
sternMesh.frustumCulled = false;

aktiviereSternFunkeln(sternMesh);
aktiviereSpektralFarben(true);
konfiguriereBloomUniforms({ bloomSchwelle: 1.12, leuchtStaerke: 1.32 });
justiereClusterHalo({ weichheit: 0.85, kernKontrast: 1.25 });

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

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
    const basisOpazitaet = idx < 12 ? 0.42 : (idx % 3 === 0 ? 0.34 : 0.28);
    const linienFarbe = new THREE.Color(sb.farbe || 0x66aaff).lerp(new THREE.Color(0xc8dcff), 0.32);
    const mat = new THREE.LineBasicMaterial({
      color: linienFarbe,
      transparent: true,
      opacity: basisOpazitaet,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const linien = new THREE.LineSegments(geo, mat);
    linien.userData.basisOpazitaet = basisOpazitaet;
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
  zeigeInfoKarte(sternbild);
  markiereKatalogEintrag(sternbild);
  highlightSternbilderIn3D([sternbild]);
  for (const [name, linien] of _linienProSternbild.entries()) {
    const basis = linien.userData.basisOpazitaet || 0.28;
    linien.material.opacity = name === sternbild.name ? 0.92 : basis * 0.32;
  }
}

const katalogEl = document.createElement("div");
katalogEl.id = "katalogContainer";
Object.assign(katalogEl.style, {
  position: "fixed",
  top: "14px",
  left: "14px",
  width: "186px",
  zIndex: "900"
});
document.body.appendChild(katalogEl);

initialisiereKatalog(STERNBILDER, (sb) => {
  if (istSternenReiseAktiv()) stoppeSternenReise();
  waehleSternbild(sb);
}, katalogEl);
initialisiereSternenReise(STERNBILDER, waehleSternbild);

const hinweisEl = document.createElement("div");
hinweisEl.id = "steuerungsHinweis";
hinweisEl.className = "hud-glas";
hinweisEl.textContent = "Ziehen: Drehen · Mausrad: Zoom · [T] Sternen-Reise";
Object.assign(hinweisEl.style, {
  position: "fixed",
  bottom: "12px",
  left: "50%",
  transform: "translateX(-50%)",
  fontSize: "0.7rem",
  color: "rgba(205, 224, 255, 0.78)",
  letterSpacing: "0.02em",
  pointerEvents: "none",
  whiteSpace: "nowrap",
  zIndex: "850"
});
document.body.appendChild(hinweisEl);

let himmelWinkel = 0;
los(() => {
  himmelWinkel += 0.00025;
  rotiereHimmel(sternMesh, himmelWinkel);
  rotiereHimmel(sternbildLinienGruppe, himmelWinkel);
  if (himmelsRinge) rotiereHimmel(himmelsRinge, himmelWinkel);

  aktualisiereAtmosphaere();
  aktualisiereHimmelHighlight();
  aktualisiereHimmelsKompass(kamera);
  aktualisiereSternenReise();
});