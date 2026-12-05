// Logik für das Erzeugen und Verwalten der Schrott-Fragmente

export function erstelleSchrott(szene, anzahl = 47) {
  const schrottListe = [];
  const geometrien = [
    new THREE.IcosahedronGeometry(0.35, 0),
    new THREE.OctahedronGeometry(0.4, 0),
    new THREE.TetrahedronGeometry(0.4, 0),
    new THREE.DodecahedronGeometry(0.35, 0),
    new THREE.BoxGeometry(0.38, 0.38, 0.38)
  ];
  const materialien = [
    new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.2, metalness: 0.8, emissive: 0x443300 }),
    new THREE.MeshStandardMaterial({ color: 0x00d2ff, roughness: 0.3, metalness: 0.7, emissive: 0x003344 }),
    new THREE.MeshStandardMaterial({ color: 0xff4081, roughness: 0.3, metalness: 0.6, emissive: 0x440022 }),
    new THREE.MeshStandardMaterial({ color: 0x76ff03, roughness: 0.4, metalness: 0.5, emissive: 0x113300 }),
    new THREE.MeshStandardMaterial({ color: 0xff9100, roughness: 0.3, metalness: 0.7, emissive: 0x441100 })
  ];

  for (let i = 0; i < anzahl; i++) {
    const geo = geometrien[i % geometrien.length];
    const mat = materialien[i % materialien.length];
    const mesh = new THREE.Mesh(geo, mat);

    const winkel = (i / anzahl) * Math.PI * 2 + (Math.random() * 0.2);
    const abstand = 1.5 + (i % 7) * 0.7 + Math.random() * 0.3;
    mesh.position.x = Math.cos(winkel) * abstand;
    mesh.position.z = Math.sin(winkel) * abstand;
    mesh.position.y = 0.8 + (i % 5) * 0.45 + Math.random() * 0.2;

    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData = { id: i, urY: mesh.position.y, tempo: 0.8 + Math.random() * 0.8 };

    szene.add(mesh);
    schrottListe.push(mesh);
  }
  return schrottListe;
}

export function sammleSchrott(schrottListe, index) {
  console.log("kommt noch: sammleSchrott");
  return null;
}