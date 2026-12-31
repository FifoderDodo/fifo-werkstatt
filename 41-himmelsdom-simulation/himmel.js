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

  // Tiefengestaffelte Horizont-Silhouette: ferner Bergrücken (dunstig-blau) vor nahem Höhenzug (dunkel)
  const erzeugeHorizont = (radius, farbe, startTheta, staerke, phasenVersatz, schwelleY) => {
    const geom = new THREE.SphereGeometry(radius, 192, 24, 0, Math.PI * 2, startTheta, Math.PI - startTheta);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y > schwelleY) {
        const w = Math.atan2(z, x) + phasenVersatz;
        const t = Math.max(0, 1 - Math.abs(y - (schwelleY + 26)) / 26);
        const huegel = (Math.sin(w * 3 + 0.4) * 5.2 + Math.cos(w * 7 - 1.1) * 3.1 + Math.sin(w * 13 + 2.0) * 1.6 + Math.cos(w * 23) * 0.8) * staerke * t;
        pos.setY(i, y + huegel);
      }
    }
    szene.add(new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color: farbe, side: THREE.BackSide })));
  };
  erzeugeHorizont(344, 0x091326, Math.PI * 0.625, 1.35, 0.9, -162);
  erzeugeHorizont(336, 0x020308, Math.PI * 0.65, 1.0, 0.0, -172);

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

// Haupt-Animationsschleife – gleichmäßig und stabil gegen Ruckler
export function animate(zeit) {
  if (!letzteZeit) letzteZeit = zeit;
  const delta = Math.min(zeit - letzteZeit, 100);
  letzteZeit = zeit;

  dreheHimmel(delta);
  updateSternschnuppen(delta, himmelGruppe);

  renderer.render(szene, kamera);
}