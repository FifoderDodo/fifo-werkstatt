import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel } from "./himmel.js";
import { HimmelsEreignisse } from "./ereignisse.js";

const { szene, kamera, renderer, los } = buehne(0x02040a);
kamera.position.set(0, 10, 20);
kamera.lookAt(0, 0, 0);

// Basis-Sternenfeld hinzufügen
erzeugeSternenfeld(szene, 5000);

// Dynamische Himmelsereignisse initialisieren & Meteore auslösen
const ereignisse = new HimmelsEreignisse(szene);
for (let i = 0; i < 4; i++) {
  ereignisse.triggerMeteor();
}

const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

los((dt) => {
  aktualisiereHimmel(dt);
  ereignisse.update(dt);
  renderer.render(szene, kamera);
});