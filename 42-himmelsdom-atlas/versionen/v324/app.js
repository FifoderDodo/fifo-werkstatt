import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, erzeugeGalaktischeNebelFilamente, aktualisiereHimmel, aktualisiereDoppelsternsysteme } from "./himmel.js";
import { erzeugeAstrolabiumRaster, aktualisiereAstrolabiumRaster, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { HimmelsEreignisse } from "./ereignisse.js";
import { PerformanceBudget } from "./perfBudget.js";
import { exportiereAtlasSerie, aktualisiereKameraSteuerung } from "./kameraSteuerung.js";
import { aktualisiereLinienWachstum, aktualisiereMythologieKontur, baueMythologieDaten } from "./katalogDaten.js";
import { spieleSternBeruehrungKlang } from "./infokarte.js";

const { szene, kamera, renderer } = buehne(0x030816);
kamera.position.set(0, 0, 45);

erzeugeSternenfeld(szene, 18500);
erzeugeGalaktischeNebelFilamente(szene);
erzeugeAstrolabiumRaster(szene);

const budget = new PerformanceBudget(renderer);
const ereignisse = new HimmelsEreignisse(szene, kamera, renderer);

steuerung(kamera, renderer);
baueMythologieDaten(); // M300: Daten initialisieren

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
  aktualisiereDoppelsternsysteme(dt);
  aktualisiereAstrolabiumRaster(kamera, dt);
  aktualisiereAtmosphaere(kamera, dt);
  aktualisiereKameraSteuerung(dt);
  aktualisiereLinienWachstum(dt);
  aktualisiereMythologieKontur(dt);
  ereignisse.aktualisiere(dt);

  renderer.render(szene, kamera);
  budget.frameEnde();
});