// Fifos frostiger Sternenhimmel-Garten
export function richteHimmel(szene, kamera) {
  // Hellerer, frostiger Nachthimmel mit weitem Nebel für bessere Sichtbarkeit
  const frostFarbe = 0x1a2a4a;
  szene.background = new THREE.Color(frostFarbe);
  szene.fog = new THREE.Fog(frostFarbe, 10, 120);

  // Starkes Mondlicht für klare Konturen
  const mondlicht = new THREE.DirectionalLight(0xffffff, 6);
  mondlicht.position.set(30, 40, 30);
  szene.add(mondlicht);

  // Kräftiges, bläuliches Umgebungslicht
  const umgebungslicht = new THREE.AmbientLight(0x4488ff, 2.5);
  szene.add(umgebungslicht);

  // Kamera weiter weg und auf die Mitte gerichtet
  kamera.position.set(35, 30, 35);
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