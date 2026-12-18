// app.js – Haupteinstiegspunkt mit modularer Trennung von Renderer und Anwendungslogik
import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, aktualisiereHimmelHighlight, erzeugeSternenstaub, erzeugeSternschnuppen, erzeugeDeepSpaceNebel, aktualisiereHimmel, initialisiereSektorHighlights, erzeugePulsarLeuchtfeuer, aktualisierePulsarSignale, erzeugeIAUGrenzen, aktualisiereDeepSpaceNebel, aktualisiereSternenstaub } from "./himmel.js";
import { aktiviereSternFunkeln, verfeinereClusterLeuchten, konfiguriereBloomUniforms, konfiguriereSternLOD, konfiguriereTemporalStabilitaet, aktiviereSpektralFarben, justiereClusterHalo, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js";
import { initialisiereKarte, gibAudioResonanz } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip, initialisiereAtlasExport, aktualisiereStatus } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung, waehleSternbild } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";

window.THREE = THREE;

// ==========================================
// RENDERER-MODUL: Grafische Ausgabe & WebGL
// ==========================================
export const Renderer = {
  szene: null,
  kamera: null,
  gl: null,
  steuerZiel: null,
  drosselFaktor: 1.0,

  initialisiere() {
    const setup = buehne(0x030714);
    this.szene = setup.szene;
    this.kamera = setup.kamera;
    this.gl = setup.renderer;
    this.los = setup.los;

    this.kamera.position.set(0, 2, 24);
    this.kamera.lookAt(0, 0, 0);
    this.kamera.near = 0.1;
    this.kamera.far = 500;
    this.kamera.updateProjectionMatrix();

    this.steuerZiel = steuerung(this.kamera, this.gl);

    window.__himmelsSzene = this.szene;
    window.__himmelsKamera = this.kamera;

    new MutationObserver(() => {
      document.querySelectorAll("canvas").forEach(c => { if (c !== this.gl.domElement) c.remove(); });
    }).observe(document.body, { childList: true });

    this.gl.domElement.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      console.warn("[Himmelsdom] WebGL-Kontext verloren.");
    });
    this.gl.domElement.addEventListener("webglcontextrestored", () => {
      this.aktualisiereDisplayBrillanz(Store.get("ansicht.kontrastHoch") || false);
    });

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
    if (this.steuerZiel) this.steuerZiel.set(0, 0, 0);
    this.kamera.updateProjectionMatrix();
  },

  rendere() {
    if (this.gl.getContext()?.isContextLost()) return;
    this.gl.setClearColor(0x030714, 1);
    this.gl.render(this.szene, this.kamera);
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
  meteore: [],
  galaktischerKern: null,
  resonanzRinge: [],
  kernHalo: null,
  kernZeit: 0,
  letzteKameraPos: new THREE.Vector3(),
  letzterFrameStempel: performance.now(),
  geglaetteteFrameZeit: 16.6,
  drosselFaktor: 1.0,
  _frameZaehler: 0,

  starte() {
    Renderer.initialisiere();
    konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.88 });

    this.himmelRotation = new THREE.Group();
    this.himmelRotation.name = "HimmelRotation";
    Renderer.szene.add(this.himmelRotation);

    const sternMesh = erzeugeSternenfeld(Renderer.szene, 5000);
    sternMesh.frustumCulled = false;
    this.himmelRotation.add(sternMesh);

    erzeugeSternenstaub(this.himmelRotation, 1000);
    erzeugeDeepSpaceNebel(this.himmelRotation);
    erzeugeSternschnuppen(this.himmelRotation);
    erzeugePulsarLeuchtfeuer(this.himmelRotation);
    erzeugeIAUGrenzen(this.himmelRotation);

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
    this.erzeugeMeteore();

    initialisiereKarte();
    const katalogEl = document.getElementById("katalogContainer") || document.body;
    initialisiereKameraSteuerung({
      kamera: Renderer.kamera, szene: Renderer.szene, renderer: Renderer.gl,
      steuerZiel: Renderer.steuerZiel, sternPositionen, linienGruppe: sternbildLinien,
      linienProSternbild, sternMesh, sternZuSternbild, sternbilder: STERNBILDER
    });
    initialisiereKatalog(STERNBILDER, katalogEl, waehleSternbildGlobal);
    initialisiereHoverTooltip({
      renderer: Renderer.gl, kamera: Renderer.kamera, sternMesh, sternZuSternbild, istZiehenAktiv: () => false
    });
    initialisiereAtlasExport(STERNBILDER);

    this.verbindeEvents();
    Store.hydriere();

    let _letzteZeit = performance.now();
    Renderer.los(() => {
      const jetzt = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (jetzt - _letzteZeit) * 0.001));
      _letzteZeit = jetzt;
      this.frame(dt);
      Renderer.rendere();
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

  erzeugeMeteore() {
    const grp = new THREE.Group();
    Renderer.szene.add(grp);
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const mat = new THREE.LineBasicMaterial({ color: 0xffe899, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const linie = new THREE.Line(geo, mat);
      linie.visible = false;
      grp.add(linie);
      this.meteore.push({ linie, pos: new THREE.Vector3(), vel: new THREE.Vector3(), schweif: new THREE.Vector3(), dauer: 0, maxDauer: 1.0, aktiv: false, warte: 1.5 + Math.random() * 4.0 });
    }
  },

  verbindeEvents() {
    const hinweisBox = document.getElementById("hinweisBox");
    let timer = null;
    const hideHinweis = () => { if (hinweisBox) hinweisBox.style.opacity = "0"; };
    const resetHinweis = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { if (hinweisBox && !Store.get("ruhe.aktiv")) hinweisBox.style.opacity = "0.75"; }, 4000);
    };

    window.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const t = e.key.toLowerCase();
      if (t === "h") {
        const akt = Store.get("ruhe.aktiv") || false;
        Store.set("ruhe.aktiv", !akt);
        Store.emit(!akt ? "ruhe:an" : "ruhe:aus");
      } else if (t === "0" || t === "r") {
        resetKameraAufStandard();
      }
      resetHinweis();
    });

    Renderer.gl.domElement.addEventListener("pointerdown", hideHinweis);
    Renderer.gl.domElement.addEventListener("pointermove", hideHinweis);

    Store.subscribe(Events.SPEKTRAL_TOGGLE, (p) => aktiviereSpektralFarben(p?.aktiv !== false));
    Store.subscribe("ansicht:kontrast", (p) => Renderer.aktualisiereDisplayBrillanz(Boolean(p?.aktiv)));
    Store.subscribe("ruhe:an", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => { el.style.opacity = "0"; el.style.pointerEvents = "none"; });
    });
    Store.subscribe("ruhe:aus", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => { el.style.opacity = "1"; el.style.pointerEvents = "auto"; });
      resetHinweis();
    });
  },

  frame(dt) {
    const jetztMs = performance.now();
    const frameZeitMs = Math.max(0.1, jetztMs - this.letzterFrameStempel);
    this.letzterFrameStempel = jetztMs;

    this.geglaetteteFrameZeit += (frameZeitMs - this.geglaetteteFrameZeit) * 0.1;
    const fps = Math.round(1000 / Math.max(1, this.geglaetteteFrameZeit));

    if (this.geglaetteteFrameZeit > 18.0) {
      this.drosselFaktor = Math.max(0.4, this.drosselFaktor - 0.02);
    } else if (this.geglaetteteFrameZeit < 15.0) {
      this.drosselFaktor = Math.min(1.0, this.drosselFaktor + 0.01);
    }
    Renderer.drosselFaktor = this.drosselFaktor;

    konfiguriereSternLOD({
      nahDistanz: 12.0 * this.drosselFaktor,
      fernDistanz: 550.0 * this.drosselFaktor,
      minOpazitaet: 0.7 + 0.22 * this.drosselFaktor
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

    aktualisiereHimmel(Renderer.kamera, dt);
    aktualisiereAtmosphaere(Renderer.kamera, dt);

    const speed = Store.get("zeit.speed") || 1;
    const himmelWinkel = (Store.get("zeit.ephemeridenOffset") || 0) + (jetzt * 0.0000727 * speed);

    aktualisiereDeepSpaceNebel(dt, 0.1, Renderer.kamera.userData?.geschw || 0, camPos.length() < 30);
    aktualisiereLinienWachstum(dt);
    aktualisiereKameraSteuerung(dt);
    aktualisiereHimmelsKompass(Renderer.kamera);
    aktualisiereSektorRadar(Renderer.kamera, himmelWinkel);
    aktualisiereSternenLabels(Renderer.kamera);
    aktualisiereHimmelHighlight(dt);
    aktualisierePulsarSignale(dt, jetzt);

    // Kern & Meteore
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

    this.meteore.forEach(m => {
      if (!m.aktiv) {
        m.warte -= dt;
        if (m.warte <= 0) {
          m.pos.set((Math.random() - 0.5) * 80, 70 + Math.random() * 20, (Math.random() - 0.5) * 80);
          m.vel.set(-m.pos.x * 0.5, -60, -m.pos.z * 0.5).normalize().multiplyScalar(130.0);
          m.schweif.copy(m.pos);
          m.dauer = 0;
          m.maxDauer = 0.7 + Math.random() * 0.4;
          m.aktiv = true;
          m.linie.visible = true;
        }
        return;
      }
      m.dauer += dt;
      const f = m.dauer / m.maxDauer;
      if (f >= 1.0) { m.aktiv = false; m.linie.visible = false; m.warte = 2.0 + Math.random() * 4.0; return; }
      m.schweif.lerp(m.pos, 0.45);
      m.pos.addScaledVector(m.vel, dt);
      const attr = m.linie.geometry.attributes.position;
      attr.setXYZ(0, m.pos.x, m.pos.y, m.pos.z);
      attr.setXYZ(1, m.schweif.x, m.schweif.y, m.schweif.z);
      attr.needsUpdate = true;
      m.linie.material.opacity = Math.sin(f * Math.PI) * 0.9;
    });
  }
};

App.starte();