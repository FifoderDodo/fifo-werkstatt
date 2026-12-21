// app.js – Haupteinstiegspunkt für die Himmelsdom-Simulation
import { buehne, steuerung } from "./buehne.js"; 
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, erzeugeSternenstaub, erzeugeDeepSpaceNebel, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereDeepSpaceNebel, aktualisiereHimmelHighlight, erzeugeKometen, aktualisiereKometen, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme } from "./himmel.js"; 
import { aktiviereSternFunkeln, verfeinereClusterLeuchten, konfiguriereBloomUniforms, konfiguriereSternLOD, konfiguriereTemporalStabilitaet, aktiviereSpektralFarben, justiereClusterHalo, aktualisiereAtmosphaere, initialisiereAtmosphaereUniforms, erzeugeAtmosphaerenHorizont } from "./atmosphaere.js"; 
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js"; 
import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js"; 
import { initialisiereKatalog, initialisiereHoverTooltip, initialisiereAtlasExport, aktualisiereStatus, UIOverlay } from "./katalogUI.js"; 
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung } from "./kameraSteuerung.js"; 
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js"; 
import { Store, Events } from "./stateMachine.js";

window.THREE = THREE;

export class RenderPipeline {
  constructor(szene, kamera, renderer) {
    this.szene = szene;
    this.kamera = kamera;
    this.renderer = renderer;
    this.drosselFaktor = 1.0;
    this.uniformRegistry = new Map();
    this.shaderRegistry = new Map();
  }
  registriereUniform(name, uniform) {
    this.uniformRegistry.set(name, uniform);
    return uniform;
  }
  registriereShader(id, material, meta = {}) {
    if (!material) return;
    this.shaderRegistry.set(id, { material, meta });
    this.uniformRegistry.forEach((u, name) => {
      if (material.uniforms && material.uniforms[name]) {
        material.uniforms[name] = u;
      }
    });
    this.updateRegistryCountDisplay();
  }
  deregistriereShader(id) {
    this.shaderRegistry.delete(id);
    this.updateRegistryCountDisplay();
  }
  updateRegistryCountDisplay() {
    const txt = document.getElementById("shaderRegistryText");
    if (txt) {
      txt.textContent = `Shader-Registry: ${this.shaderRegistry.size}`;
    }
  }
  holeUniform(name, standardWert = 0) {
    if (!this.uniformRegistry.has(name)) {
      this.uniformRegistry.set(name, { value: standardWert });
    }
    return this.uniformRegistry.get(name);
  }
  updateUniform(name, val) {
    let u = this.uniformRegistry.get(name);
    if (!u) {
      u = { value: val };
      this.uniformRegistry.set(name, u);
    } else {
      u.value = val;
    }
    this.shaderRegistry.forEach(({ material }) => {
      if (material && material.uniforms && material.uniforms[name]) {
        material.uniforms[name].value = val;
      }
    });
    this.updateRegistryCountDisplay();
    this.aktualisiereRegistryPanel();
  }
  aktualisiereRegistryPanel() {
    const panel = document.getElementById("shaderRegistryPanel");
    if (!panel || panel.style.display !== "block") return;
    let html = `<div style='border-bottom:1px solid #446; margin-bottom:5px; padding-bottom:2px;'><strong>Shaders (${this.shaderRegistry.size}):</strong></div>`;
    this.shaderRegistry.forEach(({ meta }, id) => {
      html += `<div style='display:flex; justify-content:space-between; color:#aaccff;'><span>${id}</span><span>${meta.typ || 'Material'}</span></div>`;
    });
    html += "<div style='border-bottom:1px solid #446; margin:6px 0 4px 0; padding-bottom:2px;'><strong>Uniforms:</strong></div>";
    this.uniformRegistry.forEach((u, k) => {
      const val = u.value;
      const displayVal = typeof val === 'number' ? val.toFixed(4) : String(val);
      html += `<div style='display:flex; justify-content:space-between;'><span>${k}:</span><span>${displayVal}</span></div>`;
    });
    panel.innerHTML = html;
  }
  rendere() {
    if (this.renderer.getContext()?.isContextLost()) return;
    this.renderer.setClearColor(0x030714, 1);
    this.renderer.render(this.szene, this.kamera);
  }
}

export const Renderer = {
  szene: null, kamera: null, gl: null, pipeline: null,
  initialisiere() {
    const setup = buehne(0x030714);
    this.szene = setup.szene;
    this.kamera = setup.kamera;
    this.gl = setup.renderer;
    this.pipeline = new RenderPipeline(this.szene, this.kamera, this.gl);
    this.kamera.position.set(0, 3.2, 26.5);
    this.kamera.lookAt(0, 0, 0);
    this.kamera.near = 0.1;
    this.kamera.far = 500;
    this.kamera.updateProjectionMatrix();
    this.steuerZiel = steuerung(this.kamera, this.gl);
    this.gl.domElement.addEventListener("webglcontextlost", (ev) => ev.preventDefault());
    this.gl.domElement.addEventListener("webglcontextrestored", () => this.aktualisiereDisplayBrillanz(Store.get("ansicht.kontrastHoch")));
    this.aktualisiereDisplayBrillanz(Store.get("ansicht.kontrastHoch") || false);
  },

  aktualisiereDisplayBrillanz(kontrastHoch = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const dprFaktor = dpr > 1.5 ? 1.25 : 1.1;
    this.pipeline.updateUniform("uScharfstellung", kontrastHoch ? 1.0 : 0.45);
    this.pipeline.updateUniform("uAntiFuzzy", kontrastHoch ? 3.5 : 1.2); // M216: Maximale Präzision
    konfiguriereBloomUniforms({
      bloomSchwelle: kontrastHoch ? 0.96 : 0.85,
      leuchtStaerke: (kontrastHoch ? 2.8 : 2.0) * dprFaktor
    });
    konfiguriereSternLOD({
      nahDistanz: kontrastHoch ? 5.5 : 9.0,
      fernDistanz: 500.0,
      minOpazitaet: kontrastHoch ? 1.0 : 0.85
    });
    justiereClusterHalo({
      weichheit: kontrastHoch ? 0.35 : 0.52,
      kernKontrast: kontrastHoch ? 2.85 : 2.35
    });
  },

  validiereKamera() {
    const c = this.kamera.position;
    const z = this.steuerZiel;
    const posUngueltig = isNaN(c.x) || isNaN(c.y) || isNaN(c.z) || !isFinite(c.lengthSq()) || c.lengthSq() < 0.04 || c.lengthSq() > 90000;
    const zielUngueltig = z && (isNaN(z.x) || isNaN(z.y) || isNaN(z.z) || !isFinite(z.lengthSq()));
    if (posUngueltig || zielUngueltig) {
      this.resetKamera();
    }
  },

  resetKamera() {
    this.kamera.position.set(0, 3.2, 26.5);
    this.kamera.lookAt(0, 0, 0);
    this.kamera.updateProjectionMatrix();
  }
};

// ==========================================
// KONTROLLER-KLASSEN: Abstraktion der Logik (M222)
// ==========================================

class SimulationController {
  constructor() {
    this.simulierteSekunden = 0;
    this.basisDatum = new Date(2026, 4, 12, 22, 0, 0).getTime();
    this.letzterFrameStempel = performance.now();
    this.geglaetteteFrameZeit = 16.6;
    this.drosselFaktor = 1.0;
  }
  update(dt) {
    const jetztMs = performance.now();
    const frameZeitMs = Math.max(0.1, jetztMs - this.letzterFrameStempel);
    this.letzterFrameStempel = jetztMs;
    this.geglaetteteFrameZeit += (frameZeitMs - this.geglaetteteFrameZeit) * 0.1;
    const fps = Math.round(1000 / Math.max(1, this.geglaetteteFrameZeit));
    if (this.geglaetteteFrameZeit > 20.0) this.drosselFaktor = Math.max(0.6, this.drosselFaktor - 0.01);
    else if (this.geglaetteteFrameZeit < 16.0) this.drosselFaktor = Math.min(1.0, this.drosselFaktor + 0.02);
    const zeitSpeed = Store.get("zeit.speed") ?? 1;
    this.simulierteSekunden += dt * zeitSpeed * 120.0;
    const himmelWinkel = (Store.get("zeit.ephemeridenOffset") || 0) + (this.simulierteSekunden * 0.0000727);
    return { himmelWinkel, fps, frameZeit: this.geglaetteteFrameZeit, drossel: this.drosselFaktor, jetzt: jetztMs * 0.001 };
  }
}

class SceneController {
  constructor(szene, rotationGroup) {
    this.szene = szene;
    this.himmelRotation = rotationGroup;
    this.galaktischerKern = new THREE.Group();
    this.resonanzRinge = [];
    this.kernHalo = null;
    this.kernZeit = 0;
  }
  initialisiere() {
    this.erzeugeEkliptik();
    this.erzeugeGalaktischerKern();
  }
  erzeugeEkliptik() {
    const grp = new THREE.Group();
    grp.rotation.z = 23.44 * (Math.PI / 180);
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const th = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * 98.5, 0, Math.sin(th) * 98.5));
    }
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.08, depthWrite: false })));
    this.himmelRotation.add(grp);
  }
  erzeugeGalaktischerKern() {
    this.galaktischerKern.position.set(0, 16, -42);
    this.galaktischerKern.rotation.x = 0.45;
    const ringFarben = [0x2a488c, 0x3d3280, 0x1d5d7a];
    [12, 19, 27].forEach((radius, i) => {
      const pts = [];
      for (let s = 0; s <= 64; s++) {
        const th = (s / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(th) * radius, Math.sin(th) * radius * 0.72, 0));
      }
      const mat = new THREE.LineBasicMaterial({ color: ringFarben[i], transparent: true, opacity: 0.06 - i * 0.012, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      ring.userData = { basisOpazitaet: mat.opacity, phase: i * 1.3 };
      this.resonanzRinge.push(ring);
      this.galaktischerKern.add(ring);
    });
    this.kernHalo = new THREE.Mesh(new THREE.RingGeometry(1.5, 9.5, 32), new THREE.MeshBasicMaterial({ color: 0x22386e, transparent: true, opacity: 0.045, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.galaktischerKern.add(this.kernHalo);
    this.szene.add(this.galaktischerKern);
  }
  update(dt) {
    this.kernZeit += dt;
    const resonanz = gibAudioResonanz() ?? (Math.sin(this.kernZeit * 1.4) * 0.5 + 0.5) * 0.35;
    this.galaktischerKern.scale.setScalar(1.0 + resonanz * 0.05);
    this.galaktischerKern.rotation.z += dt * 0.015;
    this.resonanzRinge.forEach((ring, idx) => {
      ring.rotation.z += dt * (idx % 2 === 0 ? 0.015 : -0.012);
      const puls = Math.sin(this.kernZeit * 1.6 + ring.userData.phase) * 0.5 + 0.5;
      ring.scale.setScalar(1.0 + (puls * 0.02 + resonanz * 0.025) * (1.0 + idx * 0.14));
      ring.material.opacity = Math.min(0.65, (ring.userData.basisOpazitaet || 0.06) * (0.8 + (resonanz * 0.4 + puls * 0.3) * 0.45));
    });
    this.kernHalo.material.opacity = 0.035 + resonanz * 0.02;
  }
}

// ==========================================
// APP-LOGIK: Kosmische Simulation & UI
// ==========================================

export function resetKameraAufStandard() {
  Renderer.resetKamera();
}

export function waehleSternbildGlobal(sb) {
  if (!sb) return;
  Store.emit("fokus:wechsel", { sternbild: sb });
}

export const App = {
  pipeline: null,
  himmelRotation: null,
  simulation: null,
  sceneCtrl: null,
  letzteKameraPos: new THREE.Vector3(),
  _frameZaehler: 0,
  uiOverlay: null,

  hideHinweis() {
    this.uiOverlay?.hideHinweis();
  },

  resetHinweis() {
    this.uiOverlay?.resetHinweis();
  },

  starte() {
    Renderer.initialisiere();
    this.pipeline = Renderer.pipeline;
    window.APP_PIPELINE = this.pipeline;

    this.himmelRotation = new THREE.Group();
    this.himmelRotation.name = "HimmelRotation";
    Renderer.szene.add(this.himmelRotation);

    this.simulation = new SimulationController();
    this.sceneCtrl = new SceneController(Renderer.szene, this.himmelRotation);
    this.sceneCtrl.initialisiere();

    initialisiereAtmosphaereUniforms(Renderer.pipeline);

    // M216: Der Schwarm (7 Extra-Sterne) nutzt nun ebenfalls den Funkel-Shader
    const swarmGeo = new THREE.BufferGeometry();
    const swarmPos = new Float32Array([0,17,-40, 0.5,16.8,-41, -0.4,17.2,-39, 0.8,16.5,-40.5, -0.6,17.5,-41.2, 0.2,16.2,-39.8, -1.2,17.8,-40.1]);
    swarmGeo.setAttribute('position', new THREE.BufferAttribute(swarmPos, 3));
    const swarmCols = new Float32Array(7 * 3).fill(0.7); // Basis-Farbe
    swarmGeo.setAttribute('color', new THREE.BufferAttribute(swarmCols, 3));
    const swarmSpektral = new Float32Array(7).fill(1.0); // B-Klasse
    swarmGeo.setAttribute('aSpektral', new THREE.BufferAttribute(swarmSpektral, 1));
    const swarmMesh = new THREE.Points(swarmGeo);
    aktiviereSternFunkeln(swarmMesh);
    this.himmelRotation?.add(swarmMesh);

    const sternMesh = erzeugeSternenfeld(Renderer.szene, 5000);
    sternMesh.frustumCulled = false;
    this.himmelRotation.add(sternMesh);

    erzeugeSternenstaub(this.himmelRotation, 1000);
    erzeugeDeepSpaceNebel(this.himmelRotation);
    erzeugePulsarLeuchtfeuer(this.himmelRotation);
    erzeugeIAUGrenzen(this.himmelRotation);
    erzeugeKometen(this.himmelRotation);
    erzeugeDoppelsternsysteme(this.himmelRotation);
    erzeugeAtmosphaerenHorizont(this.himmelRotation);

    aktiviereSternFunkeln(sternMesh);
    aktiviereSpektralFarben(true);

    const sternPositionen = gibSternPositionen();
    const linienProSternbild = new Map();
    gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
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
    this.himmelRotation.add(erzeugeHimmelsRinge(Renderer.szene));
    initialisiereSternenLabels(this.himmelRotation);
    initialisiereSektorHighlights(Renderer.szene);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);

    initialisiereKarte();
    const katalogEl = document.getElementById("katalogContainer") || document.body;
    initialisiereKameraSteuerung({
      kamera: Renderer.kamera, szene: Renderer.szene, renderer: Renderer.gl,
      steuerZiel: Renderer.steuerZiel, sternPositionen, linienGruppe: sternbildLinien,
      linienProSternbild, sternMesh, sternZuSternbild, sternbilder: STERNBILDER
    });
    initialisiereKatalog(STERNBILDER, katalogEl, waehleSternbildGlobal);
    initialisiereAtlasExport(STERNBILDER);

    this.uiOverlay = new UIOverlay(Renderer.pipeline);
    this.verbindeEvents();
    Store.hydriere();

    const me = this;
    let _letzteZeit = performance.now();
    Renderer.gl.setAnimationLoop((time) => {
      if (Renderer.gl.getContext()?.isContextLost()) return;
      const dt = Math.min(0.05, Math.max(0.001, (time - _letzteZeit) * 0.001));
      _letzteZeit = time;
      me.frame(dt);
      Renderer.pipeline.rendere();
    });
  },

  verbindeEvents() {
    Store.subscribe("kamera:reset", () => resetKameraAufStandard());
    Renderer.gl.domElement.addEventListener("pointerdown", () => this.hideHinweis());
    Renderer.gl.domElement.addEventListener("pointermove", () => this.hideHinweis());
    Store.subscribe(Events.SPEKTRAL_TOGGLE, (p) => aktiviereSpektralFarben(p?.aktiv !== false));
    Store.subscribe("ansicht:kontrast", (p) => Renderer.aktualisiereDisplayBrillanz(Boolean(p?.aktiv)));
  },

  frame(dt) {
    const s = this.simulation.update(dt);
    Renderer.drosselFaktor = s.drossel;
    Renderer.pipeline.updateUniform("uZeit", s.jetzt);
    Renderer.validiereKamera();

    const camPos = Renderer.kamera.position;
    Renderer.kamera.userData.geschw = this.letzteKameraPos.distanceTo(camPos) / dt;
    this.letzteKameraPos.copy(camPos);

    const kontrastAktiv = Store.get("ansicht.kontrastHoch") || false;
    Renderer.pipeline.updateUniform("uNahDistanz", kontrastAktiv ? 5.5 : 8.0);
    Renderer.pipeline.updateUniform("uAntiFuzzy", kontrastAktiv ? 3.5 : 1.2);

    this._frameZaehler++;
    if (this._frameZaehler % 15 === 0) {
      this.uiOverlay?.aktualisierePerf(s.frameZeit, s.fps, s.drossel);
      this.uiOverlay?.aktualisiereDatum(this.simulation.basisDatum, this.simulation.simulierteSekunden);
      if (document.getElementById("shaderRegistryPanel")?.style.display === "block") Renderer.pipeline.aktualisiereRegistryPanel();
    }

    if (this.himmelRotation) this.himmelRotation.rotation.y = s.himmelWinkel;

    const zeitSpeed = Store.get("zeit.speed") ?? 1;
    const simDt = dt * zeitSpeed;

    aktualisiereHimmel(Renderer.kamera, simDt);
    aktualisiereKometen(simDt);
    aktualisiereAtmosphaere(Renderer.kamera, simDt);
    aktualisiereDeepSpaceNebel(simDt, 0.1, Renderer.kamera.userData?.geschw || 0, camPos.length() < 30);
    aktualisiereLinienWachstum(dt);
    
    if (this.sternbildLinienBatch) {
      const d = camPos.lengthSq();
      if (Math.abs(d - (this.sternbildLinienBatch.userData.lastDist || 0)) > 500) {
         this.sternbildLinienBatch.visible = d < 45000;
         this.sternbildLinienBatch.userData.lastDist = d;
      }
    }

    this.sceneCtrl.update(dt);
    aktualisiereKameraSteuerung(dt);
    aktualisiereHimmelsKompass(Renderer.kamera);
    aktualisiereSektorRadar(Renderer.kamera, s.himmelWinkel);
    aktualisiereSternenLabels(Renderer.kamera);
    aktualisiereHimmelHighlight(dt);
    aktualisierePulsarSignale(dt, s.jetzt);
    aktualisiereDoppelsternsysteme(simDt, s.jetzt);
  }
};

App.starte();