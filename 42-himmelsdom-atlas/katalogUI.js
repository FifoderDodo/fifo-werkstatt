// katalogUI.js – Katalog-Liste, Notiz-Persistenz, Hover-Tooltip & Atlas-Export
import { Store, Events } from "./stateMachine.js";
import { erzeugeAtlasVignette, exportiereAtlasSerie } from "./kameraSteuerung.js";

const STORAGE_NOTIZEN = "himmelsdom-notizen";
let _notizen = {};

function ladeNotizen() {
  try {
    const raw = localStorage.getItem(STORAGE_NOTIZEN);
    if (raw) _notizen = JSON.parse(raw);
  } catch (_) {}
}
ladeNotizen();

export function gibNotiz(name) {
  return _notizen[name] || "";
}

export function setzeNotiz(name, text) {
  _notizen[name] = text;
  try {
    localStorage.setItem(STORAGE_NOTIZEN, JSON.stringify(_notizen));
  } catch (_) {}
}

export function initialisiereKatalog(sternbilder, containerEl) {
  if (!containerEl || !Array.isArray(sternbilder)) return;

  const suche = document.createElement("input");
  suche.type = "search";
  suche.placeholder = "Sternbild suchen…";
  suche.style.cssText = "width:100%;margin-top:6px;padding:3px 7px;border-radius:5px;border:1px solid rgba(130,185,245,0.22);background:rgba(6,14,32,0.55);color:#e6f2ff;font-size:0.7rem;outline:none;";
  containerEl.appendChild(suche);

  const liste = document.createElement("div");
  liste.style.cssText = "display:flex;flex-direction:column;gap:2px;margin-top:5px;max-height:115px;overflow-y:auto;";
  containerEl.appendChild(liste);

  const besuchtSet = Store.get("besucht") || new Set();

  function zeichneListe(filter = "") {
    liste.innerHTML = "";
    const q = filter.trim().toLowerCase();
    sternbilder.forEach((sb) => {
      if (q && !sb.name.toLowerCase().includes(q) && !(sb.latein || "").toLowerCase().includes(q)) return;
      const btn = document.createElement("button");
      btn.className = "nav-knopf";
      btn.style.cssText = "justify-content:space-between;width:100%;padding:3px 7px;font-size:0.68rem;text-align:left;";
      const mark = besuchtSet.has(sb.name) ? "✦" : "○";
      btn.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${sb.name}</span><span style="opacity:0.65;font-size:0.65rem;">${mark}</span>`;
      btn.addEventListener("click", () => {
        Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
      });
      liste.appendChild(btn);
    });
  }

  suche.addEventListener("input", () => zeichneListe(suche.value));
  Store.subscribe(Events.BESUCHT_AENDERUNG, ({ name, besucht }) => {
    if (besucht) besuchtSet.add(name);
    else besuchtSet.delete(name);
    zeichneListe(suche.value);
  });

  zeichneListe();
}

export function initialisiereHoverTooltip({ renderer, kamera, sternMesh, sternZuSternbild, istZiehenAktiv }) {
  if (!renderer || !kamera || !sternMesh) return;

  const tip = document.createElement("div");
  tip.id = "sternTooltip";
  tip.className = "hud-glas";
  tip.style.cssText = "position:fixed;pointer-events:none;z-index:950;padding:5px 10px;font-size:0.72rem;display:none;white-space:nowrap;";
  document.body.appendChild(tip);

  const ray = new THREE.Raycaster();
  ray.params.Points.threshold = 2.6;
  const maus = new THREE.Vector2();

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (istZiehenAktiv && istZiehenAktiv()) {
      tip.style.display = "none";
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    maus.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    maus.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(maus, kamera);
    const hits = ray.intersectObject(sternMesh);
    if (hits.length > 0) {
      const sb = sternZuSternbild.get(hits[0].index);
      if (sb) {
        tip.textContent = `${sb.name} (${sb.latein || ""})`;
        tip.style.left = `${Math.min(window.innerWidth - 180, e.clientX + 14)}px`;
        tip.style.top = `${Math.max(10, e.clientY - 24)}px`;
        tip.style.display = "block";
        return;
      }
    }
    tip.style.display = "none";
  });
}

export function initialisiereAtlasExport(sternbilder) {
  const knopf = document.getElementById("atlasExportKnopf");
  const batchKnopf = document.getElementById("atlasBatchKnopf");
  const statusEl = document.getElementById("atlasStatus");
  const fortschrittBox = document.getElementById("atlasExportFortschritt");
  const aktuellEl = document.getElementById("exportAktuell");
  const prozentEl = document.getElementById("exportProzent");
  const balkenEl = document.getElementById("exportBalken");

  if (knopf) {
    knopf.addEventListener("click", () => {
      const aktiv = Store.get("fokus.sternbild") || (sternbilder && sternbilder[0]);
      if (!aktiv) return;
      const url = erzeugeAtlasVignette(1024, 1024, { sternbild: aktiv, mitLegende: true });
      if (!url) return;
      const a = document.createElement("a");
      a.href = url;
      a.download = `atlas-${(aktiv.name || "sternbild").toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
      if (statusEl) statusEl.textContent = `Export: ${aktiv.name}`;
    });
  }

  if (batchKnopf && Array.isArray(sternbilder) && sternbilder.length > 0) {
    let laeuft = false;
    batchKnopf.addEventListener("click", async () => {
      if (laeuft) return;
      laeuft = true;
      batchKnopf.disabled = true;
      if (fortschrittBox) fortschrittBox.style.display = "flex";
      if (statusEl) statusEl.textContent = "Serie läuft…";
      try {
        await exportiereAtlasSerie(sternbilder, {
          breite: 1024,
          hoehe: 1024,
          verzögerung: 180,
          onProgress: (nr, gesamt) => {
            const pct = Math.round((nr / gesamt) * 100);
            if (aktuellEl) aktuellEl.textContent = `${nr} / ${gesamt}`;
            if (prozentEl) prozentEl.textContent = `${pct}%`;
            if (balkenEl) balkenEl.style.width = `${pct}%`;
          }
        });
        if (statusEl) statusEl.textContent = "Serie fertig";
      } finally {
        laeuft = false;
        batchKnopf.disabled = false;
        setTimeout(() => {
          if (fortschrittBox) fortschrittBox.style.display = "none";
        }, 1200);
      }
    });
  }
}