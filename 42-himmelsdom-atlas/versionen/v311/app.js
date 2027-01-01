import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel } from "./himmel.js";
import { HimmelsEreignisse } from "./ereignisse.js";

import { AdaptiveQualitaet } from "./qualitaet.js";

const { szene, kamera, renderer, los } = buehne(0x02040a);

// Kamera so ausrichten, dass sie in das Himmelsgewölbe blickt ohne schwarzen Untergrund-Balken
kamera.position.set(0, 4, 18);
kamera.lookAt(0, 14, -8);

// Basis-Sternenfeld mit hoher Brillanz
erzeugeSternenfeld(szene, 8000);

// Dynamische Himmelsereignisse initialisieren & Meteore auslösen
const ereignisse = new HimmelsEreignisse(szene);
for (let i = 0; i < 5; i++) {
  ereignisse.triggerMeteor();
}

// Adaptive LOD- & Shader-Qualitätssteuerung
const qualitaet = new AdaptiveQualitaet(renderer, szene);

const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 14, -8));

los((dt) => {
  qualitaet.aktualisiere(dt);
  aktualisiereHimmel(dt);
  ereignisse.update(dt);
  renderer.render(szene, kamera);
});