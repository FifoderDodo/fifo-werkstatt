// Modul für die interaktiven Info-Karten der Sternbilder

let _karte = null;
let _titelEl = null;
let _untertitelEl = null;
let _textEl = null;
let _akzentEl = null;

function initialisiereKarte() {
  if (_karte) return;

  const stil = document.createElement("style");
  stil.textContent = `
    #info-karte {
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      width: min(320px, calc(100vw - 3rem));
      background: rgba(12, 16, 36, 0.88);
      border: 1px solid rgba(170, 200, 255, 0.28);
      border-radius: 12px;
      padding: 1.1rem 1.2rem;
      color: #eef3ff;
      font-family: Georgia, serif;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(8px);
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
      transition: opacity 0.35s ease, transform 0.35s ease;
      z-index: 20;
    }
    #info-karte.sichtbar {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }
    #info-karte-kopf {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.55rem;
    }
    #info-karte-titel-wrap {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    #info-karte-akzent {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    #info-karte-titel {
      margin: 0;
      font-size: 1.15rem;
      letter-spacing: 0.02em;
    }
    #info-karte-untertitel {
      font: 0.75rem monospace;
      color: #9fb3d9;
      margin-bottom: 0.65rem;
    }
    #info-karte-text {
      margin: 0;
      font-size: 0.94rem;
      line-height: 1.5;
      color: #d7e1f5;
    }
    #info-karte-schliessen {
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #cfd9ee;
      border-radius: 6px;
      width: 26px;
      height: 26px;
      cursor: pointer;
      font: 1rem/1 monospace;
    }
    #info-karte-schliessen:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
    }
  `;
  document.head.appendChild(stil);

  _karte = document.createElement("aside");
  _karte.id = "info-karte";
  _karte.setAttribute("aria-live", "polite");
  _karte.innerHTML = `
    <div id="info-karte-kopf">
      <div id="info-karte-titel-wrap">
        <span id="info-karte-akzent"></span>
        <h2 id="info-karte-titel"></h2>
      </div>
      <button id="info-karte-schliessen" type="button" aria-label="Info-Karte schließen">×</button>
    </div>
    <div id="info-karte-untertitel"></div>
    <p id="info-karte-text"></p>
  `;
  document.body.appendChild(_karte);

  _titelEl = _karte.querySelector("#info-karte-titel");
  _untertitelEl = _karte.querySelector("#info-karte-untertitel");
  _textEl = _karte.querySelector("#info-karte-text");
  _akzentEl = _karte.querySelector("#info-karte-akzent");

  // Klicks auf die Karte nicht an das 3D-Raycasting weiterleiten
  _karte.addEventListener("click", (e) => e.stopPropagation());
  _karte.querySelector("#info-karte-schliessen").addEventListener("click", (e) => {
    e.stopPropagation();
    schliesseInfoKarte();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") schliesseInfoKarte();
  });
}

export function zeigeInfoKarte(sternbild) {
  if (!sternbild) return;
  initialisiereKarte();

  const farbeHex = "#" + new THREE.Color(sternbild.farbe || 0x88aaff).getHexString();
  _akzentEl.style.background = farbeHex;
  _akzentEl.style.boxShadow = `0 0 10px ${farbeHex}`;
  _titelEl.textContent = sternbild.name;
  _untertitelEl.textContent = sternbild.latein
    ? `${sternbild.latein} · ${sternbild.indices.length} Verbindungen`
    : `${sternbild.indices.length} Verbindungen`;
  _textEl.textContent = sternbild.geschichte || "Ein Sternbild am Himmelsdom.";

  _karte.classList.add("sichtbar");
}

export function schliesseInfoKarte() {
  if (_karte) {
    _karte.classList.remove("sichtbar");
  }
}