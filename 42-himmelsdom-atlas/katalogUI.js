// katalogUI.js – Katalog-Seitenleiste: Liste, Suche, Filter, Besucht-Markierung
import { Store, Events } from "./stateMachine.js";

const STORAGE_BESUCHT = "himmelsdom-besucht";
const STORAGE_NOTIZEN = "himmelsdom-notizen";

let _sternbilder = [];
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
    // Initialen State in Store spiegeln
    Store.set("besucht", _besucht);
    Store.set("notizen", _notizen);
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
    Store.emit(Events.NOTIZ_AENDERUNG, { name, text: _notizen[name] || "" });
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
    zeile.style.cssText = `width:100%; text-align:left; display:flex; align-items:center; gap:6px; padding:3px 5px; border-radius:5px; border:1px solid ${istAktiv ? "rgba(140,185,255,0.45)" : "transparent"}; background:${istAktiv ? "rgba(100,150,230,0.18)" : "transparent"}; color:#dce8ff; cursor:pointer; font:0.69rem/1.15 system-ui,sans-serif;`;
    zeile.innerHTML = `<span style="width:5px;height:5px;border-radius:50%;flex:0 0 auto;background:${farbeHex};opacity:0.85;"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong style="font-weight:500;display:block;overflow:hidden;text-overflow:ellipsis;">${sb.name}</strong><span style="font-size:0.58rem;opacity:0.48;">${sb.latein || ""}</span></span><span style="font-size:0.65rem;color:#7ee0a0;opacity:${istBesucht ? 1 : 0};">✓</span>`;
    zeile.addEventListener("click", () => {
      Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
    });
    _listeEl.appendChild(zeile);
  });
}

export function markiereKatalogEintrag(sternbild) {
  if (!sternbild || !sternbild.name) return;
  _aktivName = sternbild.name;
  if (!_besucht.has(sternbild.name)) {
    _besucht.add(sternbild.name);
    speichereBesucht();
    Store.set("besucht", _besucht);
    Store.emit(Events.BESUCHT_AENDERUNG, { name: sternbild.name, besucht: true });
    aktualisiereZaehler();
  }
  zeichneListe();
}

function _aufBesuchtAenderung({ name, besucht }) {
  if (!name) return;
  if (besucht) _besucht.add(name);
  else _besucht.delete(name);
  speichereBesucht();
  aktualisiereZaehler();
  zeichneListe();
}

function _aufNotizAenderung({ name, text }) {
  if (!name) return;
  if (text && text.trim()) _notizen[name] = text;
  else delete _notizen[name];
  // Liste neu zeichnen für Notiz-Indikator
  zeichneListe();
}

export function initialisiereKatalog(sternbilder, container) {
  _sternbilder = sternbilder || [];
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
    _notizen = {};
    speichereBesucht();
    localStorage.removeItem(STORAGE_NOTIZEN);
    Store.set("besucht", _besucht);
    Store.set("notizen", _notizen);
    Store.emit(Events.BESUCHT_AENDERUNG, { name: null, besucht: false });
    Store.emit(Events.NOTIZ_AENDERUNG, { name: null, text: "" });
    aktualisiereZaehler();
    zeichneListe();
  });

  const klappBtn = document.createElement("button");
  klappBtn.type = "button";
  klappBtn.className = "nav-knopf";
  klappBtn.textContent = "+";
  klappBtn.title = "Sternbild-Katalog öffnen/schließen";
  klappBtn.style.cssText = "margin-left:auto;padding:1px 6px;font-size:0.68rem;";

  kopf.append(_zaehlerEl, resetBtn, klappBtn);

  const inhalt = document.createElement("div");
  inhalt.style.cssText = "display:none;flex-direction:column;gap:5px;min-height:0;";

  _sucheEl = document.createElement("input");
  _sucheEl.type = "search";
  _sucheEl.placeholder = "Suchen…";
  _sucheEl.style.cssText = "width:100%;box-sizing:border-box;padding:4px 7px;border-radius:6px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.85);color:#eef4ff;font:0.7rem system-ui,sans-serif;outline:none;";
  _sucheEl.addEventListener("input", zeichneListe);

  _sektorEl = document.createElement("select");
  _sektorEl.style.cssText = "width:100%;box-sizing:border-box;padding:3px 5px;border-radius:6px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.92);color:#d8e6ff;font:0.68rem system-ui,sans-serif;outline:none;";
  const sektoren = [...new Set(_sternbilder.map((s) => s.sektorName).filter(Boolean))];
  _sektorEl.innerHTML = `<option value="alle">Alle Regionen (${sektoren.length || 12})</option><option value="nord">Nord-Krone</option><option value="aequator">Äquator-Band</option><option value="sued">Süd-Krone</option>` +
    sektoren.map((n) => `<option value="sektor:${n}">${n}</option>`).join("");
  _sektorEl.addEventListener("change", zeichneListe);

  _listeEl = document.createElement("div");
  _listeEl.style.cssText = "overflow-y:auto;max-height:26vh;display:flex;flex-direction:column;gap:1px;padding-right:2px;-webkit-mask-image:linear-gradient(to bottom,black 84%,transparent 100%);mask-image:linear-gradient(to bottom,black 84%,transparent 100%);";

  klappBtn.addEventListener("click", () => {
    const zu = inhalt.style.display !== "none";
    inhalt.style.display = zu ? "none" : "flex";
    klappBtn.textContent = zu ? "+" : "−";
  });

  inhalt.append(_sucheEl, _sektorEl, _listeEl);
  zielEl.replaceChildren(kopf, inhalt);
  zeichneListe();

  // Reaktiv auf Änderungen im Store reagieren
  Store.subscribe(Events.FOKUS_WECHSEL, (payload) => markiereKatalogEintrag(payload?.sternbild || payload));
  Store.subscribe(Events.TOUR_WECHSEL, (data) => markiereKatalogEintrag(data?.sternbild));
  Store.subscribe(Events.BESUCHT_AENDERUNG, _aufBesuchtAenderung);
  Store.subscribe(Events.NOTIZ_AENDERUNG, _aufNotizAenderung);
}