// app.js – Haupteinstiegspunkt für den Himmelsdom-Atlas
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, erzeugeSternenstaub, erzeugeDeepSpaceNebel, erzeugeDeepSkyObjekte, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereHimmelHighlight, erzeugeKometen, aktualisiereKometen, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme } from "./himmel.js";
import { aktiviereSternFunkeln, verfeinereClusterLeuchten, aktiviereSpektralFarben, aktualisiereAtmosphaere, initialisiereAtmosphaereUniforms, erzeugeAtmosphaerenHorizont, konfiguriereGaswolkenUniforms, konfiguriereTemporalStabilitaet } from "./atmosphaere.js"; 
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js"; 
import { initialisiereKarte } from "./infokarte.js";
import { initialisiereKatalog, initialisiereAtlasExport, initialisiereHoverTooltip, UIOverlay } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung } from "./kameraSteuerung.js"; 
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum, zeigeMythologieKontur, aktualisiereMythologieKontur, aktualisiereLichtPfad } from "./katalogDaten.js"; 
import { Renderer, SimulationController, SceneController } from "./SceneBootstrap.js";

// STATE MACHINE (M209/M240 Integriert)
export const Store = {
  _state: { "ansicht.kontrastHoch": false, "zeit.speed": 1.0, "zeit.ephemeridenOffset": 0 },
  _subs: new Map(),
  get(k) { return this._state[k]; },
  set(k, v) { this._state[k] = v; this.emit(k, v); },
  subscribe(e, cb) { if (!this._subs.has(e)) this._subs.set(e, []); this._subs.get(e).push(cb); },
  emit(e, p) { (this._subs.get(e) || []).forEach(cb => cb(p)); },
  hydriere() { Object.keys(this._state).forEach(k => this.emit(k, this._state[k])); }
};
export const Events = {
  SPEKTRAL_TOGGLE: "ui:spektral",
  FOKUS_WECHSEL: "fokus:wechsel",
  BESUCHT_AENDERUNG: "besucht:aenderung",
  NOTIZ_AENDERUNG: "notiz:aenderung",
  TOUR_START: "tour:start",
  TOUR_STOPP: "tour:stopp",
  LESEZEICHEN_AENDERUNG: "lesezeichen:aenderung"
};
window.THREE = THREE;

export function resetKameraAufStandard() { Renderer.resetKamera(); }
export function waehleSternbildGlobal(sb) { if (sb) Store.emit("fokus:wechsel", { sternbild: sb }); }

export const App = {
  himmelRotation: null,
  simulation: null,
  sceneCtrl: null,
  letzteKameraPos: new THREE.Vector3(),
  _frameZaehler: 0,
  uiOverlay: null,

  hideHinweis() {
    this.uiOverlay?.hideHinweis();
  },

  starte() {
    Renderer.initialisiere();
    initialisiereAtmosphaereUniforms(Renderer.pipeline);
    this.szene = Renderer.szene;
    this.kamera = Renderer.kamera;
    this.renderer = Renderer.gl;

    this.himmelRotation = new THREE.Group();
    this.himmelRotation.name = "HimmelRotation";
    Renderer.szene.add(this.himmelRotation);
    Renderer.kamera.position.set(0, 0, 150);

    this.simulation = new SimulationController();
    this.sceneCtrl = new SceneController(this.szene, this.himmelRotation);
    this.sceneCtrl.initialisiere();

    const sternMesh = erzeugeSternenfeld(this.szene, 5000);
    sternMesh.frustumCulled = false;
    this.himmelRotation.add(sternMesh);

    this.szene.add(new THREE.AmbientLight(0xffffff, 1.5));

    erzeugeSternenstaub(this.himmelRotation, 2200);
    erzeugeDeepSpaceNebel(this.himmelRotation);
    erzeugePulsarLeuchtfeuer(this.himmelRotation);
    erzeugeIAUGrenzen(this.himmelRotation);
    erzeugeKometen(this.himmelRotation);
    erzeugeDoppelsternsysteme(this.himmelRotation);
    erzeugeAtmosphaerenHorizont(this.himmelRotation);
    // Gaswolken-Shader verfeinert: organischere Schichtung, feinere Rayleigh-Streuung, lebendigere Animation
    konfiguriereGaswolkenUniforms({ dichte: 0.42, streuung: 0.68, tiefe: 1.8, rayleigh: 0.88, mie: 0.12, absorption: 0.03, animSpeed: 0.085 });

    aktiviereSternFunkeln(sternMesh);
    konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.88 });
    aktiviereSpektralFarben(true);

    const sternPositionen = gibSternPositionen();
    const linienProSternbild = new Map();
    gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
    erzeugeDeepSkyObjekte(this.himmelRotation, STERNBILDER, sternPositionen);
    setzeSternMeshRef(sternMesh);

    const sternZuSternbild = new Map();
    for (const sb of STERNBILDER) {
      if (!sb.indices) continue;
      for (const [a, b] of sb.indices) {
        sternZuSternbild.set(a, sb);
        sternZuSternbild.set(b, sb);
      }
    }

    const sternbildLinien = erzeugeSternbildLinien(STERNBILDER, sternPositionen, Renderer.szene, linienProSternbild);
    verfeinereClusterLeuchten(sternbildLinien, sternMesh, STERNBILDER, sternPositionen);
    this.himmelRotation.add(sternbildLinien);
    this.sternbildLinienBatch = sternbildLinien;
    this.sternbildLinienBatch.userData.lastDist = 0;
    initialisiereHimmelsKompass();
    this.himmelRotation.add(erzeugeHimmelsRinge(Renderer.szene));
    initialisiereSternenLabels(this.himmelRotation);
    initialisiereSektorHighlights(Renderer.szene);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);

    // Initialisierung des Katalog-Moduls
    initialisiereKarte();
    const katalogEl = document.getElementById("katalogContainer") || document.body;
    initialisiereKatalog(STERNBILDER, katalogEl, waehleSternbildGlobal);
    initialisiereKameraSteuerung({
      kamera: Renderer.kamera, szene: Renderer.szene, renderer: Renderer.gl,
      steuerZiel: Renderer.steuerZiel, sternPositionen, linienGruppe: sternbildLinien,
      linienProSternbild, sternMesh, sternZuSternbild, sternbilder: STERNBILDER
    });
    initialisiereAtlasExport(STERNBILDER);
    let _mausGedrueckt = false;
    Renderer.gl.domElement.addEventListener("pointerdown", () => { _mausGedrueckt = true; });
    window.addEventListener("pointerup", () => { _mausGedrueckt = false; });
    initialisiereHoverTooltip({
      renderer: Renderer.gl, kamera: Renderer.kamera,
      sternMesh, sternZuSternbild, istZiehenAktiv: () => _mausGedrueckt
    });

    this.uiOverlay = new UIOverlay(Renderer.pipeline);
    this.verbindeEvents();
    Store.hydriere();

    this.startRenderLoop();

    const startSternbild = STERNBILDER.find(s => s.name === "Orion") || STERNBILDER[0];
    if (startSternbild) {
      setTimeout(() => waehleSternbildGlobal(startSternbild), 250);
    }
  },

  verbindeEvents() {
    Store.subscribe("kamera:reset", () => resetKameraAufStandard());
    Renderer.gl.domElement.addEventListener("pointerdown", () => this.hideHinweis());
    Renderer.gl.domElement.addEventListener("pointermove", () => this.hideHinweis());
    Store.subscribe(Events.SPEKTRAL_TOGGLE, (p) => aktiviereSpektralFarben(p?.aktiv !== false));
    Store.subscribe("ansicht:kontrast", (p) => Renderer.aktualisiereDisplayBrillanz(Boolean(p?.aktiv)));
    Store.subscribe(Events.FOKUS_WECHSEL, (p) => {
      if (p && p.sternbild) {
        zeigeMythologieKontur(p.sternbild, gibSternPositionen(), this.himmelRotation);
      }
    });
  },

  startRenderLoop() {
    let _letzteZeit = performance.now();
    Renderer.los(() => {
      const time = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (time - _letzteZeit) * 0.001));
      _letzteZeit = time;
      this.frame(dt);
    });
  },

  frame(dt) {
    const s = this.simulation.update(dt);
    if (Renderer.pipeline) Renderer.drosselFaktor = s.drossel || 1.0;
    if (Renderer.pipeline) Renderer.pipeline.updateUniform("uZeit", s.jetzt);
    Renderer.validiereKamera();

    const camPos = Renderer.kamera.position;
    Renderer.kamera.userData.geschw = this.letzteKameraPos.distanceTo(camPos) / dt;
    this.letzteKameraPos.copy(camPos);

    this._frameZaehler++;
    if (this._frameZaehler % 15 === 0) {
      this.uiOverlay?.aktualisierePerf(s.frameZeit, s.fps, s.drossel);
      this.uiOverlay?.aktualisiereDatum(this.simulation.basisDatum, this.simulation.simulierteSekunden);
      const registryPanel = document.getElementById("shaderRegistryPanel");
      if (registryPanel && registryPanel.style.display === "block" && Renderer.pipeline?.aktualisiereRegistryPanel) {
        Renderer.pipeline.aktualisiereRegistryPanel();
      }
    }

    if (this.himmelRotation) this.himmelRotation.rotation.y = s.himmelWinkel;

    const zeitSpeed = Store.get("zeit.speed") ?? 1;
    const simDt = dt * zeitSpeed;

    aktualisiereHimmel(Renderer.kamera, simDt, 0.1, Renderer.kamera.userData?.geschw || 0, camPos.length() < 30);
    aktualisiereAtmosphaere(Renderer.kamera, simDt);
    aktualisiereLinienWachstum(dt);
    aktualisiereMythologieKontur(dt);
    aktualisiereLichtPfad(null, dt);
    
    if (this.sternbildLinienBatch) {
      const d = camPos.lengthSq();
      if (Math.abs(d - (this.sternbildLinienBatch.userData.lastDist || 0)) > 500) {
         this.sternbildLinienBatch.visible = d < 45000;
         this.sternbildLinienBatch.userData.lastDist = d;
      }
    }

    this.sceneCtrl.update(dt);
    aktualisiereKameraSteuerung(dt);
    aktualisiereHimmelsKompass(Renderer.kamera, simDt);
    aktualisiereSektorRadar(Renderer.kamera, s.himmelWinkel);
    aktualisiereSternenLabels(Renderer.kamera);
    aktualisiereHimmelHighlight(dt);
    aktualisierePulsarSignale(dt, s.jetzt);
    aktualisiereDoppelsternsysteme(simDt, s.jetzt);
    }
};

App.starte();