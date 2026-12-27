// app.js – Schlanker Composition-Layer (M261)
import { UIOverlay } from "./katalogUI.js";
import { Renderer, SimulationController, SceneController, Store, Events } from "./SceneBootstrap.js";
export { Store, Events };

const App = {
  async initialisiere() {
    Renderer.initialisiere();
    this.sim = new SimulationController();
    this.sim.init();
    this.sceneCtrl = new SceneController(Renderer.szene);
    this.sceneCtrl.initialisiere();
    this.ui = new UIOverlay(Renderer.pipeline);
    this.startLoop();
  },
  startLoop() {
    let last = performance.now();
    Renderer.los(() => {
      const t = performance.now();
      const dt = Math.min(0.05, (t - last) * 0.001);
      last = t;
      const simData = this.sim.update(dt);
      this.sceneCtrl.update(dt, simData);
      this.ui.aktualisiereDatum(this.sim.basisDatum, this.sim.simulierteSekunden);
      Renderer.pipeline.rendere();
    });
  }
};
App.initialisiere();