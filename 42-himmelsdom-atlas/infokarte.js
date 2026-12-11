// Modul für interaktive Info-Karten: 3 Kapitel, Fortschritt, Notizen & Audio-Flüstern (M23)
import { Store, Events } from "./stateMachine.js";
import { gibNotiz, setzeNotiz } from "./katalogUI.js";

const STORAGE_KAPITEL = "himmelsdom-kapitel";
const STORAGE_AUDIO = "himmelsdom-audio";
const KAPITEL_NAMEN = ["Mythos", "Astronomie", "Beobachtung"];

let _karte = null, _titelEl = null, _untertitelEl = null, _textEl = null, _akzentEl = null;
let _notizTextarea = null, _tabsEl = null, _fortschrittText = null, _fortschrittFill = null, _audioBtn = null;
let _aktuellesSternbild = null, _aktuellesKapitel = 0, _speicherTimer = null, _audioCtx = null;
let _gelesen = new Map();
let _audioAktiv = false;

function ladeKapitelStatus() {
  try {
    const raw = localStorage.getItem(STORAGE_KAPITEL);
    if (raw) _gelesen = new Map(JSON.parse(raw).map(([k, v]) => [k, new Set(v)]));
    _audioAktiv = localStorage.getItem(STORAGE_AUDIO) === "1";
  } catch (e) { /* Speicherzugriff optional */ }
}

function speichereKapitelStatus() {
  try {
    localStorage.setItem(STORAGE_KAPITEL, JSON.stringify([..._gelesen.entries()].map(([k, v]) => [k, [...v]])));
  } catch (e) { /* Speicherzugriff optional */ }
}

function spieleKlanghinweis(sternbild, kapitelIdx) {
  if (!_audioAktiv) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_audioCtx) _audioCtx = new Ctx();
    if (_audioCtx.state === "suspended") _audioCtx.resume();
    const jetzt = _audioCtx.currentTime;
    const hash = (sternbild?.name || "Himmel").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const basis = 261.63 * Math.pow(2, ((hash % 12) + kapitelIdx * 4) / 12);
    [1, 1.5].forEach((faktor, idx) => {
      const osc = _audioCtx.createOscillator();
      const gain = _audioCtx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(basis * faktor, jetzt);
      gain.gain.setValueAtTime(0.0001, jetzt);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.045 : 0.018, jetzt + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, jetzt + 0.75);
      osc.connect(gain);
      gain.connect(_audioCtx.destination);
      osc.start(jetzt);
      osc.stop(jetzt + 0.8);
    });
  } catch (e) { /* Audio optional */ }
}

function baueKapitelTexte(sb) {
  if (sb.kapitel && sb.kapitel.length === 3) return sb.kapitel;
  const sterne = new Set();
  (sb.indices || []).forEach(([a, b]) => { sterne.add(a); sterne.add(b); });
  const linien = (sb.indices || []).length;
  const mythos = sb.geschichte || "Ein Sternbild am Himmelsdom.";
  const astronomie = `${sb.name} (${sb.latein || "Klassisches Sternbild"}) verbindet ${sterne.size} Leitsterne über ${linien} Himmelslinien. Im Atlas bildet es ein eigenständiges Cluster mit eigener Farbtemperatur.`;
  const beobachtung = `Folge den ${linien} wachsenden Linien von ${sb.name} im 3D-Raum. Tipp: Nutze den Zeit-Reise-Slider unten rechts, um seine scheinbare Bahn über die Kuppel zu verfolgen.`;
  return [mythos, astronomie, beobachtung];
}

function aktualisiereKapitelAnsicht(mitKlang = false) {
  if (!_aktuellesSternbild || !_karte) return;
  const texte = baueKapitelTexte(_aktuellesSternbild);
  _textEl.textContent = texte[_aktuellesKapitel] || texte[0];

  if (!_gelesen.has(_aktuellesSternbild.name)) _gelesen.set(_aktuellesSternbild.name, new Set());
  const set = _gelesen.get(_aktuellesSternbild.name);
  set.add(_aktuellesKapitel);
  speichereKapitelStatus();

  const anzahl = set.size;
  _fortschrittText.textContent = `Kapitel-Fortschritt: ${anzahl}/3`;
  _fortschrittFill.style.width = `${Math.round((anzahl / 3) * 100)}%`;

  _tabsEl.querySelectorAll(".info-tab").forEach((btn, idx) => {
    btn.classList.toggle("aktiv", idx === _aktuellesKapitel);
    btn.classList.toggle("gelesen", set.has(idx));
  });
  if (mitKlang) spieleKlanghinweis(_aktuellesSternbild, _aktuellesKapitel);
}

function aktualisiereAudioKnopf() {
  if (!_audioBtn) return;
  _audioBtn.textContent = _audioAktiv ? "🔊" : "🔇";
  _audioBtn.classList.toggle("aktiv", _audioAktiv);
  _audioBtn.title = _audioAktiv ? "Audio-Flüstern deaktivieren" : "Audio-Flüstern aktivieren";
}

export function initialisiereKarte() {
  if (_karte) return;
  ladeKapitelStatus();

  const stil = document.createElement("style");
  stil.textContent = `
    #info-karte { position:fixed; top:4.8rem; right:1rem; width:min(330px, calc(100vw - 2rem)); max-height:calc(100vh - 9.2rem); overflow-y:auto; background:rgba(8,15,36,0.84); border:1px solid rgba(140,185,255,0.25); border-radius:12px; padding:1rem 1.15rem; color:#eef3ff; font-family:Georgia, serif; box-shadow:0 12px 32px rgba(0,0,0,0.55); backdrop-filter:blur(10px); opacity:0; transform:translateY(-8px); pointer-events:none; transition:opacity 0.35s ease, transform 0.35s ease; z-index:920; }
    #info-karte.sichtbar { opacity:1; transform:translateY(0); pointer-events:auto; }
    #info-karte-kopf { display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.4rem; }
    #info-karte-titel-wrap { display:flex; align-items:center; gap:0.55rem; min-width:0; }
    #info-karte-akzent { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
    #info-karte-titel { margin:0; font-size:1.12rem; letter-spacing:0.02em; }
    #info-karte-aktionen { display:flex; align-items:center; gap:0.35rem; flex-shrink:0; }
    .info-kopf-btn { background:transparent; border:1px solid rgba(255,255,255,0.2); color:#cfd9ee; border-radius:6px; width:26px; height:26px; cursor:pointer; font:0.85rem/1 system-ui, sans-serif; display:inline-flex; align-items:center; justify-content:center; }
    .info-kopf-btn:hover, .info-kopf-btn.aktiv { background:rgba(140,185,255,0.18); border-color:rgba(140,185,255,0.5); color:#fff; }
    #info-karte-untertitel { font:0.74rem monospace; color:#9fb3d9; margin-bottom:0.6rem; }
    #info-karte-tabs { display:grid; grid-template-columns:repeat(3, 1fr); gap:0.35rem; margin-bottom:0.5rem; }
    .info-tab { background:rgba(255,255,255,0.04); border:1px solid rgba(170,200,255,0.18); color:#9fb3d9; border-radius:7px; padding:0.32rem 0.25rem; font:0.72rem system-ui, sans-serif; cursor:pointer; transition:all 0.18s ease; text-align:center; }
    .info-tab:hover { background:rgba(140,185,255,0.12); color:#eef3ff; }
    .info-tab.aktiv { background:rgba(140,185,255,0.22); border-color:rgba(140,185,255,0.55); color:#fff; font-weight:600; }
    .info-tab.gelesen::after { content:" •"; color:#88d988; }
    #info-karte-fortschritt-wrap { margin-bottom:0.6rem; }
    #info-karte-fortschritt-text { font:0.68rem monospace; color:#8ea6cf; margin-bottom:0.25rem; }
    #info-karte-fortschritt-spur { height:4px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; }
    #info-karte-fortschritt-fill { height:100%; width:33%; background:linear-gradient(90deg, #66aaff, #88d988); transition:width 0.25s ease; }
    #info-karte-text { margin:0; font-size:0.92rem; line-height:1.5; color:#d7e1f5; min-height:4.2em; }
    #info-karte-notiz { margin-top:0.8rem; padding-top:0.7rem; border-top:1px solid rgba(170,200,255,0.18); }
    #info-karte-notiz-label { display:block; font:0.68rem monospace; color:#9fb3d9; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:0.35rem; }
    #info-karte-notiz-eingabe { width:100%; min-height:62px; max-height:140px; background:rgba(255,255,255,0.04); border:1px solid rgba(170,200,255,0.18); border-radius:8px; padding:0.5rem 0.65rem; color:#eef3ff; font:0.84rem Georgia, serif; line-height:1.45; resize:vertical; outline:none; box-sizing:border-box; }
    #info-karte-notiz-eingabe:focus { border-color:#88aaff; box-shadow:0 0 0 2px rgba(136,170,255,0.25); }
    #info-karte-notiz-hinweis { display:block; font:0.64rem monospace; color:#6a7fa0; margin-top:0.25rem; }
  `;
  document.head.appendChild(stil);

  _karte = document.createElement("aside");
  _karte.id = "info-karte";
  _karte.setAttribute("aria-live", "polite");
  _karte.innerHTML = `
    <div id="info-karte-kopf">
      <div id="info-karte-titel-wrap"><span id="info-karte-akzent"></span><h2 id="info-karte-titel"></h2></div>
      <div id="info-karte-aktionen">
        <button id="info-karte-audio" class="info-kopf-btn" type="button" aria-label="Audio-Flüstern umschalten">🔇</button>
        <button id="info-karte-schliessen" class="info-kopf-btn" type="button" aria-label="Info-Karte schließen">×</button>
      </div>
    </div>
    <div id="info-karte-untertitel"></div>
    <div id="info-karte-tabs">${KAPITEL_NAMEN.map((n, i) => `<button class="info-tab" type="button" data-kapitel="${i}">${n}</button>`).join("")}</div>
    <div id="info-karte-fortschritt-wrap">
      <div id="info-karte-fortschritt-text">Kapitel-Fortschritt: 1/3</div>
      <div id="info-karte-fortschritt-spur"><div id="info-karte-fortschritt-fill"></div></div>
    </div>
    <p id="info-karte-text"></p>
    <div id="info-karte-notiz">
      <label id="info-karte-notiz-label" for="info-karte-notiz-eingabe">Meine Notiz</label>
      <textarea id="info-karte-notiz-eingabe" placeholder="Deine Beobachtungen, Gedanken, Entdeckungen…" aria-label="Persönliche Notiz zu diesem Sternbild"></textarea>
      <span id="info-karte-notiz-hinweis">Wird automatisch gespeichert (localStorage)</span>
    </div>
  `;
  document.body.appendChild(_karte);

  _titelEl = _karte.querySelector("#info-karte-titel");
  _untertitelEl = _karte.querySelector("#info-karte-untertitel");
  _textEl = _karte.querySelector("#info-karte-text");
  _akzentEl = _karte.querySelector("#info-karte-akzent");
  _notizTextarea = _karte.querySelector("#info-karte-notiz-eingabe");
  _tabsEl = _karte.querySelector("#info-karte-tabs");
  _fortschrittText = _karte.querySelector("#info-karte-fortschritt-text");
  _fortschrittFill = _karte.querySelector("#info-karte-fortschritt-fill");
  _audioBtn = _karte.querySelector("#info-karte-audio");
  aktualisiereAudioKnopf();

  _karte.addEventListener("click", (e) => e.stopPropagation());
  _karte.querySelector("#info-karte-schliessen").addEventListener("click", (e) => {
    e.stopPropagation();
    schliesseInfoKarte();
  });
  _audioBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    _audioAktiv = !_audioAktiv;
    try { localStorage.setItem(STORAGE_AUDIO, _audioAktiv ? "1" : "0"); } catch (err) { /* optional */ }
    aktualisiereAudioKnopf();
    if (_audioAktiv) spieleKlanghinweis(_aktuellesSternbild, _aktuellesKapitel);
  });
  _tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".info-tab");
    if (!btn) return;
    _aktuellesKapitel = Number(btn.dataset.kapitel) || 0;
    aktualisiereKapitelAnsicht(true);
  });

  _notizTextarea.addEventListener("input", () => {
    if (_speicherTimer) clearTimeout(_speicherTimer);
    _speicherTimer = setTimeout(() => {
      if (_aktuellesSternbild) setzeNotiz(_aktuellesSternbild.name, _notizTextarea.value);
    }, 400);
  });
  _notizTextarea.addEventListener("blur", () => {
    if (_speicherTimer) clearTimeout(_speicherTimer);
    if (_aktuellesSternbild) setzeNotiz(_aktuellesSternbild.name, _notizTextarea.value);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") schliesseInfoKarte();
  });

  // Zentrale Store-Anbindung für automatische Anzeige bei Auswahl
  Store.subscribe("fokus:wechsel", (sb) => {
    if (sb) zeigeInfoKarte(sb);
    else schliesseInfoKarte();
  });

  Store.subscribe("tour:wechsel", (data) => {
    if (data?.sternbild) zeigeInfoKarte(data.sternbild);
  });

  // Reaktive Synchronisation: Besucht-Status & Notizen via Store-Events
  Store.subscribe(Events.BESUCHT_AENDERUNG, ({ name, besucht }) => {
    if (_aktuellesSternbild && _aktuellesSternbild.name === name) {
      // Visuelles Feedback für Besucht-Status in der Info-Karte (z. B. Fortschritt aktualisieren)
      aktualisiereKapitelAnsicht(false);
    }
  });

  Store.subscribe(Events.NOTIZ_AENDERUNG, ({ name, text }) => {
    if (_aktuellesSternbild && _aktuellesSternbild.name === name) {
      _notizTextarea.value = text || "";
    }
  });
}

export function zeigeInfoKarte(sternbild) {
  if (!sternbild) return;
  initialisiereKarte();
  _aktuellesSternbild = sternbild;
  _aktuellesKapitel = 0;

  const farbeHex = "#" + new THREE.Color(sternbild.farbe || 0x88aaff).getHexString();
  _akzentEl.style.background = farbeHex;
  _akzentEl.style.boxShadow = `0 0 10px ${farbeHex}`;
  _titelEl.textContent = sternbild.name;
  _untertitelEl.textContent = sternbild.latein
    ? `${sternbild.latein} · ${sternbild.indices.length} Verbindungen`
    : `${sternbild.indices.length} Verbindungen`;

  _notizTextarea.value = gibNotiz(sternbild.name);
  aktualisiereKapitelAnsicht(true);
  _karte.classList.add("sichtbar");
}

export function schliesseInfoKarte() {
  if (_karte) _karte.classList.remove("sichtbar");
  if (_speicherTimer) clearTimeout(_speicherTimer);
  if (_aktuellesSternbild) setzeNotiz(_aktuellesSternbild.name, _notizTextarea.value);
  _aktuellesSternbild = null;
}