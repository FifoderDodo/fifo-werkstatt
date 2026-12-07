import { buehne, steuerung, drehen } from "./buehne.js";

const { szene, kamera, renderer, los, groesse } = buehne(0x050515);
kamera.position.set(0, 4.5, 16.5);
steuerung(kamera, renderer);

// Sterne als dezente Punkte-Wolke im Hintergrund
function sternenhimmel(anzahl = 1000, radius = 45) {
  const geometrie = new THREE.BufferGeometry();
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);

  for (let i = 0; i < anzahl; i++) {
    const kugelR = radius * (0.65 + Math.random() * 0.35);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positionen[i * 3] = kugelR * Math.sin(phi) * Math.cos(theta);
    positionen[i * 3 + 1] = kugelR * Math.cos(phi);
    positionen[i * 3 + 2] = kugelR * Math.sin(phi) * Math.sin(theta);

    const spektral = Math.random();
    if (spektral < 0.4) {
      farben[i * 3] = 1; farben[i * 3 + 1] = 0.9; farben[i * 3 + 2] = 0.7;
    } else if (spektral < 0.7) {
      farben[i * 3] = 1; farben[i * 3 + 1] = 1; farben[i * 3 + 2] = 1;
    } else {
      farben[i * 3] = 0.7; farben[i * 3 + 1] = 0.85; farben[i * 3 + 2] = 1;
    }
  }

  geometrie.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const material = new THREE.PointsMaterial({
    size: 0.45,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true
  });

  return new THREE.Points(geometrie, material);
}

// Sternbild aus 3D-Leuchtkugeln und Verbindungslinien auf der Himmelskugel (Y nach oben)
function sternbild(name, sterne, verbindungen, farbe = 0xffd700) {
  const gruppe = new THREE.Group();
  gruppe.name = name;

  const r = 5.4;
  const kugelGeom = new THREE.SphereGeometry(0.14, 12, 12);
  const kugelMat = new THREE.MeshStandardMaterial({
    color: farbe,
    emissive: farbe,
    emissiveIntensity: 0.85,
    roughness: 0.25
  });

  const punkte = sterne.map((s) => {
    const ra = THREE.MathUtils.degToRad(s.ra);
    const dec = THREE.MathUtils.degToRad(s.dec);
    const pos = new THREE.Vector3(
      r * Math.cos(dec) * Math.sin(ra),
      r * Math.sin(dec),
      r * Math.cos(dec) * Math.cos(ra)
    );
    const sternMesh = new THREE.Mesh(kugelGeom, kugelMat);
    sternMesh.position.copy(pos);
    gruppe.add(sternMesh);
    return pos;
  });

  if (verbindungen.length) {
    const linienGeom = new THREE.BufferGeometry();
    const linienPos = [];
    verbindungen.forEach(([a, b]) => {
      linienPos.push(punkte[a].x, punkte[a].y, punkte[a].z);
      linienPos.push(punkte[b].x, punkte[b].y, punkte[b].z);
    });
    linienGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linienPos), 3));
    const linienMat = new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: 0.8 });
    gruppe.add(new THREE.LineSegments(linienGeom, linienMat));
  }

  return gruppe;
}

const orionSterne = [
  { ra: 83.7, dec: 1.9 },
  { ra: 81.3, dec: -8.2 },
  { ra: 78.6, dec: -8.2 },
  { ra: 77.5, dec: -1.2 },
  { ra: 79.8, dec: -9.7 },
  { ra: 75.9, dec: -31.6 },
  { ra: 83.8, dec: -8.1 }
];
const orionVerbindungen = [
  [0, 2], [1, 3], [3, 2], [2, 4], [2, 5], [4, 6], [0, 3], [1, 4]
];

const grosserWagenSterne = [
  { ra: 165.5, dec: 56.0 },
  { ra: 178.5, dec: 53.7 },
  { ra: 193.5, dec: 54.9 },
  { ra: 206.0, dec: 55.8 },
  { ra: 217.5, dec: 56.0 },
  { ra: 228.5, dec: 55.0 },
  { ra: 241.0, dec: 54.9 }
];
const grosserWagenVerbindungen = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]
];

const kassiopeiaSterne = [
  { ra: 10.7, dec: 56.5 },
  { ra: 14.3, dec: 59.1 },
  { ra: 23.7, dec: 60.7 },
  { ra: 34.0, dec: 59.1 },
  { ra: 45.7, dec: 57.1 }
];
const kassiopeiaVerbindungen = [
  [0, 1], [1, 2], [2, 3], [3, 4]
];

const sternbilderGruppe = new THREE.Group();
sternbilderGruppe.position.set(0, 0.5, 0);
sternbilderGruppe.rotation.y = -1.15;
sternbilderGruppe.add(
  sternbild("Orion", orionSterne, orionVerbindungen, 0xff7722),
  sternbild("Großer Wagen", grosserWagenSterne, grosserWagenVerbindungen, 0x33ccff),
  sternbild("Kassiopeia", kassiopeiaSterne, kassiopeiaVerbindungen, 0xffd700)
);

// Himmelsringe (Äquator und Ekliptik) für räumliche Tiefe
const ringMat = new THREE.MeshStandardMaterial({
  color: 0xd4af37,
  emissive: 0x443300,
  metalness: 0.6,
  roughness: 0.3
});
const aequatorRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.035, 12, 64), ringMat);
aequatorRing.rotation.x = Math.PI / 2;
sternbilderGruppe.add(aequatorRing);

const ekliptikRing = new THREE.Mesh(new THREE.TorusGeometry(5.85, 0.03, 12, 64), ringMat);
ekliptikRing.rotation.x = Math.PI / 2 + 0.41;
sternbilderGruppe.add(ekliptikRing);

// Leuchtender 3D-Kern im Zentrum mit Punktlicht
const kernGruppe = new THREE.Group();
kernGruppe.position.set(0, 0.5, 0);
const kern = new THREE.Mesh(
  new THREE.SphereGeometry(0.65, 24, 24),
  new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xff9922,
    emissiveIntensity: 0.85,
    roughness: 0.3
  })
);
const kernLicht = new THREE.PointLight(0xffe0a0, 2.5, 30);
kernGruppe.add(kern, kernLicht);

szene.add(sternenhimmel(1000, 45));
szene.add(sternbilderGruppe);
szene.add(kernGruppe);

let zeit = 0;
los(() => {
  zeit += 0.02;
  drehen(sternbilderGruppe, 0.0025);
  drehen(kernGruppe, -0.004);
  kern.scale.setScalar(1 + Math.sin(zeit) * 0.06);
});

window.addEventListener("resize", groesse);