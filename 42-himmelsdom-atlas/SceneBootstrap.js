import { erzeugeSternenfeld, aktualisiereHimmel, setzeSternMeshRef } from "./himmel.js";
import { erzeugeHimmelsGitternetz } from "./gitter.js";
import { erzeugeHimmelsRinge, aktualisiereHimmelsKompass, initialisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereAtmosphaereUniforms, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { pruefeKameraKonsistenz } from "./kameraSteuerung.js";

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

    // 2. Primäre Himmelskörper
    const sterne = erzeugeSternenfeld(this.szene, 15000);
    sterne.name = "HauptSternenfeld";
    setzeSternMeshRef(sterne);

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
    aktualisiereAtmosphaere(this.kamera, dt);
    aktualisiereHimmelsKompass(this.kamera);
    
    // Kamera-Sicherung
    if (t % 100 === 0) pruefeKameraKonsistenz();
  }
}