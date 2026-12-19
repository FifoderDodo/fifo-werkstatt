// Orientierungs-HUD (Himmelskompass, Koordinatenringe & Sektor-Radar)
import { Store, Events } from "./stateMachine.js";
import { aktiviereSektorHighlight, deaktiviereSektorHighlights } from "./himmel.js";

const _blickrichtung = new THREE.Vector3();
const RICHTUNGEN = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
let _kompassRingEl = null, _anzeigeEl = null, _richtungsLabels = [], _letzterAzimutGrad = 0;
let _ringeGruppe = null, _meridianGruppe = null, _lokaleGruppe = null, _ringeSichtbar = true;

function bestimmeHimmelsrichtung(grad) {
  return RICHTUNGEN[Math.round((((grad % 360) + 360) % 360) / 45) % RICHTUNGEN.length];
}

function erzeugeKompassSkala() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "64"); svg.setAttribute("height", "64"); svg.setAttribute("viewBox", "0 0 64 64");
  svg.style.display = "block";
  for (let i = 0; i < 8; i++) {
    const w = (i * 45 * Math.PI) / 180, istHaupt = i % 2 === 0, innen = istHaupt ? 25.5 : 27.5;
    const strich = document.createElementNS(svgNS, "line");
    strich.setAttribute("x1", (32 + Math.sin(w) * innen).toFixed(2));
    strich.setAttribute("y1", (32 - Math.cos(w) * innen).toFixed(2));
    strich.setAttribute("x2", (32 + Math.sin(w) * 30.5).toFixed(2));
    strich.setAttribute("y2", (32 - Math.cos(w) * 30.5).toFixed(2));
    strich.setAttribute("stroke", i === 0 ? "rgba(255, 204, 102, 0.85)" : "rgba(136, 204, 255, 0.45)");
    strich.setAttribute("stroke-width", istHaupt ? "1.5" : "1");
    svg.appendChild(strich);
  }
  return svg;
}

export function initialisiereHimmelsKompass() {
  if (document.getElementById("himmels-kompass-hud")) return;
  const container = document.createElement("div");
  container.id = "himmels-kompass-hud";
  container.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:950;display:flex;flex-direction:column;align-items:center;gap:0.24rem;font-family:monospace;opacity:0.88;pointer-events:none;user-select:none;";

  const gehaeuse = document.createElement("div");
  gehaeuse.style.cssText = "position:relative;width:64px;height:64px;border-radius:50%;background:rgba(8,15,36,0.58);border:1px solid rgba(140,185,255,0.22);backdrop-filter:blur(10px);box-shadow:0 4px 18px rgba(0,0,0,0.3);";
  const zeiger = document.createElement("div");
  zeiger.style.cssText = "position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:6px solid #ffcc66;";
  const mittelpunkt = document.createElement("div");
  mittelpunkt.style.cssText = "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:3px;height:3px;border-radius:50%;background:rgba(136,204,255,0.55);";
  const ring = document.createElement("div");
  ring.style.cssText = "position:absolute;inset:0;border-radius:50%;";
  ring.appendChild(erzeugeKompassSkala());

  _richtungsLabels = [
    { text: "N", x: "50%", y: "10px", farbe: "#ffcc66" }, { text: "O", x: "54px", y: "50%", farbe: "#cfe4ff" },
    { text: "S", x: "50%", y: "54px", farbe: "#cfe4ff" }, { text: "W", x: "10px", y: "50%", farbe: "#cfe4ff" }
  ].map((p) => {
    const label = document.createElement("span");
    label.textContent = p.text;
    label.style.cssText = `position:absolute;left:${p.x};top:${p.y};transform:translate(-50%,-50%);color:${p.farbe};font-size:0.65rem;font-weight:700;line-height:1;`;
    ring.appendChild(label);
    return label;
  });
  gehaeuse.append(ring, mittelpunkt, zeiger);

  const infoZeile = document.createElement("div");
  infoZeile.style.cssText = "display:flex;align-items:center;gap:0.28rem;";
  const anzeige = document.createElement("div");
  anzeige.textContent = "N · 0° (+0°)";
  anzeige.style.cssText = "background:rgba(8,15,36,0.58);color:#cfe4ff;border:1px solid rgba(140,185,255,0.22);border-radius:999px;backdrop-filter:blur(10px);padding:0.12rem 0.5rem;font-size:0.64rem;letter-spacing:0.03em;white-space:nowrap;";

  const schalter = document.createElement("button");
  schalter.type = "button"; schalter.id = "gradnetz-schalter"; schalter.textContent = "Gradnetz: An";
  schalter.style.cssText = "background:rgba(8,15,36,0.58);color:#9ec4ff;border:1px solid rgba(140,185,255,0.22);border-radius:999px;backdrop-filter:blur(10px);padding:0.12rem 0.5rem;font-size:0.62rem;font-family:monospace;letter-spacing:0.03em;cursor:pointer;pointer-events:auto;";
  schalter.addEventListener("click", (e) => {
    e.stopPropagation();
    _ringeSichtbar = !_ringeSichtbar;
    if (_ringeGruppe) _ringeGruppe.visible = _ringeSichtbar;
    if (_meridianGruppe) _meridianGruppe.visible = _ringeSichtbar;
    if (_lokaleGruppe) _lokaleGruppe.visible = _ringeSichtbar;
    schalter.textContent = _ringeSichtbar ? "Gradnetz: An" : "Gradnetz: Aus";
    schalter.style.color = _ringeSichtbar ? "#9ec4ff" : "#6f82a3";
  });

  infoZeile.append(anzeige, schalter);
  container.append(gehaeuse, infoZeile);
  document.body.appendChild(container);
  _kompassRingEl = ring; _anzeigeEl = anzeige;
}

function _erzeugeKreisPunkte(radius, segmente = 128) {
  const pts = [];
  for (let i = 0; i <= segmente; i++) {
    const w = (i / segmente) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(w) * radius, 0, Math.sin(w) * radius));
  }
  return pts;
}

function _erzeugeTeilstriche(radius, anzahl, laenge, farbe, opazitaet) {
  const pts = [];
  for (let i = 0; i < anzahl; i++) {
    const w = (i / anzahl) * Math.PI * 2;
    const c = Math.cos(w), s = Math.sin(w);
    pts.push(
      new THREE.Vector3(c * radius, -laenge * 0.5, s * radius),
      new THREE.Vector3(c * radius, laenge * 0.5, s * radius)
    );
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: opazitaet, depthWrite: false }));
}

function _erzeugeGradLabelSprite(grad, radius, farbe) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 32;
  const x = c.getContext("2d"); x.font = "bold 22px monospace"; x.fillStyle = farbe;
  x.textAlign = "center"; x.fillText(grad + "°", 32, 24);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, depthTest: false }));
  const w = (grad * Math.PI) / 180;
  s.position.set(Math.cos(w) * radius, 0, Math.sin(w) * radius);
  s.scale.set(1.8, 0.9, 1);
  return s;
}

export function erzeugeHimmelsRinge(szene) {
  if (!szene) return null;
  _ringeGruppe = new THREE.Group(); _ringeGruppe.name = "HimmelsRinge";

  // Himmelsäquator
  const rA = 57.0;
  _ringeGruppe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(_erzeugeKreisPunkte(rA)), new THREE.LineBasicMaterial({ color: 0x5a8ccc, transparent: true, opacity: 0.12, depthWrite: false })));
  _ringeGruppe.add(_erzeugeTeilstriche(rA, 36, 0.9, 0x5a8ccc, 0.18)); // 10° Intervalle
  _ringeGruppe.add(_erzeugeTeilstriche(rA, 12, 1.6, 0x5a8ccc, 0.35)); // 30° Hauptmarken
  for (let g = 0; g < 360; g += 30) _ringeGruppe.add(_erzeugeGradLabelSprite(g, rA + 2.2, "#8bbaff"));

  // Ekliptik
  const ekliptikGruppe = new THREE.Group();
  ekliptikGruppe.rotation.z = THREE.MathUtils.degToRad(23.44);
  const rE = 57.5;
  ekliptikGruppe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(_erzeugeKreisPunkte(rE)), new THREE.LineBasicMaterial({ color: 0xc4964a, transparent: true, opacity: 0.12, depthWrite: false })));
  ekliptikGruppe.add(_erzeugeTeilstriche(rE, 36, 0.9, 0xc4964a, 0.18));
  ekliptikGruppe.add(_erzeugeTeilstriche(rE, 12, 1.6, 0xc4964a, 0.35));
  for (let g = 0; g < 360; g += 30) ekliptikGruppe.add(_erzeugeGradLabelSprite(g, rE + 2.2, "#ffcc66"));
  _ringeGruppe.add(ekliptikGruppe);

  _meridianGruppe = new THREE.Group(); _meridianGruppe.name = "HimmelsMeridian";
  for (let i = 1; i < 6; i++) {
    const r = 58.0 * Math.sin((i * Math.PI) / 6), h = 58.0 * Math.cos((i * Math.PI) / 6);
    const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(_erzeugeKreisPunkte(r)), new THREE.LineBasicMaterial({ color: 0x3d5a8a, transparent: true, opacity: 0.06, depthWrite: false }));
    ring.position.y = h;
    _meridianGruppe.add(ring);
  }
  _ringeGruppe.visible = _ringeSichtbar; _meridianGruppe.visible = _ringeSichtbar;
  szene.add(_ringeGruppe, _meridianGruppe);
  erzeugeLokalOrientierung(szene);
  return _ringeGruppe;
}

function erzeugeLokalOrientierung(szene) {
  _lokaleGruppe = new THREE.Group();
  _lokaleGruppe.name = "LokalOrientierung";
  const horizon = new THREE.Line(new THREE.BufferGeometry().setFromPoints(_erzeugeKreisPunkte(56.5)), new THREE.LineBasicMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.22, depthWrite: false }));
  horizon.position.y = -2.0;
  const galMeridian = new THREE.Line(new THREE.BufferGeometry().setFromPoints(_erzeugeKreisPunkte(59.5)), new THREE.LineBasicMaterial({ color: 0xffe4b5, transparent: true, opacity: 0.08, depthWrite: false }));
  galMeridian.rotation.set(0.52, 0.25, -0.38);
  _lokaleGruppe.add(horizon, galMeridian);
  _lokaleGruppe.visible = _ringeSichtbar;
  szene.add(_lokaleGruppe);
}

export function aktualisiereHimmelsKompass(kamera) {
  if (!kamera || !_kompassRingEl || !_anzeigeEl) return;
  kamera.getWorldDirection(_blickrichtung);
  if (Math.hypot(_blickrichtung.x, _blickrichtung.z) > 0.001) {
    const grad = THREE.MathUtils.radToDeg(Math.atan2(_blickrichtung.x, -_blickrichtung.z));
    _letzterAzimutGrad = ((grad % 360) + 360) % 360;
  }
  const winkelGerundet = Math.round(_letzterAzimutGrad * 10) / 10;
  _kompassRingEl.style.transform = `rotate(${-winkelGerundet}deg)`;
  for (const label of _richtungsLabels) label.style.transform = `translate(-50%, -50%) rotate(${winkelGerundet}deg)`;
  const azimutAnzeige = Math.round(_letzterAzimutGrad) % 360;
  const hoehenGrad = Math.round(THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(_blickrichtung.y, -1, 1))));
  _anzeigeEl.textContent = `${bestimmeHimmelsrichtung(azimutAnzeige)} · ${azimutAnzeige}° (${hoehenGrad >= 0 ? "+" : ""}${hoehenGrad}°)`;
}

// M160-2: Interaktives Himmels-Sektor-Radar
let _radarCanvas = null, _radarCtx = null, _radarEintraege = [];
let _radarAktivesBild = null, _radarAktiverSektor = null, _radarHoverBild = null, _radarWinkel = 0;
const _radarGroesse = 108;

function _berechneRadarPunkte(sternbilder, sternPositionen) {
  const ergebnis = [];
  if (!sternbilder || !sternPositionen) return ergebnis;
  for (const sb of sternbilder) {
    if (!sb.indices || !sb.indices.length) continue;
    const summe = new THREE.Vector3(), besucht = new Set();
    for (const [a, b] of sb.indices) {
      if (!besucht.has(a) && sternPositionen[a]) { summe.add(sternPositionen[a]); besucht.add(a); }
      if (!besucht.has(b) && sternPositionen[b]) { summe.add(sternPositionen[b]); besucht.add(b); }
    }
    if (!besucht.size || !summe.lengthSq()) continue;
    summe.normalize();
    ergebnis.push({ sb, lx: summe.x, ly: summe.y, lz: summe.z, farbe: "#" + ((sb.farbe || 0x88ccff) >>> 0).toString(16).padStart(6, "0"), px: 0, py: 0 });
  }
  return ergebnis;
}

function _sektorAusPolarkoordinaten(rNorm, phiRad) {
  const band = rNorm < 0.35 ? "Nord-Krone" : (rNorm < 0.65 ? "Äquator-Band" : "Süd-Krone");
  const normPhi = ((phiRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return `${band} ${(Math.floor(normPhi / (Math.PI * 0.5)) % 4) + 1}`;
}

export function initialisiereSektorRadar(sternbilder, sternPositionen) {
  if (document.getElementById("sektor-radar-hud")) return;
  _radarEintraege = _berechneRadarPunkte(sternbilder, sternPositionen);

  const box = document.createElement("div");
  box.id = "sektor-radar-hud"; box.className = "hud-glas";
  box.style.cssText = "position:fixed;bottom:14px;left:14px;z-index:900;padding:6px 8px;display:flex;flex-direction:column;align-items:center;gap:3px;opacity:0.72;pointer-events:auto;user-select:none;";

  const titel = document.createElement("div");
  titel.textContent = "SEKTOR-RADAR";
  titel.style.cssText = "font-size:0.58rem;font-weight:600;letter-spacing:0.1em;color:#9ec8ff;opacity:0.85;";

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = _radarGroesse * dpr; canvas.height = _radarGroesse * dpr;
  canvas.style.cssText = `position:static;inset:auto;width:${_radarGroesse}px;height:${_radarGroesse}px;cursor:pointer;display:block;`;
  _radarCtx = canvas.getContext("2d");
  if (_radarCtx) _radarCtx.scale(dpr, dpr);

  const status = document.createElement("div");
  status.textContent = "12 Sektoren · Bereit";
  status.style.cssText = `font-size:0.58rem;color:#cfe4ff;max-width:${_radarGroesse + 10}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;`;
  box.append(titel, canvas, status);
  document.body.appendChild(box);
  _radarCanvas = canvas;

  const findeTreffer = (ev) => {
    const rect = canvas.getBoundingClientRect(), mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
    let naechster = null, minD2 = 81;
    for (const e of _radarEintraege) { const d2 = (e.px - mx) ** 2 + (e.py - my) ** 2; if (d2 < minD2) { minD2 = d2; naechster = e; } }
    const cx = _radarGroesse * 0.5, cy = _radarGroesse * 0.5, R = _radarGroesse * 0.45, rNorm = Math.hypot(mx - cx, my - cy) / R;
    return { eintrag: naechster, sektor: rNorm <= 1.05 ? _sektorAusPolarkoordinaten(Math.min(1, rNorm), Math.atan2(my - cy, mx - cx) + _radarWinkel) : null };
  };

  canvas.addEventListener("pointermove", (ev) => {
    const { eintrag, sektor } = findeTreffer(ev);
    _radarHoverBild = eintrag ? eintrag.sb : null;
    status.textContent = eintrag ? `${eintrag.sb.name} · ${eintrag.sb.sektorName || ""}` : (sektor || status.textContent);
  });
  canvas.addEventListener("pointerleave", () => {
    _radarHoverBild = null;
    status.textContent = _radarAktivesBild ? `${_radarAktivesBild.name} · ${_radarAktivesBild.sektorName || ""}` : (_radarAktiverSektor || "12 Sektoren · Bereit");
  });
  canvas.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const { eintrag, sektor } = findeTreffer(ev);
    if (eintrag) { Store.emit(Events.FOKUS_WECHSEL, { sternbild: eintrag.sb }); return; }
    if (!sektor) return;
    if (_radarAktiverSektor === sektor) { _radarAktiverSektor = null; deaktiviereSektorHighlights(); status.textContent = "12 Sektoren · Bereit"; }
    else { _radarAktiverSektor = sektor; aktiviereSektorHighlight(sektor); status.textContent = `Sektor: ${sektor}`; }
  });
  Store.on(Events.FOKUS_WECHSEL, (payload) => {
    const sb = payload?.sternbild || payload;
    if (sb?.name) { _radarAktivesBild = sb; _radarAktiverSektor = sb.sektorName || null; status.textContent = `${sb.name} · ${sb.sektorName || ""}`; }
  });
}

export function aktualisiereSektorRadar(kamera, himmelWinkel = 0) {
  if (!_radarCtx || !_radarCanvas) return;
  _radarWinkel = himmelWinkel;
  const ctx = _radarCtx, cx = _radarGroesse * 0.5, cy = _radarGroesse * 0.5, R = _radarGroesse * 0.45, zeit = performance.now() * 0.004;
  ctx.clearRect(0, 0, _radarGroesse, _radarGroesse);

  ctx.fillStyle = "rgba(4, 10, 26, 0.72)";
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

  [0.35, 0.65, 1.0].forEach((f, idx) => {
    ctx.strokeStyle = idx === 2 ? "rgba(130, 185, 255, 0.38)" : "rgba(110, 165, 235, 0.22)";
    ctx.lineWidth = idx === 2 ? 1.1 : 0.8;
    ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke();
  });

  ctx.strokeStyle = "rgba(110, 165, 235, 0.22)"; ctx.lineWidth = 0.8;
  for (let q = 0; q < 4; q++) {
    const w = q * Math.PI * 0.5 - himmelWinkel;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(w) * R, cy + Math.sin(w) * R); ctx.stroke();
  }

  if (_radarAktiverSektor) {
    const quad = parseInt(_radarAktiverSektor.split(" ").pop(), 10);
    if (!Number.isNaN(quad)) {
      const rIn = _radarAktiverSektor.startsWith("Nord") ? 0 : (_radarAktiverSektor.startsWith("Äquator") ? 0.35 * R : 0.65 * R);
      const rOut = _radarAktiverSektor.startsWith("Nord") ? 0.35 * R : (_radarAktiverSektor.startsWith("Äquator") ? 0.65 * R : R);
      const a0 = (quad - 1) * Math.PI * 0.5 - himmelWinkel, a1 = quad * Math.PI * 0.5 - himmelWinkel;
      ctx.fillStyle = "rgba(100, 180, 255, 0.16)";
      ctx.beginPath(); ctx.arc(cx, cy, rOut, a0, a1); ctx.arc(cx, cy, rIn, a1, a0, true); ctx.closePath(); ctx.fill();
    }
  }

  if (kamera) {
    kamera.getWorldDirection(_blickrichtung);
    const blickWinkel = Math.atan2(_blickrichtung.z, _blickrichtung.x), grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, R);
    grad.addColorStop(0, "rgba(122, 209, 255, 0.34)"); grad.addColorStop(1, "rgba(122, 209, 255, 0.03)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, blickWinkel - 0.38, blickWinkel + 0.38); ctx.closePath(); ctx.fill();
  }

  const cosW = Math.cos(himmelWinkel), sinW = Math.sin(himmelWinkel), besuchtSet = Store.get("besucht");
  for (const e of _radarEintraege) {
    const wx = e.lx * cosW + e.lz * sinW, wz = -e.lx * sinW + e.lz * cosW;
    const rNorm = Math.max(0.05, Math.min(0.96, (1 - e.ly) * 0.5)), phi = Math.atan2(wz, wx);
    e.px = cx + Math.cos(phi) * rNorm * R; e.py = cy + Math.sin(phi) * rNorm * R;
    const istAktiv = _radarAktivesBild?.name === e.sb.name, istHover = _radarHoverBild?.name === e.sb.name, istBesucht = besuchtSet?.has?.(e.sb.name);
    if (istAktiv || istHover) {
      ctx.strokeStyle = istAktiv ? "rgba(255, 224, 110, 0.9)" : "rgba(150, 215, 255, 0.9)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(e.px, e.py, 3.8 + Math.sin(zeit) * 1.1, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = istAktiv ? "#ffe87a" : (istBesucht ? "#7ee0a0" : e.farbe);
    ctx.globalAlpha = (istAktiv || istHover) ? 1.0 : (istBesucht ? 0.92 : 0.72);
    ctx.beginPath(); ctx.arc(e.px, e.py, istAktiv ? 2.4 : (istHover ? 2.1 : 1.45), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1.0;
}

let _lG = null, _lM = new Map();
export function initialisiereSternenLabels(p) { _lG = new THREE.Group(); p.add(_lG); }
export function aktualisiereSternenLabels(k) {
  if (!_lG || !k) return;
  const f = Store.get("fokus.sternbild"), t = performance.now() * 0.002;
  for (const e of _radarEintraege) {
    let s = _lM.get(e.sb.name);
    if (!s) {
      const c = document.createElement("canvas"); c.width = 256; c.height = 64;
      const x = c.getContext("2d"); x.font = "bold 34px monospace"; x.fillStyle = "#b0d4ff";
      x.textAlign = "center"; x.fillText(e.sb.name.toUpperCase(), 128, 45);
      s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
      s.position.set(e.lx * 105, e.ly * 105, e.lz * 105); s.scale.set(9, 2.25, 1);
      _lG.add(s); _lM.set(e.sb.name, s);
    }
    const d = k.position.distanceTo(s.position), v = (f && f.name === e.sb.name) ? 0.9 : (d < 85 ? 0.35 : 0);
    s.material.opacity += (v - s.material.opacity) * 0.1; s.visible = s.material.opacity > 0.01;
    if (s.visible) s.scale.setScalar(1.0 + Math.sin(t + e.lx * 7) * 0.03);
  }
}