// katalogUI.js – Katalog-Seitenleiste: Liste, Suche, Filter, Besucht-Markierung
import { Store, Events } from "./stateMachine.js";
import { aktiviereSektorHighlight, deaktiviereSektorHighlights } from "./himmel.js";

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
  _listeEl.style.opacity = "0";
  setTimeout(() => {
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
    _listeEl.style.transition = "opacity 0.3s ease";
    _listeEl.style.opacity = "1";
  }, 50);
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
  kopf.style.cssText = "display:flex;align-items:center;gap:4px;font-size:0.7rem;flex-wrap:nowrap;white-space:nowrap;";
  kopf.innerHTML = `<strong style="font-weight:600;">Atlas</strong><span style="opacity:0.6;font-size:0.62rem;">(${_sternbilder.length})</span>`;

  _zaehlerEl = document.createElement("span");
  _zaehlerEl.style.cssText = "font-size:0.6rem;padding:1px 4px;border-radius:4px;background:rgba(100,220,150,0.14);color:#8be8ad;border:1px solid rgba(100,220,150,0.28);";
  aktualisiereZaehler();

  const spektralBtn = document.createElement("button");
  spektralBtn.type = "button";
  spektralBtn.className = "nav-knopf";
  spektralBtn.textContent = "⬤ Spektral";
  spektralBtn.title = "Spektrale Sternfarben (O–M) ein/ausschalten";
  spektralBtn.style.cssText = "padding:1px 5px;font-size:0.58rem;color:#b8d8ff;border-color:rgba(180,215,255,0.35);";
  let spektralAktiv = true;
  spektralBtn.addEventListener("click", () => {
    spektralAktiv = !spektralAktiv;
    spektralBtn.textContent = spektralAktiv ? "⬤ Spektral" : "○ Spektral";
    spektralBtn.style.color = spektralAktiv ? "#b8d8ff" : "#88aacc";
    spektralBtn.style.borderColor = spektralAktiv ? "rgba(180,215,255,0.35)" : "rgba(130,170,200,0.35)";
    Store.emit(Events.SPEKTRAL_TOGGLE, { aktiv: spektralAktiv });
  });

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

  kopf.append(_zaehlerEl, spektralBtn, resetBtn, klappBtn);

  const inhalt = document.createElement("div");
  inhalt.style.cssText = "display:none;flex-direction:column;gap:5px;min-height:0;";

  _sucheEl = document.createElement("input");
  _sucheEl.type = "search";
  _sucheEl.placeholder = "Suchen…";
  _sucheEl.style.cssText = "width:100%;box-sizing:border-box;padding:4px 7px;border-radius:6px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.85);color:#eef4ff;font:0.7rem system-ui,sans-serif;outline:none;";
  _sucheEl.addEventListener("input", zeichneListe);

  const filterWrap = document.createElement("div");
  filterWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-bottom:2px;";

  const alleChip = document.createElement("button");
  alleChip.type = "button";
  alleChip.className = "sektor-chip aktiv";
  alleChip.textContent = "Alle";
  alleChip.dataset.sektor = "alle";
  alleChip.style.cssText = "padding:2px 8px;border-radius:999px;border:1px solid rgba(140,185,255,0.35);background:rgba(100,150,230,0.18);color:#b8d8ff;font:0.62rem system-ui,sans-serif;cursor:pointer;transition:all 0.2s cubic-bezier(0.4,0,0.2,1);";
  filterWrap.appendChild(alleChip);

  const sektoren = [...new Set(_sternbilder.map((s) => s.sektorName).filter(Boolean))].sort();
  const chipMap = { alle: alleChip };
  sektoren.forEach((name) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "sektor-chip";
    chip.textContent = name;
    chip.dataset.sektor = `sektor:${name}`;
    chip.style.cssText = "padding:2px 8px;border-radius:999px;border:1px solid rgba(140,185,255,0.25);background:rgba(6,10,24,0.85);color:#d8e6ff;font:0.62rem system-ui,sans-serif;cursor:pointer;transition:all 0.2s cubic-bezier(0.4,0,0.2,1);opacity:0.85;";
    chip.addEventListener("mouseenter", () => { if (!chip.classList.contains("aktiv")) chip.style.opacity = "1"; });
    chip.addEventListener("mouseleave", () => { if (!chip.classList.contains("aktiv")) chip.style.opacity = "0.85"; });
    chip.addEventListener("click", () => {
      document.querySelectorAll(".sektor-chip").forEach(c => { c.classList.remove("aktiv"); c.style.background = "rgba(6,10,24,0.85)"; c.style.borderColor = "rgba(140,185,255,0.25)"; c.style.color = "#d8e6ff"; });
      chip.classList.add("aktiv");
      chip.style.background = "rgba(100,150,230,0.18)";
      chip.style.borderColor = "rgba(140,185,255,0.35)";
      chip.style.color = "#b8d8ff";
      _aktuellerSektorFilter = chip.dataset.sektor;
      _listeEl.style.opacity = "0";
      setTimeout(() => { zeichneListe(); Store.emit(Events.SEKTOR_WECHSEL, { sektor: _aktuellerSektorFilter }); }, 50);
    });
    filterWrap.appendChild(chip);
    chipMap[name] = chip;
  });

  _sektorEl = filterWrap; // für Kompatibilität
  let _aktuellerSektorFilter = "alle";

  _listeEl = document.createElement("div");
  _listeEl.style.cssText = "overflow-y:auto;max-height:26vh;display:flex;flex-direction:column;gap:1px;padding-right:2px;-webkit-mask-image:linear-gradient(to bottom,black 84%,transparent 100%);mask-image:linear-gradient(to bottom,black 84%,transparent 100%);";

  klappBtn.addEventListener("click", () => {
    const zu = inhalt.style.display !== "none";
    inhalt.style.display = zu ? "none" : "flex";
    klappBtn.textContent = zu ? "+" : "−";
  });

  inhalt.append(_sucheEl, _sektorEl, _listeEl);

  // Responsive: Chips auf schmalen Viewports scrollbar machen
  function aktualisiereChipLayout() {
    const vw = window.innerWidth;
    if (vw < 480) {
      filterWrap.style.justifyContent = "flex-start";
      filterWrap.style.overflowX = "auto";
      filterWrap.style.paddingBottom = "4px";
      filterWrap.style.webkitOverflowScrolling = "touch";
    } else {
      filterWrap.style.justifyContent = "center";
      filterWrap.style.overflowX = "visible";
      filterWrap.style.paddingBottom = "0";
    }
  }
  aktualisiereChipLayout();
  window.addEventListener("resize", aktualisiereChipLayout);
  zielEl.replaceChildren(kopf, inhalt);
  zeichneListe();

  // Reaktiv auf Änderungen im Store reagieren
  Store.subscribe(Events.FOKUS_WECHSEL, (payload) => markiereKatalogEintrag(payload?.sternbild || payload));
  Store.subscribe(Events.TOUR_WECHSEL, (data) => markiereKatalogEintrag(data?.sternbild));
  Store.subscribe(Events.BESUCHT_AENDERUNG, _aufBesuchtAenderung);
  Store.subscribe(Events.NOTIZ_AENDERUNG, _aufNotizAenderung);
}

const SPEKTRAL_TABELLE = {
  0xffcc66: "G2V · Goldgelb", 0x66aaff: "B8V · Blauweiß", 0xff99cc: "K3III · Zartrosa",
  0x88ffbb: "A2V · Türkisweiß", 0xffaa77: "K5V · Bernstein", 0xb8aaff: "B3V · Blauviolett", 0x77ddff: "A0V · Eisblau"
};
let _tooltipEl = null;
let _letzterSternIdx = -1;

export function versteckeHoverTooltip() {
  if (!_tooltipEl) return;
  _tooltipEl.style.display = "none";
  _letzterSternIdx = -1;
}

export function aktualisiereHoverTooltip(sternbild, sternIndex, x, y) {
  if (!_tooltipEl || !sternbild || Store.get("ruhe.aktiv")) { versteckeHoverTooltip(); return; }
  if (_letzterSternIdx !== sternIndex) {
    _letzterSternIdx = sternIndex;
    const farbeHex = "#" + ((sternbild.farbe || 0x88ccff) >>> 0).toString(16).padStart(6, "0");
    const spektral = SPEKTRAL_TABELLE[sternbild.farbe] || "G2V · Weißgelb";
    const mag = (1.1 + ((sternIndex * 13) % 32) * 0.1).toFixed(1);
    const sektor = sternbild.sektorName || "Himmelskuppel";
    _tooltipEl.innerHTML =
      `<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;"><span style="width:7px;height:7px;border-radius:50%;flex:0 0 auto;background:${farbeHex};box-shadow:0 0 6px ${farbeHex};"></span><strong style="color:#ffffff;font-weight:700;font-size:0.76rem;">${sternbild.name}</strong></div>` +
      `<div style="color:#a8c8f0;font-style:italic;font-size:0.67rem;">${sternbild.latein || ""}</div>` +
      `<div style="color:#86b4e6;font-size:0.65rem;margin-top:2px;">Sektor: <span style="color:#dcecff;">${sektor}</span></div>` +
      `<div style="color:#7da6d8;font-size:0.64rem;">Spektral: <span style="color:#e6f2ff;">${spektral} · ${mag} mag</span></div>`;
  }
  _tooltipEl.style.display = "block";
  const rect = _tooltipEl.getBoundingClientRect();
  let left = x + 16, top = y + 16;
  if (left + rect.width > window.innerWidth - 12) left = Math.max(12, x - rect.width - 16);
  if (top + rect.height > window.innerHeight - 12) top = Math.max(12, y - rect.height - 16);
  _tooltipEl.style.left = `${left}px`;
  _tooltipEl.style.top = `${top}px`;
}

function pruefeResponsiveBreite() {
  const container = document.getElementById("katalogContainer");
  if (!container) return;

  const vw = window.innerWidth;
  let breite = "268px";

  if (vw < 480) breite = "calc(100vw - 16px)";
  else if (vw < 640) breite = "240px";
  else if (vw < 900) breite = "256px";

  container.style.width = breite;
  container.style.maxWidth = breite;
}

window.addEventListener("resize", () => {
  pruefeResponsiveBreite();
});

export function initialisiereHoverTooltip(optionen) {
  if (!_tooltipEl) {
    _tooltipEl = document.createElement("div");
    _tooltipEl.id = "sternTooltip";
    _tooltipEl.className = "hud-glas";
    Object.assign(_tooltipEl.style, {
      position: "fixed", zIndex: "950", pointerEvents: "none", display: "none",
      padding: "6px 10px", fontSize: "0.72rem", lineHeight: "1.35",
      maxWidth: "260px", whiteSpace: "nowrap", borderRadius: "8px", background: "rgba(8, 16, 38, 0.90)"
    });
    document.body.appendChild(_tooltipEl);
    Store.subscribe(Events.RUHE_AN, versteckeHoverTooltip);
  }
  if (!optionen?.renderer || !optionen?.kamera || !optionen?.sternMesh) return;
  const { renderer, kamera, sternMesh, sternZuSternbild, istZiehenAktiv } = optionen;
  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 3.5;
  const maus = new THREE.Vector2();
  let letztePruefung = 0;

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (istZiehenAktiv && istZiehenAktiv()) { versteckeHoverTooltip(); renderer.domElement.style.cursor = ""; return; }
    const jetzt = performance.now();
    if (jetzt - letztePruefung < 35) return;
    letztePruefung = jetzt;
    maus.x = (e.clientX / window.innerWidth) * 2 - 1;
    maus.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(maus, kamera);
    for (const punkt of raycaster.intersectObject(sternMesh)) {
      const sb = sternZuSternbild.get(punkt.index);
      if (sb) { aktualisiereHoverTooltip(sb, punkt.index, e.clientX, e.clientY); renderer.domElement.style.cursor = "pointer"; return; }
    }
    versteckeHoverTooltip();
    renderer.domElement.style.cursor = "";
  });
  renderer.domElement.addEventListener("pointerleave", () => { versteckeHoverTooltip(); renderer.domElement.style.cursor = ""; });
}