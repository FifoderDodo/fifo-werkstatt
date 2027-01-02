// composition.js – Composition Layer (M296): einziger Entry-Point, instanziiert Bootstrap, UI, Audio, Store, treibt Render-Loop
// Löst Knoten aus kameraSteuerung.js / himmel.js, ermöglicht echte Modul-Kapselung (Data/View-Trennung M297)

import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel, bindeHimmelView, gibSternPositionen } from "./himmel.js";
import { erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme } from "./himmel.js";
import { erzeugeDeepSpaceNebel, erzeugeGalaktischeNebelFilamente } from "./himmel.js";
import { HimmelsEreignisse } from "./ereignisse.js";
import { erzeugeAstrolabiumRaster, aktualisiereAstrolabiumRaster, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung, waehleSternbild } from "./kameraSteuerung.js";
import {
  Store,
  Events,
  STERNBILDER,
  erzeugeSternbildLinien,
  bindeSternbildView,
  baueMythologieDaten,
  gruppiereSternbilderLokal,
  aktualisiereLinienWachstum,
  aktualisiereMythologieKontur
} from "./katalogDaten.js";
import { setzeSternMeshRef, gibSternMeshRef, gibMagnituden } from "./himmel.js";
import { initialisiereKarte, schliesseInfoKarte } from "./infokarte.js";
import { AdaptiveQualitaet } from "./qualitaet.js";

export function startComposition() {
  // 1. Bühne (Szene, Kamera, Renderer, Licht)
  const { szene, kamera, renderer } = buehne(0x02050e);
  kamera.position.set(0, 10, 50);
  kamera.lookAt(0, 0, 0);
  const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

  // 2. Zentrale Store & Events (Data-Layer Singleton)
  const store = Store;
  const events = Events;

  // 3. Sternenfeld & Himmelsobjekte erzeugen
  const sternMesh = erzeugeSternenfeld(szene, 18000);
  setzeSternMeshRef(sternMesh);
  erzeugeDoppelsternsysteme(szene);
  erzeugeDeepSpaceNebel(szene);
  erzeugeGalaktischeNebelFilamente(szene);
  const himmelsEreignisse = new HimmelsEreignisse(szene);
  const astrolabiumRaster = erzeugeAstrolabiumRaster(szene);

  // 4. Daten vorbereiten (Geometrie, Clustering, Mythologie)
  const sternPositionen = gibSternPositionen();
  const sternMagnituden = gibMagnituden();
  const mythologieDaten = baueMythologieDaten(STERNBILDER);
  store.mythologie = mythologieDaten;
  store.sternPositionen = sternPositionen;
  store.sternMagnituden = sternMagnituden;
  store.sternMesh = gibSternMeshRef();

  gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);

  // 5. Linien-Geometrie und Zuordnungen synchron binden
  const linienProSternbild = new Map();
  const linienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen, szene, linienProSternbild);
  if (linienGruppe && !linienGruppe.parent) {
    szene.add(linienGruppe);
  }

  const sternZuSternbild = new Map();
  STERNBILDER.forEach((sb, sbIdx) => {
    (sb.indices || []).forEach(([a, b]) => {
      sternZuSternbild.set(a, sbIdx);
      sternZuSternbild.set(b, sbIdx);
    });
  });

  initialisiereKameraSteuerung({
    kamera, szene, renderer, steuerZiel,
    sternPositionen, linienGruppe, linienProSternbild,
    sternMesh, sternZuSternbild, sternbilder: STERNBILDER
  });

  // View-Bindings (Data → View über Store/Events)
  bindeHimmelView(store, events);
  bindeSternbildView(store, events, szene, linienProSternbild, sternPositionen, linienGruppe);

  // Initiales Sternbild (Orion) über Store/Events zur Schau stellen
  const orion = STERNBILDER.find(s => s.name === "Orion") || STERNBILDER[0];
  if (orion) {
    waehleSternbild(orion);
  }

  // 5. UI & Audio initialisieren
  initialisiereKarte();

  // 6. Adaptive Qualität (LOD/Shader-Skalierung)
  const qualitaet = new AdaptiveQualitaet({ renderer, szene, kamera });

  // 7. Deterministischer Fixed-Timestep Render-Loop
  const fixedDt = 1 / 60;
  let accumulator = 0;
  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += dt;

    while (accumulator >= fixedDt) {
      // Simulationstep
      aktualisiereHimmel(fixedDt);
      aktualisiereDoppelsternsysteme(fixedDt);
      himmelsEreignisse.update(fixedDt);
      aktualisiereAstrolabiumRaster(kamera, fixedDt);
      aktualisiereKameraSteuerung(fixedDt);
      aktualisiereAtmosphaere(kamera, fixedDt);
      aktualisiereLinienWachstum(fixedDt);
      aktualisiereMythologieKontur(fixedDt);
      qualitaet.pruefeUndAktualisiere(fixedDt);
      accumulator -= fixedDt;
    }

    // Render
    renderer.render(szene, kamera);

    // Nächster Frame
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  // Resize-Handling (inline, ohne groesse-Import)
  window.addEventListener("resize", () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height);
    kamera.aspect = width / height;
    kamera.updateProjectionMatrix();
  });

  // Globale Shortcuts (Esc schließt Infokarte)
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") schliesseInfoKarte();
  });

  return { szene, kamera, renderer, store, events, qualitaet };
}

// Kein Auto-Start mehr – wird von app.js gesteuert