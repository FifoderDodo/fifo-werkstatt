// himmel.js – Sternenfeld, Galaktische Gaswolken (M237), Kometen, Doppelsterne & Highlights
import { getPipe } from "./atmosphaere.js";
import { Store, Events } from "./stateMachine.js";

let _sternPositionen = [];
let _spektralDaten = null;
let _sternMeshRef = null;
let _nebelMesh = null;
let _kometen = [];
let _doppelsterne = [];
let _pulsare = [];
let _deepSkyObjekte = [];
let _highlightGruppe = null;
let _highlightZeit = 0;

export function setzeSternMeshRef(mesh) { _sternMeshRef = mesh; }
export function gibSternPositionen() { return _sternPositionen; }
export function gibSpektralDaten() { return _spektralDaten; }

export function erzeugeSternenfeld(szene, anzahl = 5000) {
  const pos = new Float32Array(anzahl * 3);
  const col = new Float32Array(anzahl * 3);
  const spek = new Float32Array(anzahl);
  const groesse = new Float32Array(anzahl);
  _sternPositionen = new Array(anzahl);
  _spektralDaten = spek;

  const spektralFarben = [
    [0.62, 0.78, 1.0], [0.76, 0.88, 1.0], [0.96, 0.98, 1.0],
    [1.0, 0.97, 0.90], [1.0, 0.93, 0.76], [1.0, 0.78, 0.52], [1.0, 0.62, 0.46]
  ];

  for (let i = 0; i < anzahl; i++) {
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const rXY = Math.sqrt(Math.max(0, 1 - u * u));
    // Leichte Verdichtung entlang der galaktischen Ebene
    const galaktisch = i % 3 === 0 ? u * 0.32 : u;
    const norm = Math.hypot(rXY * Math.cos(phi), galaktisch, rXY * Math.sin(phi)) || 1;
    const radius = 58 + Math.random() * 52;
    const x = (rXY * Math.cos(phi) / norm) * radius;
    const y = (galaktisch / norm) * radius;
    const z = (rXY * Math.sin(phi) / norm) * radius;

    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    _sternPositionen[i] = new THREE.Vector3(x, y, z);

    const sKlasse = Math.floor(Math.pow(Math.random(), 1.15) * 7);
    spek[i] = sKlasse;
    const c = spektralFarben[Math.min(6, sKlasse)];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    groesse[i] = i < 500 ? (1.2 + Math.random() * 0.9) : (0.65 + Math.random() * 0.95);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spek, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groesse, 1));

  const mat = new THREE.PointsMaterial({ size: 0.3, vertexColors: true, transparent: true, opacity: 0.95 });
  const mesh = new THREE.Points(geo, mat);
  mesh.name = "Sternenfeld";
  _sternMeshRef = mesh;
  if (szene && !mesh.parent) szene.add(mesh);
  return mesh;
}

export function erzeugeSternenstaub(zielGruppe, anzahl = 1000) {
  if (!zielGruppe) return null;
  const pos = new Float32Array(anzahl * 3);
  const col = new Float32Array(anzahl * 3);
  for (let i = 0; i < anzahl; i++) {
    const phi = Math.random() * Math.PI * 2;
    const band = (Math.random() - 0.5) * 0.42;
    const r = 64 + Math.random() * 38;
    const cPhi = Math.cos(phi), sPhi = Math.sin(phi);
    const x = cPhi * r;
    const y = band * r * 0.7 + sPhi * r * 0.28;
    const z = sPhi * r;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const blau = 0.55 + Math.random() * 0.35;
    col[i * 3] = 0.35 * blau; col[i * 3 + 1] = 0.52 * blau; col[i * 3 + 2] = 0.95 * blau;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.14, vertexColors: true, transparent: true, opacity: 0.24,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  zielGruppe.add(pts);
  return pts;
}

// M237: Prozedurale galaktische Gaswolken mit Tiefeneffekt und Sternenlicht-Streuung
const GASWOLKEN_VERTEX = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GASWOLKEN_FRAGMENT = `
  uniform float uZeit, uGasDichte, uGasStreuung, uGasTiefe;
  uniform float uGasRayleigh, uGasMie, uGasAbsorption, uGasAnimSpeed;
  varying vec3 vDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i);
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise3(p);
      p = p * 2.07 + vec3(1.7, -1.3, 0.9);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 d = normalize(vDir);
    // Geneigte galaktische Ebene
    float bandKoord = d.y * 0.88 - d.z * 0.34 + d.x * 0.18;
    float bandMaske = exp(-bandKoord * bandKoord * 7.5);
    float t = uZeit * uGasAnimSpeed;

    // Zwei Tiefenschichten für Parallax-Tiefeneffekt
    float schichtNah = fbm(d * 3.4 + vec3(t * 0.12, 0.0, -t * 0.08));
    float schichtFern = fbm(d * 6.8 * uGasTiefe + vec3(-t * 0.05, t * 0.07, 0.0));
    float filament = smoothstep(0.32, 0.82, schichtNah * 0.62 + schichtFern * 0.38);

    // Dunkle Staub-Absorption in der Bandmitte
    float staub = smoothstep(0.42, 0.76, fbm(d * 5.1 + vec3(2.4))) * exp(-bandKoord * bandKoord * 16.0);
    float dichte = max(0.0, filament * bandMaske * uGasDichte * 1.45 - staub * uGasAbsorption * 0.55);

    // Rayleigh- (kühles Blau/Violett) & Mie-Vorwärtsstreuung (warmes Sternenlicht-Gold/Türkis)
    float lichtKern = pow(max(0.0, dot(d, normalize(vec3(0.25, 0.2, -0.92)))), 2.5);
    vec3 rayleighFarbe = vec3(0.18, 0.40, 0.88) * uGasRayleigh;
    vec3 mieFarbe = vec3(0.85, 0.62, 0.96) * (uGasMie * 1.3 + lichtKern * uGasStreuung * 0.75);
    vec3 nebelFarbe = (rayleighFarbe * schichtNah + mieFarbe * schichtFern) * (0.75 + 0.65 * uGasStreuung);

    float alpha = clamp(dichte * 0.85, 0.0, 0.48);
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(nebelFarbe, alpha);
  }
`;

export function erzeugeDeepSpaceNebel(zielGruppe) {
  if (!zielGruppe || _nebelMesh) return _nebelMesh;
  const pipe = getPipe();
  const geo = new THREE.SphereGeometry(98, 48, 32);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: pipe?.holeUniform("uZeit", 0) || { value: 0 },
      uGasDichte: pipe?.holeUniform("uGasDichte", 0.38) || { value: 0.38 },
      uGasStreuung: pipe?.holeUniform("uGasStreuung", 0.65) || { value: 0.65 },
      uGasTiefe: pipe?.holeUniform("uGasTiefe", 1.3) || { value: 1.3 },
      uGasRayleigh: pipe?.holeUniform("uGasRayleigh", 0.72) || { value: 0.72 },
      uGasMie: pipe?.holeUniform("uGasMie", 0.18) || { value: 0.18 },
      uGasAbsorption: pipe?.holeUniform("uGasAbsorption", 0.1) || { value: 0.1 },
      uGasAnimSpeed: pipe?.holeUniform("uGasAnimSpeed", 0.09) || { value: 0.09 }
    },
    vertexShader: GASWOLKEN_VERTEX,
    fragmentShader: GASWOLKEN_FRAGMENT,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _nebelMesh = new THREE.Mesh(geo, mat);
  _nebelMesh.name = "GalaktischeGaswolken";
  _nebelMesh.frustumCulled = false;
  zielGruppe.add(_nebelMesh);
  if (typeof pipe?.registriereShader === "function") {
    pipe.registriereShader("GalaktischeGaswolken", mat, { typ: "Mesh", modul: "himmel" });
  }
  return _nebelMesh;
}

export function erzeugePulsarLeuchtfeuer(zielGruppe) {
  if (!zielGruppe) return;
  const orte = [[-42, 26, -55], [48, -18, -46], [-18, -38, 52]];
  orte.forEach((p, idx) => {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], p[2]);
    const kern = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x99eeff, transparent: true, opacity: 0.85 })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0x55ccff, side: THREE.DoubleSide, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    g.add(kern, ring);
    g.userData = { ring, phase: idx * 2.1 };
    zielGruppe.add(g);
    _pulsare.push(g);
  });
}

export function aktualisierePulsarSignale(dt, zeit = 0) {
  _pulsare.forEach((p) => {
    const t = (zeit * 1.8 + p.userData.phase) % (Math.PI * 2);
    const s = 0.7 + 0.55 * (0.5 + 0.5 * Math.sin(t));
    p.userData.ring.scale.setScalar(s);
    p.userData.ring.material.opacity = 0.15 + 0.35 * (1.0 - (s - 0.7) / 0.55);
  });
}

export function erzeugeIAUGrenzen(zielGruppe) {
  if (!zielGruppe) return;
  const mat = new THREE.LineBasicMaterial({ color: 0x2a4a7a, transparent: true, opacity: 0.14, depthWrite: false });
  [-30, 0, 30].forEach((deg) => {
    const lat = (deg * Math.PI) / 180;
    const r = Math.cos(lat) * 92;
    const y = Math.sin(lat) * 92;
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    zielGruppe.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat));
  });
}

export function erzeugeKometen(zielGruppe) {
  if (!zielGruppe) return;
  [0, 1].forEach((idx) => {
    const g = new THREE.Group();
    const kopf = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xaaf0ff : 0xffe4aa })
    );
    const schweifPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-4.2, 1.1, -1.8)];
    const schweif = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(schweifPts),
      new THREE.LineBasicMaterial({ color: idx === 0 ? 0x66ccff : 0xffbb66, transparent: true, opacity: 0.55 })
    );
    g.add(kopf, schweif);
    g.userData = { winkel: idx * Math.PI, radius: 54 + idx * 14, tempo: 0.08 + idx * 0.04, neigung: 0.35 - idx * 0.6 };
    zielGruppe.add(g);
    _kometen.push(g);
  });
}

export function aktualisiereKometen(dt) {
  _kometen.forEach((k) => {
    k.userData.winkel += dt * k.userData.tempo;
    const w = k.userData.winkel, r = k.userData.radius;
    k.position.set(Math.cos(w) * r, Math.sin(w * 0.7) * 18 * k.userData.neigung, Math.sin(w) * r * 0.85);
    k.lookAt(0, 0, 0);
  });
}

export function erzeugeDoppelsternsysteme(zielGruppe) {
  if (!zielGruppe) return;
  const orte = [[28, 22, -48], [-34, -14, -44], [14, -28, 46]];
  orte.forEach((p, idx) => {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], p[2]);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0x99ccff }));
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffcc88 }));
    const bahnPts = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      bahnPts.push(new THREE.Vector3(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4));
    }
    const bahn = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(bahnPts),
      new THREE.LineBasicMaterial({ color: 0x5577aa, transparent: true, opacity: 0.28 })
    );
    g.add(s1, s2, bahn);
    g.userData = { s1, s2, phase: idx * 1.7 };
    zielGruppe.add(g);
    _doppelsterne.push(g);
  });
}

export function aktualisiereDoppelsternsysteme(dt, zeit = 0) {
  _doppelsterne.forEach((d) => {
    const w = zeit * 1.2 + d.userData.phase;
    d.userData.s1.position.set(Math.cos(w) * 0.5, 0, Math.sin(w) * 0.5);
    d.userData.s2.position.set(-Math.cos(w) * 1.4, 0, -Math.sin(w) * 1.4);
  });
}

export function initialisiereSektorHighlights(szene) {
  if (!szene || _highlightGruppe) return;
  _highlightGruppe = new THREE.Group();
  _highlightGruppe.name = "HimmelHighlights";
  szene.add(_highlightGruppe);
}

export function aktiviereSektorHighlight() {
  Store.subscribe(Events.FOKUS_WECHSEL, (sb) => {
    if (sb) highlightSternbilderIn3D([sb]);
  });
}
export function deaktiviereSektorHighlights() {
  if (_highlightGruppe) _highlightGruppe.clear();
}

export function highlightSternbilderIn3D(sternbilder = []) {
  if (!_highlightGruppe) return;
  _highlightGruppe.clear();
  sternbilder.forEach((sb) => {
    if (!sb?.indices || !sb.indices.length) return;
    const z = new THREE.Vector3();
    let n = 0;
    sb.indices.forEach(([a]) => { if (_sternPositionen[a]) { z.add(_sternPositionen[a]); n++; } });
    if (n > 0) {
      z.divideScalar(n);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 2.5, 32),
        new THREE.MeshBasicMaterial({ color: sb.farbe || 0x88ccff, side: THREE.DoubleSide, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ring.position.copy(z);
      ring.lookAt(0, 0, 0);
      _highlightGruppe.add(ring);
    }
  });
}

export function aktualisiereHimmelHighlight(dt) {
  _highlightZeit += dt;
  if (_highlightGruppe) {
    _highlightGruppe.children.forEach((c) => {
      c.rotation.z = _highlightZeit * 0.35;
    });
  }
}

function _glowTex(innen, mittel, k = 0.16) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const ctx = c.getContext("2d"), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, innen); g.addColorStop(k, mittel);
  g.addColorStop(0.55, mittel.replace(/[\d.]+\)$/, "0.18)")); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}

function _dsLabel(text, farbe) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 48;
  const ctx = c.getContext("2d");
  ctx.font = "600 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(4,10,24,0.58)"; ctx.beginPath(); ctx.roundRect(16, 6, 224, 36, 18); ctx.fill();
  ctx.strokeStyle = farbe; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.stroke();
  ctx.globalAlpha = 0.92; ctx.fillStyle = farbe; ctx.fillText(text, 128, 25);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.88, depthWrite: false }));
  sp.scale.set(9.0, 1.7, 1);
  return sp;
}

function _dsSprite(tex, sx, sy, op, col = 0xffffff) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(sx, sy, 1);
  return sp;
}

export function erzeugeDeepSkyObjekte(zielGruppe) {
  if (!zielGruppe || _deepSkyObjekte.length > 0) return _deepSkyObjekte;

  // 1. Plejaden (M45)
  const plej = new THREE.Group(); plej.name = "DeepSky_Plejaden"; plej.position.set(-24, 15, -48); plej.lookAt(0, 0, 0);
  const pTex = _glowTex("rgba(255,255,255,1)", "rgba(110,185,255,0.85)");
  [[-0.9, 0.5, 1.3], [-0.4, 0.75, 1.05], [0.15, 0.45, 1.2], [0.55, 0.1, 1.25], [0.95, -0.25, 1.1], [0.35, -0.55, 0.95], [-0.2, -0.35, 1.0]].forEach(([x, y, s]) => {
    const sp = _dsSprite(pTex, s * 1.85, s * 1.85, 0.96, 0xd6eeff); sp.position.set(x * 1.8, y * 1.8, 0); plej.add(sp);
  });
  plej.add(_dsSprite(_glowTex("rgba(130,195,255,0.65)", "rgba(60,130,245,0.45)", 0.25), 7.4, 5.4, 0.42));
  const pPts = []; for (let i = 0; i < 24; i++) pPts.push((Math.random() - 0.5) * 4.4, (Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 0.6);
  plej.add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pPts, 3)), new THREE.PointsMaterial({ color: 0xaad6ff, size: 0.28, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })));
  const pLbl = _dsLabel("M45 Plejaden", "#9cd4ff"); pLbl.position.set(0, -3.4, 0); plej.add(pLbl);
  zielGruppe.add(plej); _deepSkyObjekte.push(plej);

  // 2. Orionnebel (M42)
  const orion = new THREE.Group(); orion.name = "DeepSky_Orionnebel"; orion.position.set(3, -10, -54); orion.lookAt(0, 0, 0);
  const oAussen = _dsSprite(_glowTex("rgba(255,140,200,0.8)", "rgba(220,75,155,0.52)", 0.22), 10.5, 7.6, 0.54);
  const oKern = _dsSprite(_glowTex("rgba(220,255,255,0.98)", "rgba(95,215,255,0.75)", 0.18), 5.8, 4.6, 0.72);
  const tPts = [-0.18, 0.14, 0, 0.2, 0.1, 0, -0.08, -0.18, 0, 0.16, -0.16, 0];
  for (let i = 0; i < 18; i++) tPts.push((Math.random() - 0.5) * 4.2, (Math.random() - 0.5) * 3.0, (Math.random() - 0.5) * 0.5);
  orion.add(oAussen, oKern, new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(tPts, 3)), new THREE.PointsMaterial({ color: 0xe6f8ff, size: 0.3, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })));
  const oLbl = _dsLabel("M42 Orionnebel", "#ffb3dc"); oLbl.position.set(0, -4.0, 0); orion.add(oLbl);
  orion.userData = { typ: "nebel", kern: oKern }; zielGruppe.add(orion); _deepSkyObjekte.push(orion);

  // 3. Andromedagalaxie (M31)
  const andro = new THREE.Group(); andro.name = "DeepSky_Andromeda"; andro.position.set(23, 24, -46); andro.lookAt(0, 0, 0);
  const disk = new THREE.Group(); disk.rotation.set(0.95, 0.25, -0.45);
  andro.add(_dsSprite(_glowTex("rgba(155,185,255,0.42)", "rgba(95,135,235,0.28)", 0.28), 11.5, 4.8, 0.34));
  andro.add(_dsSprite(_glowTex("rgba(255,248,225,1)", "rgba(255,195,115,0.8)", 0.16), 4.8, 3.0, 0.9));
  const gPos = [], gCol = [];
  for (let i = 0; i < 240; i++) {
    const t = Math.pow(Math.random(), 0.75), r = 0.45 + t * 4.8, w = (i % 2) * Math.PI + t * 3.4 + (Math.random() - 0.5) * (0.45 + t * 0.4), m = Math.min(1, t * 1.15);
    gPos.push(Math.cos(w) * r, (Math.random() - 0.5) * 0.24 * (1 - t * 0.5), Math.sin(w) * r);
    gCol.push(1 - m * 0.42, 0.94 - m * 0.18, 0.76 + m * 0.24);
  }
  const gGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3)).setAttribute("color", new THREE.Float32BufferAttribute(gCol, 3));
  disk.add(new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.26, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })));
  const aLbl = _dsLabel("M31 Andromeda", "#ffe0a8"); aLbl.position.set(0, -3.6, 0);
  andro.add(disk, aLbl); andro.userData = { typ: "galaxie", disk }; zielGruppe.add(andro); _deepSkyObjekte.push(andro);
  return _deepSkyObjekte;
}

export function aktualisiereDeepSkyObjekte(dt, zeit = 0) {
  _deepSkyObjekte.forEach((o) => {
    if (o.userData?.typ === "galaxie") o.userData.disk.rotation.y += dt * 0.05;
    else if (o.userData?.typ === "nebel") o.userData.kern.material.opacity = 0.56 + 0.08 * Math.sin(zeit * 1.4);
  });
}

export function aktualisiereHimmel(kamera, dt) {
  aktualisiereKometen(dt);
  aktualisiereDeepSkyObjekte(dt, _highlightZeit);
}