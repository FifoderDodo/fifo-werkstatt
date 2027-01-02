// Frame-Budget- und GPU-Timing-Verwaltung für den Himmelsdom
export class PerformanceBudget {
  constructor(renderer) {
    this.renderer = renderer;
    this.gl = renderer.getContext();
    this.gpuExt = this.gl?.getExtension ? this.gl.getExtension("EXT_disjoint_timer_query_webgl2") : null;
    this.gpuQueries = [];
    this.letzteZeit = performance.now();
    this.frameCount = 0;
    this.fps = 60;
    this.cpuMs = 0;
    this.gpuMs = 0;
    this.speicherMB = 0;
    this.uiStats = document.getElementById("perfStats");
    this.uiBudget = document.getElementById("perfBudget");
  }

  frameStart() {
    this.frameStartZeit = performance.now();
    if (this.gpuExt && this.gl) {
      try {
        const q = this.gl.createQuery();
        this.gl.beginQuery(this.gpuExt.TIME_ELAPSED_EXT, q);
        this.aktiveQuery = q;
      } catch (_) {}
    }
    if (typeof performance.mark === "function") {
      performance.mark("himmel-frame-start");
    }
  }

  frameEnde() {
    if (typeof performance.mark === "function") {
      performance.mark("himmel-frame-ende");
      try {
        performance.measure("himmel-frame", "himmel-frame-start", "himmel-frame-ende");
      } catch (_) {}
    }

    if (this.aktiveQuery && this.gpuExt && this.gl) {
      try {
        this.gl.endQuery(this.gpuExt.TIME_ELAPSED_EXT);
        this.gpuQueries.push(this.aktiveQuery);
        this.aktiveQuery = null;
      } catch (_) {}
    }

    const jetzt = performance.now();
    const dt = Math.max(0.01, jetzt - this.frameStartZeit);
    this.cpuMs = this.cpuMs * 0.9 + dt * 0.1;
    this.frameCount++;

    if (this.frameCount % 20 === 0) {
      this._sammleGpu();
      this._messeSpeicher();
      const verstrichen = (jetzt - this.letzteZeit) * 0.001;
      if (verstrichen > 0) {
        this.fps = Math.min(60, Math.round(20 / verstrichen));
      }
      this.letzteZeit = jetzt;
      this._aktualisiereUi();
    }
  }

  _sammleGpu() {
    if (!this.gpuExt || !this.gl) return;
    try {
      const disjoint = this.gl.getParameter(this.gpuExt.GPU_DISJOINT_EXT);
      while (this.gpuQueries.length > 0) {
        const q = this.gpuQueries[0];
        const verfuegbar = this.gl.getQueryParameter(q, this.gl.QUERY_RESULT_AVAILABLE);
        if (!verfuegbar) break;
        this.gpuQueries.shift();
        if (!disjoint) {
          const ns = this.gl.getQueryParameter(q, this.gl.QUERY_RESULT);
          this.gpuMs = ns / 1e6;
        }
        this.gl.deleteQuery(q);
      }
    } catch (_) {}
  }

  _messeSpeicher() {
    if (performance.memory) {
      this.speicherMB = Math.round(performance.memory.usedJSHeapSize / 1048576);
    }
  }

  _aktualisiereUi() {
    if (this.uiStats) {
      const mem = this.speicherMB > 0 ? ` • ${this.speicherMB}M` : "";
      this.uiStats.textContent = `18.5k ★ • ${this.fps} FPS${mem}`;
    }
    if (this.uiBudget) {
      const zeit = (this.gpuMs > 0 ? this.gpuMs : this.cpuMs).toFixed(1);
      this.uiBudget.textContent = `${zeit}ms`;
      this.uiBudget.style.color = zeit < 14 ? "#7ee787" : (zeit < 16.6 ? "#e8cfa0" : "#ff7b72");
    }
  }
}