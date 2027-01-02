import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, erzeugeGalaktischeNebelFilamente, aktualisiereHimmel } from "./himmel.js";
import { erzeugeAstrolabiumRaster, aktualisiereAstrolabiumRaster } from "./atmosphaere.js";

const { szene, kamera, renderer } = buehne(0x030816);
kamera.position.set(0, 0, 45);

erzeugeSternenfeld(szene, 6000);
erzeugeGalaktischeNebelFilamente(szene);
erzeugeAstrolabiumRaster(szene);

steuerung(kamera, renderer);

let vorherigeZeit = performance.now();
renderer.setAnimationLoop((jetzt) => {
  const dt = Math.min((jetzt - vorherigeZeit) * 0.001, 0.05);
  vorherigeZeit = jetzt;

  aktualisiereHimmel(dt);
  aktualisiereAstrolabiumRaster(kamera, dt);
  renderer.render(szene, kamera);
});