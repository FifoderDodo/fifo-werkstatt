import { buehne } from "./buehne.js";
import { SceneBootstrap, Store, Events } from "./SceneBootstrap.js";
import { UIOverlay } from "./katalogUI.js";
import { initialisiereKarte } from "./infokarte.js";

document.addEventListener("DOMContentLoaded", () => {
  const { szene, kamera, renderer } = buehne(0x01030a);
  const ziel = new THREE.Vector3(0, 0, 0);

  // Composition-Layer: Bootstrap, UI, Audio/Info & Store instanziieren
  const bootstrap = new SceneBootstrap(szene, kamera, renderer, ziel, Store);
  bootstrap.initialisieren();

  const uiOverlay = new UIOverlay(bootstrap.pipeline);
  bootstrap.uiOverlay = uiOverlay;
  initialisiereKarte();

  const startSB = (Store.get("daten.sternbilder") || []).find(s => s.name === "Orion");
  if (startSB) Store.emit(Events.FOKUS_WECHSEL, { sternbild: startSB });

  Store.set("app.composition", {
    bootstrap: true,
    ui: true,
    audio: true,
    dataViewSync: true,
    loop: "fixed-60hz"
  });

  // Deterministischer Fixed-Timestep Render-Loop (60 Hz)
  const FIXED_DT = 1 / 60;
  let letzteZeit = performance.now();
  let akkumulator = 0;

  renderer.setAnimationLoop((jetzt) => {
    const rahmenDt = Math.min((jetzt - letzteZeit) / 1000, 0.1);
    letzteZeit = jetzt;
    akkumulator += rahmenDt;

    while (akkumulator >= FIXED_DT) {
      bootstrap.update(jetzt, FIXED_DT);
      akkumulator -= FIXED_DT;
    }

    renderer.render(szene, kamera);
  });
});