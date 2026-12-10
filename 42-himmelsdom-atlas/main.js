// main.js – Einstiegspunkt für Himmelsdom-Atlas (ersetzt Inline-Script in index.html)
// Lädt Module, verkabelt Store-Events, startet Render-Loop

import { buehne, steuerung, drehen } from "./buehne.js";
import { initialisiereHimmel, erzeugeSternenfeld, setzeSternMeshRef, setzeSternbilderDaten, gibSternPositionen, animate as animateHimmel, rotiereHimmel } from "./himmel.js";
import { _funkelUniforms, _clusterUniforms, aktiviereSternFunkeln, verfeinereClusterLeuchten, konfiguriereBloomUniforms, konfiguriereSternLOD, aktiviereSpektralFarben, justiereClusterHalo, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { erzeugeDezentenNebel, aktualisiereDezentenNebel, aktiviereBloomPipeline, erzeugeSternschnuppen, aktualisiereSternschnuppen } from "./nebelKorrektur.js";
import { initialisiereHimmelsKompass, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte, zeigeInfoKarte, schliesseInfoKarte, aktualisiereKapitelAnsicht } from "./infokarte.js";
import { initialisiereKatalog, markiereKatalogEintrag, zeichneListe } from "./katalogUI.js";
import { initialisiereSternenReise, aktualisiereSternenReise, istSternenReiseAktiv } from "./sternenReise.js";
import { gruppiereInHimmelssektoren, starteLinienWachstum, aktualisiereLinienWachstum } from "./regionenWachstum.js";
import { STERNBILDER } from "./katalogDaten.js";
import Store from "./store.js";

const container = document.getElementById("canvas-container");
const { scene, camera, renderer, ziel } = buehne(0x002244);
container.appendChild(renderer.domElement);

renderer.setSize(window.innerWidth, window.innerHeight);

camera.position.set(0, 30, 80);
camera.lookAt(0, 0, 0);
ziel.set(0, 0, 0);

const steuerungZiel = steuerung(camera, renderer, ziel);

initialisiereHimmel(scene);
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0x88aaff, 0.3);
dirLight.position.set(50, 100, 50);
scene.add(dirLight);

const anzahl = 6000;
const sternGeometrie = new THREE.BufferGeometry();
const pos = new Float32Array(anzahl * 3);
for (let i = 0; i < anzahl * 3; i++) pos[i] = (Math.random() - 0.5) * 400;
sternGeometrie.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const sternMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 3.0, sizeAttenuation: true, transparent: true, opacity: 0.95 });
const sternMesh = new THREE.Points(sternGeometrie, sternMaterial);
sternMesh.frustumCulled = false;
scene.add(sternMesh);
setzeSternMeshRef(sternMesh);

const nebelGruppe = erzeugeDezentenNebel(scene);
if (nebelGruppe) {
  nebelGruppe.traverse(obj => {
    if (obj.material) {
      obj.material.opacity = Math.max(obj.material.opacity || 0.15, 0.35);
      obj.material.transparent = true;
      obj.material.depthWrite = false;
    }
  });
}
const sternschnuppenSystem = erzeugeSternschnuppen(scene);

initialisiereHimmelsKompass(scene);
initialisiereKarte();
initialisiereKatalog(STERNBILDER, (sternbild) => {
  zeigeInfoKarte(sternbild);
  markiereKatalogEintrag(sternbild);
  Store.setFokus(sternbild, true);
}, document.body);

initialisiereSternenReise(STERNBILDER, (sternbild) => {
  zeigeInfoKarte(sternbild);
  markiereKatalogEintrag(sternbild);
  Store.setFokus(sternbild, true);
});

setzeSternbilderDaten(STERNBILDER);
const sternPositionen = gibSternPositionen();
gruppiereInHimmelssektoren(STERNBILDER, sternPositionen, sternMesh);

// Store-Events verkabeln
Store.on('fokus:change', ({ sternbild, aktiv }) => {
  if (aktiv && sternbild) {
    zeigeInfoKarte(sternbild);
    markiereKatalogEintrag(sternbild);
  } else {
    schliesseInfoKarte();
  }
});
Store.on('tour:change', ({ liste, index, aktiv }) => {
  // SternenReise-Modul reagiert intern auf eigene Events; hier nur Logging
  console.log('[Store] Tour:', aktiv ? `Station ${index + 1}/${liste.length}` : 'inaktiv');
});
Store.on('vergleich:change', ({ sternbilder, aktiv }) => {
  console.log('[Store] Vergleich:', aktiv ? sternbilder.map(s => s?.name).join(' vs ') : 'aus');
});
Store.on('ruhe:change', ({ aktiv }) => {
  document.body.classList.toggle('ruhe-modus', aktiv);
});
Store.on('zeit:change', ({ zeit }) => {
  console.log('[Store] Zeit:', zeit);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let letzteZeit = performance.now();
function renderLoop(zeit) {
  const dt = Math.min((zeit - letzteZeit) / 1000, 0.1);
  letzteZeit = zeit;

  rotiereHimmel(sternMesh, 0.00005 * dt * 60);
  if (nebelGruppe) drehen(nebelGruppe, 0.00002 * dt * 60);

  aktualisiereAtmosphaere();
  aktualisiereDezentenNebel(nebelGruppe);
  aktualisiereSternschnuppen(sternschnuppenSystem);
  aktualisiereHimmelsKompass(camera);
  aktualisiereLinienWachstum();
  aktualisiereSternenReise();
  animateHimmel();

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(renderLoop);