export function erzeugeIAUGrenzen(zielGruppe) {
  if (!zielGruppe) return;
  // Platzhalter für zukünftige Himmelsgrenzen-Logik
}

export function aktiviereSektorHighlight(sternbildName) {
  // Platzhalter für Sektor-Highlight-Logik
}

export function highlightSternbilderIn3D(sternbildName) {
  // Kompatibilitäts-Export für 3D-Sternbild-Highlights
}

export function initialisiereSektorHighlights() {
  // Platzhalter für Sektor-Highlights-Initialisierung
}

export function aktualisiereHimmelHighlight(dt) {
  // Platzhalter für Highlight-Animation
}

export function deaktiviereSektorHighlights() {
  // Platzhalter für Sektor-Highlight-Deaktivierung
}

export function gibSternPositionen() {
  return [];
}

export function gibSpektralDaten() {
  return [];
}

export function aktualisiereDoppelsternsysteme(dt) {
  // Platzhalter für Doppelstern-Logik
}

export function erzeugeDoppelsternsysteme(zielGruppe) {
  // Platzhalter für Doppelstern-Objekte
}

export function aktualisierePulsarSignale(dt) {
  // Platzhalter für Pulsar-Logik
}

export function erzeugePulsarLeuchtfeuer(zielGruppe) {
  // Platzhalter für Pulsar-Leuchtfeuer
}

export function erzeugeKometen(zielGruppe) {
  // Platzhalter für Kometen-Logik
}

export function aktualisiereHimmel(dt) {
  // Platzhalter für Himmels-Update-Logik
}

export function erzeugeDeepSkyObjekte(zielGruppe) {
  if (!zielGruppe) return;
  // Deep-Sky-Logik Implementierung folgt...
}

let _sternMesh = null;
export function setzeSternMeshRef(mesh) {
  if (mesh) {
    _sternMesh = mesh;
    if (_sternMesh && typeof _sternMesh === 'object' && _sternMesh.frustumCulled !== undefined) {
      _sternMesh.frustumCulled = false;
    }
  }
}
export function gibSternMesh() { return _sternMesh; }

export function erzeugeDeepSpaceNebel(zielGruppe) {
  if (!zielGruppe) return;
}

export function erzeugeZodiakalLicht(zielGruppe) {
  if (!zielGruppe) return;
  // Zodiakal-Licht Implementierung
}

export function erzeugeStaubFilamente() {}

export function erzeugeSternenfeld(zielGruppe, anzahl = 5000) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3);
  for (let i = 0; i < anzahl * 3; i++) {
    pos[i] = (Math.random() - 0.5) * 600;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(0xffffff) } },
    vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = 2.0; }`,
    fragmentShader: `void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0 - (d * 2.0)); }`,
    transparent: true, depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  if (zielGruppe) zielGruppe.add(points);
  return points;
}

export function aktiviereSternFunkeln(sternMesh) {
  // Funkel-Logik Implementierung
}

export function erzeugeSternenstaub() {}

// Gitternetz-Funktionen wurden nach gitter.js verschoben.