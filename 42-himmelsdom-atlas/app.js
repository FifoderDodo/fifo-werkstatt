import { buehne } from "./buehne.js";
import { SceneBootstrap, Store, Events } from "./SceneBootstrap.js";
import { UIOverlay } from "./katalogUI.js";
import { initialisiereKarte } from "./infokarte.js";
import { erzeugeSternenfeld } from "./himmel.js";

document.addEventListener("DOMContentLoaded", () => {
  const { szene, kamera, renderer } = buehne(0x020408);
  const ziel = new THREE.Vector3(0, 0, 0);

  // Starte Bootstrap und Generierung
  const bootstrap = new SceneBootstrap(szene, kamera, renderer, ziel, Store);
  bootstrap.initialisieren();
  
  // Erzeuge Sternenfeld direkt in die Szene
  erzeugeSternenfeld(szene, 18000);
  
  // Sichtbare Kamera-Ausrichtung: Etwas weiter weg für Überblick über den Dom
  kamera.position.set(0, 80, 240);
  kamera.lookAt(0, 0, 0);

  const uiOverlay = new UIOverlay(bootstrap.pipeline);
  bootstrap.uiOverlay = uiOverlay;
  initialisiereKarte();

  // Deterministischer 60-Hz-Loop zur Synchronisation von Bootstrap und Performance
  const FIXED_DT = 1 / 60;
  const BUDGET_MS = 1000 / 60;
  const gl = renderer.getContext();
  const gpuExt = gl && typeof gl.beginQuery === "function"
    ? gl.getExtension("EXT_disjoint_timer_query_webgl2")
    : null;

  const perfState = {
    letzteZeit: performance.now(),
    akku: 0,
    simZeitMs: 0,
    frameTimes: new Float32Array(120),
    frameIdx: 0,
    frameCount: 0,
    gpuMs: 0,
    gpuQueries: [],
    letztesSample: performance.now(),
    letzterHeapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0,
    heapTrendMBs: 0,
    fpsAnzeige: 60
  };

  const uiPerf = {
    monitor: document.getElementById("perfMonitor"),
    cpu: document.getElementById("perfCpuMs"),
    gpu: document.getElementById("perfGpuMs"),
    fps: document.getElementById("perfFps"),
    perc: document.getElementById("perfPercentiles"),
    over: document.getElementById("perfOverBudget"),
    heap: document.getElementById("perfHeap"),
    trend: document.getElementById("perfHeapTrend"),
    gpuAvail: document.getElementById("perfGpuAvail"),
    bar: document.getElementById("perfBudgetBarFill")
  };

  function sammleGpuQueries() {
    if (!gpuExt || !gl) return;
    const disjoint = gl.getParameter(gpuExt.GPU_DISJOINT_EXT);
    while (perfState.gpuQueries.length > 0) {
      const q = perfState.gpuQueries[0];
      const verfuegbar = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE);
      if (!verfuegbar) break;
      perfState.gpuQueries.shift();
      if (!disjoint) {
        const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
        perfState.gpuMs = ns / 1e6;
      }
      gl.deleteQuery(q);
    }
  }

  function aktualisierePerfHud(jetzt) {
    const n = Math.min(perfState.frameCount, perfState.frameTimes.length);
    if (n === 0) return;
    const sortiert = Array.from(perfState.frameTimes.subarray(0, n)).sort((a, b) => a - b);
    const p95 = sortiert[Math.min(n - 1, Math.floor(n * 0.95))];
    const p99 = sortiert[Math.min(n - 1, Math.floor(n * 0.99))];
    const avgCpu = sortiert.reduce((s, v) => s + v, 0) / n;
    const overCount = sortiert.filter((v) => v > BUDGET_MS).length;
    const overPct = (overCount / n) * 100;

    let heapMB = null;
    if (performance.memory) {
      heapMB = performance.memory.usedJSHeapSize / 1048576;
      const dtSek = Math.max(0.05, (jetzt - perfState.letztesSample) / 1000);
      perfState.heapTrendMBs = (heapMB - perfState.letzterHeapMB) / dtSek;
      perfState.letzterHeapMB = heapMB;
    }

    const gpuText = gpuExt ? `${perfState.gpuMs.toFixed(2)} ms` : `${avgCpu.toFixed(2)} ms*`;
    if (uiPerf.cpu) uiPerf.cpu.textContent = `${avgCpu.toFixed(2)} ms`;
    if (uiPerf.gpu) uiPerf.gpu.textContent = gpuText;
    if (uiPerf.fps) {
      uiPerf.fps.textContent = `${perfState.fpsAnzeige.toFixed(1)}`;
      uiPerf.fps.style.color = perfState.fpsAnzeige >= 55 ? "#50e3c2" : (perfState.fpsAnzeige >= 30 ? "#ffd644" : "#ff9a9a");
    }
    if (uiPerf.perc) uiPerf.perc.textContent = `${p95.toFixed(1)}/${p99.toFixed(1)}ms`;
    if (uiPerf.over) uiPerf.over.textContent = `${overPct.toFixed(1)}%`;
    if (uiPerf.heap) {
      uiPerf.heap.textContent = heapMB !== null ? `${heapMB.toFixed(1)} MB` : `${renderer.info.memory.geometries}G/${renderer.info.memory.textures}T`;
    }
    if (uiPerf.trend) {
      const sign = perfState.heapTrendMBs >= 0 ? "+" : "";
      uiPerf.trend.textContent = heapMB !== null ? `${sign}${perfState.heapTrendMBs.toFixed(2)} MB/s` : `${renderer.info.render.calls} Calls`;
    }
    if (uiPerf.gpuAvail) uiPerf.gpuAvail.textContent = gpuExt ? "WebGL2 Query" : "CPU-Fallback";
    if (uiPerf.bar) {
      const auslastung = Math.min(100, (avgCpu / BUDGET_MS) * 100);
      uiPerf.bar.style.width = `${auslastung.toFixed(0)}%`;
      uiPerf.bar.style.background = auslastung < 75 ? "#50e3c2" : (auslastung < 100 ? "#ffd644" : "#ff6b6b");
    }
    if (uiPerf.monitor) {
      uiPerf.monitor.textContent = `${avgCpu.toFixed(2)} ms | ${perfState.fpsAnzeige.toFixed(0)} FPS (${Math.max(0, 100 - overPct).toFixed(0)}%)`;
    }

    Store.set("perf.baseline", {
      cpuMs: avgCpu,
      gpuMs: perfState.gpuMs,
      fps: perfState.fpsAnzeige,
      p95,
      p99,
      overBudgetPct: overPct,
      heapMB,
      drawCalls: renderer.info.render.calls
    });
  }

  Store.set("app.composition", {
    bootstrap: true,
    ui: true,
    audio: true,
    dataViewSync: true,
    loop: "fixed-60hz"
  });

  let warmupFrames = 0;
  renderer.setAnimationLoop((t) => {
    const frameStart = performance.now();
    const rawDt = Math.min(0.1, Math.max(0, (frameStart - perfState.letzteZeit) / 1000));
    perfState.letzteZeit = frameStart;
    if (rawDt > 0.0001) {
      perfState.fpsAnzeige = perfState.fpsAnzeige * 0.9 + (1 / rawDt) * 0.1;
    }

    perfState.akku += rawDt;
    let steps = 0;
    while (perfState.akku >= FIXED_DT && steps < 4) {
      perfState.simZeitMs += BUDGET_MS;
      if (bootstrap.update) bootstrap.update(perfState.simZeitMs, FIXED_DT);
      perfState.akku -= FIXED_DT;
      steps++;
    }
    if (steps === 4 && perfState.akku > FIXED_DT) {
      perfState.akku = 0;
    }

    sammleGpuQueries();
    let activeQuery = null;
    if (gpuExt && gl && perfState.gpuQueries.length < 4) {
      activeQuery = gl.createQuery();
      gl.beginQuery(gpuExt.TIME_ELAPSED_EXT, activeQuery);
    }

    renderer.render(szene, kamera);

    if (activeQuery && gpuExt && gl) {
      gl.endQuery(gpuExt.TIME_ELAPSED_EXT);
      perfState.gpuQueries.push(activeQuery);
    }

    const frameCpuMs = performance.now() - frameStart;
    if (warmupFrames >= 3) {
      perfState.frameTimes[perfState.frameIdx] = frameCpuMs;
      perfState.frameIdx = (perfState.frameIdx + 1) % perfState.frameTimes.length;
      perfState.frameCount++;
    } else {
      warmupFrames++;
    }

    if (frameStart - perfState.letztesSample >= 250) {
      aktualisierePerfHud(frameStart);
      perfState.letztesSample = frameStart;
    }
  });
});