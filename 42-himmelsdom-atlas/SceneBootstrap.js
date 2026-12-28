// SceneBootstrap.js – Infrastruktur und Simulation-Logik für den Himmelsdom
import { buehne, steuerung } from "./buehne.js";
import { konfiguriereBloomUniforms, konfiguriereSternLOD, justiereClusterHalo } from "./atmosphaere.js";

import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, gibSternMesh, erzeugeSternenstaub, erzeugeDeepSpaceNebel, erzeugeDeepSkyObjekte, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereHimmelHighlight, erzeugeKometen, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme, erzeugeStaubFilamente, erzeugeZodiakalLicht } from "./himmel.js";
import { aktiviereSternFunkeln, verfeinereClusterLeuchten, aktiviereSpektralFarben, aktualisiereAtmosphaere, initialisiereAtmosphaereUniforms, erzeugeAtmosphaerenHorizont, konfiguriereTemporalStabilitaet } from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js";
import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js";
import { initialisiereKatalog, initialisiereAtlasExport, initialisiereHoverTooltip } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung, waehleSternbild } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum, aktualisiereMythologieKontur, aktualisiereLichtPfad } from "./katalogDaten.js";
import { erzeugeHimmelsGitternetz } from "./gitter.js";
import { konfiguriereGaswolkenUniforms } from "./atmosphaere.js";

export const Events = {
  FOKUS_WECHSEL: "fokus:wechsel",
  BESUCHT_AENDERUNG: "besucht:aenderung",
  NOTIZ_AENDERUNG: "notiz:aenderung"
};
export const Store = {
  _s: new Map(), _l: new Map(),
  get(k) { return this._s.get(k); },
  set(k, v) { this._s.set(k, v); },
  subscribe(e, f) { if(!this._l.has(e)) this._l.set(e, []); this._l.get(e).push(f); },
  emit(e, p) { (this._l.get(e) || []).forEach(f => f(p)); },
  hydriere() {}
};

export class RenderPipeline {
  constructor(szene, kamera, renderer) {
    this.szene = szene; this.kamera = kamera; this.renderer = renderer;
    this.uniformRegistry = new Map(); this.shaderRegistry = new Map();
  }
  registriereUniform(name, uniform) { this.uniformRegistry.set(name, uniform); return uniform; }
  registriereShader(id, material, meta = {}) {
    if (!material) return;
    this.shaderRegistry.set(id, { material, meta });
    this.uniformRegistry.forEach((u, n) => { if (material.uniforms?.[n]) material.uniforms[n] = u; });
    this.updateRegistryCountDisplay();
  }
  updateRegistryCountDisplay() {
    const txt = document.getElementById("shaderRegistryText");
    if (txt) txt.textContent = `Shader-Registry: ${this.shaderRegistry.size}`;
  }
  holeUniform(name, standardWert = 0) {
    if (!this.uniformRegistry.has(name)) this.uniformRegistry.set(name, { value: standardWert });
    return this.uniformRegistry.get(name);
  }
  updateUniform(name, val) {
    let u = this.uniformRegistry.get(name);
    if (!u) { u = { value: val }; this.uniformRegistry.set(name, u); } else { u.value = val; }
    this.shaderRegistry.forEach(({ material }) => { if (material?.uniforms?.[name]) material.uniforms[name].value = val; });
  }
  aktualisiereRegistryPanel() {
    const panel = document.getElementById("shaderRegistryPanel");
    if (!panel || panel.style.display !== "block") return;
    let html = `<strong>Shaders (${this.shaderRegistry.size}):</strong><br>`;
    this.uniformRegistry.forEach((u, k) => { html += `${k}: ${u.value}<br>`; });
    panel.innerHTML = html;
  }
  rendere() { this.renderer.render(this.szene, this.kamera); }
}

export const Renderer = {
  szene: null, kamera: null, gl: null, los: null, pipeline: null, drosselFaktor: 1.0, _steuerZiel: null,
  get steuerZiel() { return this._steuerZiel || (this.kamera ? (this.kamera.steuerZiel || this.kamera.target || this.kamera.mitte) : null); },
  set steuerZiel(v) { this._steuerZiel = v; },
  get target() { return this.steuerZiel; },
  get mitte() { return this.steuerZiel; },
  get fokus() { return this.steuerZiel; },
  initialisiere(setupExtern = null) {
    const setup = setupExtern || buehne(0x030714);
    this.szene = setup.szene; this.kamera = setup.kamera; this.gl = setup.renderer; this.los = setup.los;
    this.pipeline = new RenderPipeline(this.szene, this.kamera, this.gl);
    window.APP_PIPELINE = this.pipeline;
    this.steuerZiel = setup.steuerZiel || (this.kamera ? (this.kamera.steuerZiel || this.kamera.target || this.kamera.mitte) : null) || steuerung(this.kamera, this.gl);
    this.validiereKamera();
    this.aktualisiereDisplayBrillanz(Store.get("ansicht.kontrastHoch") || false);
  },
  validiereKamera() {
    if (!this.kamera) return;
    if (isNaN(this.kamera.position.x) || Math.abs(this.kamera.position.x) > 10000) {
      this.resetKamera();
    }
  },
  aktualisiereDisplayBrillanz(kontrastHoch = false) {
    this.pipeline.updateUniform("uAntiFuzzy", kontrastHoch ? 8.5 : 7.2);
    konfiguriereBloomUniforms({ bloomSchwelle: kontrastHoch ? 0.96 : 0.92, leuchtStaerke: kontrastHoch ? 0.45 : 0.28 });
    konfiguriereSternLOD({ nahDistanz: 4.5, fernDistanz: 600.0, minOpazitaet: 0.95 });
    justiereClusterHalo({ weichheit: 0.18, kernKontrast: 5.5 });
  },
  resetKamera() {
    this.kamera.position.set(0, 5.5, 34.0);
    this.kamera.lookAt(0, 0, 0);
    this.kamera.updateProjectionMatrix();
  }
};

export class SimulationController {
  constructor() {
    this.simulierteSekunden = 0;
  }
  init() {
    this.basisDatum = new Date(2026, 4, 12, 22, 0, 0).getTime();
    this.letzterFrame = performance.now();
  }
  update(dt) {
    const jetzt = performance.now();
    const frameZeit = Math.max(1, jetzt - this.letzterFrame);
    const fps = Math.round(1000 / frameZeit);
    this.letzterFrame = jetzt;
    this.simulierteSekunden += dt * (Store.get("zeit.speed") || 1) * 120.0;
    const himmelWinkel = (Store.get("zeit.ephemeridenOffset") || 0) + (this.simulierteSekunden * 0.0000727);
    return { himmelWinkel, fps, frameZeit, drossel: 1.0, jetzt: jetzt * 0.001 };
  }
}

export class SceneBootstrap {
  constructor(szene, kamera, renderer, steuerZiel) {
    this.szene = szene;
    const ziel = (steuerZiel && steuerZiel instanceof THREE.Vector3) ? steuerZiel : new THREE.Vector3(0, 0, 0);
    Renderer.szene = szene;
    Renderer.kamera = kamera;
    Renderer.gl = renderer;
    Renderer.steuerZiel = ziel;
    if (!Renderer.pipeline) {
      Renderer.initialisiere({ szene, kamera, renderer, steuerZiel: ziel });
    }
    this.simController = new SimulationController();
    this.simController.init();
    this.controller = new SceneController(szene);
  }
  initialisieren() {
    if (!(Renderer.steuerZiel instanceof THREE.Vector3)) {
      Renderer.steuerZiel = new THREE.Vector3(0, 0, 0);
    }
    this.controller.initialisiere();
  }
  update(t, sec) {
    const simData = this.simController.update(0.016);
    this.controller.update(0.016, simData);
  }
}

class SceneController {
  constructor(szene) {
    this.szene = szene;
    this.himmelRotation = new THREE.Group();
    this.himmelRotation.name = "HimmelRotation";
    this.galaktischerKern = new THREE.Group();
    this.kernZeit = 0;
    this._tempVektor = new THREE.Vector3();
  }
  initialisiere() {
    this.szene.add(this.himmelRotation);
    initialisiereAtmosphaereUniforms(Renderer.pipeline);
    konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.88 });

    const sternMesh = erzeugeSternenfeld(this.himmelRotation, 5000);
    sternMesh.frustumCulled = false;
    const sternPositionen = gibSternPositionen();
    gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
    setzeSternMeshRef(sternMesh);
    aktiviereSternFunkeln(sternMesh);
    aktiviereSpektralFarben(true);

    erzeugeSternenstaub(this.himmelRotation, 1000);
    erzeugeDeepSpaceNebel(this.himmelRotation);
    erzeugeDeepSkyObjekte(this.himmelRotation);
    erzeugePulsarLeuchtfeuer(this.himmelRotation);
    erzeugeKometen(this.himmelRotation);
    erzeugeDoppelsternsysteme(this.himmelRotation);
    erzeugeStaubFilamente(this.himmelRotation);
    erzeugeZodiakalLicht(this.himmelRotation);
    erzeugeIAUGrenzen(this.himmelRotation);
    erzeugeAtmosphaerenHorizont(this.szene);
    verfeinereClusterLeuchten(this.himmelRotation, sternMesh, STERNBILDER, sternPositionen);
    initialisiereSektorHighlights(this.himmelRotation);

    const linienProSternbild = new Map();
    const linienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen, this.himmelRotation, linienProSternbild);
    if (linienGruppe) {
      linienGruppe.name = "SternbildLinienGruppe";
      this.himmelRotation.add(linienGruppe);
    }

    const sternZuSternbild = new Map();
    for (const sb of STERNBILDER) {
      if (!sb.indices) continue;
      for (const [a, b] of sb.indices) {
        if (!sternZuSternbild.has(a)) sternZuSternbild.set(a, sb);
        if (!sternZuSternbild.has(b)) sternZuSternbild.set(b, sb);
      }
    }

    initialisiereHimmelsKompass();
    erzeugeHimmelsRinge(this.himmelRotation);
    erzeugeHimmelsGitternetz(this.himmelRotation);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);
    initialisiereSternenLabels(this.himmelRotation);

    initialisiereKameraSteuerung({
      kamera: Renderer.kamera, szene: this.szene, renderer: Renderer.gl,
      steuerZiel: Renderer.steuerZiel, sternPositionen,
      linienGruppe: this.himmelRotation, linienProSternbild,
      sternMesh, sternZuSternbild, sternbilder: STERNBILDER
    });
    initialisiereKarte();
    initialisiereKatalog(STERNBILDER, document.getElementById("katalogContainer"), (sb) => waehleSternbild(sb));
    initialisiereAtlasExport(STERNBILDER);
    initialisiereHoverTooltip({ renderer: Renderer.gl, kamera: Renderer.kamera, sternMesh, sternZuSternbild, istZiehenAktiv: () => false });

    this.galaktischerKern.position.set(0, 16, -42);
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.5, 9.5, 32), new THREE.MeshBasicMaterial({ color: 0x22386e, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.galaktischerKern.add(halo);
    this.szene.add(this.galaktischerKern);
  }
  update(dt, simData = {}) {
    this.kernZeit += dt;
    if (simData.himmelWinkel !== undefined) {
      this.himmelRotation.rotation.y = simData.himmelWinkel;
    }
    const res = gibAudioResonanz() || 0;
    this.galaktischerKern.rotation.z += dt * 0.015;
    this.galaktischerKern.scale.setScalar(1.0 + res * 0.04);

    aktualisiereHimmel(Renderer.kamera, dt);
    aktualisiereAtmosphaere(Renderer.kamera, dt);
    aktualisiereKameraSteuerung(dt);
    aktualisiereHimmelsKompass(Renderer.kamera);
    aktualisiereSektorRadar(Renderer.kamera, this.himmelRotation.rotation.y);
    aktualisiereSternenLabels(Renderer.kamera);
    aktualisiereLinienWachstum(dt);
    aktualisiereMythologieKontur(dt);
    aktualisiereLichtPfad(null, dt);
    aktualisiereHimmelHighlight(dt);
    aktualisierePulsarSignale(dt, simData.jetzt || 0);
    aktualisiereDoppelsternsysteme(dt, simData.jetzt || 0);
  }
}