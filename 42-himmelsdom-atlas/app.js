import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel, erzeugeGalaktischeNebelFilamente, erzeugeDeepSpaceNebel, erzeugeZodiakalLicht, erzeugeSternenstaub } from "./himmel.js";

const { szene, kamera, renderer } = buehne(0x020612);
window.__himmelsSzene = szene;
kamera.position.set(0, 0, 150);
kamera.lookAt(0, 0, 0);

erzeugeSternenfeld(szene, 8000);
erzeugeGalaktischeNebelFilamente(szene);
erzeugeDeepSpaceNebel(szene);
erzeugeZodiakalLicht(szene);
erzeugeSternenstaub(szene);

const ziel = steuerung(kamera, renderer);

renderer.setAnimationLoop((time) => {
  const dt = 0.016; 
  aktualisiereHimmel(dt);
  renderer.render(szene, kamera);
});