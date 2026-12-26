// app.js – Schlanker Composition-Layer (M261)
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, erzeugeSternenstaub, erzeugeDeepSpaceNebel, erzeugeDeepSkyObjekte, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereHimmelHighlight, erzeugeKometen, aktualisiereKometen, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme } from "./himmel.js";
import { aktiviereSternFunkeln, verfeinereClusterLeuchten, aktiviereSpektralFarben, aktualisiereAtmosphaere, initialisiereAtmosphaereUniforms, erzeugeAtmosphaerenHorizont, konfiguriereGaswolkenUniforms, konfiguriereTemporalStabilitaet } from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js"; 
import { initialisiereKarte } from "./infokarte.js";
import { initialisiereKatalog, initialisiereAtlasExport, initialisiereHoverTooltip, UIOverlay } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung } from "./kameraSteuerung.js"; 
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum, zeigeMythologieKontur, aktualisiereMythologieKontur, aktualisiereLichtPfad } from "./katalogDaten.js"; 
import { Renderer, SimulationController, SceneController, Store, Events } from "./SceneBootstrap.js";
export { Store, Events };

const AtlasCore = {
  starte() {
    Renderer.initialisiere();
    this.root = new THREE.Group();
    Renderer.szene.add(this.root);
    this.sim = new SimulationController(this.root);
    this.sim.init(STERNBILDER, {
      ui: new UIOverlay(Renderer.pipeline),
      kamera: Renderer.kamera,
      renderer: Renderer.gl
    });
    this.loop();
  },
  loop() {
    let last = performance.now();
    Renderer.los((t) => {
      const dt = Math.min(0.05, (t - last) * 0.001);
      last = t;
      this.sim.update(dt, Renderer.kamera, this.root);
    });
  }
};
AtlasCore.starte();