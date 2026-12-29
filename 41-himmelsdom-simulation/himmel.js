// Himmelsdom-Simulation – Grundstruktur für die 3D-Szene
// Dunkler Nachthimmel, Kamera außerhalb der Sternkugel, Render-Schleife bereit

import { erzeugeSterne, erzeugeSternbilder, updateSternschnuppen } from "./stern.js";

let szene, kamera, renderer, himmelGruppe;
let letzteZeit = 0;

// Initialisiert die komplette Himmelsdom-Szene
export function initHimmel() {
  // Szene mit tiefdunklem Mitternachtshimmel
  szene = new THREE.Scene();
  szene.background = new THREE.Color(0x02040a);
  szene.add(new THREE.AmbientLight(0x404040, 2));

  // Kamera weiter weg für besseren Überblick
  kamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1000);
  kamera.position.set(0, 0, 50);
  kamera.lookAt(0, 0, 0);

  // Renderer füllt ganzes Fenster, wächst mit
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  // Fenster-Resize Handling
  window.addEventListener("resize", aufResize);

  // Gruppe für alle Himmelsobjekte (Sterne, Sternbilder, Sternschnuppen)
  himmelGruppe = new THREE.Group();
  himmelGruppe.frustumCulled = false;
  szene.add(himmelGruppe);

  // Sterne erzeugen - 6500 Partikel inkl. Milchstraßen-Band auf Kugeloberfläche
  const sterne = erzeugeSterne(6500);
  himmelGruppe.add(sterne);

  // Sternbilder erzeugen - bekannte Sternbilder, Plejaden und Leitstern
  const sternbilder = erzeugeSternbilder();
  himmelGruppe.add(sternbilder);

  // Zarter atmosphärischer Glow am unteren Horizont – weicher Übergang zum dunklen Himmel
  const horGeom = new THREE.SphereGeometry(390, 64, 64, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45);
  const horPos = horGeom.attributes.position;
  const horColors = new Float32Array(horPos.count * 3);
  for (let i = 0; i < horPos.count; i++) {
    const y = horPos.getY(i);
    // y geht von -390 (unten) bis ca. -320 (oben) – sanfteres Ausblenden mit Exponent 1.5
    const t = Math.pow(Math.max(0, (y + 390) / 80), 1.5);
    horColors[i * 3] = 0.03 * t;
    horColors[i * 3 + 1] = 0.08 * t;
    horColors[i * 3 + 2] = 0.18 * t;
  }
  horGeom.setAttribute("color", new THREE.BufferAttribute(horColors, 3));
  const horMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  const horizont = new THREE.Mesh(horGeom, horMat);
  szene.add(horizont);

  // Sternschnuppen werden in updateSternschnuppen dynamisch erzeugt

  return { szene, kamera, renderer, himmelGruppe };
}


// Fenstergröße ändern -> Kamera & Renderer anpassen
function aufResize() {
  kamera.aspect = window.innerWidth / window.innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Drehung des gesamten Himmelsdoms um Y-Achse (sehr langsam)
function dreheHimmel(delta) {
  if (himmelGruppe) {
    // Sanfte Drehung: ca. eine volle Umdrehung in 2-3 Minuten
    himmelGruppe.rotation.y += delta * 0.00005;
  }
}

// Haupt-Animationsschleife
export function animate(zeit) {
  if (!letzteZeit) letzteZeit = zeit; // Fix: Erster Frame ohne großen Zeitsprung
  const delta = zeit - letzteZeit;
  letzteZeit = zeit;

  dreheHimmel(delta);
  updateSternschnuppen(delta, himmelGruppe);

  renderer.render(szene, kamera);
}