// Fifos Himmelsmodul - Sternenfeld, Nebel-Atmosphäre, Sternenstaub & Sternschnuppen
let _sternPositionen = null, _sternMeshRef = null, _highlightIndices = null, _highlightZeit = 0, _originalFarben = null, _sternbilderDaten = null;

export function setzeSternbilderDaten(daten) { _sternbilderDaten = daten; }

export function setzeSternMeshRef(mesh) {
  _sternMeshRef = mesh;
  if (mesh?.geometry?.attributes?.color) _originalFarben = new Float32Array(mesh.geometry.attributes.color.array);
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMeshRef || !sternbilder?.length) return stoppeHighlightAnimation();
  const col = _sternMeshRef.geometry.attributes.color;
  if (_originalFarben) col.array.set(_originalFarben);
  const set = new Set();
  for (const sb of sternbilder) if (sb.indices) for (const [a, b] of sb.indices) { set.add(a); set.add(b); }
  _highlightIndices = set; _highlightZeit = 0;
}

export function aktualisiereHimmelHighlight(dt = 0.016) {
  if (!_highlightIndices || !_sternMeshRef) return;
  _highlightZeit += dt * 3.0;
  const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2), col = _sternMeshRef.geometry.attributes.color;
  for (const idx of _highlightIndices) {
    const b = idx * 3; col.array[b] = 1.0; col.array[b + 1] = 0.8 * pulse + 0.2; col.array[b + 2] = 0.0;
  }
  col.needsUpdate = true;
}

function stoppeHighlightAnimation() {
  _highlightIndices = null;
  if (_sternMeshRef?.geometry && _originalFarben) {
    _sternMeshRef.geometry.attributes.color.array.set(_originalFarben);
    _sternMeshRef.geometry.attributes.color.needsUpdate = true;
  }
}

// Toter Export `erzeugeSternbilder` entfernt (war ungenutzt, Logik in katalogDaten.js)

export function erzeugeSternenfeld(szene, anzahl) {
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
  const mat = new THREE.PointsMaterial({ size: 6.2, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const p = new THREE.Points(geo, mat); szene.add(p); return p;
}

export function gibSternPositionen() { return _sternPositionen; }
export function rotiereHimmel(objekt, rotation) { if (objekt) objekt.rotation.y = rotation; }

let _staubMesh = null, _staubHeimat = null, _staubTempo = null, _staubPhase = null, _letzteKPos = null, _letzteKDir = null, _staubTurb = 0;
export const _staubUniforms = { uZeit: { value: 0 }, uTurbulenz: { value: 0 } };

export function erzeugeSternenstaub(szene, anzahl = 420) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(anzahl * 3), col = new Float32Array(anzahl * 3);
  _staubHeimat = new Float32Array(anzahl * 3); _staubTempo = new Float32Array(anzahl * 3); _staubPhase = new Float32Array(anzahl);
  for (let i = 0; i < anzahl; i++) {
    const r = 28 + Math.random() * 70, phi = Math.acos(2 * Math.random() - 1), th = 2 * Math.PI * Math.random();
    const x = r * Math.sin(phi) * Math.cos(th), y = r * Math.sin(phi) * Math.sin(th), z = r * Math.cos(phi);
    pos.set([x, y, z], i * 3); _staubHeimat.set([x, y, z], i * 3); _staubPhase[i] = Math.random() * Math.PI * 2;
    const t = i % 4; // Erhöhte spektrale Vielfalt
    if (t === 0) col.set([0.4, 0.7, 1.0], i * 3); else if (t === 1) col.set([1.0, 0.7, 0.5], i * 3); else if (t === 2) col.set([0.6, 0.6, 1.0], i * 3); else col.set([0.9, 0.9, 1.0], i * 3);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: _staubUniforms,
    vertexShader: `uniform float uTurbulenz; attribute vec3 color; varying vec3 vFarbe; void main() { vFarbe = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp((380.0 / max(8.0, -mv.z)) * (1.0 + uTurbulenz * 0.35), 2.8, 10.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTurbulenz; uniform float uZeit; varying vec3 vFarbe; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float w = exp(-d * d * 4.5) * (1.0 - d); float glanz = 0.88 + 0.12 * sin(uZeit * 2.4 + vFarbe.b * 9.0); gl_FragColor = vec4(vFarbe * (1.0 + uTurbulenz * 0.3) * glanz, w * (0.45 + 0.35 * min(uTurbulenz, 1.0))); }`,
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
    const idx = i * 3, ph = _staubPhase[i], w = 0.04 * _staubTurb;
    _staubTempo[idx] = (_staubTempo[idx] + Math.sin(zeit * 0.45 + ph) * 0.002 + (_staubHeimat[idx] - pos[idx]) * 0.015) * 0.93;
    _staubTempo[idx + 1] = (_staubTempo[idx + 1] + Math.cos(zeit * 0.38 + ph) * 0.002 + (_staubHeimat[idx + 1] - pos[idx + 1]) * 0.015) * 0.93;
    _staubTempo[idx + 2] = (_staubTempo[idx + 2] + Math.sin(zeit * 0.52 + ph * 1.4) * 0.002 + (_staubHeimat[idx + 2] - pos[idx + 2]) * 0.015) * 0.93;
    pos[idx] += _staubTempo[idx]; pos[idx + 1] += _staubTempo[idx + 1]; pos[idx + 2] += _staubTempo[idx + 2];
  }
  _staubMesh.geometry.attributes.position.needsUpdate = true;
}

const _nebelSys = { schichten: [] };

export function erzeugeDeepSpaceNebel(szene) {
  const cfg = [
    { n: 220, r: 112, farbe: new THREE.Color(0x142862), pf: 0.03, groesse: 180.0, opa: 0.07, gal: 0.48 },
    { n: 260, r: 134, farbe: new THREE.Color(0x102050), pf: 0.05, groesse: 140.0, opa: 0.10, gal: 0.68 },
    { n: 210, r: 165, farbe: new THREE.Color(0x281250), pf: 0.08, groesse: 160.0, opa: 0.08, gal: 0.78 },
    { n: 240, r: 85, farbe: new THREE.Color(0x4a2a9a), pf: 0.04, groesse: 320.0, opa: 0.15, gal: 1.4 },
    { n: 140, r: 195, farbe: new THREE.Color(0x081c32), pf: 0.12, groesse: 190.0, opa: 0.06, gal: 0.55 }
  ], gruppe = new THREE.Group(); gruppe.name = "deepSpaceNebel";
  _nebelSys.schichten = cfg.map(c => {
    const pos = new Float32Array(c.n * 3), scal = new Float32Array(c.n);
    for (let i = 0; i < c.n; i++) {
      const th = Math.random() * Math.PI * 2, neigung = Math.sin(th) * 0.28 * c.gal;
      const phi = Math.acos(Math.max(-0.96, Math.min(0.96, (2 * Math.random() - 1) * (1.0 - c.gal * 0.5) + neigung)));
      const rad = c.r + (Math.random() - 0.5) * 32;
      pos.set([rad * Math.sin(phi) * Math.cos(th), rad * Math.sin(phi) * Math.sin(th), rad * Math.cos(phi)], i * 3);
      scal[i] = 0.8 + Math.random() * 0.6;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSkalierung', new THREE.BufferAttribute(scal, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uFarbe: { value: c.farbe }, uOpazitaet: { value: c.opa }, uGroesse: { value: c.groesse }, uZeit: { value: 0 } },
      vertexShader: `attribute float aSkalierung; uniform float uGroesse, uZeit; varying float vAlpha, vS; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float puls = 0.96 + 0.04 * sin(uZeit * 0.25 + position.y * 0.02); gl_PointSize = uGroesse * aSkalierung * puls * (205.0 / -mv.z); gl_Position = projectionMatrix * mv; vAlpha = 0.6 + 0.4 * sin(uZeit * 0.35 + position.x * 0.015 + position.z * 0.015); vS = aSkalierung; }`,
      fragmentShader: `uniform vec3 uFarbe; uniform float uOpazitaet; varying float vAlpha, vS; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float schleier = exp(-d * d * 3.5) * (1.0 - d); gl_FragColor = vec4(uFarbe * (0.85 + 0.3 * vS), schleier * uOpazitaet * vAlpha); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const m = new THREE.Points(geo, mat); m.userData = { pf: c.pf, bRotY: Math.random() * Math.PI, baseOpa: c.opa }; gruppe.add(m); return m;
  });
  szene.add(gruppe); return gruppe;
}

export function aktualisiereDeepSpaceNebel(kamera, maus = { x: 0, y: 0 }, dt = 0.016) {
  if (!_nebelSys.schichten.length) return;
  const t = performance.now() * 0.001;
  _nebelSys.schichten.forEach(m => {
    m.material.uniforms.uZeit.value = t;
    const pf = m.userData.pf, dichte = Math.sin(t * 0.2) * 0.05 + 0.1;
    m.material.uniforms.uOpazitaet.value = m.userData.baseOpa * (1.0 + dichte);
    const zx = (maus.y || 0) * pf * 0.12 + (kamera.position.y * 0.0004 * pf);
    const zy = (maus.x || 0) * pf * 0.12 + (kamera.position.x * 0.0004 * pf);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, zx, 0.04);
    m.rotation.y = THREE.MathUtils.lerp(m.rotation.y, m.userData.bRotY + zy + t * 0.0005 * pf, 0.04);
  });
}

export function erzeugeSternschnuppen(szene) {
  const gruppe = new THREE.Group(); gruppe.name = "Sternschnuppen";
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
  szene.add(gruppe); return { zMat, spuren };
}

export function aktualisiereSternschnuppen(sys, dt = 0.016) {
  if (!sys) return; sys.zMat.uniforms.uZeit.value = performance.now() * 0.001;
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