// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";
import {
  initialisiereHimmel,
  erzeugeSternenfeld,
  setzeSternMeshRef,
  setzeSternbilderDaten,
  gibSternPositionen,
  highlightSternbilderIn3D,
  rotiereHimmel,
  animate as animateHimmel
} from "./himmel.js";
import { _funkelUniforms, konfiguriereSternLOD, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte, zeigeInfoKarte } from "./infokarte.js";
import { initialisiereKatalog, markiereKatalogEintrag } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise } from "./sternenReise.js";
import { STERNBILDER } from "./katalogDaten.js";

const { szene, kamera, renderer, los } = buehne(0x050d1e);

kamera.position.set(0, 32, 145);
kamera.lookAt(0, 0, 0);
steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

initialisiereHimmel(szene);
konfiguriereSternLOD({ nahDistanz: 12.0, fernDistanz: 280.0, minOpazitaet: 0.45 });

const sternMesh = erzeugeSternenfeld(szene, 1600);
sternMesh.frustumCulled = false;

// Runde, weich leuchtende Sternpunkte per Radial-Shader statt harter Quadrate
sternMesh.material = new THREE.ShaderMaterial({
  uniforms: { uZeit: _funkelUniforms.uZeit },
  vertexShader: `
    attribute vec3 color;
    varying vec3 vColor;
    varying float vPhase;
    void main() {
      vColor = color;
      vPhase = fract(sin(dot(position.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 6.2831;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = clamp(260.0 / max(10.0, -mvPosition.z), 1.8, 5.2);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform float uZeit;
    varying vec3 vColor;
    varying float vPhase;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
      if (d > 1.0) discard;
      float kern = exp(-d * d * 7.5);
      float halo = exp(-d * d * 2.2) * 0.45;
      float funkel = 0.82 + 0.18 * sin(uZeit * 2.1 + vPhase);
      float alpha = clamp((kern + halo) * funkel, 0.0, 1.0);
      gl_FragColor = vec4(vColor * (0.9 + 0.4 * kern), alpha);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

setzeSternMeshRef(sternMesh);
setzeSternbilderDaten(STERNBILDER);

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

// Sternbilder auf eigene, kompakte Himmelssektoren verteilen (verhindert Linien-Chaos über den ganzen Himmel)
function gruppiereSternbilderLokal(sternbilder, positionen, mesh) {
  if (!positionen || !mesh || !mesh.geometry) return;
  const posAttr = mesh.geometry.attributes.position;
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
    const zentrum = normal.clone().multiplyScalar(62);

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

    const sterne = [...ummap.values()];
    sterne.forEach((idx, sIdx) => {
      const winkel = (sIdx / Math.max(1, sterne.length)) * Math.PI * 2 + (i % 5) * 0.4;
      const radius = 2.8 + ((sIdx * 17 + i * 7) % 10) * 0.55;
      const p = zentrum.clone()
        .addScaledVector(tangent, Math.cos(winkel) * radius)
        .addScaledVector(bitangent, Math.sin(winkel) * radius);
      positionen[idx].copy(p);
      posAttr.setXYZ(idx, p.x, p.y, p.z);
    });
  }
  posAttr.needsUpdate = true;
}

gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);

// Sternbild-Verbindungslinien aus Katalogdaten erzeugen
function erzeugeSternbildLinien(sternbilder, positionen) {
  const gruppe = new THREE.Group();
  gruppe.name = "SternbildLinien";

  for (const sb of sternbilder) {
    if (!sb.indices || !positionen) continue;
    const punkte = [];
    for (const [a, b] of sb.indices) {
      const pA = positionen[a];
      const pB = positionen[b];
      if (pA && pB) punkte.push(pA, pB);
    }
    if (punkte.length === 0) continue;
    const geo = new THREE.BufferGeometry().setFromPoints(punkte);
    const mat = new THREE.LineBasicMaterial({
      color: sb.farbe || 0x66aaff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const linien = new THREE.LineSegments(geo, mat);
    _linienProSternbild.set(sb.name, linien);
    gruppe.add(linien);
  }

  szene.add(gruppe);
  return gruppe;
}

const sternbildLinienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen);

initialisiereHimmelsKompass();
const himmelsRinge = erzeugeHimmelsRinge(szene);
initialisiereKarte();

function waehleSternbild(sternbild) {
  if (!sternbild) return;
  zeigeInfoKarte(sternbild);
  markiereKatalogEintrag(sternbild);
  highlightSternbilderIn3D([sternbild]);
  for (const [name, linien] of _linienProSternbild.entries()) {
    linien.material.opacity = name === sternbild.name ? 0.85 : 0.12;
  }
}

const katalogEl = document.createElement("div");
katalogEl.id = "katalogContainer";
Object.assign(katalogEl.style, {
  position: "fixed",
  top: "14px",
  left: "14px",
  width: "185px",
  zIndex: "900"
});
document.body.appendChild(katalogEl);

initialisiereKatalog(STERNBILDER, waehleSternbild, katalogEl);
initialisiereSternenReise(STERNBILDER, waehleSternbild);

let himmelWinkel = 0;
los(() => {
  himmelWinkel += 0.00025;
  rotiereHimmel(sternMesh, himmelWinkel);
  rotiereHimmel(sternbildLinienGruppe, himmelWinkel);
  if (himmelsRinge) rotiereHimmel(himmelsRinge, himmelWinkel);

  aktualisiereAtmosphaere();
  aktualisiereHimmelsKompass(kamera);
  aktualisiereSternenReise();
  animateHimmel();
});