// Himmelsdom-Simulation – Grundstruktur für die 3D-Szene
// Dunkler Nachthimmel, Kamera außerhalb der Sternkugel, Render-Schleife bereit

import { erzeugeSterne, erzeugeSternbilder, updateSternschnuppen } from "./stern.js";

let szene, kamera, renderer, himmelGruppe;
let letzteZeit = 0;

// Initialisiert die komplette Himmelsdom-Szene
export function initHimmel() {
  // Szene mit tiefdunklem Nachthimmel
  szene = new THREE.Scene();
  szene.background = new THREE.Color(0x020510);

  // Kamera im Zentrum des Himmelsdoms (Radius 400), leicht nach oben gerichtet für tiefen Horizont
  kamera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
  kamera.position.set(0, 0, 0);
  kamera.lookAt(0, 0.04, -1);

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

  // Sterne erzeugen - 6500 Partikel inkl. Milchstraßen-Band auf Kugeloberfläche
  const sterne = erzeugeSterne(6500);
  himmelGruppe.add(sterne);

  // Sternbilder erzeugen - 4 bekannte Sternbilder
  const sternbilder = erzeugeSternbilder();
  himmelGruppe.add(sternbilder);

  // Tiefer Horizont bleibt fest, während der Himmel darüber rotiert
  szene.add(erzeugeHorizont());

  // Sternschnuppen werden in updateSternschnuppen dynamisch erzeugt

  return { szene, kamera, renderer, himmelGruppe };
}

// Erzeugt einen tiefen, weichen Horizont-Verlauf mit dezentem Nachtleuchten
function erzeugeHorizont() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, "rgba(12, 32, 68, 0)");
  grad.addColorStop(0.5, "rgba(16, 42, 86, 0.16)");
  grad.addColorStop(0.85, "rgba(10, 26, 56, 0.24)");
  grad.addColorStop(1.0, "rgba(4, 10, 24, 0.35)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 128);
  const glowTextur = new THREE.CanvasTexture(canvas);

  const glowGeo = new THREE.SphereGeometry(
    345,
    64,
    24,
    0,
    Math.PI * 2,
    Math.PI * 0.55,
    Math.PI * 0.16
  );
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTextur,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });

  return new THREE.Mesh(glowGeo, glowMat);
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