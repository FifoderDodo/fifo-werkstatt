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

  // Tiefengestaffelte Horizont-Silhouette: harmonischer Übergang ohne schwarzen Balken
  const erzeugeHorizont = (radius, farbe, startTheta, staerke, phasenVersatz) => {
    const geom = new THREE.SphereGeometry(radius, 256, 32, 0, Math.PI * 2, startTheta, Math.PI * 0.35);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      const w = Math.atan2(v.z, v.x) + phasenVersatz;
      const t = Math.pow(Math.max(0, (v.y + radius * 0.5) / (radius * 0.5)), 2);
      const huegel = (Math.sin(w * 4) * 6 + Math.cos(w * 9) * 3 + Math.sin(w * 17) * 2) * staerke * t;
      v.setLength(radius + huegel);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    szene.add(new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color: farbe, side: THREE.BackSide })));
  };
  erzeugeHorizont(340, 0x050a14, Math.PI * 0.6, 1.5, 0.5);
  erzeugeHorizont(330, 0x02040a, Math.PI * 0.62, 1.2, 0.0);

  // Zarter atmosphärischer Glow über dem Horizont
  const horGeom = new THREE.SphereGeometry(350, 96, 40, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.40);
  const horMat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(0x051020) } },
    vertexShader: `varying float vY; void main() { vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying float vY; uniform vec3 color; void main() { float alpha = smoothstep(140.0, -150.0, vY); gl_FragColor = vec4(color, alpha * 0.4); }`,
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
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