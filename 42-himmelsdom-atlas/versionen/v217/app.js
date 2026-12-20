// app.js – Haupteinstiegspunkt für die Himmelsdom-Simulation
import { buehne, steuerung } from "./buehne.js"; import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, erzeugeSternenstaub, erzeugeDeepSpaceNebel, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereDeepSpaceNebel, aktualisiereHimmelHighlight, erzeugeKometen, aktualisiereKometen } from "./himmel.js"; import { aktiviereSternFunkeln, verfeinereClusterLeuchten, konfiguriereBloomUniforms, konfiguriereSternLOD, konfiguriereTemporalStabilitaet, aktiviereSpektralFarben, justiereClusterHalo, aktualisiereAtmosphaere } from "./atmosphaere.js"; import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js"; import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js"; import { initialisiereKatalog, initialisiereHoverTooltip, initialisiereAtlasExport, aktualisiereStatus } from "./katalogUI.js"; import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung } from "./kameraSteuerung.js"; import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js"; import { Store, Events } from "./stateMachine.js";

window.THREE = THREE;

export class RenderPipeline {
  constructor(szene, kamera, renderer) {
    this.szene = szene;
    this.kamera = kamera;
    this.renderer = renderer;
    this.drosselFaktor = 1.0;
    this.uniformRegistry = new Map();
  }
  registriereUniform(name, uniform) { this.uniformRegistry.set(name, uniform); }
  updateUniform(name, val) {
    const u = this.uniformRegistry.get(name);
    if (u) {
      u.value = val;
      const knopf = document.getElementById("shaderRegistryKnopf");
      if (knopf) knopf.textContent = `Shader-Registry: ${this.uniformRegistry.size}`;
      this.aktualisiereRegistryPanel();
    }
  }
  aktualisiereRegistryPanel() {
    const panel = document.getElementById("shaderRegistryPanel");
    if (!panel || panel.style.display !== "block") return;
    let html = "<div style='border-bottom:1px solid #446; margin-bottom:5px; padding-bottom:2px;'><strong>Uniforms:</strong></div>";
    this.uniformRegistry.forEach((u, k) => {
      const val = u.value;
      const displayVal = typeof val === 'number' ? val.toFixed(4) : String(val);
      html += `<div style='display:flex; justify-content:space-between;'><span>${k}:</span><span>${displayVal}</span></div>`;
    });
    panel.innerHTML = html;
  }
  syncAllUniforms(name, val) {
    if (this.uniformRegistry.has(name)) this.uniformRegistry.get(name).value = val;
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
    this.kamera.position.set(0, 2, 24);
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
    const dprFaktor = dpr > 1.5 ? 1.3 : 1.15;
    konfiguriereBloomUniforms({
      bloomSchwelle: kontrastHoch ? 0.88 : 0.72,
      leuchtStaerke: (kontrastHoch ? 2.6 : 2.2) * dprFaktor
    });
    konfiguriereSternLOD({
      nahDistanz: kontrastHoch ? 7.0 : 12.0,
      fernDistanz: 550.0,
      minOpazitaet: kontrastHoch ? 1.0 : 0.92
    });
    justiereClusterHalo({
      weichheit: kontrastHoch ? 0.48 : 0.62,
      kernKontrast: kontrastHoch ? 2.35 : 2.15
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
    this.kamera.position.set(0, 2, 24);
    this.kamera.lookAt(0, 0, 0);
    this.kamera.updateProjectionMatrix();
  }
};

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
  himmelRotation: null,
  hinweisTimer: null,
  galaktischerKern: null,
  resonanzRinge: [],
  kernHalo: null,
  kernZeit: 0,
  letzteKameraPos: new THREE.Vector3(),
  letzterFrameStempel: performance.now(),
  geglaetteteFrameZeit: 16.6,
  drosselFaktor: 1.0,
  simulierteSekunden: 0,
  basisDatum: new Date(2026, 4, 12, 22, 0, 0).getTime(),
  _frameZaehler: 0,

  hideHinweis() {
    const hinweisBox = document.getElementById("hinweisBox");
    if (hinweisBox) hinweisBox.style.opacity = "0";
  },

  resetHinweis() {
    const hinweisBox = document.getElementById("hinweisBox");
    if (this.hinweisTimer) clearTimeout(this.hinweisTimer);
    this.hinweisTimer = setTimeout(() => {
      if (hinweisBox && !Store.get("ruhe.aktiv")) hinweisBox.style.opacity = "0.75";
    }, 4000);
  },

  starte() {
    Renderer.initialisiere();

    this.himmelRotation = new THREE.Group();
    this.himmelRotation.name = "HimmelRotation";
    Renderer.szene.add(this.himmelRotation);
    window.APP_PIPELINE = Renderer.pipeline;

    const pipe = Renderer.pipeline;
    pipe.registriereUniform("uBloomSchwelle", { value: 0.72 });
    pipe.registriereUniform("uLeuchtStaerke", { value: 2.2 });
    pipe.registriereUniform("uNahDistanz", { value: 12.0 });
    pipe.registriereUniform("uFernDistanz", { value: 550.0 });
    pipe.registriereUniform("uZeit", { value: 0 });
    pipe.registriereUniform("uBewegungsFaktor", { value: 0 });
    pipe.registriereUniform("uTaaAktiv", { value: 1.0 });
    pipe.registriereUniform("uTaaStaerke", { value: 0.88 });
    pipe.registriereUniform("uExtinktionsKoef", { value: 0.25 });
    pipe.registriereUniform("uAtmosphaereAktiv", { value: 1.0 });
    pipe.registriereUniform("uRayleighBlauVerlust", { value: 0.65 });
    pipe.registriereUniform("uRayleighGruenVerlust", { value: 0.35 });
    pipe.registriereUniform("uRayleighRotVerlust", { value: 0.10 });
    pipe.registriereUniform("uHorizontHoehe", { value: 0.0 });
    pipe.registriereUniform("uMinTransmission", { value: 0.08 });
    pipe.registriereUniform("uZenitTransmission", { value: 0.98 });

  const sternMesh = erzeugeSternenfeld(Renderer.szene, 5000);
  sternMesh.frustumCulled = false;
  this.himmelRotation.add(sternMesh);

  erzeugeSternenstaub(this.himmelRotation, 1000);
    erzeugeDeepSpaceNebel(this.himmelRotation);
    // Sternschnuppen werden in himmel.js erzeugt und via aktualisiereHimmel gepflegt
    erzeugePulsarLeuchtfeuer(this.himmelRotation);
    erzeugeIAUGrenzen(this.himmelRotation);
    erzeugeKometen(this.himmelRotation);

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

    initialisiereHimmelsKompass();
    this.himmelRotation.add(erzeugeHimmelsRinge(Renderer.szene));
    initialisiereSternenLabels(this.himmelRotation);
    initialisiereSektorHighlights(Renderer.szene);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);

    this.erzeugeEkliptik();
    this.erzeugeGalaktischerKern();
    // Meteore (eigene Partikel) bleiben als zusätzliches visuelles Element

    initialisiereKarte();
    const katalogEl = document.getElementById("katalogContainer") || document.body;
    initialisiereKameraSteuerung({
      kamera: Renderer.kamera, szene: Renderer.szene, renderer: Renderer.gl,
      steuerZiel: Renderer.steuerZiel, sternPositionen, linienGruppe: sternbildLinien,
      linienProSternbild, sternMesh, sternZuSternbild, sternbilder: STERNBILDER
    });
    initialisiereKatalog(STERNBILDER, katalogEl, waehleSternbildGlobal);
    initialisiereAtlasExport(STERNBILDER);

    this.verbindeEvents();
    Store.hydriere();
    
    // Shader-Registry Toggle
    const srKnopf = document.getElementById("shaderRegistryKnopf");
    const srPanel = document.getElementById("shaderRegistryPanel");
    if (srKnopf && srPanel) {
      srKnopf.addEventListener("click", () => {
        const istSichtbar = srPanel.style.display === "block";
        srPanel.style.display = istSichtbar ? "none" : "block";
        srKnopf.classList.toggle("aktiv", !istSichtbar);
        if (!istSichtbar) Renderer.pipeline.aktualisiereRegistryPanel();
      });
    }

    // Zeit-Knopf Event-Handling
    ["zeitPause", "zeit1x", "zeit10x", "zeit100x"].forEach((id, i) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          const speeds = [0, 1, 10, 100];
          Store.set("zeit.speed", speeds[i]);
          document.querySelectorAll("#zeitSteuerung .hud-knopf").forEach(b => b.classList.remove("aktiv"));
          btn.classList.add("aktiv");
        });
      }
    });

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

  erzeugeEkliptik() {
    const grp = new THREE.Group();
    grp.rotation.z = 23.44 * (Math.PI / 180);
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const th = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * 98.5, 0, Math.sin(th) * 98.5));
    }
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.12, depthWrite: false })));
    this.himmelRotation.add(grp);
  },

  erzeugeGalaktischerKern() {
    this.galaktischerKern = new THREE.Group();
    this.galaktischerKern.position.set(0, 16, -42);
    this.galaktischerKern.rotation.x = 0.45;
    const ringFarben = [0x3258a8, 0x4f3ea0, 0x247498];
    [12, 19, 27].forEach((radius, i) => {
      const pts = [];
      for (let s = 0; s <= 64; s++) {
        const th = (s / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(th) * radius, Math.sin(th) * radius * 0.72, 0));
      }
      const mat = new THREE.LineBasicMaterial({ color: ringFarben[i], transparent: true, opacity: 0.10 - i * 0.018, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      ring.userData = { basisOpazitaet: mat.opacity, phase: i * 1.3 };
      this.resonanzRinge.push(ring);
      this.galaktischerKern.add(ring);
    });
    this.kernHalo = new THREE.Mesh(new THREE.RingGeometry(1.5, 9.5, 32), new THREE.MeshBasicMaterial({ color: 0x284488, transparent: true, opacity: 0.07, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.galaktischerKern.add(this.kernHalo);
    Renderer.szene.add(this.galaktischerKern);
  },

  // erzeugeMeteore() entfernt – Sternschnuppen laufen zentral über himmel.js

  verbindeEvents() {
    const kontrastKnopf = document.getElementById("kontrastKnopf");
    if (kontrastKnopf) {
      kontrastKnopf.addEventListener("click", () => {
        const akt = !Store.get("ansicht.kontrastHoch");
        Store.set("ansicht.kontrastHoch", akt);
        Store.emit("ansicht:kontrast", { aktiv: akt });
        kontrastKnopf.classList.toggle("aktiv", akt);
        const a11yEl = document.getElementById("a11yText");
        if (a11yEl) a11yEl.textContent = akt ? "Hoher Kontrast aktiv" : "ARIA & Screenreader bereit";
      });
    }

    Store.subscribe("fokus:wechsel", (p) => {
      if (p?.sternbild) {
        const a11yEl = document.getElementById("a11yText");
        const katStatus = document.getElementById("katalogStatus");
        const msg = `Sternbild: ${p.sternbild.name}`;
        if (a11yEl) a11yEl.textContent = msg;
        if (katStatus) katStatus.textContent = msg;
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      const actions = {
        "h": () => { const a = !Store.get("ruhe.aktiv"); Store.set("ruhe.aktiv", a); Store.emit(a ? "ruhe:an" : "ruhe:aus"); },
        "r": () => resetKameraAufStandard(),
        "0": () => resetKameraAufStandard(),
        "+": () => Store.set("zeit.speed", (Store.get("zeit.speed") ?? 1) * 2),
        "-": () => Store.set("zeit.speed", Math.max(0, (Store.get("zeit.speed") ?? 1) * 0.5)),
        "escape": () => { if(Store.get("ruhe.aktiv")) { Store.set("ruhe.aktiv", false); Store.emit("ruhe:aus"); } }
      };
      if (actions[k]) {
        actions[k]();
        this.resetHinweis();
      }
    });

    Renderer.gl.domElement.addEventListener("pointerdown", () => this.hideHinweis());
    Renderer.gl.domElement.addEventListener("pointermove", () => this.hideHinweis());

    Store.subscribe(Events.SPEKTRAL_TOGGLE, (p) => aktiviereSpektralFarben(p?.aktiv !== false));
    Store.subscribe("ansicht:kontrast", (p) => Renderer.aktualisiereDisplayBrillanz(Boolean(p?.aktiv)));
    Store.subscribe("ruhe:an", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => { el.style.opacity = "0"; el.style.pointerEvents = "none"; });
    });
    Store.subscribe("ruhe:aus", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => { el.style.opacity = "1"; el.style.pointerEvents = "auto"; });
      this.resetHinweis();
    });
  },

  frame(dt) {
    const jetztMs = performance.now();
    const frameZeitMs = Math.max(0.1, jetztMs - this.letzterFrameStempel);
    this.letzterFrameStempel = jetztMs;

    this.geglaetteteFrameZeit += (frameZeitMs - this.geglaetteteFrameZeit) * 0.1;
    const fps = Math.round(1000 / Math.max(1, this.geglaetteteFrameZeit));

    if (this.geglaetteteFrameZeit > 20.0) {
      this.drosselFaktor = Math.max(0.6, this.drosselFaktor - 0.01);
    } else if (this.geglaetteteFrameZeit < 16.0) {
      this.drosselFaktor = Math.min(1.0, this.drosselFaktor + 0.02);
    }
    Renderer.drosselFaktor = this.drosselFaktor;

    Renderer.pipeline.updateUniform("uNahDistanz", 8.0);
    Renderer.pipeline.updateUniform("uFernDistanz", 550.0);
    konfiguriereSternLOD({
      nahDistanz: 8.0,
      fernDistanz: 550.0,
      minOpazitaet: 0.85
    });

    this._frameZaehler++;
    if (this._frameZaehler % 15 === 0) {
      const perfEl = document.getElementById("perfMonitor");
      if (perfEl) {
        const lodProzent = Math.round(this.drosselFaktor * 100);
        perfEl.textContent = `${this.geglaetteteFrameZeit.toFixed(1)} ms | ${fps} FPS (${lodProzent}%)`;
        perfEl.style.color = fps < 45 ? "#ffaa88" : fps < 55 ? "#ffd066" : "#7fa8ff";
      }
    }

    const jetzt = jetztMs * 0.001;
    Renderer.validiereKamera();

    const camPos = Renderer.kamera.position;
    Renderer.kamera.userData.geschw = this.letzteKameraPos.distanceTo(camPos) / dt;
    this.letzteKameraPos.copy(camPos);

    const zeitSpeed = Store.get("zeit.speed") ?? 1;
    const simDt = dt * zeitSpeed;
    this.simulierteSekunden += simDt * 120.0; // 1 Sekunde Echtzeit = 2 Minuten Himmelslauf bei 1x

    const himmelWinkel = (Store.get("zeit.ephemeridenOffset") || 0) + (this.simulierteSekunden * 0.0000727);
    if (this.himmelRotation) {
      this.himmelRotation.rotation.y = himmelWinkel;
    }

    if (this._frameZaehler % 10 === 0) {
      if (document.getElementById("shaderRegistryPanel").style.display === "block") Renderer.pipeline.aktualisiereRegistryPanel();
      const datumEl = document.getElementById("datumAnzeige");
      if (datumEl) {
        const aktZeit = new Date(this.basisDatum + this.simulierteSekunden * 1000);
        const y = aktZeit.getFullYear();
        const m = String(aktZeit.getMonth() + 1).padStart(2, "0");
        const d = String(aktZeit.getDate()).padStart(2, "0");
        const hh = String(aktZeit.getHours()).padStart(2, "0");
        const mm = String(aktZeit.getMinutes()).padStart(2, "0");
        datumEl.textContent = `${y}-${m}-${d} ${hh}:${mm}`;
      }
    }

    aktualisiereHimmel(Renderer.kamera, simDt);
    aktualisiereKometen(simDt);
    aktualisiereAtmosphaere(Renderer.kamera, simDt);

    aktualisiereDeepSpaceNebel(simDt, 0.1, Renderer.kamera.userData?.geschw || 0, camPos.length() < 30);
    aktualisiereLinienWachstum(dt);
    aktualisiereKameraSteuerung(dt);
    aktualisiereHimmelsKompass(Renderer.kamera);
    aktualisiereSektorRadar(Renderer.kamera, himmelWinkel);
    aktualisiereSternenLabels(Renderer.kamera);
    aktualisiereHimmelHighlight(dt);
    aktualisierePulsarSignale(dt, jetzt);

    // Kern
    this.kernZeit += dt;
    const resonanz = gibAudioResonanz() ?? (Math.sin(this.kernZeit * 1.4) * 0.5 + 0.5) * 0.35;
    this.galaktischerKern.scale.setScalar(1.0 + resonanz * 0.06);
    this.galaktischerKern.rotation.z += dt * 0.015;
    this.resonanzRinge.forEach((ring, idx) => {
      ring.rotation.z += dt * (idx % 2 === 0 ? 0.015 : -0.012);
      const puls = Math.sin(this.kernZeit * 1.6 + ring.userData.phase) * 0.5 + 0.5;
      ring.scale.setScalar(1.0 + (puls * 0.02 + resonanz * 0.028) * (1.0 + idx * 0.16));
      ring.material.opacity = Math.min(0.85, (ring.userData.basisOpazitaet || 0.15) * (0.8 + (resonanz * 0.5 + puls * 0.35) * 0.5));
    });
    this.kernHalo.material.opacity = 0.05 + resonanz * 0.03;

    // Meteore entfernt – Sternschnuppen laufen zentral über himmel.js
  }
};

App.starte();