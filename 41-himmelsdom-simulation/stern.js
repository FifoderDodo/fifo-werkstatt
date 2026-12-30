// Stern-Logik: Sterne, Sternbilder, Sternschnuppen
let sternschnuppen = [];
let sternTextur = null;
const STERN_RADIUS = 400;
const STERN_SCHNUPPEN_MAX = 5;

function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  // Sehr steiler, weiß-heißer Kern für brillante Lichtpunkte, schneller Abfall ohne Klumpen
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0.00, "rgba(255, 255, 255, 1.00)");
  grad.addColorStop(0.04, "rgba(255, 255, 255, 0.98)");
  grad.addColorStop(0.08, "rgba(255, 252, 245, 0.85)");
  grad.addColorStop(0.14, "rgba(240, 248, 255, 0.55)");
  grad.addColorStop(0.22, "rgba(200, 220, 255, 0.22)");
  grad.addColorStop(0.35, "rgba(160, 190, 255, 0.06)");
  grad.addColorStop(0.55, "rgba(120, 160, 255, 0.01)");
  grad.addColorStop(1.00, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

export function erstelleEbene(menge, groesse, deckkraft) {
  const textur = holeSternTextur();
  const sternFarben = [new THREE.Color(0xfff6e0), new THREE.Color(0xffffff), new THREE.Color(0xffe6a3), new THREE.Color(0xaad4ff)];
  const geometrie = new THREE.BufferGeometry();
  const positionen = new Float32Array(menge * 3);
  const farben = new Float32Array(menge * 3);
  for (let i = 0; i < menge; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = STERN_RADIUS * (0.92 + Math.random() * 0.16);
    positionen[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positionen[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positionen[i * 3 + 2] = r * Math.cos(phi);
    const farbe = sternFarben[Math.floor(Math.random() * sternFarben.length)];
    const helligkeit = 0.7 + Math.random() * 0.3;
    farben[i * 3] = farbe.r * helligkeit;
    farben[i * 3 + 1] = farbe.g * helligkeit;
    farben[i * 3 + 2] = farbe.b * helligkeit;
  }
  geometrie.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  const material = new THREE.PointsMaterial({
    size: groesse,
    map: textur,
    vertexColors: true,
    transparent: true,
    opacity: deckkraft,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    depthWrite: false
  });
  const points = new THREE.Points(geometrie, material);
  points.frustumCulled = false;
  return points;
}

function erstelleMilchstrasse(menge) {
  const textur = holeSternTextur();
  const bandFarben = [new THREE.Color(0x9bb8ff), new THREE.Color(0xc8d8ff), new THREE.Color(0xffe8c8), new THREE.Color(0x8899dd)];
  const geometrie = new THREE.BufferGeometry();
  const positionen = new Float32Array(menge * 3);
  const farben = new Float32Array(menge * 3);
  const neigung = new THREE.Euler(0.65, 0.25, -0.55);
  const p = new THREE.Vector3();
  for (let i = 0; i < menge; i++) {
    const theta = Math.random() * Math.PI * 2;
    const breite = (Math.random() + Math.random() + Math.random() - 1.5) * 0.22;
    const r = STERN_RADIUS * (0.95 + Math.random() * 0.08);
    p.set(Math.cos(theta) * Math.cos(breite), Math.sin(breite), Math.sin(theta) * Math.cos(breite));
    p.applyEuler(neigung).multiplyScalar(r);
    positionen[i * 3] = p.x;
    positionen[i * 3 + 1] = p.y;
    positionen[i * 3 + 2] = p.z;
    const farbe = bandFarben[Math.floor(Math.random() * bandFarben.length)];
    const helligkeit = 0.45 + Math.random() * 0.55;
    farben[i * 3] = farbe.r * helligkeit;
    farben[i * 3 + 1] = farbe.g * helligkeit;
    farben[i * 3 + 2] = farbe.b * helligkeit;
  }
  geometrie.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  const points = new THREE.Points(geometrie, new THREE.PointsMaterial({
    size: 2.4,
    map: textur,
    vertexColors: true,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    depthWrite: false
  }));
  points.frustumCulled = false;
  return points;
}

export function erzeugeSterne(anzahl) {
  const gruppe = new THREE.Group();
  // 3 verschiedene geometrische Größen plus Milchstraßen-Band für mehr Tiefe
  gruppe.add(erstelleEbene(Math.floor(anzahl * 0.55), 1.6, 0.55));
  gruppe.add(erstelleEbene(Math.floor(anzahl * 0.30), 2.8, 0.78));
  gruppe.add(erstelleEbene(Math.floor(anzahl * 0.15), 4.6, 0.95));
  gruppe.add(erstelleMilchstrasse(2200));
  return gruppe;
}

export function erzeugeSternbilder() {
  const gruppe = new THREE.Group();
  const textur = holeSternTextur();
  const sternbilder = [
    { name: "Orion", punkte: [[-0.45, 0.03, -0.85], [-0.22, 0.06, -0.90], [-0.36, -0.10, -0.88], [-0.32, -0.12, -0.89], [-0.28, -0.14, -0.89], [-0.44, -0.31, -0.80], [-0.20, -0.29, -0.82]], linien: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1], [5, 6]], farbe: 0x7aa8e8, sternFarben: [0xff6644, 0x44aaff, 0xffffff, 0xffffff, 0xffffff, 0xffaa66, 0xffaa66] },
    { name: "Plejaden", punkte: [[0.15, 0.42, -0.88], [0.18, 0.45, -0.86], [0.12, 0.39, -0.90], [0.22, 0.41, -0.87], [0.10, 0.43, -0.88], [0.20, 0.37, -0.89], [0.16, 0.47, -0.85]], linien: [], farbe: 0xaad4ff, sternFarben: [0xaad4ff, 0xaad4ff, 0xaad4ff, 0xaad4ff, 0xaad4ff, 0xaad4ff, 0xaad4ff] },
    { name: "Fuhrmann", punkte: [[0.38, 0.44, -0.80], [0.26, 0.38, -0.84], [0.18, 0.32, -0.86], [0.34, 0.34, -0.84], [0.43, 0.39, -0.80], [0.47, 0.46, -0.78]], linien: [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [5, 0]], farbe: 0xd8c898, sternFarben: [0xffeeaa, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffeeaa] }
  ];
  sternbilder.forEach((sb) => {
    const sbgruppe = new THREE.Group();
    const coords = sb.punkte.map((p) => new THREE.Vector3(...p).normalize().multiplyScalar(STERN_RADIUS * 0.96));
    const punkteGeo = new THREE.BufferGeometry().setFromPoints(coords);
    const farben = new Float32Array(coords.length * 3);
    sb.sternFarben.forEach((c, i) => { const col = new THREE.Color(c); farben[i*3]=col.r; farben[i*3+1]=col.g; farben[i*3+2]=col.b; });
    punkteGeo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    sbgruppe.add(new THREE.Points(punkteGeo, new THREE.PointsMaterial({ size: 7.5, map: textur, vertexColors: true, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false })));
    if (sb.linien && sb.linien.length > 0) {
      const linienPunkte = [];
      sb.linien.forEach(([a, b]) => { linienPunkte.push(coords[a], coords[b]); });
      const linienGeo = new THREE.BufferGeometry().setFromPoints(linienPunkte);
      const linienMat = new THREE.LineBasicMaterial({ color: sb.farbe, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false });
      sbgruppe.add(new THREE.LineSegments(linienGeo, linienMat));
    }
    gruppe.add(sbgruppe);
  });
  return gruppe;
}

export function erzeugeSternschnuppe() {
  // Bevorzugt im oberen, sichtbaren Himmelsbereich spawnen
  const startPos = new THREE.Vector3(
    (Math.random() - 0.5) * 1.4,
    0.05 + Math.random() * 0.55,
    -0.5 - Math.random() * 0.6
  ).normalize().multiplyScalar(STERN_RADIUS * 0.98);
  const radial = startPos.clone().normalize();
  const tangential = new THREE.Vector3(-radial.z, 0, radial.x).normalize();
  if (tangential.lengthSq() < 0.1) tangential.set(0, 1, 0).cross(radial).normalize();
  const winkel = (Math.random() - 0.5) * 0.8;
  const richtung = tangential.clone().applyAxisAngle(radial, winkel);
  const laenge = 22 + Math.random() * 28;
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), richtung.clone().multiplyScalar(-laenge)]);
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0.15, 0.35, 0.65]), 3));
  const linie = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  linie.position.copy(startPos);
  const geschw = 0.75 + Math.random() * 0.55;
  return { mesh: linie, v: richtung.multiplyScalar(geschw), life: 1.1, maxLife: 1.1 };
}

export function updateSternschnuppen(delta, gruppe) {
  const dt = delta * 0.001;
  if (sternschnuppen.length === 0 || (sternschnuppen.length < STERN_SCHNUPPEN_MAX && Math.random() < 0.04 * dt * 60)) {
    const s = erzeugeSternschnuppe();
    gruppe.add(s.mesh);
    sternschnuppen.push(s);
  }
  for (let i = sternschnuppen.length - 1; i >= 0; i--) {
    const s = sternschnuppen[i];
    s.mesh.position.add(s.v.clone().multiplyScalar(delta));
    s.life -= dt * 0.55;
    const fade = Math.max(0, s.life / s.maxLife);
    s.mesh.material.opacity = 0.95 * fade * fade;
    if (s.life <= 0) { gruppe.remove(s.mesh); s.mesh.geometry.dispose(); s.mesh.material.dispose(); sternschnuppen.splice(i, 1); }
  }
}