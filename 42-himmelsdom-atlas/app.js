import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel } from "./himmel.js";

const { szene, kamera, renderer } = buehne(0x0a1a30);
kamera.position.set(0, 0, 150);
kamera.lookAt(0, 0, 0);

erzeugeSternenfeld(szene, 8000);

const ziel = steuerung(kamera, renderer);

renderer.setAnimationLoop((time) => {
  const dt = 0.016; 
  aktualisiereHimmel(dt);
  renderer.render(szene, kamera);
});