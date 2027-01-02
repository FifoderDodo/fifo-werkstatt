import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, erzeugeGalaktischeNebelFilamente, aktualisiereHimmel } from "./himmel.js";
import { erzeugeAstrolabiumRaster, aktualisiereAstrolabiumRaster } from "./atmosphaere.js";
import { HimmelsEreignisse } from "./ereignisse.js";
import { PerformanceBudget } from "./perfBudget.js";
import { exportiereAtlasSerie } from "./kameraSteuerung.js";
import { spieleSternBeruehrungKlang } from "./infokarte.js";

const { szene, kamera, renderer } = buehne(0x030816);
kamera.position.set(0, 0, 45);

erzeugeSternenfeld(szene, 18500);
erzeugeGalaktischeNebelFilamente(szene);
erzeugeAstrolabiumRaster(szene);

const budget = new PerformanceBudget(renderer);
const ereignisse = new HimmelsEreignisse(szene, kamera, renderer);

steuerung(kamera, renderer);

// Globale Hooks für Interaktion
window.exportiereAtlasSerie = exportiereAtlasSerie;
window.spieleSternBeruehrungKlang = spieleSternBeruehrungKlang;

let vorherigeZeit = performance.now();
renderer.setAnimationLoop((jetzt) => {
  budget.frameStart();
  const dt = Math.min((jetzt - vorherigeZeit) * 0.001, 0.05);
  vorherigeZeit = jetzt;

  // Render-Pipeline Delegation
  aktualisiereHimmel(dt);
  aktualisiereAstrolabiumRaster(kamera, dt);
  ereignisse.aktualisiere(dt);

  renderer.render(szene, kamera);
  budget.frameEnde();
});