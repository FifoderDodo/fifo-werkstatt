// Fifos Baukasten für 3D (THREE ist schon global da). Einbinden in deinem Modul:
//   import { buehne, steuerung, drehen, boden } from "./buehne.js";
// Nicht ändern, nur benutzen (das Programm legt die Datei bei jedem Schritt frisch hin).

const dreher = [];

// buehne(himmel): Szene, Kamera, Licht und Renderer im ganzen Fenster (wächst mit, auch am Handy); los(jedesBild) startet die Schleife
export function buehne(himmel = 0x9fd0ee) {
  if (!document.querySelector('meta[name="viewport"]')) document.head.insertAdjacentHTML("beforeend", '<meta name="viewport" content="width=device-width,initial-scale=1">');
  document.body.style.cssText += ";margin:0;overflow:hidden";
  const szene = new THREE.Scene();
  szene.background = new THREE.Color(himmel);
  const kamera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
  kamera.position.set(4, 3, 5);
  kamera.lookAt(0, 0.5, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.cssText = "display:block;touch-action:none";
  document.body.appendChild(renderer.domElement);
  function groesse() {
    const b = window.innerWidth || 400, h = window.innerHeight || 400;
    renderer.setSize(b, h);
    kamera.aspect = b / h;
    kamera.updateProjectionMatrix();
  }
  groesse();
  window.addEventListener("resize", groesse);
  szene.add(new THREE.HemisphereLight(0xffffff, 0x667744, 1.2));   // weiches Licht von oben und unten
  const sonne = new THREE.DirectionalLight(0xffffff, 1.5);
  sonne.position.set(3, 5, 2);
  szene.add(sonne);
  function los(jedesBild = () => {}) {
    renderer.setAnimationLoop(() => {
      for (const [o, tempo] of dreher) o.rotation.y += tempo;
      jedesBild();
      renderer.render(szene, kamera);
    });
  }
  return { szene, kamera, renderer, los };
}

// steuerung(kamera, renderer, ziel): Maus/Finger ziehen dreht um das Ziel, Mausrad/zwei Finger zoomen, Pfeiltasten/WASD schieben das Ziel; gibt das Ziel (Vector3) zurück
export function steuerung(kamera, renderer, ziel = new THREE.Vector3(0, 0.5, 0)) {
  const el = renderer.domElement, finger = new Map();
  const v = kamera.position.clone().sub(ziel);
  let abstand = v.length(), dreh = Math.atan2(v.x, v.z), neig = Math.acos(Math.min(1, Math.max(-1, v.y / abstand))), pinch = 0;
  function setzen() {
    neig = Math.min(Math.PI / 2 - 0.05, Math.max(0.05, neig));
    abstand = Math.min(500, Math.max(1, abstand));
    kamera.position.set(ziel.x + abstand * Math.sin(neig) * Math.sin(dreh), ziel.y + abstand * Math.cos(neig), ziel.z + abstand * Math.sin(neig) * Math.cos(dreh));
    kamera.lookAt(ziel);
  }
  el.addEventListener("pointerdown", (e) => { finger.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointerup", (e) => { finger.delete(e.pointerId); pinch = 0; });
  el.addEventListener("pointercancel", (e) => { finger.delete(e.pointerId); pinch = 0; });
  el.addEventListener("pointermove", (e) => {
    const alt = finger.get(e.pointerId);
    if (!alt) return;
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (finger.size === 1) {
      dreh -= (e.clientX - alt[0]) * 0.008;
      neig -= (e.clientY - alt[1]) * 0.008;
    } else {
      const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) abstand *= pinch / d;
      pinch = d;
    }
    setzen();
  });
  el.addEventListener("wheel", (e) => { e.preventDefault(); abstand *= e.deltaY > 0 ? 1.1 : 0.9; setzen(); }, { passive: false });
  window.addEventListener("keydown", (e) => {
    const s = abstand * 0.05, k = e.key.toLowerCase();
    const vor = (k === "w" || k === "arrowup") - (k === "s" || k === "arrowdown"), seit = (k === "d" || k === "arrowright") - (k === "a" || k === "arrowleft");
    if (!vor && !seit) return;
    ziel.x += (-Math.sin(dreh) * vor + Math.cos(dreh) * seit) * s;
    ziel.z += (-Math.cos(dreh) * vor - Math.sin(dreh) * seit) * s;
    setzen();
  });
  setzen();
  return ziel;
}

// drehen(objekt, tempo): dreht das Objekt jedes Bild ein Stück um die senkrechte Achse
export function drehen(objekt, tempo = 0.01) {
  dreher.push([objekt, tempo]);
  return objekt;
}

// boden(szene, groesse, farbe): flache Wiese bei y = 0
export function boden(szene, groesse = 10, farbe = 0x6fae4f) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.MeshStandardMaterial({ color: farbe }));
  b.rotation.x = -Math.PI / 2;
  szene.add(b);
  return b;
}


// baum: Ein Low-Poly-Baum als Gruppe aus Zylinder und Kegel. (aus „Die 3D-Werkstatt“)
// Ein Baum aus zwei einfachen Formen in einer Gruppe: verschiebst du die Gruppe, wandert alles mit
export function baum(x = 0, z = 0, hoehe = 1) {
  const g = new THREE.Group();
  const stamm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.6, 8), new THREE.MeshStandardMaterial({ color: 0x7a5230 }));
  stamm.position.y = 0.3;
  const krone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x3f8f4a, flatShading: true }));
  krone.position.y = 1.1;
  g.add(stamm, krone);
  g.position.set(x, 0, z);
  g.scale.setScalar(hoehe);
  return g;   // dann: szene.add(baum(2, -1, 1.3))
}
