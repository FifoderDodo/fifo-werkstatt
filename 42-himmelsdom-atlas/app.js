import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld } from "./himmel.js";

const { szene, kamera, renderer } = buehne(0x030816);
erzeugeSternenfeld(szene, 5000);
steuerung(kamera, renderer);

renderer.setAnimationLoop(() => {
  renderer.render(szene, kamera);
});