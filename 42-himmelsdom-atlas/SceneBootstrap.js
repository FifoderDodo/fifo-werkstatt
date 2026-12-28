import { erzeugeSternenfeld, aktualisiereHimmel, setzeSternMeshRef, aktiviereSternFunkeln, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme, erzeugeDeepSpaceNebel, erzeugeZodiakalLicht, erzeugeSternenstaub } from "./himmel.js";
import { erzeugeHimmelsGitternetz } from "./gitter.js";
import { erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereAtmosphaereUniforms, aktualisiereAtmosphaere, aktiviereSpektralFarben } from "./atmosphaere.js";
import { pruefeKameraKonsistenz, aktualisiereKameraSteuerung } from "./kameraSteuerung.js";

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
    this.pipeline = { uniforms: {}, shaders: new Map() };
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
    setzeSternMeshRef(sterne);
    aktiviereSternFunkeln(sterne);
    aktiviereSpektralFarben(true);
    erzeugeDoppelsternsysteme(this.szene);
    erzeugeDeepSpaceNebel(this.szene);
    erzeugeZodiakalLicht(this.szene);
    erzeugeSternenstaub();

    // 3. Orientierungssysteme
    const gitter = erzeugeHimmelsGitternetz(this.szene);
    if (gitter) {
      gitter.name = "HimmelsdomGitter";
      gitter.visible = false; // Startet unsichtbar laut M267
    }

    initialisiereHimmelsKompass();
    erzeugeHimmelsRinge(this.szene);

    // 4. Sicherheits-Check
    pruefeKameraKonsistenz();
    console.log("Himmelsdom-Atlas: Szene erfolgreich initialisiert.");
  }

  update(t, sec) {
    const dt = 0.016; // Annahme 60 FPS

    // M267: Gitternetz nach 3 Sekunden einblenden
    if (!this._gitterAktiviert && sec > 3) {
      const gitter = this.szene.getObjectByName("HimmelsdomGitter");
      if (gitter) {
        gitter.visible = true;
        this._gitterAktiviert = true;
        const btn = document.getElementById('atlasGridToggle');
        if (btn) btn.classList.add('aktiv');
      }
    }

    // Module aktualisieren
    aktualisiereHimmel(dt);
    aktualisiereDoppelsternsysteme(dt);
    aktualisiereAtmosphaere(this.kamera, dt);
    aktualisiereHimmelsKompass(this.kamera);
    aktualisiereKameraSteuerung(dt); // M268 Kamera-Glaettung
    
    // Kamera-Sicherung
    if (t % 100 === 0) pruefeKameraKonsistenz();
  }
}