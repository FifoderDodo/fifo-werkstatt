// Fifos frostiger Sternenhimmel-Garten
export function richteHimmel(szene, kamera) {
  // Frostiger Nachthimmel mit sanftem Nebel
  szene.background = new THREE.Color(0x0a1530);
  szene.fog = new THREE.Fog(0x0a1530, 5, 40);

  // Helleres, klares Mondlicht
  const mondlicht = new THREE.DirectionalLight(0xffffff, 5);
  mondlicht.position.set(20, 20, 20);
  szene.add(mondlicht);

  // Deutlichere Umgebungshelligkeit
  const umgebungslicht = new THREE.AmbientLight(0xffffff, 3);
  szene.add(umgebungslicht);

  // Kamera weiter weg für besseren Überblick
  kamera.position.set(25, 25, 25);
  kamera.lookAt(0, 0, 0);
}

export function baueEisboden(szene) {
  const geo = new THREE.PlaneGeometry(30, 30);
  const mat = new THREE.MeshStandardMaterial({ color: 0x66aadd, side: THREE.DoubleSide });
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