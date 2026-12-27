// app.js – Schlanker Composition-Layer (M261)
import { UIOverlay } from "./katalogUI.js";
import { Renderer, SimulationController, SceneController, Store, Events } from "./SceneBootstrap.js";
export { Store, Events };

const App = {
  async boot() {
    Renderer.initialisiere();
    this.sim = new SimulationController();
    this.sim.init();
    this.sceneCtrl = new SceneController(Renderer.szene);
    this.sceneCtrl.initialisiere();
    this.ui = new UIOverlay(Renderer.pipeline);
    
    let last = performance.now();
    Renderer.los(() => {
      const t = performance.now();
      const dt = Math.min(0.05, (t - last) * 0.001);
      last = t;

      // Composition: Taktgeber für Subsysteme
      const simData = this.sim.update(dt);
      this.sceneCtrl.update(dt, simData);
      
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