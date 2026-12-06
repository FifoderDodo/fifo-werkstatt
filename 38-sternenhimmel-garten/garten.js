// Fifos frostiger Sternenhimmel-Garten
const kristalle = [];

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
    color: 0xbbeeff, 
    emissive: 0x224466,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.8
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
  // Oktaeder-Kristalle aus Kugeln mit nur 4 Segmenten
  const geo = new THREE.SphereGeometry(0.35, 4, 2);
  
  for (let i = 0; i < anzahl; i++) {
    const mat = new THREE.MeshStandardMaterial({ 
      color: 0xffffff, 
      emissive: 0x00ccff,
      emissiveIntensity: 1.5,
      metalness: 1,
      roughness: 0
    });
    const kristall = new THREE.Mesh(geo, mat);
    
    // Zufällige Verteilung im frostigen Raum
    kristall.position.set(
      (Math.random() - 0.5) * 35,
      Math.random() * 12 + 2,
      (Math.random() - 0.5) * 35
    );
    
    // Individuelle Drehung und Daten für späteres Funkeln
    kristall.rotation.set(Math.random(), Math.random(), Math.random());
    kristall.userData = { 
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() 
    };
    
    szene.add(kristall);
    kristalle.push(kristall);
  }
}

export function bauePolarstern(szene) {
  // Ein großer, diamantförmiger Kristall als Nordstern
  const geo = new THREE.SphereGeometry(1.5, 4, 2);
  const mat = new THREE.MeshStandardMaterial({ 
    color: 0xffffaa, 
    emissive: 0xffaa00,
    emissiveIntensity: 2.5,
    metalness: 1,
    roughness: 0
  });
  const polar = new THREE.Mesh(geo, mat);
  polar.position.set(0, 16, 0);
  
  // Eigene Animationsdaten für den Fixstern
  polar.userData = { phase: 0, speed: 0.3 };
  
  szene.add(polar);
  kristalle.push(polar);
}

export function animiereGarten(zeit) {
  kristalle.forEach((kristall) => {
    const { phase, speed } = kristall.userData;
    // Sinuswelle für sanftes Auf- und Abschwellen
    const welle = Math.sin(zeit * speed + phase);
    
    // Leuchtkraft pulsieren lassen
    kristall.material.emissiveIntensity = 1.2 + 0.8 * welle;
    
    // Größe leicht mitschwingen lassen
    const skale = 1.0 + 0.15 * welle;
    kristall.scale.setScalar(skale);
    
    // Langsame, frostige Eigenrotation
    kristall.rotation.y += 0.005;
    kristall.rotation.z += 0.003;
  });
}