const Store = { subscribe: () => {}, emit: () => {}, get: () => null, set: () => {} };
const Events = { FOKUS_WECHSEL: "fokus:wechsel", BESUCHT_AENDERUNG: "besucht:aenderung", NOTIZ_AENDERUNG: "notiz:aenderung" };
const gibNotiz = (name) => localStorage.getItem(`notiz_${name}`) || "";
const setzeNotiz = (name, text) => localStorage.setItem(`notiz_${name}`, text);
import { gibSpektralDaten } from "./himmel.js";

const STORAGE_KAPITEL = "himmelsdom-kapitel";
const STORAGE_AUDIO = "himmelsdom-audio";
const STORAGE_SPRACHE = "himmelsdom-sprache";
const KAPITEL_NAMEN = ["Mythos", "Astronomie", "Beobachtung", "Historie"];
let _aktuelleSprache = "DE";

const MEHRSPRACHIGE_VIGNETTEN = {
  DE: {
    "Orion": "Der mächtige Himmelsjäger schreitet mit funkelndem Dreistern-Gürtel durch die Winternacht, stets beobachtet vom Stier und begleitet von seinen Jagdhunden.",
    "Zwillinge": "Kastor und Pollux, die unzertrennlichen Dioskuren, teilen sich ein Band aus sechs Sternen – ein Symbol ewiger Bruderschaft am Winterhimmel.",
    "Stier": "Mit feurigem Auge Aldebaran und dem zarten Schimmer der Plejaden stürmt der himmlische Stier über die Ekliptik.",
    "Großer Wagen": "Seit Jahrtausenden weist das markante Siebengestirn Seefahrern den Weg zum Polarstern.",
    "Kassiopeia": "Das leuchtende Himmels-W der Königin Kassiopeia umkreist unermüdlich den Himmelspol."
  },
  EN: {
    "Orion": "The mighty celestial hunter strides through the winter night with his shimmering three-star belt, observed by Taurus and accompanied by his hounds.",
    "Zwillinge": "Castor and Pollux, the inseparable Dioscuri, share a constellation of luminous stars – a symbol of eternal brotherhood.",
    "Stier": "With Aldebaran's fiery eye and the delicate glow of the Pleiades, the celestial bull charges across the ecliptic.",
    "Großer Wagen": "For millennia, the Big Dipper has guided navigators to the North Star.",
    "Kassiopeia": "Queen Cassiopeia's glowing celestial W tirelessly orbits the celestial pole."
  },
  LA: {
    "Orion": "Venator caelestis magnus cum cingulo micante per noctem hiemalem incedit, a Tauro observatus.",
    "Zwillinge": "Castor et Pollux, Dioscuri inseparabiles, astrorum nexum communicant – signum fraternitatis aeternae.",
    "Stier": "Oculo igneo Aldebaran et splendore tenui Pleiadum, Taurus caelestis super eclipticam ruit.",
    "Großer Wagen": "Per millennia Septemtrio navigatores ad Stellam Polarem direxit.",
    "Kassiopeia": "Forma W Reginae Cassiopeiae circum polum caeli indefessa gyrat."
  }
};

let _karte = null, _titelEl = null, _untertitelEl = null, _textEl = null, _akzentEl = null;
let _notizTextarea = null, _tabsEl = null, _fortschrittText = null, _fortschrittFill = null, _audioBtn = null;
let _aktuellesSternbild = null, _aktuellesKapitel = 0, _speicherTimer = null, _audioCtx = null;
let _gelesen = new Map();
let _audioAktiv = false;
let _ambienteAktiv = false, _ambienteGain = null, _ambientePan = null, _ambienteQuellen = [];
let _analyserNode = null, _frequenzDaten = null;

export function spieleSternBeruehrungKlang(sternbild, sternIndex = 0) {
  if (!_audioAktiv) return;
  try {
    const ctx = sicherAudioCtx();
    if (!ctx) return;
    starteTiefenAmbiente();
    const jetzt = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    const hash = (sternbild?.name || "Stern").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const tonleiter = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];
    const tonIndex = (hash + (sternIndex % 12)) % tonleiter.length;
    const freq = tonleiter[tonIndex];

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, jetzt);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, jetzt + 0.15);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      const pVal = Math.max(-0.75, Math.min(0.75, ((sternIndex % 7) - 3) / 4));
      pan.pan.setValueAtTime(pVal, jetzt);
    }

    gain.gain.setValueAtTime(0.0001, jetzt);
    gain.gain.linearRampToValueAtTime(0.04, jetzt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, jetzt + 0.4);

    if (pan) {
      osc.connect(gain);
      gain.connect(pan);
      pan.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }

    osc.start(jetzt);
    osc.stop(jetzt + 0.45);
  } catch (e) { /* Audio optional */ }
}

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

function berechneKlangPan(sternbild) {
  const hash = (sternbild?.name || "Himmel").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return ((hash % 15) - 7) / 10; // Bereich -0.7 bis +0.7
}

function sicherAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_audioCtx) _audioCtx = new Ctx();
  if (_audioCtx.state === "suspended") _audioCtx.resume();
  return _audioCtx;
}

function starteTiefenAmbiente() {
  if (!_audioAktiv || _ambienteAktiv) return;
  try {
    const ctx = sicherAudioCtx();
    if (!ctx) return;
    const jetzt = ctx.currentTime;
    const bufLen = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const daten = buf.getChannelData(0);
    let letzter = 0;
    for (let i = 0; i < bufLen; i++) {
      letzter = (letzter + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      daten[i] = letzter * 2.5;
    }
    const rauschen = ctx.createBufferSource();
    rauschen.buffer = buf;
    rauschen.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(210, jetzt);

    const drone = ctx.createOscillator();
    drone.type = "sine";
    drone.frequency.setValueAtTime(55, jetzt);
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.18, jetzt);

    _ambientePan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    _ambienteGain = ctx.createGain();
    _ambienteGain.gain.setValueAtTime(0.0001, jetzt);
    _ambienteGain.gain.exponentialRampToValueAtTime(0.026, jetzt + 1.2);

    _analyserNode = ctx.createAnalyser ? ctx.createAnalyser() : null;
    if (_analyserNode) {
      _analyserNode.fftSize = 64;
      _ambienteGain.connect(_analyserNode);
    }

    rauschen.connect(filter);
    drone.connect(droneGain);
    droneGain.connect(filter);
    if (_ambientePan) {
      filter.connect(_ambientePan);
      _ambientePan.connect(_ambienteGain);
    } else {
      filter.connect(_ambienteGain);
    }
    _ambienteGain.connect(ctx.destination);
    rauschen.start(jetzt);
    drone.start(jetzt);
    _ambienteQuellen = [rauschen, drone];
    _ambienteAktiv = true;
  } catch (e) { /* Audio optional */ }
}

function stoppeTiefenAmbiente() {
  if (!_ambienteAktiv || !_audioCtx) return;
  try {
    const jetzt = _audioCtx.currentTime;
    if (_ambienteGain) {
      _ambienteGain.gain.setValueAtTime(Math.max(0.0001, _ambienteGain.gain.value), jetzt);
      _ambienteGain.gain.exponentialRampToValueAtTime(0.0001, jetzt + 0.25);
    }
    const quellen = _ambienteQuellen;
    _ambienteQuellen = [];
    _ambienteAktiv = false;
    setTimeout(() => quellen.forEach((q) => { try { q.stop(); } catch (e) { /* ok */ } }), 280);
  } catch (e) { _ambienteAktiv = false; }
}

const SPEKTRAL_TONE = { 'O': 987, 'B': 880, 'A': 783, 'F': 698, 'G': 587, 'K': 493, 'M': 392 };

function spieleKlanghinweis(sternbild, kapitelIdx) {
  if (!_audioAktiv) return;
  try {
    const ctx = sicherAudioCtx();
    if (!ctx) return;
    starteTiefenAmbiente();
    const jetzt = ctx.currentTime;
    const zentrum = sternbild.zentrum || { x: 0, y: 0, z: 0 };
    
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.positionX.setValueAtTime(zentrum.x * 0.2, jetzt);
    panner.positionZ.setValueAtTime(zentrum.z * 0.2, jetzt);

    // M160-4: Mehrstimmige Spektral-Synthese mit Oberton-Reihe
    const klassen = (sternbild.spektralKlassen || ['G']).slice(0, 3);
    const stereoPan = berechneKlangPan(sternbild);

    klassen.forEach((kl, voiceIdx) => {
      const freq = SPEKTRAL_TONE[kl[0]] || 440;
      const h = [1, 1.5, 2, 3, 4.2, 5.06]; // Erweiterte harmonische Oberton-Struktur
      
      h.forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq * mult + (voiceIdx * 2), jetzt);
        
        const vol = (0.038 / (i + 1)) / klassen.length;
        g.gain.setValueAtTime(0, jetzt);
        g.gain.linearRampToValueAtTime(vol, jetzt + 0.12 + voiceIdx * 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, jetzt + 1.9 + voiceIdx * 0.4);
        
        osc.connect(g);
        // Stereo-Verschiebung basierend auf der berechneten Pan-Position
        panner.positionX.setValueAtTime(zentrum.x * 0.2 + (stereoPan * 5.0), jetzt);
        g.connect(panner);
        osc.start(jetzt);
        osc.stop(jetzt + 2.5);
      });
    });
    panner.connect(ctx.destination);
    const spek = gibSpektralDaten(), indices = sternbild.indices || [];
    let spekSum = 0, count = 0;
    indices.forEach(([a, b]) => { if(spek) { spekSum += (spek[a] + spek[b]); count += 2; } });
    const spekMittel = count > 0 ? spekSum / count : 4.0; // 0(O/Blau) -> 6(M/Rot)
    const spekFaktor = 1.0 + (3.0 - spekMittel) * 0.12; // Blau ist höher gepitcht

    const hash = (sternbild?.name || "Atlas").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const basis = 220 * Math.pow(2, ((hash % 12) + kapitelIdx * 3) / 12) * spekFaktor;
    
    [1, 1.498, 1.875].forEach((faktor, idx) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = idx === 0 ? "sine" : (idx === 1 ? "triangle" : "sine");
      osc.frequency.setValueAtTime(basis * faktor, jetzt);
      g.gain.setValueAtTime(0.0001, jetzt);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.04 : 0.015, jetzt + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, jetzt + 1.8);
      osc.connect(g); g.connect(panner); panner.connect(ctx.destination);
      osc.start(jetzt); osc.stop(jetzt + 1.8);
    });
  } catch (e) { /* Audio optional */ }
}

function baueKapitelTexte(sb) {
  const sprache = _aktuelleSprache || "DE";
  const mehspr = MEHRSPRACHIGE_VIGNETTEN[sprache] || MEHRSPRACHIGE_VIGNETTEN.DE;
  const sterne = new Set();
  (sb.indices || []).forEach(([a, b]) => { sterne.add(a); sterne.add(b); });
  const linien = (sb.indices || []).length;

  const mythos = mehspr[sb.name] || sb.geschichte || "Ein uraltes Sternbild, dessen Legenden tief im Fundament des Himmelsdom-Atlas verwoben sind.";
  
  let astronomie = `Das System ${sb.name} (${sb.latein || "Sideria"}) verknüpft ${sterne.size} Lichtanker durch ${linien} energetische Pfade.`;
  let beobachtung = `Beobachte das Glühen der ${linien} Pfade im 3D-Dom.`;
  let mythologieHistorie = `Historische Vignette (${sprache}): In antiken Sternkatalogen (Ptolemäus/Al-Sufi) verzeichnet als Lichtgestalt mit ${sterne.size} Hauptsternen.`;

  if (sprache === "EN") {
    astronomie = `The constellation ${sb.name} (${sb.latein || "Sideria"}) connects ${sterne.size} stellar anchors via ${linien} energy paths.`;
    beobachtung = `Observe the gentle glow of ${linien} paths in the 3D dome.`;
    mythologieHistorie = `Historic Vignette (EN): Recorded in ancient catalogs with ${sterne.size} key stars and ${linien} celestial lines.`;
  } else if (sprache === "LA") {
    astronomie = `Sidus ${sb.name} (${sb.latein || "Sideria"}) nectit ${sterne.size} stellas per ${linien} vias luminis.`;
    beobachtung = `Specta fulgorem ${linien} viarum in tholo caelesti.`;
    mythologieHistorie = `Vignetta Historica (LA): In catalogis antiquis descripta cum ${sterne.size} stellis praecipuis.`;
  }

  return [mythos, astronomie, beobachtung, mythologieHistorie];
}

function aktualisiereKapitelAnsicht(mitKlang = false) {
  if (!_aktuellesSternbild || !_karte) return;
  const texte = baueKapitelTexte(_aktuellesSternbild);
  if (_textEl) _textEl.textContent = texte[_aktuellesKapitel] || texte[0];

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
    #info-karte { position:fixed; top:2.6rem; right:10px; width:min(182px, calc(100vw - 2rem)); max-height:calc(100vh - 7.5rem); overflow-y:auto; background:rgba(5,11,28,0.48); border:1px solid rgba(140,185,255,0.16); border-radius:8px; padding:0.32rem 0.46rem; color:#eef3ff; font-family:Georgia, serif; box-shadow:0 4px 14px rgba(0,0,0,0.28); backdrop-filter:blur(8px); opacity:0; transform:translateY(-8px); pointer-events:none; transition:opacity 0.35s ease, transform 0.35s ease, background 0.3s ease, border-color 0.3s ease; z-index:920; }
    #info-karte.sichtbar { opacity:1; transform:translateY(0); pointer-events:auto; }
    #info-karte:hover { background:rgba(6,14,34,0.86); border-color:rgba(140,185,255,0.34); }
    #info-karte-kopf { display:flex; align-items:center; justify-content:space-between; gap:0.25rem; margin-bottom:0.12rem; }
    #info-karte-titel-wrap { display:flex; align-items:center; gap:0.3rem; min-width:0; }
    #info-karte-akzent { width:5px; height:5px; border-radius:50%; flex-shrink:0; }
    #info-karte-titel { margin:0; font-size:0.78rem; letter-spacing:0.02em; }
    #info-karte-aktionen { display:flex; align-items:center; gap:0.18rem; flex-shrink:0; }
    .info-kopf-btn { background:transparent; border:1px solid rgba(255,255,255,0.12); color:#cfd9ee; border-radius:4px; width:18px; height:18px; cursor:pointer; font:0.66rem/1 system-ui, sans-serif; display:inline-flex; align-items:center; justify-content:center; }
    .info-kopf-btn:hover, .info-kopf-btn.aktiv { background:rgba(140,185,255,0.18); border-color:rgba(140,185,255,0.45); color:#fff; }
    #info-karte-untertitel { font:0.55rem monospace; color:#9fb3d9; margin-bottom:0.18rem; }
    #info-karte-tabs { display:grid; grid-template-columns:repeat(3, 1fr); gap:0.15rem; margin-bottom:0.18rem; }
    .info-tab { background:rgba(255,255,255,0.02); border:1px solid rgba(170,200,255,0.10); color:#9fb3d9; border-radius:4px; padding:0.12rem 0.08rem; font:0.55rem system-ui, sans-serif; cursor:pointer; transition:all 0.18s ease; text-align:center; }
    .info-tab:hover { background:rgba(140,185,255,0.12); color:#eef3ff; }
    .info-tab.aktiv { background:rgba(140,185,255,0.18); border-color:rgba(140,185,255,0.45); color:#fff; font-weight:600; }
    .info-tab.gelesen::after { content:" •"; color:#88d988; }
    #info-karte-fortschritt-wrap { margin-bottom:0.20rem; }
    #info-karte-fortschritt-text { font:0.53rem monospace; color:#8ea6cf; margin-bottom:0.10rem; }
    #info-karte-fortschritt-spur { height:2px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; }
    #info-karte-fortschritt-fill { height:100%; width:33%; background:linear-gradient(90deg, #66aaff, #88d988); transition:width 0.25s ease; }
    #info-karte-text { margin:0; font-size:0.65rem; line-height:1.28; color:#d7e1f5; min-height:2.0em; }
    #info-karte-notiz { margin-top:0.22rem; padding-top:0.18rem; border-top:1px solid rgba(170,200,255,0.08); }
    #info-karte-notiz-label { display:block; font:0.52rem monospace; color:#9fb3d9; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:0.10rem; }
    #info-karte-notiz-eingabe { width:100%; min-height:20px; max-height:42px; background:rgba(255,255,255,0.02); border:1px solid rgba(170,200,255,0.09); border-radius:4px; padding:0.16rem 0.28rem; color:#eef3ff; font:0.62rem Georgia, serif; line-height:1.25; resize:vertical; outline:none; box-sizing:border-box; }
    #info-karte-notiz-eingabe:focus { border-color:#88aaff; box-shadow:0 0 0 2px rgba(136,170,255,0.22); }
    #info-karte-notiz-hinweis { display:none; }
  `;
  document.head.appendChild(stil);

  _karte = document.createElement("aside");
  _karte.id = "info-karte";
  _karte.setAttribute("aria-live", "polite");
  _karte.innerHTML = `
    <div id="info-karte-kopf" style="display:flex; justify-content:space-between; align-items:center;">
      <div id="info-karte-titel-wrap"><span id="info-karte-akzent"></span><h2 id="info-karte-titel"></h2></div>
      <div id="info-karte-aktionen">
        <button id="info-lang-de" class="info-kopf-btn aktiv" type="button" style="font-size:0.5rem; width:16px;">DE</button>
        <button id="info-lang-en" class="info-kopf-btn" type="button" style="font-size:0.5rem; width:16px;">EN</button>
        <button id="info-lang-la" class="info-kopf-btn" type="button" style="font-size:0.5rem; width:16px;">LA</button>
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
  const umschalteAudio = () => {
    _audioAktiv = !_audioAktiv;
    try { localStorage.setItem(STORAGE_AUDIO, _audioAktiv ? "1" : "0"); } catch (err) { /* optional */ }
    aktualisiereAudioKnopf();
    if (globalAudioBtn) {
      globalAudioBtn.textContent = _audioAktiv ? "🔊 Ambiente" : "🔇 Ambiente";
      globalAudioBtn.style.borderColor = _audioAktiv ? "rgba(140,210,255,0.65)" : "";
    }
    if (_audioAktiv) {
      starteTiefenAmbiente();
      if (_aktuellesSternbild) spieleKlanghinweis(_aktuellesSternbild, _aktuellesKapitel);
    } else {
      stoppeTiefenAmbiente();
    }
  };

  const globalAudioBtn = document.getElementById("himmelsdom-audio-btn") || document.createElement("button");
  if (!globalAudioBtn.parentNode) {
    globalAudioBtn.id = "himmelsdom-audio-btn";
    globalAudioBtn.type = "button";
    globalAudioBtn.className = "hud-glas hud-knopf";
    globalAudioBtn.textContent = _audioAktiv ? "🔊 Ambiente" : "🔇 Ambiente";
    Object.assign(globalAudioBtn.style, {
      position: "fixed", bottom: "14px", right: "148px", zIndex: "900",
      fontSize: "0.60rem", padding: "3px 7px"
    });
    globalAudioBtn.addEventListener("click", (e) => { e.stopPropagation(); umschalteAudio(); });
    document.body.appendChild(globalAudioBtn);
  }

  _audioBtn.addEventListener("click", (e) => { e.stopPropagation(); umschalteAudio(); });
  window.addEventListener("pointerdown", () => { if (_audioAktiv) starteTiefenAmbiente(); }, { once: true });

  const schalteSprache = (lang) => {
    _aktuelleSprache = lang;
    try { localStorage.setItem(STORAGE_SPRACHE, lang); } catch (e) {}
    _karte.querySelectorAll("[id^='info-lang-']").forEach(b => {
      b.classList.toggle("aktiv", b.id === `info-lang-${lang.toLowerCase()}`);
    });
    aktualisiereKapitelAnsicht(false);
  };

  _karte.querySelector("#info-lang-de").addEventListener("click", (e) => { e.stopPropagation(); schalteSprache("DE"); });
  _karte.querySelector("#info-lang-en").addEventListener("click", (e) => { e.stopPropagation(); schalteSprache("EN"); });
  _karte.querySelector("#info-lang-la").addEventListener("click", (e) => { e.stopPropagation(); schalteSprache("LA"); });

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
  Store.subscribe("fokus:wechsel", (payload) => {
    const sb = payload?.sternbild || payload;
    if (sb && sb.name) zeigeInfoKarte(sb);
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

function schliesseInfoKarte() {
  if (_karte) _karte.classList.remove("sichtbar");
  if (_speicherTimer) clearTimeout(_speicherTimer);
  if (_aktuellesSternbild) setzeNotiz(_aktuellesSternbild.name, _notizTextarea.value);
  _aktuellesSternbild = null;
}