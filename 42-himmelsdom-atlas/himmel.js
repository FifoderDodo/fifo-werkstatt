// Fifos Himmelsmodul - Hier entstehen die Sterne (Instanced für Performance)
// und die Sternbild-Linien (Verbindungslisten auf Stern-Indizes)

let _sternPositionen = null; // Interner Speicher für Sternpositionen (Vector3[])
let _sternbilderDaten = null; // Speichern der Sternbild-Definitionen für Zuordnung Stern -> Sternbild

let _sternMeshRef = null; // Referenz auf den InstancedMesh für Highlight-Zugriff
let _highlightAnimFrame = null;
let _highlightZeit = 0;
let _originalFarben = null;

export function initialisiereHimmel(szene) {
    // Dezentes Umgebungslicht, Sterne sichtbar machen ohne Ausbrennen
    const licht = new THREE.AmbientLight(0xffffff, 0.45);
    szene.add(licht);
}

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

  starteHighlightAnimation(highlightIndices);
}

function starteHighlightAnimation(highlightIndices) {
  if (_highlightAnimFrame) cancelAnimationFrame(_highlightAnimFrame);
  _highlightZeit = 0;

  function animate() {
    _highlightZeit += 0.05;
    const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2);

    if (!_sternMeshRef || !_sternMeshRef.geometry) return;
    const colors = _sternMeshRef.geometry.attributes.color;

    for (const idx of highlightIndices) {
      const baseIdx = idx * 3;
      colors.array[baseIdx] = 1.0;
      colors.array[baseIdx + 1] = 0.8 * pulse + 0.2;
      colors.array[baseIdx + 2] = 0.0;
    }
    colors.needsUpdate = true;
    _highlightAnimFrame = requestAnimationFrame(animate);
  }
  animate();
}

function stoppeHighlightAnimation() {
  if (_highlightAnimFrame) {
    cancelAnimationFrame(_highlightAnimFrame);
    _highlightAnimFrame = null;
  }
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
        col.set([0.9, 0.9, 1.0], i * 3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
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