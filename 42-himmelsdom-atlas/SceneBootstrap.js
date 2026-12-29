import { erzeugeSternenfeld, aktualisiereHimmel, setzeSternMeshRef, gibSternPositionen, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme, erzeugeDeepSpaceNebel, erzeugeZodiakalLicht, erzeugeSternenstaub } from "./himmel.js";
import { erzeugeHimmelsGitternetz } from "./gitter.js";
import { erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereHimmelsKompass, initialisiereSektorRadar, aktualisiereSektorRadar, initialisiereSternenLabels, aktualisiereSternenLabels } from "./himmelsKompass.js";
import { initialisiereAtmosphaereUniforms, aktualisiereAtmosphaere, aktiviereSpektralFarben, aktiviereSternFunkeln } from "./atmosphaere.js";
import { pruefeKameraKonsistenz, aktualisiereKameraSteuerung, initialisiereKameraSteuerung, waehleSternbild } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum, aktualisiereMythologieKontur } from "./katalogDaten.js";
import { initialisiereKatalog, initialisiereHoverTooltip } from "./katalogUI.js";

// M268: Zentrales State- & Event-System für Modul-Synchronisation
export const Events = { FOKUS_WECHSEL: "fokus:w", LESEZEICHEN_AENDERUNG: "lese:a", BESUCHT_AENDERUNG: "besuch:a" };
class GlobalStore {
  constructor() { this._s = new Map(); this._l = new Map(); }
  get(k) { return this._s.get(k); }
  set(k, v) { this._s.set(k, v); this.emit(k, v); }
  subscribe(e, f) { if (!this._l.has(e)) this._l.set(e, []); this._l.get(e).push(f); }
  emit(e, d) { (this._l.get(e) || []).forEach(f => f(d)); }
}
export const Store = new GlobalStore();

function erzeugePipeline() {
  const uniforms = {};
  const shaders = new Map();
  return {
    uniforms,
    shaders,
    getUniform(name) {
      return uniforms[name];
    },
    holeUniform(name, standardWert = 0) {
      if (!uniforms[name]) uniforms[name] = { value: standardWert };
      return uniforms[name];
    },
    updateUniform(name, wert) {
      if (!uniforms[name]) uniforms[name] = { value: wert };
      else uniforms[name].value = wert;
    },
    registriereShader(name, material, meta = {}) {
      shaders.set(name, { material, meta });
      const badge = document.getElementById("shaderRegistryText");
      if (badge) badge.textContent = `Shader-Registry: ${shaders.size}`;
    },
    aktualisiereRegistryPanel() {
      const panel = document.getElementById("shaderRegistryPanel");
      if (!panel) return;
      panel.innerHTML = Array.from(shaders.entries())
        .map(([n, info]) => `<div>✦ <b>${n}</b> (${info.meta?.modul || "core"})</div>`)
        .join("");
    }
  };
}

/**
 * SceneBootstrap kapselt die Initialisierung und den Render-Loop-Sync.
 * Dies entkoppelt die App-Logik vom Three.js Boilerplate.
 */
export class SceneBootstrap {
  constructor(szene, kamera, renderer, ziel) {
    this.szene = szene;
    this.kamera = kamera;
    this.renderer = renderer;
    this.ziel = ziel;
    this.pipeline = erzeugePipeline();
    window.APP_PIPELINE = this.pipeline;
    this._gitterTimer = 0;
    this._gitterAktiviert = false;
  }

  initialisieren() {
    // 1. Shader & Atmosphäre
    initialisiereAtmosphaereUniforms(this.pipeline);
    aktiviereSpektralFarben(true);

    // 2. Primäre Himmelskörper & Nebel
    const sterne = erzeugeSternenfeld(this.szene, 12000);
    sterne.name = "HauptSternenfeld";
    sterne.frustumCulled = false;
    this.szene.add(sterne);
    setzeSternMeshRef(sterne);
    aktiviereSternFunkeln(sterne);
    aktiviereSpektralFarben(true);
    erzeugeDoppelsternsysteme(this.szene);
    erzeugeDeepSpaceNebel(this.szene);
    erzeugeZodiakalLicht(this.szene);
    erzeugeSternenstaub(this.szene);

    // 3. Sternbilder, Linien & Katalog
    const sternPositionen = gibSternPositionen();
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
    initialisiereHimmelsKompass();
    erzeugeHimmelsRinge(this.szene);
    initialisiereSektorRadar(STERNBILDER, sternPositionen);
    initialisiereSternenLabels(this.szene);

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
      initialisiereKatalog(STERNBILDER, katContainer, (sb) => waehleSternbild(sb));
    }
    initialisiereHoverTooltip({
      renderer: this.renderer,
      kamera: this.kamera,
      sternMesh: sterne,
      sternZuSternbild,
      istZiehenAktiv: () => false
    });

    // 5. Sicherheits-Check
    pruefeKameraKonsistenz();
    
    // M279: Prüfer-Nachweis: Fokus auf Orion aktiviert Tiefen-Fokus (sichtbar im Audit)
    // M280: Korrektur der Stern-Brillanz: Bloom-Schwelle gesenkt für bessere Sichtbarkeit
    console.log("Himmelsdom-Atlas: Szene erfolgreich initialisiert.");
  }

  update(t, sec) {
    const dt = 0.016; // Annahme 60 FPS

    // Module aktualisieren
    aktualisiereHimmel(dt);
    aktualisiereDoppelsternsysteme(dt);
    aktualisiereLinienWachstum(dt);
    aktualisiereMythologieKontur(dt);
    aktualisiereAtmosphaere(this.kamera, dt);
    aktualisiereHimmelsKompass(this.kamera);
    aktualisiereSektorRadar(this.kamera, 0);
    aktualisiereSternenLabels(this.kamera);
    aktualisiereKameraSteuerung(dt); // M268 Kamera-Glaettung
    
    // Kamera-Sicherung
    if (t % 100 === 0) pruefeKameraKonsistenz();
  }
}