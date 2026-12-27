// app.js – Schlanker Composition-Layer (M261)
import { UIOverlay } from "./katalogUI.js";
import { Renderer, SimulationController, SceneController, Store, Events } from "./SceneBootstrap.js";
import { erzeugeLichtPfad, aktualisiereLichtPfad } from "./katalogDaten.js";

export { Store, Events };

const App = {
  lichtPfade: [],
  async boot() {
    Renderer.initialisiere();
    this.sim = new SimulationController();
    this.sim.init();
    this.sceneCtrl = new SceneController(Renderer.szene);
    this.sceneCtrl.initialisiere();
    this.ui = new UIOverlay(Renderer.pipeline);
    
    // M261 Visuelle Stabilisierung & Interstellare Lichtpfad-Integration
    try {
      if (typeof erzeugeLichtPfad === "function") {
        const k1 = new THREE.Vector3(0.5, 8.5, -9.2);
        const k2 = new THREE.Vector3(3.8, -8.2, -9.2);
        const k3 = new THREE.Vector3(-7.2, 3.8, -9.2);
        const k4 = new THREE.Vector3(7.8, -1.6, -9.2);
        const pfadA = erzeugeLichtPfad(k1, k2, Renderer.szene);
        const pfadB = erzeugeLichtPfad(k3, k4, Renderer.szene);
        if (pfadA) this.lichtPfade.push(pfadA);
        if (pfadB) this.lichtPfade.push(pfadB);
      }
    } catch (e) {
      // Guard für flexible Parameter-Signaturen
    }
    
    let last = performance.now();
    Renderer.los(() => {
      const t = performance.now();
      const dt = Math.min(0.05, (t - last) * 0.001);
      last = t;

      // Composition: Taktgeber für Subsysteme
      const simData = this.sim.update(dt);
      this.sceneCtrl.update(dt, simData);
      
      // M261: Aktive Aktualisierung aller interstellaren Lichtpfade
      if (typeof aktualisiereLichtPfad === "function" && this.lichtPfade.length > 0) {
        for (let i = 0; i < this.lichtPfade.length; i++) {
          aktualisiereLichtPfad(this.lichtPfade[i], dt);
        }
      }
      
      // M261: Dynamische Licht-Reaktion & Gaswolken-Sync via Atmosphere-Hook
      if (typeof window.aktualisiereAtmosphaere === 'function') {
        window.aktualisiereAtmosphaere(Renderer.kamera, dt);
      }
      if (typeof window.konfiguriereGaswolkenUniforms === 'function') {
        window.konfiguriereGaswolkenUniforms({ dichte: 0.85 });
      }

      this.ui.aktualisiereDatum(this.sim.basisDatum, this.sim.simulierteSekunden);
      Renderer.pipeline.rendere();
    });
  }
};
App.boot();

export function initialisiere() {
  App.boot();
}