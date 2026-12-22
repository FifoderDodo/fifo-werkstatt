// himmel.js – Sternenfeld, Milchstraßen-Staub, Deep-Space-Nebel, Sternschnuppen, Kometen & Sektor-Highlights
import { SHADER_KONSTANTEN } from "./atmosphaere.js";

let _sternMesh = null, _sternPositionen = [], _spektralDaten = [];
let _staubMesh = null, _nebelGruppe = null;
let _kometenGruppe = null, _kometen = [];
let _sektorGruppe = null, _highlightGruppe = null, _highlightZeit = 0, _pfadWachstum = 0;

const SPEKTRAL_FARBEN = [0x9bb8ff, 0xaac6ff, 0xd8e4ff, 0xf8f6ea, 0xfff1c8, 0xffd2a1, 0xffb07a];

export function erzeugeSternenfeld(szene, anzahl = 5000) {
  const pipeline = window.APP_PIPELINE;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3), farben = new Float32Array(anzahl * 3), spektral = new Float32Array(anzahl), groessen = new Float32Array(anzahl);
  _sternPositionen = new Array(anzahl);
  _spektralDaten = new Array(anzahl);
  const farbe = new THREE.Color(), radius = 99.5;

  for (let i = 0; i < anzahl; i++) {
    let x, y, z;
    if (i < 500) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 500)), theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = radius + (Math.random() - 0.5) * 8.0;
      x = Math.sin(phi) * Math.cos(theta) * r;
      y = Math.cos(phi) * r;
      z = Math.sin(phi) * Math.sin(theta) * r;
    } else {
      const u = Math.random() * 2 - 1, theta = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const r = radius + (Math.random() - 0.5) * 36.0;
      x = s * Math.cos(theta) * r; y = u * r; z = s * Math.sin(theta) * r;
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    _sternPositionen[i] = new THREE.Vector3(x, y, z);
    const spIdx = Math.floor(Math.pow(Math.random(), 1.4) * SPEKTRAL_FARBEN.length);
    _spektralDaten[i] = spIdx;
    spektral[i] = spIdx;
    farbe.setHex(SPEKTRAL_FARBEN[spIdx]);
    farben[i * 3] = farbe.r; farben[i * 3 + 1] = farbe.g; farben[i * 3 + 2] = farbe.b;
        // Feinere Basis für Sternenfeld-Punktgrößen zur Vermeidung von Klumpenbildung (M232)
    groessen[i] = 0.95 + Math.pow(Math.random(), 3.0) * 3.4;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spektral, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uGlobalSize: pipeline.holeUniform("uGlobalSize", 1.0),
        uOpazitaet: pipeline.holeUniform("uOpazitaet", 0.92)
      },
      vertexShader: `
      attribute vec3 color;
      attribute float aSpektral;
      attribute float aGroesse;
      uniform float uGlobalSize;
      varying vec3 vFarbe;
      void main() {
        vFarbe = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aGroesse * uGlobalSize * (165.0 / max(12.0, -mv.z)), 0.7, 2.8);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpazitaet;
      varying vec3 vFarbe;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float kern = exp(-d * d * 52.0);
        float halo = exp(-d * d * 12.0) * (1.0 - d) * 0.045;
        vec3 col = mix(vFarbe, vec3(1.0), clamp(kern * 0.82, 0.0, 0.94));
        float alpha = (kern * 0.92 + halo) * uOpazitaet;
        gl_FragColor = vec4(col, alpha * 0.88);
      }
    `,
    transparent: true, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  pipeline.registriereShader("sternfeld", mat, { typ: "Points" });
  const sterne = new THREE.Points(geo, mat);
  sterne.name = "Sternenfeld";
  _sternMesh = sterne;
  szene.add(sterne);
  return sterne;
}

export function setzeSternMeshRef(mesh) { _sternMesh = mesh; }
export function gibSternPositionen() { return _sternPositionen; }
export function gibSpektralDaten() { return _spektralDaten; }

export function erzeugeSternenstaub(gruppe, anzahl = 1800) {
  const pipeline = window.APP_PIPELINE;
  const staubGruppe = new THREE.Group();
  staubGruppe.name = "MilchstrassenStaub";
  // Diagonale Ausrichtung über den sichtbaren Himmelsdom
  staubGruppe.rotation.set(0.16, 0.0, 0.34);

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const groessen = new Float32Array(anzahl);
  const c = new THREE.Color();

  // 7 organische Sternhaufen-Verdichtungen entlang des Milchstraßen-Bandes
  const haufenZentren = Array.from({ length: 7 }, (_, idx) => ({
    th: (idx / 7) * Math.PI * 2 + 0.35,
    band: Math.sin(idx * 1.9) * 0.08,
    streuung: 0.14 + (idx % 3) * 0.04
  }));

  for (let i = 0; i < anzahl; i++) {
    let th, band;
    if (i < Math.floor(anzahl * 0.38)) {
      const h = haufenZentren[i % haufenZentren.length];
      const u1 = Math.max(0.0001, Math.random()), u2 = Math.random();
      const gauss = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      const gauss2 = Math.sqrt(-2.0 * Math.log(Math.max(0.0001, Math.random()))) * Math.sin(2.0 * Math.PI * u2);
      th = h.th + gauss * h.streuung;
      band = h.band + gauss2 * (h.streuung * 0.55);
    } else {
      th = Math.random() * Math.PI * 2;
      band = (Math.random() + Math.random() + Math.random() - 1.5) * 0.20 + Math.sin(th * 2.0) * 0.035;
    }

    const r = 92 + Math.random() * 16;
    const naheBulge = Math.exp(-Math.pow(Math.sin((th - 4.71) * 0.5), 2) * 3.8);
    const hue = naheBulge > 0.42 ? (0.10 + (Math.random() - 0.5) * 0.04) : (0.58 + (Math.random() - 0.5) * 0.06);
    c.setHSL(hue, 0.35 + Math.random() * 0.22, 0.65 + Math.random() * 0.25);
    groessen[i] = 1.0 + Math.pow(Math.random(), 2.4) * 1.8;

    pos[i * 3] = Math.cos(th) * Math.cos(band) * r;
    pos[i * 3 + 1] = Math.sin(band) * r;
    pos[i * 3 + 2] = Math.sin(th) * Math.cos(band) * r;
    farben[i * 3] = c.r; farben[i * 3 + 1] = c.g; farben[i * 3 + 2] = c.b;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uOpazitaet: { value: 0.52 } },
    vertexShader: `
      attribute vec3 color;
      attribute float aGroesse;
      varying vec3 vFarbe;
      void main() {
        vFarbe = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aGroesse * (85.0 / max(18.0, -mv.z)), 0.7, 1.75);
        gl_Position = projectionMatrix * mv;
      }
    `,
      fragmentShader: `
        uniform float uOpazitaet;
        varying vec3 vFarbe;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float kern = exp(-d * d * 38.0);
          float halo = exp(-d * d * 11.0) * (1.0 - d) * 0.05;
          vec3 col = mix(vFarbe, vec3(1.0), clamp(kern * 0.82, 0.0, 0.9));
          gl_FragColor = vec4(col, clamp((kern * 0.92 + halo) * uOpazitaet, 0.0, 1.0));
        }
      `,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  staubGruppe.add(new THREE.Points(geo, mat));

  // Zweite Schicht: Weiche galaktische Gas-Filamente entlang des Milchstraßen-Bandes
  const filAnzahl = 280;
  const filGeo = new THREE.BufferGeometry();
  const filPos = new Float32Array(filAnzahl * 3);
  const filCol = new Float32Array(filAnzahl * 3);
  const filGroesse = new Float32Array(filAnzahl);

  for (let i = 0; i < filAnzahl; i++) {
    const th = (i / filAnzahl) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const band = (Math.random() + Math.random() - 1.0) * 0.13 + Math.sin(th * 2.0) * 0.04;
    const r = 96 + Math.random() * 14;
    filPos[i * 3] = Math.cos(th) * Math.cos(band) * r;
    filPos[i * 3 + 1] = Math.sin(band) * r;
    filPos[i * 3 + 2] = Math.sin(th) * Math.cos(band) * r;

    const naheBulge = Math.exp(-Math.pow(Math.sin((th - 4.71) * 0.5), 2) * 3.8);
    const hue = naheBulge > 0.42 ? 0.10 : 0.60;
    c.setHSL(hue, 0.45, 0.46 + naheBulge * 0.16);
    filCol[i * 3] = c.r; filCol[i * 3 + 1] = c.g; filCol[i * 3 + 2] = c.b;
    filGroesse[i] = 28.0 + Math.random() * 24.0 + naheBulge * 14.0;
  }

  filGeo.setAttribute("position", new THREE.BufferAttribute(filPos, 3));
  filGeo.setAttribute("color", new THREE.BufferAttribute(filCol, 3));
  filGeo.setAttribute("aGroesse", new THREE.BufferAttribute(filGroesse, 1));

    const filMat = new THREE.ShaderMaterial({
      uniforms: { uFilamentOpazitaet: { value: 0.009 } },
    vertexShader: `
      attribute vec3 color;
      attribute float aGroesse;
      varying vec3 vFarbe;
      void main() {
        vFarbe = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aGroesse * (48.0 / max(18.0, -mv.z)), 3.0, 9.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uFilamentOpazitaet;
      varying vec3 vFarbe;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float wolke = exp(-d * d * 6.5) * (1.0 - d * d);
        gl_FragColor = vec4(vFarbe, wolke * uFilamentOpazitaet);
      }
    `,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  if (pipeline && typeof pipeline.registriereShader === "function") {
    pipeline.registriereShader("MilchstrassenFilamente", filMat, { typ: "Points", modul: "himmel" });
  }
  staubGruppe.add(new THREE.Points(filGeo, filMat));

  _staubMesh = staubGruppe;
  gruppe.add(_staubMesh);
  return _staubMesh;
}

export function aktualisiereSternenstaub(dt) { if (_staubMesh) _staubMesh.rotation.y += dt * 0.002; }

export function erzeugeDeepSpaceNebel(gruppe) {
  // M219: Prozedurale Nebel mit Tiefeneffekt und dynamischer Strömung
  if (!gruppe) return;
  if (_nebelGruppe) { gruppe.remove(_nebelGruppe); _nebelGruppe = null; }
  _nebelGruppe = new THREE.Group();
  _nebelGruppe.name = "DeepSpaceNebel";
  const schichten = [
    { farbe: 0x24468a, anzahl: 220, radiusBasis: 104, radiusVarianz: 14, geschwindigkeit: 0.08, dichte: 0.6, tiefe: 0.0 },
    { farbe: 0x3b246b, anzahl: 180, radiusBasis: 108, radiusVarianz: 18, geschwindigkeit: 0.05, dichte: 0.45, tiefe: 0.33 },
    { farbe: 0x1c5a7a, anzahl: 150, radiusBasis: 112, radiusVarianz: 22, geschwindigkeit: 0.03, dichte: 0.35, tiefe: 0.66 }
  ];
  schichten.forEach((cfg, idx) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cfg.anzahl * 3);
    const phasen = new Float32Array(cfg.anzahl);
    const amps = new Float32Array(cfg.anzahl);
    const seeds = new Float32Array(cfg.anzahl * 2);
    const th0 = idx * 2.1;
    for (let i = 0; i < cfg.anzahl; i++) {
      const th = th0 + (Math.random() - 0.5) * 1.4;
      const ph = (Math.random() - 0.5) * 0.65;
      const r = cfg.radiusBasis + Math.random() * cfg.radiusVarianz;
      pos[i * 3] = Math.cos(th) * Math.cos(ph) * r;
      pos[i * 3 + 1] = Math.sin(ph) * r;
      pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
      phasen[i] = Math.random() * Math.PI * 2;
      amps[i] = 0.5 + Math.random() * 0.5;
      seeds[i * 2] = Math.random() * 100.0;
      seeds[i * 2 + 1] = Math.random() * 100.0;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phasen, 1));
    geo.setAttribute("aAmp", new THREE.BufferAttribute(amps, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 2));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uFarbe: { value: new THREE.Color(cfg.farbe) },
        uZeit: { value: 0 },
        uTurbulenz: { value: 0.15 },
        uStroemung: { value: new THREE.Vector3(0.02, 0.01, 0.015) },
        uDichte: { value: cfg.dichte },
        uBenutzerEinfluss: { value: 0.0 },
        uKameraGeschw: { value: 0.0 },
        uTiefe: { value: cfg.tiefe },
        uGasWellenAmplitude: { value: 0.45 + cfg.tiefe * 0.25 }
      },
      vertexShader: `
        uniform float uZeit;
        uniform float uTurbulenz;
        uniform vec3 uStroemung;
        uniform float uDichte;
        uniform float uBenutzerEinfluss;
        uniform float uKameraGeschw;
        uniform float uTiefe;
        uniform float uGasWellenAmplitude;
        attribute float aPhase;
        attribute float aAmp;
        attribute vec2 aSeed;
        varying float vDichte;
        varying float vTurbulenz;
        varying float vTiefe;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
        }
        vec2 curlNoise(vec2 p, float t) {
          float eps = 0.01;
          vec2 p1 = p + vec2(eps, 0.0) + t;
          vec2 p2 = p - vec2(eps, 0.0) + t;
          vec2 p3 = p + vec2(0.0, eps) + t;
          float h1 = hash(p1);
          float h2 = hash(p2);
          float h3 = hash(p3);
          float h4 = hash(p - vec2(0.0, eps) + t);
          return vec2(h2 - h1, h4 - h3) * 0.6;
        }
        void main(){
          vec3 p = position;
          float t = uZeit * uStroemung.y + aPhase;
          p.x += sin(t + p.z * 0.08) * (1.2 + uTurbulenz * 3.0) * aAmp;
          p.y += cos(t + p.x * 0.06) * (0.8 + uTurbulenz * 2.0) * aAmp;
          p += uStroemung * uZeit * 0.8;
          vec2 curl = curlNoise(p.xz * 0.03 + uZeit * 0.05 + aSeed, uZeit * 0.15) * (0.9 + uTiefe * 0.5) * aAmp;
          p.xz += curl;
          float distXZ = length(p.xz);
          float gasWell = sin(uZeit * 1.2 + distXZ * 0.06 + aPhase) * uGasWellenAmplitude;
          p.y += gasWell + sin(uZeit * 0.5 + aPhase) * 2.0 * uBenutzerEinfluss;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(180.0 / max(15.0, -mv.z) * (0.6 + uDichte * 0.4), 1.5, 5.5);
          vDichte = uDichte; vTurbulenz = uTurbulenz; vTiefe = uTiefe;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uFarbe;
        uniform float uTurbulenz;
        uniform float uBenutzerEinfluss;
        varying float vDichte;
        varying float vTurbulenz;
        varying float vTiefe;
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float kern = exp(-d * d * 6.5) * (1.0 - d * d);
          float rand = 0.018 + vDichte * 0.032 + (vTurbulenz * 0.2) * 0.05 + uBenutzerEinfluss * 0.015 + vTiefe * 0.01;
          gl_FragColor = vec4(uFarbe, kern * rand);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const punkte = new THREE.Points(geo, mat);
    punkte.userData = { config: cfg };
    _nebelGruppe.add(punkte);
  });
  gruppe.add(_nebelGruppe);
  return _nebelGruppe;
}

export function aktualisiereDeepSpaceNebel(dt, turbulenz = 0, kameraGeschw = 0, benutzerNahe = false) { 
  if (!_nebelGruppe) return;
  const basisRotation = dt * 0.0012;
  const turbulenzRotation = turbulenz * 0.01;
  _nebelGruppe.rotation.y -= basisRotation + turbulenzRotation;
  _nebelGruppe.children.forEach(c => {
    const u = c.material.uniforms;
    const cfg = c.userData.config;
    u.uZeit.value += dt * cfg.geschwindigkeit;
    const turbLerp = 0.05 + cfg.tiefe * 0.05;
    u.uTurbulenz.value += (turbulenz - u.uTurbulenz.value) * turbLerp;
    u.uKameraGeschw.value += (kameraGeschw - u.uKameraGeschw.value) * 0.08;
    const zielEinfluss = benutzerNahe ? 1.0 : 0.0;
    const diff = zielEinfluss - u.uBenutzerEinfluss.value;
    u.uBenutzerEinfluss.value += diff * (0.03 + Math.abs(diff) * 0.07);
    const t = u.uZeit.value;
    u.uStroemung.value.x += (Math.sin(t * 0.25) * 0.006 - u.uStroemung.value.x) * 0.015;
    u.uStroemung.value.z += (Math.cos(t * 0.18) * 0.006 - u.uStroemung.value.z) * 0.015;
    u.uStroemung.value.y += (Math.sin(t * 0.12) * 0.002 - u.uStroemung.value.y) * 0.01;
  });
}

export function aktualisiereHimmel(cam, dt, turbulenz = 0, kameraGeschw = 0, benutzerNahe = false) {
  aktualisiereSternenstaub(dt);
  aktualisiereDeepSpaceNebel(dt, turbulenz, kameraGeschw, benutzerNahe);
  aktualisiereKometen(dt);
  aktualisiereIAUGrenzen(cam);
}

export function initialisiereSektorHighlights(szene) {
  if (!_sektorGruppe) { _sektorGruppe = new THREE.Group(); _sektorGruppe.name = "SektorHighlights"; szene.add(_sektorGruppe); }
}

export function aktiviereSektorHighlight(sektor) {
  if (!_sektorGruppe) return;
  deaktiviereSektorHighlights();
  const pts = [];
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 98.8, 0, Math.sin(a) * 98.8)); }
  const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x66b8ff, transparent: true, opacity: 0.32, depthWrite: false }));
  ring.rotation.x = (sektor?.length || 1) * 0.25;
  _sektorGruppe.add(ring);
}

export function deaktiviereSektorHighlights() {
  if (!_sektorGruppe) return;
  while (_sektorGruppe.children.length > 0) {
    const k = _sektorGruppe.children[0]; _sektorGruppe.remove(k);
    if (k.geometry) k.geometry.dispose(); if (k.material) k.material.dispose();
  }
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMesh || !_sternMesh.parent) return;
  if (!_highlightGruppe) { _highlightGruppe = new THREE.Group(); _highlightGruppe.name = "SternbildHighlights"; _sternMesh.parent.add(_highlightGruppe); }
  while (_highlightGruppe.children.length > 0) {
    const k = _highlightGruppe.children[0]; _highlightGruppe.remove(k);
    if (k.geometry) k.geometry.dispose(); if (k.material) k.material.dispose();
  }
  _pfadWachstum = 0;
  if (!sternbilder || sternbilder.length === 0) return;
  for (const sb of sternbilder) {
    if (!sb?.indices) continue;
    const pts = [];
    for (const [a, b] of sb.indices) { if (_sternPositionen[a] && _sternPositionen[b]) pts.push(_sternPositionen[a], _sternPositionen[b]); }
    if (pts.length === 0) continue;
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uFarbe: { value: new THREE.Color(sb.farbe || 0x88ddff) }, uWachstum: { value: _pfadWachstum }, uPuls: { value: 1.0 } },
      vertexShader: `varying float vIdx; void main(){ vIdx = float(gl_VertexID % 2); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 uFarbe; uniform float uWachstum; uniform float uPuls; varying float vIdx; void main(){ if(vIdx > uWachstum) discard; gl_FragColor = vec4(uFarbe, 0.45 * uPuls); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    _highlightGruppe.add(new THREE.LineSegments(geo, mat));
  }
}

export function aktualisiereHimmelHighlight(dt) {
  _highlightZeit += dt;
  _pfadWachstum = Math.min(1.0, _pfadWachstum + dt * 1.45);
  if (_highlightGruppe) {
    const puls = 0.72 + 0.28 * Math.sin(_highlightZeit * 3.2);
    _highlightGruppe.children.forEach((c) => {
      if (c.material && c.material.uniforms) {
        c.material.uniforms.uWachstum.value = _pfadWachstum;
        c.material.uniforms.uPuls.value = puls;
      }
    });
  }
}

let _iauGruppe = null;

export function erzeugeIAUGrenzen(szene) {
  _iauGruppe = new THREE.Group(); _iauGruppe.name = "IAUGrenzen";
  const mat = new THREE.LineBasicMaterial({ color: 0x335588, transparent: true, opacity: 0.08, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const pts = [], phi = (i / 6) * Math.PI;
    for (let s = 0; s <= 48; s++) { const th = (s / 48) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(th) * Math.sin(phi) * 99.2, Math.cos(phi) * 99.2, Math.sin(th) * Math.sin(phi) * 99.2)); }
    _iauGruppe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  szene.add(_iauGruppe);
  return _iauGruppe;
}

export function aktualisiereIAUGrenzen(kamera) {
  if (!_iauGruppe || !kamera) return;
  const dist = kamera.position.length();
  const dämpfung = Math.max(0.02, Math.min(0.12, 1.0 - (dist / 180)));
  _iauGruppe.children.forEach(c => { if (c.material) c.material.opacity = dämpfung; });
}

let _pulsarGruppe = null, _pulsare = [];

export function erzeugePulsarLeuchtfeuer(gruppe) {
  if (_pulsarGruppe) return _pulsarGruppe;
  _pulsarGruppe = new THREE.Group();
  _pulsarGruppe.name = "GalaktischePulsare";
  const koordinaten = [
    { name: "Crab-Pulsar", pos: [-32, 24, -80], farbe: 0x7ad8ff, tempo: 2.4, freq: 3.8, neigung: 0.55 },
    { name: "Vela-Pulsar", pos: [40, -18, -78], farbe: 0x9b8cff, tempo: 1.9, freq: 2.9, neigung: 0.72 },
    { name: "PSR B1919+21", pos: [22, 46, -74], farbe: 0x66e0d0, tempo: 1.5, freq: 2.2, neigung: 0.48 },
    { name: "Geminga", pos: [-56, -14, 64], farbe: 0x8ce6ff, tempo: 2.1, freq: 3.1, neigung: 0.64 },
    { name: "Centaurus-X3", pos: [62, 22, 56], farbe: 0xa8c8ff, tempo: 1.7, freq: 2.5, neigung: 0.58 }
  ];
  const kernGeo = new THREE.SphereGeometry(0.32, 12, 12);
  const kegelGeo = new THREE.ConeGeometry(0.85, 7.2, 16, 1, true);

  koordinaten.forEach((k, idx) => {
    const knoten = new THREE.Group();
    knoten.name = k.name;
    knoten.position.set(k.pos[0], k.pos[1], k.pos[2]).normalize().multiplyScalar(89);

    const kernMat = new THREE.MeshBasicMaterial({
      color: k.farbe, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const kern = new THREE.Mesh(kernGeo, kernMat);
    knoten.add(kern);

    const strahlGruppe = new THREE.Group();
    strahlGruppe.rotation.z = k.neigung;
    const kegelMat = new THREE.MeshBasicMaterial({
      color: k.farbe, transparent: true, opacity: 0.14,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });

    const kegelNord = new THREE.Mesh(kegelGeo, kegelMat);
    kegelNord.rotation.x = Math.PI;
    kegelNord.position.y = 3.6;
    const kegelSued = new THREE.Mesh(kegelGeo, kegelMat);
    kegelSued.position.y = -3.6;

    strahlGruppe.add(kegelNord, kegelSued);
    knoten.add(strahlGruppe);
    _pulsarGruppe.add(knoten);
    _pulsare.push({
      knoten, kern, kernMat, strahlGruppe, kegelMat,
      tempo: k.tempo, freq: k.freq, phase: idx * 1.37
    });
  });

  gruppe.add(_pulsarGruppe);
  return _pulsarGruppe;
}

export function aktualisierePulsarSignale(dt, jetzt) {
  const t = typeof jetzt === "number" ? jetzt : performance.now() * 0.001;
  for (const p of _pulsare) {
    p.strahlGruppe.rotation.y += dt * p.tempo;
    p.knoten.rotation.z += dt * 0.15;
    const puls = Math.pow(0.5 + 0.5 * Math.sin(t * p.freq + p.phase), 2.0);
    p.kegelMat.opacity = 0.04 + puls * 0.16;
    p.kernMat.opacity = 0.55 + puls * 0.4;
    p.kern.scale.setScalar(0.85 + puls * 0.35);
  }
}

// --- Kometen-System (M207) ---
export function erzeugeKometen(gruppe) {
  if (_kometenGruppe) return _kometenGruppe;
  _kometenGruppe = new THREE.Group();
  _kometenGruppe.name = "Kometen";
  _kometen = [];

  // 4 Kometen mit unterschiedlichen elliptischen Bahnen
  const kometenDaten = [
    { name: "Komet Halley-Art", a: 95, e: 0.62, neigung: 0.35, Periode: 120, farbe: 0x88ccff, schweifLaenge: 45 },
    { name: "Komet Hale-Bopp-Art", a: 105, e: 0.78, neigung: -0.48, Periode: 180, farbe: 0xffcc88, schweifLaenge: 60 },
    { name: "Komet Hyakutake-Art", a: 85, e: 0.92, neigung: 0.82, Periode: 90, farbe: 0x88ffcc, schweifLaenge: 50 },
    { name: "Komet McNaught-Art", a: 110, e: 0.55, neigung: -0.25, Periode: 150, farbe: 0xff88aa, schweifLaenge: 55 }
  ];

  kometenDaten.forEach((cfg, idx) => {
    // Elliptische Bahn als CatmullRomCurve3 erzeugen
    const punkte = [];
    const schritte = 128;
    for (let i = 0; i <= schritte; i++) {
      const theta = (i / schritte) * Math.PI * 2;
      // Ellipse in der xz-Ebene, dann rotieren
      const r = cfg.a * (1 - cfg.e * cfg.e) / (1 + cfg.e * Math.cos(theta));
      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);
      const y = Math.sin(theta * 2 + idx) * cfg.a * 0.15; // leicht wellige Bahn
      punkte.push(new THREE.Vector3(x, y, z));
    }
    const bahn = new THREE.CatmullRomCurve3(punkte);
    bahn.closed = true;

    // Bahn-Visualisierung (sichtbare leuchtende Kometenspur)
    const bahnGeo = new THREE.BufferGeometry().setFromPoints(bahn.getPoints(128));
    const bahnMat = new THREE.LineBasicMaterial({
      color: cfg.farbe, transparent: true, opacity: 0.22, depthWrite: false
    });
    const bahnLinie = new THREE.Line(bahnGeo, bahnMat);
    _kometenGruppe.add(bahnLinie);

    // Kometen-Kern (leuchtender Punkt)
    const kernGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const kernMat = new THREE.MeshBasicMaterial({
      color: cfg.farbe, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const kern = new THREE.Mesh(kernGeo, kernMat);

    // Schweif-Partikel-System
    const schweifAnzahl = 200;
    const schweifGeo = new THREE.BufferGeometry();
    const schweifPos = new Float32Array(schweifAnzahl * 3);
    const schweifAlter = new Float32Array(schweifAnzahl);
    const schweifGroesse = new Float32Array(schweifAnzahl);
    for (let i = 0; i < schweifAnzahl; i++) {
      schweifPos[i * 3] = 0; schweifPos[i * 3 + 1] = 0; schweifPos[i * 3 + 2] = 0;
      schweifAlter[i] = Math.random(); // zufälliger Start-Alter
      schweifGroesse[i] = 1.0 + Math.random() * 1.5;
    }
    schweifGeo.setAttribute("position", new THREE.BufferAttribute(schweifPos, 3));
    schweifGeo.setAttribute("aAlter", new THREE.BufferAttribute(schweifAlter, 1));
    schweifGeo.setAttribute("aGroesse", new THREE.BufferAttribute(schweifGroesse, 1));

    const schweifMat = new THREE.ShaderMaterial({
      uniforms: {
        uFarbe: { value: new THREE.Color(cfg.farbe) },
        uZeit: { value: 0 },
        uSchweifLaenge: { value: cfg.schweifLaenge },
        uOpazitaet: { value: 0.40 }
      },
      vertexShader: `
        attribute float aAlter;
        attribute float aGroesse;
        uniform float uZeit;
        uniform float uSchweifLaenge;
        varying float vAlter;
        varying float vGroesse;
        void main() {
          vAlter = aAlter;
          vGroesse = aGroesse;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aGroesse * (300.0 / max(10.0, -mv.z)), 2.0, 12.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uFarbe;
        uniform float uOpazitaet;
        varying float vAlter;
        varying float vGroesse;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          // Alter-basiertes Ausblenden (Schweif verjüngt sich)
          float alpha = (1.0 - vAlter) * uOpazitaet;
          float kern = exp(-d * d * 3.0);
          float halo = exp(-d * d * 1.0) * 0.4;
          // Farbverlauf: Kern hell, Ende rötlicher/blasser
          vec3 farbe = mix(uFarbe, vec3(1.0, 0.6, 0.3), vAlter * 0.7);
          gl_FragColor = vec4(farbe, (kern + halo) * alpha);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });

    const schweif = new THREE.Points(schweifGeo, schweifMat);
    schweif.frustumCulled = false;

    const knoten = new THREE.Group();
    knoten.add(kern, schweif);
    _kometenGruppe.add(knoten);

    _kometen.push({
      knoten, kern, schweif, bahn, bahnLinie,
      cfg,
      u: Math.random(), // Start-Position auf Bahn (0-1)
      schweifGeo, schweifMat, schweifPos, schweifAlter,
      letztePos: new THREE.Vector3(),
      initialisiert: false
    });
  });

  gruppe.add(_kometenGruppe);
  return _kometenGruppe;
}

export function aktualisiereKometen(dt) {
  if (!_kometen || _kometen.length === 0) return;

  for (const k of _kometen) {
    const { cfg, u, schweifPos, schweifAlter, schweifGeo, schweifMat, letztePos, initialisiert } = k;

    const geschwindigkeit = 1.0 / cfg.Periode;
    k.u = (u + dt * geschwindigkeit) % 1.0;

    const pos = k.bahn.getPointAt(k.u);
    k.knoten.position.copy(pos);

    const naechsteU = (k.u + 0.01) % 1.0;
    const naechstePos = k.bahn.getPointAt(naechsteU);
    const richtung = new THREE.Vector3().subVectors(naechstePos, pos).normalize();
    k.kern.lookAt(pos.clone().add(richtung));

    if (!initialisiert) {
      for (let i = 0; i < schweifAlter.length; i++) {
        const t = (k.u - (i / schweifAlter.length) * 0.3) % 1.0;
        const p = k.bahn.getPointAt(t < 0 ? 1 + t : t);
        schweifPos[i * 3] = p.x; schweifPos[i * 3 + 1] = p.y; schweifPos[i * 3 + 2] = p.z;
      }
      k.initialisiert = true;
    } else {
      for (let i = schweifAlter.length - 1; i >= 0; i--) {
        schweifAlter[i] += dt * 0.8;
        if (schweifAlter[i] >= 1.0) {
          schweifAlter[i] = 0;
          schweifPos[i * 3] = pos.x;
          schweifPos[i * 3 + 1] = pos.y;
          schweifPos[i * 3 + 2] = pos.z;
        } else if (i < schweifAlter.length - 1) {
          const lerp = 0.15 + schweifAlter[i] * 0.1;
          schweifPos[i * 3] += (schweifPos[(i + 1) * 3] - schweifPos[i * 3]) * lerp;
          schweifPos[i * 3 + 1] += (schweifPos[(i + 1) * 3 + 1] - schweifPos[i * 3 + 1]) * lerp;
          schweifPos[i * 3 + 2] += (schweifPos[(i + 1) * 3 + 2] - schweifPos[i * 3 + 2]) * lerp;
        }
      }
      schweifPos[0] = pos.x; schweifPos[1] = pos.y; schweifPos[2] = pos.z;
      schweifAlter[0] = 0;
    }

    schweifGeo.attributes.position.needsUpdate = true;
    schweifGeo.attributes.aAlter.needsUpdate = true;
    schweifMat.uniforms.uZeit.value += dt;

    if (k.bahnLinie.material) {
      k.bahnLinie.material.opacity = 0.18 + 0.08 * Math.sin(schweifMat.uniforms.uZeit.value * 2.5 + k.u * 6.28);
    }

    letztePos.copy(pos);
  }
}

// --- Veränderliche Doppelsternsysteme (M225) ---
let _doppelsternGruppe = null;
let _doppelsterne = [];
let _doppelsternHaloMesh = null;

export function erzeugeGaswolken(gruppe) {
  // M237 Stub: Prozedurale galaktische Gaswolken – wird später implementiert
  if (!gruppe) return null;
  const stub = new THREE.Group();
  stub.name = "GaswolkenStub";
  gruppe.add(stub);
  return stub;
}

export function erzeugeDoppelsternsysteme(gruppe) {
  if (!gruppe || _doppelsternGruppe) return _doppelsternGruppe;
  const pipeline = window.APP_PIPELINE;
  _doppelsternGruppe = new THREE.Group();
  _doppelsternGruppe.name = "Doppelsternsysteme";
  _doppelsterne = [];

  const systeme = [
    { name: "Albireo-System", pos: [-45, 21, -28], neigung: [0.45, 0.25], radius: 2.8, tempo: 0.95, freq: 2.2, f1: 0xffbb66, f2: 0x66b8ff, m1: 0.36, m2: 0.24 },
    { name: "Algol-Bedeckung", pos: [44, 20, -28], neigung: [-0.35, 0.55], radius: 2.6, tempo: 1.35, freq: 3.1, f1: 0xdbeeff, f2: 0xffcc88, m1: 0.34, m2: 0.25 },
    { name: "Sirius-Paar", pos: [46, -16, -26], neigung: [0.62, -0.30], radius: 2.5, tempo: 0.85, freq: 1.8, f1: 0xaee8ff, f2: 0x99aaff, m1: 0.37, m2: 0.21 },
    { name: "Mira-Veränderlicher", pos: [-45, -15, -26], neigung: [-0.50, -0.40], radius: 2.9, tempo: 0.72, freq: 2.6, f1: 0xff8855, f2: 0x77ccff, m1: 0.38, m2: 0.23 },
    { name: "Mizar-Alkor", pos: [0, 32, -32], neigung: [0.28, 0.65], radius: 2.7, tempo: 1.10, freq: 2.0, f1: 0xf4f8ff, f2: 0x77e6cc, m1: 0.32, m2: 0.23 }
  ];

  const kernGeo = new THREE.SphereGeometry(1, 16, 16);
  const anzahlSterne = systeme.length * 2;
  const haloPos = new Float32Array(anzahlSterne * 3);
  const haloFarben = new Float32Array(anzahlSterne * 3);
  const haloPhasen = new Float32Array(anzahlSterne);
  const haloFreqs = new Float32Array(anzahlSterne);
  const haloGroessen = new Float32Array(anzahlSterne);

  systeme.forEach((cfg, idx) => {
    const sysKnoten = new THREE.Group();
    sysKnoten.name = cfg.name;
    sysKnoten.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    sysKnoten.rotation.set(cfg.neigung[0], cfg.neigung[1], 0);

    const mat1 = new THREE.MeshBasicMaterial({ color: cfg.f1, transparent: true, opacity: 0.95 });
    const mat2 = new THREE.MeshBasicMaterial({ color: cfg.f2, transparent: true, opacity: 0.92 });
    const stern1 = new THREE.Mesh(kernGeo, mat1);
    const stern2 = new THREE.Mesh(kernGeo, mat2);
    stern1.scale.setScalar(cfg.m1);
    stern2.scale.setScalar(cfg.m2);

    // Visible Orbit-Bahnspur (M233)
    const orbitPts = [];
    const orbitSteps = 64;
    for (let s = 0; s <= orbitSteps; s++) {
      const th = (s / orbitSteps) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(Math.cos(th) * cfg.radius, 0, Math.sin(th) * cfg.radius * 0.78));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const orbitMat = new THREE.LineBasicMaterial({ color: cfg.f2, transparent: true, opacity: 0.28, depthWrite: false });
    const orbitSpur = new THREE.Line(orbitGeo, orbitMat);
    orbitSpur.name = "OrbitSpur";
    sysKnoten.add(orbitSpur);

    sysKnoten.add(stern1, stern2);
    _doppelsternGruppe.add(sysKnoten);

    const c1 = new THREE.Color(cfg.f1);
    const c2 = new THREE.Color(cfg.f2);
    const i1 = idx * 2;
    const i2 = idx * 2 + 1;
    haloFarben[i1 * 3] = c1.r; haloFarben[i1 * 3 + 1] = c1.g; haloFarben[i1 * 3 + 2] = c1.b;
    haloFarben[i2 * 3] = c2.r; haloFarben[i2 * 3 + 1] = c2.g; haloFarben[i2 * 3 + 2] = c2.b;
    haloPhasen[i1] = idx * 1.1;
    haloPhasen[i2] = idx * 1.1 + 1.5;
    haloFreqs[i1] = cfg.freq;
    haloFreqs[i2] = cfg.freq * 1.3;
    haloGroessen[i1] = 1.35;
    haloGroessen[i2] = 1.05;

    _doppelsterne.push({
      cfg, sysKnoten, stern1, stern2, mat1, mat2, orbitSpur, orbitMat,
      winkel: idx * 1.25, idx1: i1, idx2: i2
    });
  });

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute("position", new THREE.BufferAttribute(haloPos, 3));
  haloGeo.setAttribute("color", new THREE.BufferAttribute(haloFarben, 3));
  haloGeo.setAttribute("aPhase", new THREE.BufferAttribute(haloPhasen, 1));
  haloGeo.setAttribute("aFreq", new THREE.BufferAttribute(haloFreqs, 1));
  haloGeo.setAttribute("aGroesse", new THREE.BufferAttribute(haloGroessen, 1));

  const haloMat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: pipeline ? pipeline.holeUniform("uZeit", 0) : { value: 0 },
      uOpazitaet: { value: 0.88 }
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aFreq;
      attribute float aGroesse;
      uniform float uZeit;
      varying vec3 vFarbe;
      varying float vPuls;
      void main() {
        vFarbe = color;
        float welle = 0.5 + 0.5 * sin(uZeit * aFreq + aPhase);
        vPuls = 0.55 + 0.45 * welle;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aGroesse * (0.95 + 0.25 * welle) * (140.0 / max(15.0, -mv.z)), 2.2, 6.2);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpazitaet;
      varying vec3 vFarbe;
      varying float vPuls;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float kern = exp(-d * d * 32.0);
        float halo = exp(-d * d * 8.0) * (1.0 - d) * 0.2;
        vec3 farbe = mix(vFarbe, vec3(1.0), clamp(kern * 0.85, 0.0, 0.92));
        gl_FragColor = vec4(farbe, clamp((kern + halo) * vPuls * uOpazitaet, 0.0, 1.0));
      }
    `,
    transparent: true, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
  });

  if (pipeline && typeof pipeline.registriereShader === "function") {
    pipeline.registriereShader("Doppelsterne", haloMat, { typ: "Points", modul: "himmel" });
  }

  _doppelsternHaloMesh = new THREE.Points(haloGeo, haloMat);
  _doppelsternHaloMesh.name = "DoppelsternHalos";
  _doppelsternHaloMesh.frustumCulled = false;
  _doppelsternGruppe.add(_doppelsternHaloMesh);

  gruppe.add(_doppelsternGruppe);
  aktualisiereDoppelsternsysteme(0, 0);
  return _doppelsternGruppe;
}

const _tmpVec1 = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();

export function aktualisiereDoppelsternsysteme(dt, jetzt) {
  if (!_doppelsternGruppe || _doppelsterne.length === 0) return;
  const t = typeof jetzt === "number" ? jetzt : performance.now() * 0.001;
  const posAttr = _doppelsternHaloMesh?.geometry?.attributes?.position;

  for (const ds of _doppelsterne) {
    ds.winkel += dt * ds.cfg.tempo;
    const r = ds.cfg.radius;
    const x = Math.cos(ds.winkel) * r;
    const z = Math.sin(ds.winkel) * r * 0.78;

    ds.stern1.position.set(x * 0.35, 0, z * 0.35);
    ds.stern2.position.set(-x * 0.65, 0, -z * 0.65);

    const p1 = 0.7 + 0.3 * Math.sin(t * ds.cfg.freq + ds.idx1);
    const p2 = 0.65 + 0.35 * Math.sin(t * ds.cfg.freq * 1.3 + ds.idx2);
    ds.stern1.scale.setScalar(ds.cfg.m1 * (0.9 + 0.25 * p1));
    ds.stern2.scale.setScalar(ds.cfg.m2 * (0.85 + 0.3 * p2));
    ds.mat1.opacity = 0.75 + 0.25 * p1;
    ds.mat2.opacity = 0.7 + 0.3 * p2;
    if (ds.orbitMat) {
      ds.orbitMat.opacity = 0.22 + 0.12 * Math.sin(t * 1.8 + ds.winkel);
    }

    if (posAttr) {
      ds.sysKnoten.updateMatrixWorld();
      _tmpVec1.copy(ds.stern1.position).applyMatrix4(ds.sysKnoten.matrixWorld);
      _tmpVec2.copy(ds.stern2.position).applyMatrix4(ds.sysKnoten.matrixWorld);
      // Da _doppelsternHaloMesh Kind von _doppelsternGruppe ist, in lokale Koordinaten umrechnen
      _doppelsternGruppe.worldToLocal(_tmpVec1);
      _doppelsternGruppe.worldToLocal(_tmpVec2);
      posAttr.setXYZ(ds.idx1, _tmpVec1.x, _tmpVec1.y, _tmpVec1.z);
      posAttr.setXYZ(ds.idx2, _tmpVec2.x, _tmpVec2.y, _tmpVec2.z);
    }
  }
  if (posAttr) posAttr.needsUpdate = true;
}