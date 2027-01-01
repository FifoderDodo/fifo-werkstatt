import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel } from "./himmel.js";

const { szene, kamera, renderer } = buehne(0x02040a);
kamera.position.set(0, 0, 50);
kamera.lookAt(0, 0, 0);

erzeugeSternenfeld(szene, 5000);

const ziel = steuerung(kamera, renderer);

renderer.setAnimationLoop((time) => {
  const dt = 0.016; 
  aktualisiereHimmel(dt);
  renderer.render(szene, kamera);
});