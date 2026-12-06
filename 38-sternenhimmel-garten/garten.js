// Fifos frostiger Sternenhimmel-Garten
export function richteHimmel(szene, kamera) {
  szene.background = new THREE.Color(0x2a3a5a);
  szene.fog = new THREE.FogExp2(0x2a3a5a, 0.02);

  const mondlicht = new THREE.DirectionalLight(0xffffff, 2);
  mondlicht.position.set(10, 10, 10);
  szene.add(mondlicht);

  const umgebungslicht = new THREE.AmbientLight(0xffffff, 0.8);
  szene.add(umgebungslicht);

  kamera.position.set(15, 15, 15);
}

export function baueEisboden(szene) {
  const geo = new THREE.PlaneGeometry(20, 20);
  const mat = new THREE.MeshStandardMaterial({ color: 0x88ccff, side: THREE.DoubleSide });
  const boden = new THREE.Mesh(geo, mat);
  boden.rotation.x = -Math.PI / 2;
  szene.add(boden);
}

export function streueKristalle(szene, anzahl) {
  console.log("kommt noch: streueKristalle");
}

export function animiereGarten(zeit) {
  console.log("kommt noch: animiereGarten");
}