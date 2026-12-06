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
  // Eine dicke Eisplatte statt einer dünnen Fläche für mehr Substanz
  const geo = new THREE.CylinderGeometry(20, 21, 0.8, 32);
  const mat = new THREE.MeshStandardMaterial({ 
    color: 0x88ccff, 
    emissive: 0x112244,
    roughness: 0.1,
    metalness: 0.5
  });
  const boden = new THREE.Mesh(geo, mat);
  
  // Etwas tiefer setzen, damit die Oberseite auf y=0 liegt
  boden.position.y = -0.4;
  szene.add(boden);

  // Kleiner Trick: Ein zweiter, flacherer Ring für den Frost-Rand
  const randGeo = new THREE.TorusGeometry(20, 0.2, 8, 64);
  const randMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xaabbff });
  const rand = new THREE.Mesh(randGeo, randMat);
  rand.rotation.x = Math.PI / 2;
  szene.add(rand);
}

export function streueKristalle(szene, anzahl) {
  console.log("kommt noch: streueKristalle");
}

export function animiereGarten(zeit) {
  console.log("kommt noch: animiereGarten");
}