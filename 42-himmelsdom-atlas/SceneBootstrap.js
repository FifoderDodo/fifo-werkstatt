import { erzeugeSternenfeld, aktualisiereHimmel, setzeSternMeshRef, gibSternPositionen, gibSpektralDaten, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme, erzeugeDeepSpaceNebel, erzeugeZodiakalLicht, erzeugeSternenstaub, bindeHimmelView } from "./himmel.js";
import { erzeugeHimmelsGitternetz } from "./gitter.js";
import { initialisiereAtmosphaereUniforms, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { pruefeKameraKonsistenz, aktualisiereKameraSteuerung, initialisiereKameraSteuerung } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum, aktualisiereMythologieKontur, baueMythologieDaten, bindeSternbildView } from "./katalogDaten.js";
import { initialisiereKatalog, initialisiereHoverTooltip, initialisiereAtlasExport, aktualisiereStatus } from "./katalogUI.js";

// M268/M282: Zentrales State- & Event-System für saubere Data/View-Trennung
export const Events = {
  FOKUS_WECHSEL: "fokus:wechsel",
  LESEZEICHEN_AENDERUNG: "lese:a",
  BESUCHT_AENDERUNG: "besuch:a",
  NOTIZ_AENDERUNG: "notiz:a",
  DATEN_BEREIT: "daten:bereit",
  TOUR_START: "tour:start",
  TOUR_STOPP: "tour:stopp"
};
class GlobalStore {
  constructor() { this._s = new Map(); this._l = new Map(); }
  get(k) { return this._s.get(k); }
  set(k, v) { this._s.set(k, v); this.emit(k, v); }
  subscribe(e, f) { if (!this._l.has(e)) this._l.set(e, []); this._l.get(e).push(f); }
  emit(e, d) { (this._l.get(e) || []).forEach(f => f(d)); }
}
export const Store = new GlobalStore();

export class RenderPipeline {
  constructor() {
    this.uniforms = {};
    this.shaders = new Map();
    this._materialToName = new WeakMap();
    this.reloadCount = 0;
  }

  getUniform(name) {
    return this.uniforms[name];
  }

  holeUniform(name, standardWert = 0) {
    if (!this.uniforms[name]) this.uniforms[name] = { value: standardWert };
    return this.uniforms[name];
  }

  updateUniform(name, wert) {
    const u = this.uniforms[name];
    if (!u) {
      this.uniforms[name] = { value: wert };
      return;
    }
    if (u.value && typeof u.value.copy === "function" && wert && typeof wert === "object") {
      u.value.copy(wert);
    } else {
      u.value = wert;
    }
  }

  registriereShader(name, material, meta = {}) {
    if (!name || !material) return null;
    const alterName = this._materialToName.get(material);
    if (alterName && alterName !== name) {
      this.shaders.delete(alterName);
    }
    this._materialToName.set(material, name);

    if (material.uniforms) {
      for (const key of Object.keys(material.uniforms)) {
        if (this.uniforms[key]) {
          material.uniforms[key] = this.uniforms[key];
        } else {
          this.uniforms[key] = material.uniforms[key];
        }
      }
    }

    const bisher = this.shaders.get(name);
    const eintrag = {
      name,
      material,
      meta: { ...(bisher?.meta || {}), ...meta },
      version: bisher ? bisher.version : 1,
      lastReload: bisher?.lastReload || 0
    };
    this.shaders.set(name, eintrag);
    this._aktualisiereBadges();
    return eintrag;
  }

  hotReload(zielName = null) {
    let anzahl = 0;
    const jetzt = performance.now();
    this.shaders.forEach((eintrag, key) => {
      if (zielName && key !== zielName) return;
      if (eintrag.material) {
        eintrag.material.needsUpdate = true;
        eintrag.version += 1;
        eintrag.lastReload = jetzt;
        anzahl += 1;
      }
    });
    this.reloadCount += 1;
    this._aktualisiereBadges(true);
    this.aktualisiereRegistryPanel();
    Store.emit("pipeline:hotreload", { anzahl, reloadCount: this.reloadCount, zielName });
    return anzahl;
  }

  _aktualisiereBadges(istReload = false) {
    const n = this.shaders.size;
    const badge = document.getElementById("shaderRegistryText");
    if (badge) badge.textContent = `Shader-Registry: ${n}`;
    const hotBadge = document.getElementById("shaderHotBadge");
    if (hotBadge) {
      hotBadge.textContent = `⚡ Pipeline: ${n}`;
      if (istReload) {
        hotBadge.style.borderColor = "rgba(80, 227, 194, 0.55)";
        hotBadge.style.color = "#9ff5e2";
        setTimeout(() => {
          hotBadge.style.borderColor = "";
          hotBadge.style.color = "";
        }, 800);
      }
    }
  }

  aktualisiereRegistryPanel() {
    const panel = document.getElementById("shaderRegistryPanel");
    if (!panel) return;
    const uniformNamen = Object.keys(this.uniforms).join(", ") || "—";
    const zeilen = Array.from(this.shaders.entries())
      .map(([n, info]) => {
        const uCount = info.material?.uniforms ? Object.keys(info.material.uniforms).length : 0;
        return `<div style="display:flex;justify-content:space-between;gap:6px;padding:2px 0;border-bottom:1px solid rgba(140,200,255,0.08);">
          <span>✦ <b>${n}</b> <span style="opacity:0.65;">(${info.meta?.modul || "core"})</span></span>
          <span style="color:#50e3c2;">v${info.version} · ${uCount}U</span>
        </div>`;
      })
      .join("");
    panel.innerHTML = `
      <div class="audit-titel"><span>RenderPipeline (${this.shaders.size})</span><span>v${this.reloadCount}</span></div>
      <div style="font-size:0.50rem;color:#9abce8;margin-bottom:4px;">Uniforms: ${uniformNamen}</div>
      ${zeilen || "<div>Keine Shader registriert</div>"}
    `;
  }
}

function erzeugePipeline() {
  return new RenderPipeline();
}

/**
 * SceneBootstrap kapselt die Initialisierung und den Render-Loop-Sync.
 * Dies entkoppelt die App-Logik vom Three.js Boilerplate.
 */
export class SceneBootstrap {
  constructor(szene, kamera, renderer, ziel, store = Store) {
    this.szene = szene;
    this.kamera = kamera;
    this.renderer = renderer;
    this.ziel = ziel;
    this.store = store;
    this.pipeline = erzeugePipeline();
    window.APP_PIPELINE = this.pipeline;
    this.uiOverlay = null;
  }

  initialisieren() {
    // 1. Shader & Atmosphäre
    initialisiereAtmosphaereUniforms(this.pipeline);

    // 2. Primäre Himmelskörper & Nebel
    const sterne = erzeugeSternenfeld(this.szene, 12000);
    setzeSternMeshRef(sterne);
    erzeugeDoppelsternsysteme(this.szene);
    erzeugeDeepSpaceNebel(this.szene);
    erzeugeZodiakalLicht(this.szene);
    erzeugeSternenstaub(this.szene);

    // 3. Sternbilder, Linien & Katalog
    const sternPositionen = gibSternPositionen();
    this.sternbilder = STERNBILDER;
    this.sternPositionen = sternPositionen;
    gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sterne);
    const linienProSternbild = new Map();
    const linienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen, this.szene, linienProSternbild);
    const sternZuSternbild = new Map();
    STERNBILDER.forEach((sb) => {
      (sb.indices || []).forEach(([a, b]) => {
        if (!sternZuSternbild.has(a)) sternZuSternbild.set(a, sb);
        if (!sternZuSternbild.has(b)) sternZuSternbild.set(b, sb);
      });
    });

    // 4. Orientierungssysteme & Interaktion
    erzeugeHimmelsGitternetz(this.szene);

    // M282: Zentrale Data-Schicht im Store ablegen
    this.store.set("daten.sternenfeld", {
      anzahl: sternPositionen.length,
      positionen: sternPositionen,
      spektral: gibSpektralDaten(),
      sternZuSternbild
    });
    this.store.set("daten.sternbilder", STERNBILDER);
    this.store.set("daten.mythologie", baueMythologieDaten(STERNBILDER));

    // M282: View-Schichten (Shader, Lines, Konturen) über Store/Events binden
    bindeHimmelView(this.store, Events);
    bindeSternbildView(this.store, Events, this.szene, linienProSternbild, sternPositionen, linienGruppe);

    initialisiereKameraSteuerung({
      kamera: this.kamera,
      szene: this.szene,
      renderer: this.renderer,
      steuerZiel: this.ziel,
      sternPositionen,
      linienGruppe,
      linienProSternbild,
      sternMesh: sterne,
      sternZuSternbild,
      sternbilder: STERNBILDER
    });

    const katContainer = document.getElementById("katalogContainer");
    if (katContainer) {
      initialisiereKatalog(STERNBILDER, katContainer, (sb) => this.store.emit(Events.FOKUS_WECHSEL, { sternbild: sb }));
    }
    initialisiereAtlasExport(STERNBILDER);
    initialisiereHoverTooltip({
      renderer: this.renderer,
      kamera: this.kamera,
      sternMesh: sterne,
      sternZuSternbild,
      istZiehenAktiv: () => false
    });

    // Start-Fokus auf Orion (falls vorhanden)
    const startSB = STERNBILDER.find(s => s.name === "Orion");
    if (startSB) this.store.emit(Events.FOKUS_WECHSEL, { sternbild: startSB });

    // 5. Sicherheits-Check & Daten-Bereit-Signal
    pruefeKameraKonsistenz();
    this.store.emit(Events.DATEN_BEREIT, { sterne: sternPositionen.length, sternbilder: STERNBILDER.length });
    aktualisiereStatus("Sternen-Archiv bereit");
    console.log("Himmelsdom-Atlas: Szene erfolgreich initialisiert.");
  }

  update(t, dt = 0.016) {
    // Zentrale Uniform-Assets & Module deterministisch aktualisieren
    this.pipeline.updateUniform("uZeit", t * 0.001);
    aktualisiereHimmel(dt);
    aktualisiereDoppelsternsysteme(dt);
    aktualisiereLinienWachstum(dt);
    aktualisiereMythologieKontur(dt);
    aktualisiereAtmosphaere(this.kamera, dt);
    aktualisiereKameraSteuerung(dt);

    // Kamera-Sicherung
    if (Math.floor(t) % 100 === 0) pruefeKameraKonsistenz();

    // M281: Auto-Hot-Reload-Demo nach 2.2 Sekunden (einmalig) sichtbar machen
    if (!this._hotReloadDemoDone && t > 2200) {
      this._hotReloadDemoDone = true;
      this.pipeline.hotReload();
      const panel = document.getElementById("shaderRegistryPanel");
      if (panel) panel.style.display = "none"; // Panel standardmäßig ausgeblendet
      console.log(`[M281] Auto-Hot-Reload: Shader aktualisiert (v${this.pipeline.reloadCount})`);
    }
  }
}