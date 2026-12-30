import { buehne } from "./buehne.js";
import { SceneBootstrap, Store, Events } from "./SceneBootstrap.js";
import { UIOverlay } from "./katalogUI.js";
import { initialisiereKarte } from "./infokarte.js";

document.addEventListener("DOMContentLoaded", () => {
  const { szene, kamera, renderer } = buehne(0x01030a);
  const ziel = new THREE.Vector3(0, 0, 0);

  // Composition-Layer
  const bootstrap = new SceneBootstrap(szene, kamera, renderer, ziel, Store);
  bootstrap.initialisieren();
  
  // Kamera-Startposition auf die Mitte des Sternenfeldes ausrichten
  kamera.position.set(0, 0, 50);
  kamera.lookAt(ziel);

  const uiOverlay = new UIOverlay(bootstrap.pipeline);
  bootstrap.uiOverlay = uiOverlay;
  initialisiereKarte();

  Store.set("app.composition", {
    bootstrap: true,
    ui: true,
    audio: true,
    dataViewSync: true,
    loop: "fixed-60hz"
  });

  // Render-Loop manuell starten falls nicht durch Bootstrap init
  renderer.setAnimationLoop((t) => {
    bootstrap.renderLoop(t);
  });
});