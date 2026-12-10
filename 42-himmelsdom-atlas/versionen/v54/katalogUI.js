// Katalog-Seitenleiste: Suche, Sektoren-Filter, Entdecker-Archiv & Notizen
const STORAGE_BESUCHT = "himmelsdom-besucht";
const STORAGE_NOTIZEN = "himmelsdom-notizen";

let _sternbilder = [];
let _beiAuswahl = null;
let _besucht = new Set();
let _notizen = {};
let _aktivName = null;
let _listeEl = null;
let _zaehlerEl = null;
let _sucheEl = null;
let _sektorEl = null;

function ladeSpeicher() {
  try {
    const b = localStorage.getItem(STORAGE_BESUCHT);
    if (b) _besucht = new Set(JSON.parse(b));
    const n = localStorage.getItem(STORAGE_NOTIZEN);
    if (n) _notizen = JSON.parse(n) || {};
  } catch (e) { /* Speicher optional */ }
}

function speichereBesucht() {
  try {
    localStorage.setItem(STORAGE_BESUCHT, JSON.stringify([..._besucht]));
  } catch (e) { /* Speicher optional */ }
}

export function gibNotiz(name) {
  return (name && _notizen[name]) ? _notizen[name] : "";
}

export function setzeNotiz(name, text) {
  if (!name) return;
  if (text && text.trim()) _notizen[name] = text;
  else delete _notizen[name];
  try {
    localStorage.setItem(STORAGE_NOTIZEN, JSON.stringify(_notizen));
  } catch (e) { /* Speicher optional */ }
}

function aktualisiereZaehler() {
  if (_zaehlerEl) _zaehlerEl.textContent = `${_besucht.size}/${_sternbilder.length}`;
}

function gefilterteListe() {
  const q = (_sucheEl?.value || "").trim().toLowerCase();
  const sek = _sektorEl?.value || "alle";
  return _sternbilder.filter((sb) => {
    const sektorName = sb.sektorName || "";
    if (sek === "nord" && !sektorName.startsWith("Nord-Krone")) return false;
    if (sek === "aequator" && !sektorName.startsWith("Äquator-Band")) return false;
    if (sek === "sued" && !sektorName.startsWith("Süd-Krone")) return false;
    if (sek.startsWith("sektor:") && sektorName !== sek.slice(7)) return false;
    if (!q) return true;
    return (
      (sb.name || "").toLowerCase().includes(q) ||
      (sb.latein || "").toLowerCase().includes(q) ||
      sektorName.toLowerCase().includes(q) ||
      (sb.jahreszeit || "").toLowerCase().includes(q)
    );
  });
}

export function zeichneListe() {
  if (!_listeEl) return;
  const treffer = gefilterteListe();
  _listeEl.innerHTML = "";
  treffer.forEach((sb) => {
    const zeile = document.createElement("button");
    zeile.type = "button";
    const istAktiv = _aktivName === sb.name;
    const istBesucht = _besucht.has(sb.name);
    const farbeHex = "#" + ((sb.farbe || 0x88ccff) >>> 0).toString(16).padStart(6, "0");
    zeile.style.cssText = `width:100%; text-align:left; display:flex; align-items:center; gap:6px; padding:4px 6px; border-radius:6px; border:1px solid ${istAktiv ? "rgba(140,185,255,0.45)" : "transparent"}; background:${istAktiv ? "rgba(100,150,230,0.18)" : "transparent"}; color:#e6f0ff; cursor:pointer; font:0.71rem/1.2 system-ui,sans-serif;`;
    zeile.innerHTML = `<span style="width:6px;height:6px;border-radius:50%;flex:0 0 auto;background:${farbeHex};box-shadow:0 0 5px ${farbeHex};"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong style="font-weight:500;display:block;overflow:hidden;text-overflow:ellipsis;">${sb.name}</strong><span style="font-size:0.6rem;opacity:0.6;">${sb.latein || ""}${sb.sektorName ? " · " + sb.sektorName : ""}</span></span><span style="font-size:0.68rem;color:#7ee0a0;opacity:${istBesucht ? 1 : 0};">✓</span>`;
    zeile.addEventListener("click", () => {
      if (_beiAuswahl) _beiAuswahl(sb);
    });
    _listeEl.appendChild(zeile);
  });
  if (window.himmelsdomHighlightFilter) {
    const hatFilter = (_sucheEl?.value || "").trim() !== "" || (_sektorEl?.value || "alle") !== "alle";
    window.himmelsdomHighlightFilter(hatFilter ? treffer : []);
  }
}

export function markiereKatalogEintrag(sternbild) {
  if (!sternbild || !sternbild.name) return;
  _aktivName = sternbild.name;
  if (!_besucht.has(sternbild.name)) {
    _besucht.add(sternbild.name);
    speichereBesucht();
    aktualisiereZaehler();
  }
  zeichneListe();
}

export function initialisiereKatalog(sternbilder, beiAuswahl, container) {
  _sternbilder = sternbilder || [];
  _beiAuswahl = beiAuswahl;
  ladeSpeicher();

  const zielEl = container || document.getElementById("katalogContainer");
  if (!zielEl) return;

  zielEl.className = "hud-glas";
  zielEl.style.padding = "7px";
  zielEl.style.display = "flex";
  zielEl.style.flexDirection = "column";
  zielEl.style.gap = "5px";
  zielEl.style.color = "#e6f0ff";

  const kopf = document.createElement("div");
  kopf.style.cssText = "display:flex;align-items:center;gap:5px;font-size:0.72rem;";
  kopf.innerHTML = `<strong style="font-weight:600;">Atlas</strong><span style="opacity:0.6;font-size:0.65rem;">(${_sternbilder.length})</span>`;

  _zaehlerEl = document.createElement("span");
  _zaehlerEl.style.cssText = "font-size:0.62rem;padding:1px 5px;border-radius:4px;background:rgba(100,220,150,0.14);color:#8be8ad;border:1px solid rgba(100,220,150,0.28);";
  aktualisiereZaehler();

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "nav-knopf";
  resetBtn.textContent = "Reset";
  resetBtn.style.cssText = "padding:1px 5px;font-size:0.6rem;color:#ffc878;border-color:rgba(255,200,120,0.28);";
  resetBtn.addEventListener("click", () => {
    _besucht.clear();
    speichereBesucht();
    aktualisiereZaehler();
    zeichneListe();
  });

  const klappBtn = document.createElement("button");
  klappBtn.type = "button";
  klappBtn.className = "nav-knopf";
  klappBtn.textContent = "−";
  klappBtn.style.cssText = "margin-left:auto;padding:1px 6px;font-size:0.68rem;";

  kopf.append(_zaehlerEl, resetBtn, klappBtn);

  const inhalt = document.createElement("div");
  inhalt.style.cssText = "display:flex;flex-direction:column;gap:5px;min-height:0;";

  _sucheEl = document.createElement("input");
  _sucheEl.type = "search";
  _sucheEl.placeholder = "Suchen…";
  _sucheEl.style.cssText = "width:100%;box-sizing:border-box;padding:4px 7px;border-radius:6px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.85);color:#eef4ff;font:0.7rem system-ui,sans-serif;outline:none;";
  _sucheEl.addEventListener("input", zeichneListe);

  _sektorEl = document.createElement("select");
  _sektorEl.style.cssText = "width:100%;box-sizing:border-box;padding:3px 5px;border-radius:6px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.92);color:#d8e6ff;font:0.68rem system-ui,sans-serif;outline:none;";
  const sektoren = [...new Set(_sternbilder.map((s) => s.sektorName).filter(Boolean))];
  _sektorEl.innerHTML = `<option value="alle">Alle Regionen (${sektoren.length || 12} Sektoren)</option><option value="nord">Nord-Krone</option><option value="aequator">Äquator-Band</option><option value="sued">Süd-Krone</option>` +
    sektoren.map((n) => `<option value="sektor:${n}">${n}</option>`).join("");
  _sektorEl.addEventListener("change", zeichneListe);

  _listeEl = document.createElement("div");
  _listeEl.style.cssText = "overflow-y:auto;max-height:32vh;display:flex;flex-direction:column;gap:1px;padding-right:2px;-webkit-mask-image:linear-gradient(to bottom,black 84%,transparent 100%);mask-image:linear-gradient(to bottom,black 84%,transparent 100%);";

  klappBtn.addEventListener("click", () => {
    const zu = inhalt.style.display !== "none";
    inhalt.style.display = zu ? "none" : "flex";
    klappBtn.textContent = zu ? "+" : "−";
  });

  inhalt.append(_sucheEl, _sektorEl, _listeEl);
  zielEl.replaceChildren(kopf, inhalt);
  zeichneListe();
}