// Himmelsdom-Simulation – Grundstruktur für die 3D-Szene
// Dunkler Nachthimmel, Kamera außerhalb der Sternkugel, Render-Schleife bereit

import { erzeugeSterne, erzeugeSternbilder, erzeugeSternschnuppe, updateSternschnuppen } from "./stern.js";

let szene, kamera, renderer, himmelGruppe;
let letzteZeit = 0;

// Initialisiert die komplette Himmelsdom-Szene
export function initHimmel() {
  // Szene mit schwarzem Hintergrund (Nachthimmel)
  szene = new THREE.Scene();
  szene.background = new THREE.Color(0x000000);

  // Kamera außerhalb der Sternkugel (Radius 400), auf Zentrum gerichtet
  kamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  kamera.position.set(0, 0, 500);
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
  szene.add(himmelGruppe);

  // Sterne erzeugen - 3000 Partikel auf Kugeloberfläche
  const sterne = erzeugeSterne(3000);
  himmelGruppe.add(sterne);

  // Sternbilder erzeugen - 5 bekannte Sternbilder
  const sternbilder = erzeugeSternbilder();
  himmelGruppe.add(sternbilder);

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