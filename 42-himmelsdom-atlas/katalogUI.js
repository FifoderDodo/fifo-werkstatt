// UI-Modul für den Sternbild-Katalog zum schnellen Anspringen per Klick

const STORAGE_KEY_BESUCHT = "himmelsdom-besucht";
const STORAGE_KEY_NOTIZEN = "himmelsdom-notizen";

let _panel = null;
let _listeEl = null;
let _sucheEl = null;
let _eintraege = [];
let _aktivName = null;
let _besucht = new Set();
let _notizen = new Map();

function ladePersistenz() {
  try {
    const besuchtJson = localStorage.getItem(STORAGE_KEY_BESUCHT);
    if (besuchtJson) {
      _besucht = new Set(JSON.parse(besuchtJson));
    }
    const notizenJson = localStorage.getItem(STORAGE_KEY_NOTIZEN);
    if (notizenJson) {
      _notizen = new Map(JSON.parse(notizenJson));
    }
  } catch (e) {
    console.warn("[Himmelsdom] localStorage-Lesefehler:", e);
  }
}

function speichereBesucht() {
  try {
    localStorage.setItem(STORAGE_KEY_BESUCHT, JSON.stringify([..._besucht]));
  } catch (e) {
    console.warn("[Himmelsdom] localStorage-Schreibfehler (besucht):", e);
  }
}

function speichereNotizen() {
  try {
    localStorage.setItem(STORAGE_KEY_NOTIZEN, JSON.stringify([..._notizen.entries()]));
  } catch (e) {
    console.warn("[Himmelsdom] localStorage-Schreibfehler (notizen):", e);
  }
}

function initialisiereStil() {
  if (document.getElementById("katalog-stil")) return;

  const stil = document.createElement("style");
  stil.id = "katalog-stil";
  stil.textContent = `
    #sternbild-katalog {
      position: fixed;
      top: 1.5rem;
      left: 1.5rem;
      width: min(275px, calc(100vw - 3rem));
      max-height: calc(100vh - 5rem);
      display: flex;
      flex-direction: column;
      background: rgba(12, 16, 36, 0.86);
      border: 1px solid rgba(170, 200, 255, 0.28);
      border-radius: 12px;
      color: #eef3ff;
      font-family: Georgia, serif;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(8px);
      z-index: 20;
      overflow: hidden;
    }
    #sternbild-katalog.eingeklappt #katalog-koerper {
      display: none;
    }
    #katalog-kopf {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.75rem 0.9rem;
      border-bottom: 1px solid rgba(170, 200, 255, 0.16);
    }
    #katalog-titel-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    #katalog-titel {
      margin: 0;
      font-size: 0.98rem;
      letter-spacing: 0.02em;
    }
    #katalog-zaehler {
      font: 0.75rem monospace;
      color: #9fb3d9;
      margin-left: 0.35rem;
    }
    #katalog-besucht-zaehler {
      font: 0.75rem monospace;
      color: #88d988;
      background: rgba(136, 217, 136, 0.12);
      border: 1px solid rgba(136, 217, 136, 0.25);
      border-radius: 4px;
      padding: 0.1rem 0.4rem;
    }
    #katalog-reset {
      background: transparent;
      border: 1px solid rgba(255, 180, 80, 0.35);
      color: #ffb450;
      border-radius: 6px;
      padding: 0.15rem 0.5rem;
      font: 0.7rem monospace;
      cursor: pointer;
      transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    }
    #katalog-reset:hover {
      background: rgba(255, 180, 80, 0.18);
      color: #ffcc88;
      border-color: rgba(255, 180, 80, 0.55);
    }
    #katalog-toggle {
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: #d7e1f5;
      border-radius: 6px;
      width: 26px;
      height: 26px;
      cursor: pointer;
      font: 1rem/1 monospace;
      flex-shrink: 0;
    }
    #katalog-toggle:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
    }
    #katalog-koerper {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    #katalog-suche-wrap {
      padding: 0.55rem 0.75rem;
      border-bottom: 1px solid rgba(170, 200, 255, 0.12);
    }
    #katalog-suche {
      width: 100%;
      box-sizing: border-box;
      padding: 0.42rem 0.6rem;
      border-radius: 7px;
      border: 1px solid rgba(170, 200, 255, 0.25);
      background: rgba(6, 9, 22, 0.75);
      color: #eef3ff;
      font: 0.82rem monospace;
      outline: none;
    }
    #katalog-suche:focus {
      border-color: #88b4ff;
    }
    #katalog-liste {
      list-style: none;
      margin: 0;
      padding: 0.35rem;
      overflow-y: auto;
      max-height: calc(100vh - 12rem);
    }
    .katalog-eintrag {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      width: 100%;
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 0.45rem 0.55rem;
      color: #dfe8fa;
      cursor: pointer;
      transition: background 0.18s ease, border-color 0.18s ease;
    }
    .katalog-eintrag:hover {
      background: rgba(136, 170, 255, 0.14);
    }
    .katalog-eintrag.aktiv {
      background: rgba(136, 170, 255, 0.22);
      border-color: rgba(170, 200, 255, 0.45);
    }
    .katalog-eintrag.besucht .katalog-punkt::after {
      content: "";
      position: absolute;
      width: 14px;
      height: 14px;
      border: 2px solid #88d988;
      border-radius: 50%;
      box-shadow: 0 0 6px #88d988;
      left: -3px;
      top: -3px;
    }
    .katalog-eintrag.besucht .katalog-name::after {
      content: " ✓";
      color: #88d988;
      font-size: 0.75rem;
      margin-left: 0.25rem;
    }
    .katalog-punkt {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      position: relative;
    }
    .katalog-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .katalog-name {
      font-size: 0.88rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .katalog-latein {
      font: 0.7rem monospace;
      color: #93a7ce;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;
  document.head.appendChild(stil);
}

let _filterDebounce = null;
let _aktiveFilter = { hemisphere: new Set(), season: new Set() };
let _chipsContainer = null;
let _filterResetBtn = null;

function aktualisiereFilter() {
  const begriff = (_sucheEl?.value || "").trim().toLowerCase();
  let sichtbar = 0;

  for (const eintrag of _eintraege) {
    const sb = eintrag.sternbild;
    const textMatch = !begriff || eintrag.suchtext.includes(begriff);
    const hemiMatch = _aktiveFilter.hemisphere.size === 0 || _aktiveFilter.hemisphere.has(sb.hemisphere || "Beide");
    const seasonMatch = _aktiveFilter.season.size === 0 || _aktiveFilter.season.has(sb.saison || "");
    const passt = textMatch && hemiMatch && seasonMatch;
    eintrag.li.style.display = passt ? "" : "none";
    if (passt) sichtbar++;
  }

  const zaehler = _panel.querySelector("#katalog-zaehler");
  if (zaehler) {
    const hasFilters = begriff || _aktiveFilter.hemisphere.size > 0 || _aktiveFilter.season.size > 0;
    zaehler.textContent = hasFilters ? `(${sichtbar}/${_eintraege.length})` : `(${_eintraege.length})`;
  }

  // 3D-Highlighting triggern
  if (window.himmelsdomHighlightFilter) {
    window.himmelsdomHighlightFilter(_eintraege.filter(e => e.li.style.display !== "none").map(e => e.sternbild));
  }
}

function aktualisiereBesuchtZaehler() {
  const besuchtEl = _panel.querySelector("#katalog-besucht-zaehler");
  if (besuchtEl) {
    besuchtEl.textContent = `${_besucht.size}/${_eintraege.length}`;
  }
}

export function initialisiereKatalog(sternbilder, beiAuswahl) {
  if (_panel || !Array.isArray(sternbilder)) return;
  ladePersistenz();
  initialisiereStil();

  _panel = document.createElement("aside");
  _panel.id = "sternbild-katalog";
  _panel.innerHTML = `
    <div id="katalog-kopf">
      <div id="katalog-titel-wrap">
        <h2 id="katalog-titel">Sternbilder<span id="katalog-zaehler">(${sternbilder.length})</span></h2>
        <span id="katalog-besucht-zaehler">0/${sternbilder.length}</span>
        <button id="katalog-reset" type="button" title="Entdeckungen zurücksetzen" aria-label="Entdeckungen zurücksetzen">Reset</button>
      </div>
      <button id="katalog-toggle" type="button" aria-label="Katalog ein- oder ausklappen">−</button>
    </div>
    <div id="katalog-koerper">
      <div id="katalog-suche-wrap">
        <input id="katalog-suche" type="search" placeholder="Sternbild suchen..." aria-label="Sternbild suchen">
      </div>
      <ul id="katalog-liste"></ul>
    </div>
  `;
  document.body.appendChild(_panel);

  _listeEl = _panel.querySelector("#katalog-liste");
  _sucheEl = _panel.querySelector("#katalog-suche");
  const toggleBtn = _panel.querySelector("#katalog-toggle");
  const resetBtn = _panel.querySelector("#katalog-reset");

  // Eingaben und Klicks im Katalog nicht an 3D-Szene oder WASD-Steuerung weiterleiten
  for (const ereignis of ["click", "mousedown", "pointerdown", "touchstart", "wheel"]) {
    _panel.addEventListener(ereignis, (e) => e.stopPropagation());
  }
  _sucheEl.addEventListener("keydown", (e) => e.stopPropagation());
  _sucheEl.addEventListener("input", aktualisiereFilter);

  toggleBtn.addEventListener("click", () => {
    const eingeklappt = _panel.classList.toggle("eingeklappt");
    toggleBtn.textContent = eingeklappt ? "+" : "−";
  });

  resetBtn.addEventListener("click", () => {
    _besucht.clear();
    _notizen.clear();
    for (const eintrag of _eintraege) {
      eintrag.btn.classList.remove("besucht");
    }
    speichereBesucht();
    speichereNotizen();
    aktualisiereBesuchtZaehler();
  });

  _eintraege = sternbilder.map((sternbild) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "katalog-eintrag";

    const farbeHex = "#" + new THREE.Color(sternbild.farbe || 0x88aaff).getHexString();
    btn.innerHTML = `
      <span class="katalog-punkt" style="background:${farbeHex};box-shadow:0 0 8px ${farbeHex}"></span>
      <span class="katalog-text">
        <span class="katalog-name"></span>
        <span class="katalog-latein"></span>
      </span>
    `;
    btn.querySelector(".katalog-name").textContent = sternbild.name;
    btn.querySelector(".katalog-latein").textContent = sternbild.latein || "";

    btn.addEventListener("click", () => {
      markiereKatalogEintrag(sternbild);
      if (beiAuswahl) beiAuswahl(sternbild);
    });

    li.appendChild(btn);
    _listeEl.appendChild(li);

    return {
      name: sternbild.name,
      suchtext: `${sternbild.name} ${sternbild.latein || ""}`.toLowerCase(),
      li,
      btn
    };
  });
}

export function markiereKatalogEintrag(sternbild) {
  _aktivName = sternbild ? sternbild.name : null;
  for (const eintrag of _eintraege) {
    const istAktiv = eintrag.name === _aktivName;
    eintrag.btn.classList.toggle("aktiv", istAktiv);
    // Besucht-Status aus persistenter Datenbasis anwenden
    if (_besucht.has(eintrag.name)) {
      eintrag.btn.classList.add("besucht");
    }
  }

  if (sternbild && !_besucht.has(sternbild.name)) {
    _besucht.add(sternbild.name);
    const eintrag = _eintraege.find(e => e.name === sternbild.name);
    if (eintrag) {
      eintrag.btn.classList.add("besucht");
    }
    aktualisiereBesuchtZaehler();
    speichereBesucht();
  }
}

export function gibNotiz(name) {
  return _notizen.get(name) || "";
}

export function setzeNotiz(name, text) {
  _notizen.set(name, text);
  speichereNotizen();
}