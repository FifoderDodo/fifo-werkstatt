import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel } from "./himmel.js";

const { szene, kamera, renderer, los } = buehne(0x02040a);
kamera.position.set(0, 10, 20);
kamera.lookAt(0, 0, 0);

// Basis-Sternenfeld hinzufügen
erzeugeSternenfeld(szene, 5000);

const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

los((dt) => {
  aktualisiereHimmel(dt);
  renderer.render(szene, kamera);
});