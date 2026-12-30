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

  // Kamera im Zentrum des Himmelsdoms für natürlichen Rundumblick
  kamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1000);
  kamera.position.set(0, 0, 0);
  kamera.lookAt(0, 0, -1);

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

  // Ruhige, sanfte Horizont-Silhouette als ferner Höhenzug am unteren Bildrand (innerhalb der Sternkugel)
  const erdeGeom = new THREE.SphereGeometry(340, 128, 24, 0, Math.PI * 2, Math.PI * 0.64, Math.PI * 0.36);
  const erdePos = erdeGeom.attributes.position;
  for (let i = 0; i < erdePos.count; i++) {
    const x = erdePos.getX(i);
    const y = erdePos.getY(i);
    const z = erdePos.getZ(i);
    if (y > -170) {
      const winkel = Math.atan2(z, x);
      const t = Math.max(0, 1 - Math.abs(y + 144) / 26);
      const huegel = (Math.sin(winkel * 3 + 0.4) * 5.5 + Math.cos(winkel * 7 - 1.1) * 3.0 + Math.sin(winkel * 13) * 1.5) * t;
      erdePos.setY(i, y + huegel);
    }
  }
  const erdeMat = new THREE.MeshBasicMaterial({ color: 0x020308, side: THREE.BackSide });
  szene.add(new THREE.Mesh(erdeGeom, erdeMat));

  // Zarter atmosphärischer Glow über dem Horizont – breiter, exponentiell weicher ausblendend
  const horGeom = new THREE.SphereGeometry(350, 96, 40, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.40);
  const horPos = horGeom.attributes.position;
  const horColors = new Float32Array(horPos.count * 3);
  for (let i = 0; i < horPos.count; i++) {
    const h = horPos.getY(i) / 350; // von ca. +0.62 (oben) bis -0.44 (Horizont)
    const abstand = Math.max(0, (h + 0.44) / 0.78);
    const t = Math.pow(Math.max(0, 1 - abstand), 3.5);
    horColors[i * 3] = 0.025 * t;
    horColors[i * 3 + 1] = 0.07 * t;
    horColors[i * 3 + 2] = 0.18 * t;
  }
  horGeom.setAttribute("color", new THREE.BufferAttribute(horColors, 3));
  const horMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false });
  szene.add(new THREE.Mesh(horGeom, horMat));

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