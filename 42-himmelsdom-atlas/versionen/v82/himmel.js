// Fifos Himmelsmodul - Sternenfeld (Points & BufferGeometry) und Highlight-Steuerung

let _sternPositionen = null; // Interner Speicher für Sternpositionen (Vector3[])
let _sternbilderDaten = null; // Speichern der Sternbild-Definitionen für Zuordnung Stern -> Sternbild

let _sternMeshRef = null; // Referenz auf den Points-Mesh für Highlight-Zugriff
let _highlightIndices = null;
let _highlightZeit = 0;
let _originalFarben = null;

export function setzeSternMeshRef(mesh) {
  _sternMeshRef = mesh;
  
  // Original-Farben speichern für Reset
  if (mesh && mesh.geometry && mesh.geometry.attributes.color) {
    const colors = mesh.geometry.attributes.color;
    _originalFarben = new Float32Array(colors.array.length);
    _originalFarben.set(colors.array);
  }
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMeshRef || !_sternPositionen) return;

  if (!sternbilder || sternbilder.length === 0 || (_sternbilderDaten && sternbilder.length >= _sternbilderDaten.length)) {
    stoppeHighlightAnimation();
    return;
  }

  const colors = _sternMeshRef.geometry.attributes.color;
  if (_originalFarben) {
    colors.array.set(_originalFarben);
  }

  const highlightIndices = new Set();
  for (const sb of sternbilder) {
    if (!sb.indices) continue;
    for (const [a, b] of sb.indices) {
      highlightIndices.add(a);
      highlightIndices.add(b);
    }
  }

  _highlightIndices = highlightIndices;
  _highlightZeit = 0;
}

export function aktualisiereHimmelHighlight(deltaZeit = 0.016) {
  if (!_highlightIndices || !_sternMeshRef || !_sternMeshRef.geometry) return;
  _highlightZeit += deltaZeit * 3.0;
  const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2);
  const colors = _sternMeshRef.geometry.attributes.color;

  for (const idx of _highlightIndices) {
    const baseIdx = idx * 3;
    colors.array[baseIdx] = 1.0;
    colors.array[baseIdx + 1] = 0.8 * pulse + 0.2;
    colors.array[baseIdx + 2] = 0.0;
  }
  colors.needsUpdate = true;
}

function stoppeHighlightAnimation() {
  _highlightIndices = null;
  // Farben zurücksetzen
  if (_sternMeshRef && _sternMeshRef.geometry && _originalFarben) {
    _sternMeshRef.geometry.attributes.color.array.set(_originalFarben);
    _sternMeshRef.geometry.attributes.color.needsUpdate = true;
  }
}

export function erzeugeSternenfeld(szene, anzahl) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(anzahl * 3);
    const col = new Float32Array(anzahl * 3);
    _sternPositionen = new Array(anzahl);

    for (let i = 0; i < anzahl; i++) {
        const r = 40 + Math.random() * 60;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        pos.set([x, y, z], i * 3);
        _sternPositionen[i] = new THREE.Vector3(x, y, z);
        const w = (i * 37) % 10;
        if (w < 2) col.set([1.0, 0.88, 0.68], i * 3);
        else if (w < 6) col.set([0.94, 0.96, 1.0], i * 3);
        else col.set([0.72, 0.86, 1.0], i * 3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 3.2, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    szene.add(points);
    return points;
}

/**
 * Gibt die gespeicherten Sternpositionen zurück (für Sternbild-Linien, Raycasting, etc.)
 * @returns {THREE.Vector3[]} Array der Sternpositionen
 */
export function gibSternPositionen() {
    return _sternPositionen;
}

/**
 * Speichert die Sternbild-Daten für spätere Zuordnung (Stern-Index -> Sternbild)
 * @param {Object[]} sternbilder - Array von Sternbild-Definitionen
 */
export function setzeSternbilderDaten(sternbilder) {
    _sternbilderDaten = sternbilder;
}

/**
 * Rotiert ein Objekt (Gruppe oder Mesh) um die Y-Achse.
 * @param {THREE.Object3D} objekt 
 * @param {number} rotation 
 */
export function rotiereHimmel(objekt, rotation) {
    if (objekt) {
        objekt.rotation.y = rotation;
    }
}

let _staubMesh = null;
let _staubHeimat = null;
let _staubTempo = null;
let _staubPhase = null;
let _staubUniforms = { uZeit: { value: 0 }, uTurbulenz: { value: 0 } };
let _letzteKameraPos = null;
let _letzteKameraDir = null;
let _staubTurbulenz = 0;

export function erzeugeSternenstaub(szene, anzahl = 360) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(anzahl * 3);
    const col = new Float32Array(anzahl * 3);
    _staubHeimat = new Float32Array(anzahl * 3);
    _staubTempo = new Float32Array(anzahl * 3);
    _staubPhase = new Float32Array(anzahl);

    for (let i = 0; i < anzahl; i++) {
        const r = 24 + Math.random() * 68;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        pos.set([x, y, z], i * 3);
        _staubHeimat.set([x, y, z], i * 3);
        _staubPhase[i] = Math.random() * Math.PI * 2;

        const typ = i % 3;
        if (typ === 0) col.set([0.55, 0.82, 1.0], i * 3);
        else if (typ === 1) col.set([1.0, 0.86, 0.62], i * 3);
        else col.set([0.74, 0.70, 1.0], i * 3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.ShaderMaterial({
        uniforms: _staubUniforms,
        vertexShader: `
            uniform float uTurbulenz;
            attribute vec3 color;
            varying vec3 vFarbe;
            void main() {
                vFarbe = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                float groesse = (380.0 / max(8.0, -mvPosition.z)) * (1.0 + uTurbulenz * 0.35);
                gl_PointSize = clamp(groesse, 2.8, 10.0);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform float uTurbulenz;
            varying vec3 vFarbe;
            void main() {
                float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
                if (d > 1.0) discard;
                float weich = exp(-d * d * 4.5) * (1.0 - d);
                float alpha = weich * (0.45 + 0.35 * min(uTurbulenz, 1.0));
                gl_FragColor = vec4(vFarbe * (1.0 + uTurbulenz * 0.3), alpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    _staubMesh = new THREE.Points(geo, mat);
    _staubMesh.frustumCulled = false;
    szene.add(_staubMesh);
    return _staubMesh;
}

export function aktualisiereSternenstaub(kamera) {
    if (!_staubMesh || !kamera) return;
    const zeit = performance.now() * 0.001;
    _staubUniforms.uZeit.value = zeit;

    const aktDir = new THREE.Vector3();
    kamera.getWorldDirection(aktDir);
    if (!_letzteKameraPos) {
        _letzteKameraPos = kamera.position.clone();
        _letzteKameraDir = aktDir.clone();
    }

    const dx = kamera.position.x - _letzteKameraPos.x;
    const dy = kamera.position.y - _letzteKameraPos.y;
    const dz = kamera.position.z - _letzteKameraPos.z;
    const dirDelta = aktDir.distanceTo(_letzteKameraDir);
    const rohTurb = Math.min(3.0, Math.hypot(dx, dy, dz) * 0.6 + dirDelta * 12.0);
    _staubTurbulenz = _staubTurbulenz * 0.88 + rohTurb * 0.12;
    _staubUniforms.uTurbulenz.value = _staubTurbulenz;

    _letzteKameraPos.copy(kamera.position);
    _letzteKameraDir.copy(aktDir);

    const posAttr = _staubMesh.geometry.attributes.position;
    const pos = posAttr.array;
    const anzahl = _staubPhase.length;

    for (let i = 0; i < anzahl; i++) {
        const idx = i * 3;
        const ph = _staubPhase[i];
        if (rohTurb > 0.005) {
            const wirbel = 0.04 * rohTurb;
            _staubTempo[idx] += (-dz * 0.08 + Math.sin(zeit * 2.0 + ph) * wirbel);
            _staubTempo[idx + 1] += (dy * 0.05 + Math.cos(zeit * 1.7 + ph) * wirbel);
            _staubTempo[idx + 2] += (dx * 0.08 + Math.sin(zeit * 2.3 + ph * 1.3) * wirbel);
        }

        _staubTempo[idx] += Math.sin(zeit * 0.45 + ph) * 0.002 + (_staubHeimat[idx] - pos[idx]) * 0.015;
        _staubTempo[idx + 1] += Math.cos(zeit * 0.38 + ph) * 0.002 + (_staubHeimat[idx + 1] - pos[idx + 1]) * 0.015;
        _staubTempo[idx + 2] += Math.sin(zeit * 0.52 + ph * 1.4) * 0.002 + (_staubHeimat[idx + 2] - pos[idx + 2]) * 0.015;

        _staubTempo[idx] *= 0.93;
        _staubTempo[idx + 1] *= 0.93;
        _staubTempo[idx + 2] *= 0.93;

        pos[idx] += _staubTempo[idx];
        pos[idx + 1] += _staubTempo[idx + 1];
        pos[idx + 2] += _staubTempo[idx + 2];
    }
    posAttr.needsUpdate = true;
}