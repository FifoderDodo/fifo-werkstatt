import { buehne, steuerung, drehen } from "./buehne.js";

const { szene, kamera, renderer, los, groesse } = buehne(0x050515);
const ziel = steuerung(kamera, renderer);

// Sterne als Punkte-Wolke
function sternenhimmel(anzahl = 1200, radius = 60) {
  const geometrie = new THREE.BufferGeometry();
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const groessen = new Float32Array(anzahl);

  for (let i = 0; i < anzahl; i++) {
    const kugelR = radius * (0.7 + Math.random() * 0.3);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positionen[i * 3] = kugelR * Math.sin(phi) * Math.cos(theta);
    positionen[i * 3 + 1] = kugelR * Math.sin(phi) * Math.sin(theta);
    positionen[i * 3 + 2] = kugelR * Math.cos(phi);

    const spektral = Math.random();
    if (spektral < 0.4) { farben[i * 3] = 1; farben[i * 3 + 1] = 0.9; farben[i * 3 + 2] = 0.7; }
    else if (spektral < 0.7) { farben[i * 3] = 1; farben[i * 3 + 1] = 1; farben[i * 3 + 2] = 1; }
    else { farben[i * 3] = 0.7; farben[i * 3 + 1] = 0.8; farben[i * 3 + 2] = 1; }

    groessen[i] = 0.8 + Math.random() * 1.8;
  }

  geometrie.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geometrie.setAttribute("size", new THREE.BufferAttribute(groessen, 1));

  const material = new THREE.PointsMaterial({
    size: 1,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true
  });

  return new THREE.Points(geometrie, material);
}

// Sternbild-Linien aus vorgegebenen Himmelskoordinaten (vereinfacht: Kugelkoordinaten -> 3D)
function sternbild(name, sterne, verbindungen, farbe = 0xffd700) {
  const gruppe = new THREE.Group();
  gruppe.name = name;

  const punkteGeom = new THREE.BufferGeometry();
  const pos = new Float32Array(sterne.length * 3);
  sterne.forEach((s, i) => {
    const r = 50;
    const theta = THREE.MathUtils.degToRad(s.ra);
    const phi = THREE.MathUtils.degToRad(90 - s.dec);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);
  });
  punkteGeom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const punkteMat = new THREE.PointsMaterial({ color: farbe, size: 2.5, sizeAttenuation: true });
  gruppe.add(new THREE.Points(punkteGeom, punkteMat));

  if (verbindungen.length) {
    const linienGeom = new THREE.BufferGeometry();
    const linienPos = [];
    verbindungen.forEach(([a, b]) => {
      linienPos.push(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]);
      linienPos.push(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]);
    });
    linienGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linienPos), 3));
    const linienMat = new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: 0.6 });
    gruppe.add(new THREE.LineSegments(linienGeom, linienMat));
  }

  return gruppe;
}

// Orion (vereinfacht, ca. Positionen)
const orionSterne = [
  { ra: 83.7, dec: 1.9 },   // Beteigeuze
  { ra: 81.3, dec: -8.2 },  // Bellatrix
  { ra: 78.6, dec: -8.2 },  // Alnilam (Gürtel Mitte)
  { ra: 77.5, dec: -1.2 },  // Alnitak (Gürtel links)
  { ra: 79.8, dec: -9.7 },  // Mintaka (Gürtel rechts)
  { ra: 75.9, dec: -31.6 }, // Saiph
  { ra: 83.8, dec: -8.1 }   // Rigel
];
const orionVerbindungen = [
  [0, 2], [1, 3], [3, 2], [2, 4], [2, 5], [4, 6], [0, 3], [1, 4]
];

// Großer Wagen (Teil des Großen Bären)
const grosserWagenSterne = [
  { ra: 165.5, dec: 56.0 }, // Dubhe
  { ra: 178.5, dec: 53.7 }, // Merak
  { ra: 193.5, dec: 54.9 }, // Phecda
  { ra: 206.0, dec: 55.8 }, // Megrez
  { ra: 217.5, dec: 56.0 }, // Alioth
  { ra: 228.5, dec: 55.0 }, // Mizar
  { ra: 241.0, dec: 54.9 }  // Alkaid
];
const grosserWagenVerbindungen = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]
];

// Kassiopeia (W-Form)
const kassiopeiaSterne = [
  { ra: 10.7, dec: 56.5 },  // Schedar
  { ra: 14.3, dec: 59.1 },  // Caph
  { ra: 23.7, dec: 60.7 },  // Gamma Cas
  { ra: 34.0, dec: 59.1 },  // Ruchbah
  { ra: 45.7, dec: 57.1 }   // Segin
];
const kassiopeiaVerbindungen = [
  [0, 1], [1, 2], [2, 3], [3, 4]
];

const orion = sternbild("Orion", orionSterne, orionVerbindungen, 0xff6600);
const grosserWagen = sternbild("Großer Wagen", grosserWagenSterne, grosserWagenVerbindungen, 0x00ccff);
const kassiopeia = sternbild("Kassiopeia", kassiopeiaSterne, kassiopeiaVerbindungen, 0xffcc00);

const sternbilderGruppe = new THREE.Group();
sternbilderGruppe.add(orion, grosserWagen, kassiopeia);
szene.add(sternenhimmel(1500, 70));
szene.add(sternbilderGruppe);

// Leuchtender Mittelpunkt (galaktisches Zentrum Andeutung)
const kernGeo = new THREE.SphereGeometry(1.5, 16, 16);
const kernMat = new THREE.MeshBasicMaterial({ color: 0xffee88, transparent: true, opacity: 0.4 });
const kern = new THREE.Mesh(kernGeo, kernMat);
szene.add(kern);

// Animation
let zeit = 0;
los(() => {
  zeit += 0.0005;
  sternbilderGruppe.rotation.y = zeit * 0.3;
  sternbilderGruppe.rotation.x = Math.sin(zeit * 0.2) * 0.15;
  kern.rotation.y = zeit;
  kern.scale.setScalar(1 + Math.sin(zeit * 2) * 0.1);
  drehen(sternbilderGruppe, 0.0002);
});

// Größenanpassung
window.addEventListener("resize", groesse);