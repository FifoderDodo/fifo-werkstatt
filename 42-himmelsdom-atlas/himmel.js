// Fifos Himmelsmodul - Sternenfeld, Nebel-Atmosphäre, Sternenstaub & Sternschnuppen
import { Store, Events } from "./stateMachine.js";
let _sternPositionen = null, _sternMeshRef = null, _highlightIndices = null, _highlightZeit = 0, _originalFarben = null, _grenzenGruppe = null;
let _resonanzWelle = null;

export function setzeSternMeshRef(mesh) {
  _sternMeshRef = mesh;
  if (mesh?.geometry?.attributes?.color) _originalFarben = new Float32Array(mesh.geometry.attributes.color.array);
}

export function findeNaechstenSternIndex(pos) {
  if (!_sternPositionen || !_sternPositionen.length || !pos) return 0;
  let besterIdx = 0;
  let minAbstandSq = Infinity;
  const pNorm = new THREE.Vector3(pos.x, pos.y, pos.z).normalize();
  for (let i = 0; i < _sternPositionen.length; i++) {
    const sp = _sternPositionen[i];
    if (!sp) continue;
    const dSq = sp.clone().normalize().distanceToSquared(pNorm);
    if (dSq < minAbstandSq) {
      minAbstandSq = dSq;
      besterIdx = i;
    }
  }
  return besterIdx;
}

export function aktivierePfadResonanz(indices = []) {
  if (!indices || !indices.length) {
    _resonanzWelle = null;
    return;
  }
  _resonanzWelle = {
    indices: [...indices],
    zeit: 0
  };
}

if (typeof window !== "undefined") {
  window.findeNaechstenSternIndex = findeNaechstenSternIndex;
  window.aktivierePfadResonanz = aktivierePfadResonanz;
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMeshRef || !sternbilder?.length) return stoppeHighlightAnimation();
  const col = _sternMeshRef.geometry.attributes.color;
  if (_originalFarben) col.array.set(_originalFarben);
  const set = new Set();
  let istOrion = false;
  for (const sb of sternbilder) {
    if (sb.name?.includes("Orion")) istOrion = true;
    if (sb.indices) for (const [a, b] of sb.indices) { set.add(a); set.add(b); }
  }
  _highlightIndices = { set, istOrion }; _highlightZeit = 0;
}

export function aktualisiereHimmelHighlight(dt = 0.016) {
  if (!_sternMeshRef || !_originalFarben) return;
  let colGeaendert = false;
  const col = _sternMeshRef.geometry.attributes.color;

  // Organische Resonanz-Welle für narrative Sternenpfade
  if (_resonanzWelle) {
    _resonanzWelle.zeit += dt;
    const wZeit = _resonanzWelle.zeit;
    const n = _resonanzWelle.indices.length;
    for (let k = 0; k < n; k++) {
      const idx = _resonanzWelle.indices[k];
      if (idx === undefined || idx < 0 || idx >= _sternPositionen.length) continue;
      const phasenVersatz = (k / Math.max(1, n)) * 1.5;
      const tWelle = (wZeit - phasenVersatz) % 2.2;
      let imp = 0;
      if (tWelle > 0 && tWelle < 0.85) {
        imp = Math.sin((tWelle / 0.85) * Math.PI);
      }
      const b = idx * 3;
      col.array[b] = Math.min(1.0, _originalFarben[b] + imp * 0.45);
      col.array[b + 1] = Math.min(1.0, _originalFarben[b + 1] + imp * 0.65);
      col.array[b + 2] = Math.min(1.0, _originalFarben[b + 2] + imp * 0.95);
      colGeaendert = true;
    }
  }

  // Sternbild-Highlight
  if (_highlightIndices) {
    const { set, istOrion } = _highlightIndices;
    _highlightZeit += dt * 3.0;
    const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2);
    for (const idx of set) {
      const b = idx * 3;
      if (istOrion) {
        col.array[b] = 0.28; col.array[b + 1] = 0.52 * pulse + 0.22; col.array[b + 2] = 0.98;
      } else {
        col.array[b] = 1.0; col.array[b + 1] = 0.8 * pulse + 0.2; col.array[b + 2] = 0.35;
      }
    }
    colGeaendert = true;
  }

  if (colGeaendert) col.needsUpdate = true;
}

function stoppeHighlightAnimation() {
  _highlightIndices = null;
  _resonanzWelle = null;
  if (_sternMeshRef?.geometry && _originalFarben) {
    _sternMeshRef.geometry.attributes.color.array.set(_originalFarben);
    _sternMeshRef.geometry.attributes.color.needsUpdate = true;
  }
}

// Toter Export `erzeugeSternbilder` entfernt (war ungenutzt, Logik in katalogDaten.js)

// Vereinfachte IAU-Grenzverläufe (RA in Stunden, Dec in Grad)
const IAU_DATEN = [
  { name: "Orion", p: [[4.7, -11], [6.4, -11], [6.4, 15.5], [4.7, 15.5], [4.7, -11]] },
  { name: "Ursa Major", p: [[8.1, 28], [14.5, 28], [14.5, 73], [8.1, 73], [8.1, 28]] },
  { name: "Cassiopeia", p: [[23.0, 46], [2.2, 46], [2.2, 78], [23.0, 78], [23.0, 46]] }
];

// Sektor-Highlight-Ringe (M136-4)
const _sektorRinge = new Map();
let _aktiverSektorRing = null;
let _sektorRingAnim = { ziel: null, fortschritt: 0, dauer: 0.6 };

function _erzeugeSektorRing(sektorName, radius = 98.5) {
  const gruppe = new THREE.Group();
  const segmente = 64;
  // Äußerer Ring
  const aussenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const th = (i / segmente) * Math.PI * 2;
    aussenPunkte.push(new THREE.Vector3(Math.cos(th) * radius, Math.sin(th) * 0.02, Math.sin(th) * radius));
  }
  const aussenGeo = new THREE.BufferGeometry().setFromPoints(aussenPunkte);
  const aussenMat = new THREE.LineBasicMaterial({
    color: 0x6fa8ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    linewidth: 2
  });
  const aussenRing = new THREE.Line(aussenGeo, aussenMat);
  gruppe.add(aussenRing);

  // Innerer Ring (zarter)
  const innenPunkte = [];
  for (let i = 0; i <= segmente; i++) {
    const th = (i / segmente) * Math.PI * 2;
    innenPunkte.push(new THREE.Vector3(Math.cos(th) * (radius * 0.96), Math.sin(th) * 0.02, Math.sin(th) * (radius * 0.96)));
  }
  const innenGeo = new THREE.BufferGeometry().setFromPoints(innenPunkte);
  const innenMat = new THREE.LineBasicMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    linewidth: 1
  });
  const innenRing = new THREE.Line(innenGeo, innenMat);
  gruppe.add(innenRing);

  // Sektoren-Beschriftung (optional, dezent)
  const labelGeo = new THREE.PlaneGeometry(18, 4);
  const labelMat = new THREE.MeshBasicMaterial({
    color: 0x6fa8ff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.set(0, 2.5, radius * 1.05);
  label.lookAt(0, 2.5, 0);
  gruppe.add(label);
  label.userData.isLabel = true;

  gruppe.userData = { aussenRing, innenRing, label, sektorName, basisRadius: radius };
  return gruppe;
}

function _initialisiereSektorRinge(szene) {
  const sektorNamen = [
    "Nord-Krone 1", "Nord-Krone 2", "Nord-Krone 3", "Nord-Krone 4",
    "Äquator-Band 1", "Äquator-Band 2", "Äquator-Band 3", "Äquator-Band 4",
    "Süd-Krone 1", "Süd-Krone 2", "Süd-Krone 3", "Süd-Krone 4"
  ];
  sektorNamen.forEach((name, i) => {
    const ring = _erzeugeSektorRing(name);
    // Positionierung: leicht versetzt nach Y für bessere Sichtbarkeit
    ring.position.y = (i < 4) ? 1.2 : (i < 8 ? 0 : -1.2);
    ring.rotation.x = -Math.PI / 2; // liegend auf XZ-Ebene
    ring.visible = false;
    szene.add(ring);
    _sektorRinge.set(name, ring);
  });
}

function _animierteSektorUmschaltung(zielSektor) {
  const zielRing = _sektorRinge.get(zielSektor);
  if (!zielRing) return;

  // Alten Ring ausblenden
  if (_aktiverSektorRing && _aktiverSektorRing !== zielRing) {
    _aktiverSektorRing.userData.ausblenden = true;
  }

  // Neuen Ring einblenden
  zielRing.visible = true;
  zielRing.userData.ausblenden = false;
  _aktiverSektorRing = zielRing;
  _sektorRingAnim.ziel = zielRing;
  _sektorRingAnim.fortschritt = 0;
}

export function aktualisiereSektorRinge(dt) {
  if (!_aktiverSektorRing) return;
  const ring = _aktiverSektorRing;
  const anim = _sektorRingAnim;

  if (ring.userData.ausblenden) {
    anim.fortschritt = Math.max(0, anim.fortschritt - dt / anim.dauer);
    if (anim.fortschritt <= 0) {
      ring.visible = false;
      ring.userData.ausblenden = false;
    }
  } else {
    anim.fortschritt = Math.min(1, anim.fortschritt + dt / anim.dauer);
  }

  const eased = 1 - Math.pow(1 - anim.fortschritt, 3); // easeOutCubic
  const { aussenRing, innenRing, label } = ring.userData;
  if (aussenRing?.material) aussenRing.material.opacity = eased * 0.35;
  if (innenRing?.material) innenRing.material.opacity = eased * 0.22;
  if (label?.material) label.material.opacity = eased * 0.18;

  // Sanftes Pulsieren im aktiven Zustand
  if (anim.fortschritt >= 1) {
    const puls = Math.sin(performance.now() / 1000 * 1.8) * 0.03 + 1;
    const scale = eased * puls;
    ring.scale.setScalar(scale);
  }
}

export function initialisiereSektorHighlights(szene) {
  _initialisiereSektorRinge(szene);
}

export function aktiviereSektorHighlight(sektorName) {
  _animierteSektorUmschaltung(sektorName);
}

export function deaktiviereSektorHighlights() {
  if (_aktiverSektorRing) {
    _aktiverSektorRing.userData.ausblenden = true;
    _aktiverSektorRing = null;
  }
}

function raDecZuXYZ(raH, decDeg, r) {
  const raRad = (raH / 24) * Math.PI * 2, decRad = (decDeg * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(decRad) * Math.cos(raRad), r * Math.sin(decRad), r * Math.cos(decRad) * Math.sin(raRad));
}

function erzeugeIAUGrenzen(szene) {
  _grenzenGruppe = new THREE.Group(); _grenzenGruppe.name = "IAU-Grenzen";
  const mat = new THREE.LineBasicMaterial({ color: 0x769cd6, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false });
  const ringMat = new THREE.LineBasicMaterial({ color: 0x3d5a99, transparent: true, opacity: 0.05, depthWrite: false });
  const aeqPts = []; for(let i=0; i<=64; i++) aeqPts.push(raDecZuXYZ((i/64)*24, 0, 100.1));
  _grenzenGruppe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(aeqPts), ringMat));
  const merPts = []; for(let i=0; i<=64; i++) merPts.push(raDecZuXYZ(0, -90 + (i/64)*180, 100.1));
  _grenzenGruppe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(merPts), ringMat));
  IAU_DATEN.forEach(sb => {
    const pts = [];
    for (let i = 0; i < sb.p.length - 1; i++) {
      const p1 = sb.p[i], p2 = sb.p[i+1];
      let dRa = p2[0] - p1[0]; if (dRa > 12) dRa -= 24; else if (dRa < -12) dRa += 24;
      for (let t = 0; t <= 12; t++) {
        const u = t / 12, ra = (p1[0] + dRa * u + 24) % 24, dec = p1[1] + (p2[1] - p1[1]) * u;
        pts.push(raDecZuXYZ(ra, dec, 100.2));
      }
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat.clone());
    l.userData = { name: sb.name }; _grenzenGruppe.add(l);
  });
  szene.add(_grenzenGruppe);
  Store.on(Events.FOKUS_WECHSEL, p => {
    const n = p?.sternbild?.name || p?.name;
    _grenzenGruppe.children.forEach(l => {
      if (l.userData?.name) {
        const a = l.userData.name === n;
        l.material.opacity = a ? 0.48 : 0.075;
        l.material.color.setHex(a ? 0xd8ebff : 0x769cd6);
      }
    });
  });
}


export function erzeugeSternenfeld(szene, anzahl) {
  if (typeof window !== "undefined") window.__himmelsSzene = szene;
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(anzahl * 3), col = new Float32Array(anzahl * 3);
  const spektral = new Float32Array(anzahl);
  _sternPositionen = new Array(anzahl);
  for (let i = 0; i < anzahl; i++) {
    const r = 40 + Math.random() * 60, phi = Math.acos(2 * Math.random() - 1), th = 2 * Math.PI * Math.random();
    const v = new THREE.Vector3(r * Math.sin(phi) * Math.cos(th), r * Math.sin(phi) * Math.sin(th), r * Math.cos(phi));
    pos.set([v.x, v.y, v.z], i * 3); _sternPositionen[i] = v;
    // Realistische Spektralklassen-Verteilung: O(0.1%), B(0.5%), A(1.5%), F(3%), G(7.5%), K(12%), M(75%)
    const rnd = Math.random();
    let klasse;
    if (rnd < 0.001) klasse = 0;           // O
    else if (rnd < 0.006) klasse = 1;      // B
    else if (rnd < 0.021) klasse = 2;      // A
    else if (rnd < 0.051) klasse = 3;      // F
    else if (rnd < 0.126) klasse = 4;      // G
    else if (rnd < 0.246) klasse = 5;      // K
    else klasse = 6;                        // M
    spektral[i] = klasse;
    const w = (i * 37) % 10;
    if (w < 2) col.set([1.0, 0.9, 0.7], i * 3); else if (w < 6) col.set([0.95, 0.97, 1.0], i * 3); else col.set([0.7, 0.85, 1.0], i * 3);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSpektral', new THREE.BufferAttribute(spektral, 1));
  // Kristalline Schärfe: Optimierte PointSize für Pinpoint-Sterne ohne Klumpen
  const mat = new THREE.PointsMaterial({ size: 1.8, vertexColors: true, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const p = new THREE.Points(geo, mat); szene.add(p);
  erzeugeIAUGrenzen(szene);
  return p;
}

export function berechneGMST(datum = new Date()) {
  const d = datum instanceof Date ? datum : new Date();
  const jd = (d.getTime() / 86400000) + 2440587.5;
  const dJd = jd - 2451545.0;
  let gmst = (280.46061837 + 360.98564736629 * dJd) % 360;
  if (gmst < 0) gmst += 360;
  return (gmst * Math.PI) / 180;
}

export function gibSternPositionen() { return _sternPositionen; }
export function gibSpektralDaten() { return _sternMeshRef?.geometry?.attributes?.aSpektral?.array || null; }
export function aktualisiereHimmel(kamera, mausOffset, dt) {
  const gmst = berechneGMST();
  Store.set("zeit.ephemeridenWinkel", gmst);
  aktualisiereHimmelHighlight(dt);
  aktualisiereSternenstaub(kamera);
  aktualisiereDeepSpaceNebel(kamera, mausOffset, dt);
  aktualisiereSternschnuppen(_sternschnuppenSys, dt);
  aktualisiereSektorRinge(dt);
}

let _staubMesh = null, _staubHeimat = null, _staubTempo = null, _staubPhase = null, _letzteKPos = null, _letzteKDir = null, _staubTurb = 0, _sternschnuppenSys = null;
export const _staubUniforms = { uZeit: { value: 0 }, uTurbulenz: { value: 0 } };

const _GALAKTIK_NEIGUNG = new THREE.Euler(0.52, 0.25, -0.38);
const _KERN_WINKEL = -Math.PI * 0.42;

function _winkelAbstand(a, b) {
  let d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

export function erzeugeSternenstaub(szene, anzahl = 420) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(anzahl * 3), col = new Float32Array(anzahl * 3);
  _staubHeimat = new Float32Array(anzahl * 3); _staubTempo = new Float32Array(anzahl * 3); _staubPhase = new Float32Array(anzahl);
  const p = new THREE.Vector3(), kernFarbe = new THREE.Color(0xffb878), bogenFarbe = new THREE.Color(0x6ea8ff), violett = new THREE.Color(0x8868d8);
  for (let i = 0; i < anzahl; i++) {
    const istBogen = i < anzahl * 0.62;
    if (istBogen) {
      const th = Math.random() * Math.PI * 2, kernNaehe = Math.exp(-Math.pow(_winkelAbstand(th, _KERN_WINKEL) / 0.85, 2));
      const streuung = (Math.random() + Math.random() - 1.0) * (0.22 + 0.12 * kernNaehe);
      const r = 46 + Math.random() * 52, y = Math.sin(streuung) * r, rXZ = Math.cos(streuung) * r;
      p.set(Math.cos(th) * rXZ, y, Math.sin(th) * rXZ).applyEuler(_GALAKTIK_NEIGUNG);
      const c = bogenFarbe.clone().lerp(violett, 0.35 * Math.sin(th * 2.0 + 1.0) + 0.35).lerp(kernFarbe, kernNaehe * 0.65);
      col.set([c.r, c.g, c.b], i * 3);
    } else {
      const r = 28 + Math.random() * 70, phi = Math.acos(2 * Math.random() - 1), th = 2 * Math.PI * Math.random();
      p.set(r * Math.sin(phi) * Math.cos(th), r * Math.sin(phi) * Math.sin(th), r * Math.cos(phi));
      const t = i % 4;
      if (t === 0) col.set([0.4, 0.7, 1.0], i * 3); else if (t === 1) col.set([1.0, 0.75, 0.55], i * 3); else if (t === 2) col.set([0.6, 0.6, 1.0], i * 3); else col.set([0.9, 0.9, 1.0], i * 3);
    }
    pos.set([p.x, p.y, p.z], i * 3); _staubHeimat.set([p.x, p.y, p.z], i * 3); _staubPhase[i] = Math.random() * Math.PI * 2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: _staubUniforms,
    vertexShader: `uniform float uTurbulenz; attribute vec3 color; varying vec3 vFarbe; void main() { vFarbe = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp((180.0 / max(12.0, -mv.z)) * (1.0 + uTurbulenz * 0.1), 1.0, 4.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTurbulenz; uniform float uZeit; varying vec3 vFarbe; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float w = exp(-d * d * 6.0) * (1.0 - d); float glanz = 0.95 + 0.05 * sin(uZeit * 1.5 + vFarbe.b * 3.0); gl_FragColor = vec4(vFarbe * (1.0 + uTurbulenz * 0.1) * glanz, w * (0.2 + 0.1 * min(uTurbulenz, 1.0))); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  _staubMesh = new THREE.Points(geo, mat); _staubMesh.frustumCulled = false; szene.add(_staubMesh); return _staubMesh;
}

export function aktualisiereSternenstaub(kamera) {
  if (!_staubMesh || !kamera) return;
  const zeit = performance.now() * 0.001, aktDir = new THREE.Vector3(); kamera.getWorldDirection(aktDir);
  if (!_letzteKPos) { _letzteKPos = kamera.position.clone(); _letzteKDir = aktDir.clone(); }
  const dist = kamera.position.distanceTo(_letzteKPos), dirD = aktDir.distanceTo(_letzteKDir);
  _staubTurb = _staubTurb * 0.88 + Math.min(3.0, dist * 0.6 + dirD * 12.0) * 0.12;
  _staubUniforms.uZeit.value = zeit; _staubUniforms.uTurbulenz.value = _staubTurb;
  _letzteKPos.copy(kamera.position); _letzteKDir.copy(aktDir);
  const pos = _staubMesh.geometry.attributes.position.array;
  for (let i = 0; i < _staubPhase.length; i++) {
    const idx = i * 3, ph = _staubPhase[i];
    _staubTempo[idx] = (_staubTempo[idx] + Math.sin(zeit * 0.45 + ph) * 0.002 + (_staubHeimat[idx] - pos[idx]) * 0.015) * 0.93;
    _staubTempo[idx + 1] = (_staubTempo[idx + 1] + Math.cos(zeit * 0.38 + ph) * 0.002 + (_staubHeimat[idx + 1] - pos[idx + 1]) * 0.015) * 0.93;
    _staubTempo[idx + 2] = (_staubTempo[idx + 2] + Math.sin(zeit * 0.52 + ph * 1.4) * 0.002 + (_staubHeimat[idx + 2] - pos[idx + 2]) * 0.015) * 0.93;
    pos[idx] += _staubTempo[idx]; pos[idx + 1] += _staubTempo[idx + 1]; pos[idx + 2] += _staubTempo[idx + 2];
  }
  _staubMesh.geometry.attributes.position.needsUpdate = true;
}

let _nebelSys = { geometry: null, material: null, mesh: null, schichten: [] };

// 3D Simplex Noise für prozedurale Gas-Strukturen (optimiert für GPU)
const _simplexNoise3D = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

// Fractal Brownian Motion für mehrschichtige Gas-Details
const _fbm3D = `
float fbm(vec3 p, int octaves, float lacunarity, float gain) {
  float amplitude = 0.5;
  float frequency = 1.0;
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    sum += amplitude * snoise(p * frequency);
    amplitude *= gain;
    frequency *= lacunarity;
  }
  return sum;
}
`;

// Henyey-Greenstein Phasenfunktion für volumetrische Lichtstreuung
const _henyeyGreenstein = `
float henyeyGreenstein(float cosTheta, float g) {
  float denom = 1.0 + g*g - 2.0*g*cosTheta;
  return (1.0 - g*g) / (denom * sqrt(denom)) * (1.0 / (4.0 * 3.14159265));
}
`;

export function erzeugeDeepSpaceNebel(szene) {
  _nebelSys.schichten = [];
  const cfg = [
    { typ: 'kern', n: 140, r: 108, pf: 0.025, groesse: 180.0, opa: 0.048, breite: 0.28, dichte: 1.15 },
    { typ: 'bogen', n: 260, r: 128, pf: 0.048, groesse: 155.0, opa: 0.058, breite: 0.19, dichte: 0.95 },
    { typ: 'schleier', n: 220, r: 158, pf: 0.085, groesse: 178.0, opa: 0.044, breite: 0.34, dichte: 0.75 },
    { typ: 'tiefe', n: 130, r: 196, pf: 0.14, groesse: 208.0, opa: 0.042, breite: 0.85, dichte: 0.55 }
  ];
  const gruppe = new THREE.Group(); gruppe.name = "deepSpaceNebel";
  const cKern = new THREE.Color(0xb88c68), cViolett = new THREE.Color(0x5c429a), cIndigo = new THREE.Color(0x224496), cCyan = new THREE.Color(0x1b548a), cWarm = new THREE.Color(0xd4a574);
  const punkt = new THREE.Vector3();

  _nebelSys.schichten = cfg.map((c) => {
    const pos = new Float32Array(c.n * 3), scal = new Float32Array(c.n), farben = new Float32Array(c.n * 3), hell = new Float32Array(c.n), seed = new Float32Array(c.n);
    for (let i = 0; i < c.n; i++) {
      let th, streuung;
      if (c.typ === 'kern') {
        th = _KERN_WINKEL + (Math.random() + Math.random() - 1.0) * 0.88;
        streuung = (Math.random() + Math.random() - 1.0) * c.breite;
      } else if (c.typ === 'tiefe') {
        th = Math.random() * Math.PI * 2;
        streuung = Math.asin(2 * Math.random() - 1) * c.breite;
      } else {
        th = Math.random() * Math.PI * 2;
        streuung = (Math.random() + Math.random() - 1.0) * c.breite;
      }
      const rad = c.r + (Math.random() - 0.5) * 24;
      const y = Math.sin(streuung) * rad, rXZ = Math.cos(streuung) * rad;
      punkt.set(Math.cos(th) * rXZ, y, Math.sin(th) * rXZ).applyEuler(_GALAKTIK_NEIGUNG);
      pos.set([punkt.x, punkt.y, punkt.z], i * 3);

      const kernNaehe = Math.exp(-Math.pow(_winkelAbstand(th, _KERN_WINKEL) / 0.95, 2));
      const bandMitte = Math.exp(-Math.pow(streuung / Math.max(0.08, c.breite), 2) * 1.6);
      let farbe = cIndigo.clone().lerp(cCyan, 0.45 * (0.5 + 0.5 * Math.sin(th * 2.0)));
      farbe.lerp(cViolett, 0.22 + 0.45 * kernNaehe);
      if (c.typ === 'kern') {
        farbe.lerp(cKern, 0.32 + 0.38 * kernNaehe * bandMitte);
        farbe.lerp(cWarm, 0.15 * kernNaehe * bandMitte);
      } else {
        farbe.lerp(cKern, 0.14 * kernNaehe * bandMitte);
      }

      farben.set([farbe.r, farbe.g, farbe.b], i * 3);
      scal[i] = 0.82 + Math.random() * 0.58 + kernNaehe * 0.18;
      hell[i] = (0.55 + 0.45 * kernNaehe) * (0.7 + 0.3 * bandMitte) * c.dichte;
      seed[i] = Math.random() * 100.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSkalierung', new THREE.BufferAttribute(scal, 1));
    geo.setAttribute('aFarbe', new THREE.BufferAttribute(farben, 3));
    geo.setAttribute('aHelligkeit', new THREE.BufferAttribute(hell, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { 
        uTime: { value: 0 }, 
        uOpazitaet: { value: c.opa }, 
        uKameraPos: { value: new THREE.Vector3() },
        uLichtDir: { value: new THREE.Vector3(0.12, 0.55, -0.35).normalize() }
      },
      vertexShader: `
        ${_simplexNoise3D}
        ${_fbm3D}
        attribute float aSkalierung, aHelligkeit, aSeed;
        attribute vec3 aFarbe;
        uniform float uTime;
        uniform vec3 uKameraPos;
        varying vec3 vFarbe;
        varying float vAlpha;
        varying vec3 vWeltPos;
        varying float vSeed;
        varying float vGasDichte;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vWeltPos = position;
          vSeed = aSeed;
          
          // Prozedurale Gas-Dichte via FBM (weltraum-basiert für Kohärenz)
          vec3 noisePos = position * 0.008 + uTime * 0.0003;
          float gasBase = fbm(noisePos, 4, 2.1, 0.52);
          float gasDetail = fbm(noisePos * 3.5 + 123.4, 3, 2.0, 0.45);
          vGasDichte = clamp(gasBase * 0.65 + gasDetail * 0.35, 0.0, 1.0);
          
          // Pulsation basierend auf Gas-Dichte
          float puls = 0.92 + 0.08 * sin(uTime * 0.35 + position.y * 0.015 + vSeed) * vGasDichte;
          gl_PointSize = ${c.groesse.toFixed(1)} * aSkalierung * puls * (220.0 / max(24.0, -mv.z));
          gl_Position = projectionMatrix * mv;
          vFarbe = aFarbe;
          vAlpha = aHelligkeit * (0.65 + 0.35 * vGasDichte) * (0.75 + 0.25 * sin(uTime * 0.42 + position.x * 0.01 + vSeed));
        }
      `,
      fragmentShader: `
        ${_simplexNoise3D}
        ${_fbm3D}
        ${_henyeyGreenstein}
        uniform float uOpazitaet, uTime;
        uniform vec3 uKameraPos, uLichtDir;
        varying vec3 vFarbe;
        varying float vAlpha;
        varying vec3 vWeltPos;
        varying float vSeed;
        varying float vGasDichte;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;
          
          // Weicher radialer Abfall mit Gas-Dichte-Modulation
          float kernFalloff = exp(-d * d * (3.5 + 2.5 * vGasDichte));
          
          // Textur-Mapping: Prozedurale Gas-Strukturen via FBM auf Point-Sprites
          vec2 noiseUV = (gl_PointCoord - 0.5) * 8.0;
          float noise = fbm(vec3(noiseUV, uTime * 0.04), 4, 2.2, 0.5);
          float gasStruktur = smoothstep(0.1, 0.9, (noise + vGasDichte * 0.8) * (1.0 - d * 0.7));
          
          // Volumetrische Lichtstreuung (Henyey-Greenstein) mit Richtungs-Bias
          vec3 viewDir = normalize(uKameraPos - vWeltPos);
          float cosTheta = dot(viewDir, uLichtDir);
          float streuung = henyeyGreenstein(cosTheta, 0.5) * 0.25;
          
          // Kombinierte Opazität: Kern + Gas-Struktur + Streuung
          float basisAlpha = kernFalloff * (0.5 + 0.5 * gasStruktur);
          float gesamtAlpha = basisAlpha * (1.0 + streuung * vGasDichte);
          
          // Farb-Temperatur-Variation basierend auf Gas-Dichte (wärmere Töne in dichten Regionen)
          vec3 finaleFarbe = vFarbe;
          finaleFarbe.r *= 1.0 + 0.15 * vGasDichte;
          finaleFarbe.g *= 1.0 + 0.08 * vGasDichte;
          finaleFarbe.b *= 1.0 - 0.05 * vGasDichte;
          
          // Subtle Farbvariation durch Noise für organischere Strukturen
          finaleFarbe *= 0.95 + 0.1 * noise;
          
          gl_FragColor = vec4(finaleFarbe, gesamtAlpha * uOpazitaet * vAlpha);
        }
      `,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const m = new THREE.Points(geo, mat);
    m.frustumCulled = false;
    m.userData = { pf: c.pf, bRotY: 0, baseOpa: c.opa, typ: c.typ };
    gruppe.add(m);
    return m;
  });
  szene.add(gruppe); return gruppe;
}

export function aktualisiereDeepSpaceNebel(kamera, maus = { x: 0, y: 0 }, dt = 0.016) {
  if (!_nebelSys.schichten.length) return;
  const t = performance.now() * 0.001;
  _nebelSys.schichten.forEach(m => {
    m.material.uniforms.uTime.value = t;
    if (kamera) {
      m.material.uniforms.uKameraPos.value.copy(kamera.position);
    }
    const pf = m.userData.pf;
    const dichte = Math.sin(t * 0.18) * 0.05 + 0.07;
    m.material.uniforms.uOpazitaet.value = m.userData.baseOpa * (1.0 + dichte);
    
    // Sanfte Parallax-Rotation mit Maus und Kamera
    const zx = (maus.y || 0) * pf * 0.15 + (kamera ? kamera.position.y * 0.0006 * pf : 0);
    const zy = (maus.x || 0) * pf * 0.15 + (kamera ? kamera.position.x * 0.0006 * pf : 0);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, zx, 0.04);
    m.rotation.y = THREE.MathUtils.lerp(m.rotation.y, m.userData.bRotY + zy + t * 0.00035 * pf, 0.04);
    
    // Parallax-Versatz für Tiefe
    if (kamera) {
      m.position.x = THREE.MathUtils.lerp(m.position.x, -kamera.position.x * pf * 0.4, 0.04);
      m.position.y = THREE.MathUtils.lerp(m.position.y, -kamera.position.y * pf * 0.4, 0.04);
    }
  });
}

export function erzeugeSternschnuppen(szene) {
  const gruppe = new THREE.Group();
  _sternschnuppenSys = { zMat: null, spuren: [] };
  gruppe.name = "Sternschnuppen";
  const zMat = new THREE.ShaderMaterial({
    uniforms: { uZeit: { value: 0 } },
    vertexShader: `void main(){ gl_PointSize = 360.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uZeit; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if(d > 1.0) discard; float g = exp(-d * d * 4.5) * (1.0 - d) * (0.08 + 0.025 * sin(uZeit * 0.45)); gl_FragColor = vec4(0.2, 0.4, 0.8, g); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }), zGeo = new THREE.BufferGeometry(); zGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 88, 0, 18, 82, -28], 3));
  const z = new THREE.Points(zGeo, zMat); z.frustumCulled = false; gruppe.add(z);
  const spuren = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(33), 3)); geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(33), 3));
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    l.visible = false; gruppe.add(l);
    spuren.push({ l, seg: 10, aktiv: false, warte: 4 + i * 5, fort: 0, tpo: 0.8, r: 84, b: 0.3, sch: 0.2, s: new THREE.Vector3(), d: new THREE.Vector3() });
  }
  szene.add(gruppe); 
  _sternschnuppenSys.zMat = zMat;
  _sternschnuppenSys.spuren = spuren;
  return _sternschnuppenSys;
}

export function aktualisiereSternschnuppen(sys, dt = 0.016) {
  if (!sys) return;
  sys.zMat.uniforms.uZeit.value = performance.now() * 0.001;
  for (const s of sys.spuren) {
    if (!s.aktiv) { if ((s.warte -= dt) <= 0) {
      s.aktiv = true; s.fort = 0; s.tpo = 0.7 + Math.random() * 0.4; s.r = 78 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2, ph = 0.2 + Math.random() * 1.0; s.s.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)).normalize();
      s.d.crossVectors(s.s, new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)).normalize(); s.l.visible = true;
    } continue; }
    s.fort += dt * s.tpo; if (s.fort >= 1.2) { s.aktiv = false; s.l.visible = false; s.warte = 5 + Math.random() * 10; continue; }
    const gl = Math.sin(Math.min(1, s.fort / 1.2) * Math.PI), pos = s.l.geometry.attributes.position.array, col = s.l.geometry.attributes.color.array;
    for (let j = 0; j <= s.seg; j++) {
      const u = j / s.seg, t = Math.max(0, Math.min(1, s.fort - (1 - u) * s.sch)), w = t * s.b, idx = j * 3;
      pos[idx] = s.s.x * Math.cos(w) * s.r + s.d.x * Math.sin(w) * s.r; pos[idx+1] = s.s.y * Math.cos(w) * s.r + s.d.y * Math.sin(w) * s.r; pos[idx+2] = s.s.z * Math.cos(w) * s.r + s.d.z * Math.sin(w) * s.r;
      const h = u * u * gl; col[idx] = 0.8 * h; col[idx+1] = 0.9 * h; col[idx+2] = 1.0 * h;
    }
    s.l.geometry.attributes.position.needsUpdate = true; s.l.geometry.attributes.color.needsUpdate = true;
  }
}