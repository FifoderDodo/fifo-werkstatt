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
    this.simulation = new SimulationController();
    this.ui = new UIOverlay(Renderer.pipeline);
    this.setupSimulation();
    this.startRenderLoop();
  },
  setupSimulation() {
    initialisiereAtmosphaereUniforms(Renderer.pipeline);
    const sternMesh = erzeugeSternenfeld(this.root, 5000);
    const sternPositionen = gibSternPositionen();
    erzeugeSternenstaub(this.root, 2200);
    erzeugeDeepSpaceNebel(this.root);
    erzeugePulsarLeuchtfeuer(this.root);
    erzeugeIAUGrenzen(this.root);
    erzeugeKometen(this.root);
    erzeugeDoppelsternsysteme(this.root);
    erzeugeAtmosphaerenHorizont(this.root);
    aktiviereSternFunkeln(sternMesh);
    aktiviereSpektralFarben(true);
    konfiguriereGaswolkenUniforms({ dichte: 0.38, streuung: 0.65, tiefe: 1.6, rayleigh: 0.85, mie: 0.1, animSpeed: 0.08 });
    konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.85 });
    gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
    erzeugeDeepSkyObjekte(this.root, STERNBILDER, sternPositionen);
    setzeSternMeshRef(sternMesh);
    const linienProSternbild = new Map();
    const sternZuSternbild = new Map();
    STERNBILDER.forEach(sb => sb.indices?.forEach(([a, b]) => { sternZuSternbild.set(a, sb); sternZuSternbild.set(b, sb); }));
    const sternbildLinien = erzeugeSternbildLinien(STERNBILDER, sternPositionen, Renderer.szene, linienProSternbild);
    this.root.add(sternbildLinien);
    
    initialisiereHimmelsKompass();
    this.root.add(erzeugeHimmelsRinge(Renderer.szene));
    initialisiereSternenLabels(this.root);
    initialisiereSektorHighlights(Renderer.szene);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);
    
    initialisiereKarte();
    initialisiereKatalog(STERNBILDER, document.getElementById("katalogContainer"), (sb) => Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb }));
    initialisiereKameraSteuerung({ kamera: Renderer.kamera, szene: Renderer.szene, renderer: Renderer.gl, steuerZiel: new THREE.Vector3(0,0,0), sternPositionen, linienGruppe: sternbildLinien, linienProSternbild, sternMesh, sternZuSternbild, sternbilder: STERNBILDER });
    initialisiereAtlasExport(STERNBILDER);
    initialisiereHoverTooltip({ renderer: Renderer.gl, kamera: Renderer.kamera, sternMesh, sternZuSternbild, istZiehenAktiv: () => false });
    
    Store.subscribe(Events.FOKUS_WECHSEL, (p) => p?.sternbild && zeigeMythologieKontur(p.sternbild, gibSternPositionen(), this.root));
    Store.hydriere();
  },
  startRenderLoop() {
    let last = performance.now();
    let frameZaehler = 0;
    Renderer.los(() => {
      const t = performance.now();
      const dt = Math.min(0.05, (t - last) * 0.001);
      last = t;
      const s = this.simulation.update(dt);
      Renderer.validiereKamera();
      if (++frameZaehler % 15 === 0) {
        this.ui.aktualisierePerf(s.frameZeit, s.fps, 1);
        Renderer.pipeline.aktualisiereRegistryPanel?.();
      }
      this.root.rotation.y = s.himmelWinkel;
      aktualisiereHimmel(Renderer.kamera, dt * (Store.get("zeit.speed") || 1));
      aktualisiereAtmosphaere(Renderer.kamera, dt);
      aktualisiereLinienWachstum(dt);
      aktualisiereMythologieKontur(dt);
      aktualisiereKameraSteuerung(dt);
      aktualisiereHimmelsKompass(Renderer.kamera, dt);
      aktualisiereSektorRadar(Renderer.kamera, s.himmelWinkel);
      aktualisiereSternenLabels(Renderer.kamera);
    });
  }
};
AtlasCore.starte();