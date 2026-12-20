// himmel.js – Sternenfeld, Milchstraßen-Staub, Deep-Space-Nebel, Sternschnuppen, Kometen & Sektor-Highlights
import { SHADER_KONSTANTEN, _funkelUniforms } from "./atmosphaere.js";

let _sternMesh = null, _sternPositionen = [], _spektralDaten = [];
let _staubMesh = null, _nebelGruppe = null, _schnuppen = [];
let _kometenGruppe = null, _kometen = [];
let _sektorGruppe = null, _highlightGruppe = null, _highlightZeit = 0, _pfadWachstum = 0;

const SPEKTRAL_FARBEN = [0x9bb8ff, 0xaac6ff, 0xd8e4ff, 0xf8f6ea, 0xfff1c8, 0xffd2a1, 0xffb07a];

export function erzeugeSternschnuppen(gruppe) {
  _schnuppen = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,0)]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const linie = new THREE.Line(geo, mat);
    linie.visible = false;
    gruppe.add(linie);
    _schnuppen.push({ linie, start: new THREE.Vector3(), dir: new THREE.Vector3(), t: 0, warte: Math.random() * 10, aktiv: false });
  }
}

export function erzeugeSternenfeld(szene, anzahl = 5000) {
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
        // Feinere Basis für Sternenfeld-Punktgrößen zur Vermeidung von Klumpenbildung
    groessen[i] = 0.8 + Math.pow(Math.random(), 3.2) * 3.5;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spektral, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));

  // ShaderMaterial nutzt aGroesse für individuelle Punktgrößen + weicher Halo
  const sterne = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: {
      uGlobalSize: { value: 1.0 },
      uOpazitaet: { value: 0.92 }
    },
    vertexShader: `
      attribute vec3 color;
      attribute float aSpektral;
      attribute float aGroesse;
      varying vec3 vFarbe;
      varying float vSpektral;
      varying float vGroesse;
      void main() {
        vFarbe = color;
        vSpektral = aSpektral;
        vGroesse = aGroesse;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // Perspektivische Skalierung mit angepassten Limits für feinere Darstellung
        gl_PointSize = clamp(aGroesse * uGlobalSize * (240.0 / max(12.0, -mv.z)), 1.2, 8.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpazitaet;
      varying vec3 vFarbe;
      varying float vSpektral;
      varying float vGroesse;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p) * 2.0;
        if (d > 1.0) discard;
        // Kern + subtilerer Halo zur Vermeidung von Überstrahlung
        float kern = exp(-d * d * 6.0);
        float halo = exp(-d * d * 1.5) * 0.25;
        float alpha = (kern + halo) * uOpazitaet;
        // Spektrale Farbnuance im Halo
        vec3 farbe = mix(vFarbe, vec3(1.0, 0.95, 0.85), halo * 0.5);
        gl_FragColor = vec4(farbe, alpha);
      }
    `,
    transparent: true,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  sterne.name = "Sternenfeld";
  _sternMesh = sterne;
  szene.add(sterne);
  return sterne;
}

export function setzeSternMeshRef(mesh) { _sternMesh = mesh; }
export function gibSternPositionen() { return _sternPositionen; }
export function gibSpektralDaten() { return _spektralDaten; }

export function erzeugeSternenstaub(gruppe, anzahl = 1000) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3), farben = new Float32Array(anzahl * 3), c = new THREE.Color();
  for (let i = 0; i < anzahl; i++) {
    const th = Math.random() * Math.PI * 2, band = (Math.random() + Math.random() - 1) * 0.28, r = 92 + Math.random() * 18;
    const x = Math.cos(th) * Math.cos(band) * r, y0 = Math.sin(band) * r, z0 = Math.sin(th) * Math.cos(band) * r;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y0 * Math.cos(0.49) - z0 * Math.sin(0.49);
    pos[i * 3 + 2] = y0 * Math.sin(0.49) + z0 * Math.cos(0.49);
    c.setHSL(0.56 + Math.random() * 0.18, 0.58, 0.52 + Math.random() * 0.28);
    farben[i * 3] = c.r; farben[i * 3 + 1] = c.g; farben[i * 3 + 2] = c.b;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uOpazitaet: { value: 0.25 } },
      vertexShader: `attribute vec3 color; varying vec3 vFarbe; void main(){ vFarbe=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(240.0/max(12.0,-mv.z),1.8,4.4); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uOpazitaet; varying vec3 vFarbe; void main(){ float d=length(gl_PointCoord-0.5)*2.0; if(d>1.0) discard; gl_FragColor=vec4(vFarbe, exp(-d*d*4.5)*(1.0-d)*uOpazitaet); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
  _staubMesh = new THREE.Points(geo, mat);
  _staubMesh.name = "MilchstrassenStaub";
  gruppe.add(_staubMesh);
  return _staubMesh;
}

export function aktualisiereSternenstaub(dt) { if (_staubMesh) _staubMesh.rotation.y += dt * 0.002; }

export function erzeugeDeepSpaceNebel(gruppe) {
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
        uTurbulenz: { value: 0.1 },
        uStroemung: { value: new THREE.Vector3(0.02, 0.01, 0.015) },
        uDichte: { value: cfg.dichte },
        uBenutzerEinfluss: { value: 0.0 },
        uKameraGeschw: { value: 0.0 },
        uTiefe: { value: cfg.tiefe }
      },
      vertexShader: `
        uniform float uZeit;
        uniform float uTurbulenz;
        uniform vec3 uStroemung;
        uniform float uDichte;
        uniform float uBenutzerEinfluss;
        uniform float uKameraGeschw;
        uniform float uTiefe;
        attribute float aPhase;
        attribute float aAmp;
        attribute vec2 aSeed;
        varying float vDichte;
        varying float vTurbulenz;
        varying float vTiefe;
        // Optimized hash: single sin call, cheaper constants
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        // Optimized curl noise: 3 hash calls instead of 4 via cross-difference
        vec2 curlNoise(vec2 p, float t) {
          float eps = 0.01;
          vec2 p1 = p + vec2(eps, 0.0) + t;
          vec2 p2 = p - vec2(eps, 0.0) + t;
          vec2 p3 = p + vec2(0.0, eps) + t;
          float h1 = hash(p1);
          float h2 = hash(p2);
          float h3 = hash(p3);
          float h4 = hash(p - vec2(0.0, eps) + t);
          return vec2(h2 - h1, h4 - h3) * 0.5;
        }
        void main(){
          vec3 p = position;
          float t = uZeit * uStroemung.y + aPhase;
          // Base flow - combined trig calls where possible
          float t1 = t + p.z * 0.05;
          float t2 = t * 0.7 + p.x * 0.03;
          float t3 = t * 1.3 + p.y * 0.04;
          float turbAmp = 1.0 + uTurbulenz * 3.5;
          p.x += sin(t1) * (1.5 + uTurbulenz * 4.0) * aAmp;
          p.y += cos(t2) * (1.0 + uTurbulenz * 3.0) * aAmp;
          p.z += sin(t3) * (1.2 + uTurbulenz * 3.5) * aAmp;
          p += uStroemung * uZeit * 0.5;
          // Curl-noise organic flow (layered by depth)
          vec2 flowPos = p.xz * 0.02 + uZeit * 0.03;
          vec2 curl = curlNoise(flowPos + aSeed, uZeit * 0.1) * (0.8 + uTiefe * 0.4) * aAmp * (1.0 + uTurbulenz * 2.0);
          p.x += curl.x;
          p.z += curl.y;
          // User presence: radial compression wave
          float distXZ = length(p.xz);
          float userWave = sin(uZeit * 1.5 + distXZ * 0.08) * uBenutzerEinfluss * (1.5 + uTiefe * 1.0) * smoothstep(0.0, 80.0, 100.0 - distXZ);
          p.y += userWave;
          // Camera turbulence: high-frequency jitter
          float camJitter = hash(aSeed + uZeit * 10.0) * uKameraGeschw * 0.5 * aAmp;
          p.xyz += camJitter;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float dist = max(15.0, -mv.z);
          gl_PointSize = clamp(480.0 / dist * (0.8 + uDichte * 0.4), 2.5, 14.0);
          vDichte = uDichte;
          vTurbulenz = uTurbulenz + uKameraGeschw * 0.5;
          vTiefe = uTiefe;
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
          float kern = exp(-d * d * 3.0) * (1.0 - d * 0.7);
          // Deeper layers more responsive to turbulence - pre-multiplied constants
          float rand = 0.06 + vDichte * 0.12 + vTurbulenz * 0.08 + uBenutzerEinfluss * 0.05 + vTiefe * 0.03;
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
    // Smoothed turbulence with depth-dependent responsiveness - single lerp factor
    const turbLerp = 0.05 + cfg.tiefe * 0.05;
    u.uTurbulenz.value += (turbulenz - u.uTurbulenz.value) * turbLerp;
    u.uKameraGeschw.value += (kameraGeschw - u.uKameraGeschw.value) * 0.08;
    // Organic user influence: ease-in/out curve for natural swell
    const zielEinfluss = benutzerNahe ? 1.0 : 0.0;
    const diff = zielEinfluss - u.uBenutzerEinfluss.value;
    u.uBenutzerEinfluss.value += diff * (0.03 + Math.abs(diff) * 0.07);
    // Flow field evolves slowly with time - cache time value
    const t = u.uZeit.value;
    u.uStroemung.value.x += (Math.sin(t * 0.25) * 0.006 - u.uStroemung.value.x) * 0.015;
    u.uStroemung.value.z += (Math.cos(t * 0.18) * 0.006 - u.uStroemung.value.z) * 0.015;
    u.uStroemung.value.y += (Math.sin(t * 0.12) * 0.002 - u.uStroemung.value.y) * 0.01;
  });
}

// erzeugeSternschnuppen & aktualisiereSternschnuppen bleiben in himmel.js (zentrale Instanz)
// App.js nutzt die gleichen Funktionen via Import

export function aktualisiereSternschnuppen(dt) {
  for (const s of _schnuppen) {
    if (!s.aktiv) {
      if ((s.warte -= dt) <= 0) {
        s.aktiv = true; s.t = 0;
        const th = Math.random() * Math.PI * 2;
        s.start.set(Math.cos(th) * 85, 35 + Math.random() * 35, Math.sin(th) * 85);
        s.dir.set((Math.random() - 0.5) * 40, -35 - Math.random() * 20, (Math.random() - 0.5) * 40);
        s.linie.visible = true;
      }
      continue;
    }
    if ((s.t += dt * 1.4) >= 1) { s.aktiv = false; s.linie.visible = false; s.warte = 5 + Math.random() * 8; continue; }
    const kopf = s.start.clone().addScaledVector(s.dir, s.t), schwanz = s.start.clone().addScaledVector(s.dir, Math.max(0, s.t - 0.18));
    const attr = s.linie.geometry.attributes.position;
    attr.setXYZ(0, kopf.x, kopf.y, kopf.z); attr.setXYZ(1, schwanz.x, schwanz.y, schwanz.z); attr.needsUpdate = true;
    s.linie.material.opacity = Math.sin(s.t * Math.PI) * 0.75;
  }
}

export function aktualisiereHimmel(cam, dt, turbulenz = 0, kameraGeschw = 0, benutzerNahe = false) {
  aktualisiereSternenstaub(dt);
  aktualisiereDeepSpaceNebel(dt, turbulenz, kameraGeschw, benutzerNahe);
  aktualisiereSternschnuppen(dt);
  aktualisiereKometen(dt);
  aktualisiereIAUGrenzen(cam);
}

// erzeugeSternschnuppen & aktualisiereSternschnuppen bleiben in himmel.js (zentrale Instanz)
// App.js nutzt die gleichen Funktionen via Import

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
      fragmentShader: `uniform vec3 uFarbe; uniform float uWachstum; uniform float uPuls; varying float vIdx; void main(){ if(vIdx > uWachstum) discard; gl_FragColor = vec4(uFarbe, 0.85 * uPuls); }`,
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

    // Bahn-Visualisierung (dezent)
    const bahnGeo = new THREE.BufferGeometry().setFromPoints(bahn.getPoints(128));
    const bahnMat = new THREE.LineBasicMaterial({
      color: cfg.farbe, transparent: true, opacity: 0.06, depthWrite: false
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
        uOpazitaet: { value: 0.6 }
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

    // Bahn-Parameter aktualisieren
    const geschwindigkeit = 1.0 / cfg.Periode; // Umläufe pro Sekunde (skaliert)
    k.u = (u + dt * geschwindigkeit) % 1.0;

    // Position auf Bahn berechnen
    const pos = k.bahn.getPointAt(k.u);
    k.knoten.position.copy(pos);

    // Orientierung: Komet schaut in Flugrichtung
    const naechsteU = (k.u + 0.01) % 1.0;
    const naechstePos = k.bahn.getPointAt(naechsteU);
    const richtung = new THREE.Vector3().subVectors(naechstePos, pos).normalize();
    k.kern.lookAt(pos.clone().add(richtung));

    // Schweif-Partikel aktualisieren (Partikel folgen der Bahn mit Verzögerung)
    if (!initialisiert) {
      // Erstinitialisierung: Partikel entlang der vergangenen Bahn verteilen
      for (let i = 0; i < schweifAlter.length; i++) {
        const t = (k.u - (i / schweifAlter.length) * 0.3) % 1.0;
        const p = k.bahn.getPointAt(t < 0 ? 1 + t : t);
        schweifPos[i * 3] = p.x; schweifPos[i * 3 + 1] = p.y; schweifPos[i * 3 + 2] = p.z;
      }
      k.initialisiert = true;
    } else {
      // Partikel altern und neue Position am Kopf hinzufügen
      for (let i = schweifAlter.length - 1; i >= 0; i--) {
        schweifAlter[i] += dt * 0.8; // Alterungsgeschwindigkeit
        if (schweifAlter[i] >= 1.0) {
          // Partikel "stirbt" und wird neu am Kometen-Kopf geboren
          schweifAlter[i] = 0;
          schweifPos[i * 3] = pos.x;
          schweifPos[i * 3 + 1] = pos.y;
          schweifPos[i * 3 + 2] = pos.z;
        } else if (i < schweifAlter.length - 1) {
          // Partikel folgt dem Vordermann (vereinfacht: Interpolation zur letzten Position)
          const lerp = 0.15 + schweifAlter[i] * 0.1;
          schweifPos[i * 3] += (schweifPos[(i + 1) * 3] - schweifPos[i * 3]) * lerp;
          schweifPos[i * 3 + 1] += (schweifPos[(i + 1) * 3 + 1] - schweifPos[i * 3 + 1]) * lerp;
          schweifPos[i * 3 + 2] += (schweifPos[(i + 1) * 3 + 2] - schweifPos[i * 3 + 2]) * lerp;
        }
      }
      // Kopf-Partikel (Index 0) immer an aktueller Kometen-Position
      schweifPos[0] = pos.x; schweifPos[1] = pos.y; schweifPos[2] = pos.z;
      schweifAlter[0] = 0;
    }

    schweifGeo.attributes.position.needsUpdate = true;
    schweifGeo.attributes.aAlter.needsUpdate = true;
    schweifMat.uniforms.uZeit.value += dt;

    // Bahn-Linie leicht pulsieren lassen
    if (k.bahnLinie.material) {
      k.bahnLinie.material.opacity = 0.04 + 0.03 * Math.sin(schweifMat.uniforms.uZeit.value * 2.0);
    }

    letztePos.copy(pos);
  }
}