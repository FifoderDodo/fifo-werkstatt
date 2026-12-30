import { SceneBootstrap } from "./SceneBootstrap.js";

document.addEventListener("DOMContentLoaded", () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  const ziel = new THREE.Vector3(0, 0, 0);
  camera.position.set(0, 5, 15);
  camera.lookAt(ziel);

  const bootstrap = new SceneBootstrap(scene, camera, renderer, ziel);
  bootstrap.initialisieren();

  const ambientLight = new THREE.AmbientLight(0x404040, 2);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(5, 10, 5);
  scene.add(dirLight);

  function animate() {
    requestAnimationFrame(animate);
    bootstrap.update(performance.now(), 0.016);
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
});