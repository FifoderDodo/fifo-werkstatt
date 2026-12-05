// Logik für das Erzeugen und Verwalten der Schrott-Fragmente

export function erstelleSchrott(szene, anzahl = 47) {
  const schrottListe = [];
  const geometrien = [
    new THREE.IcosahedronGeometry(0.2, 0),
    new THREE.OctahedronGeometry(0.25, 0),
    new THREE.TetrahedronGeometry(0.25, 0),
    new THREE.BoxGeometry(0.22, 0.22, 0.22)
  ];
  const materialien = [
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0x8a9ea7, roughness: 0.4, metalness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xcd7f32, roughness: 0.5, metalness: 0.6 })
  ];

  for (let i = 0; i < anzahl; i++) {
    const geo = geometrien[i % geometrien.length];
    const mat = materialien[i % materialien.length];
    const mesh = new THREE.Mesh(geo, mat);

    const winkel = (i / anzahl) * Math.PI * 2 + (Math.random() * 0.2);
    const abstand = 1.8 + (i % 6) * 0.5 + Math.random() * 0.2;
    mesh.position.x = Math.cos(winkel) * abstand;
    mesh.position.z = Math.sin(winkel) * abstand;
    mesh.position.y = 0.4 + (i % 4) * 0.35 + Math.random() * 0.15;

    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData = { id: i, urY: mesh.position.y, tempo: 0.6 + Math.random() * 0.8 };

    szene.add(mesh);
    schrottListe.push(mesh);
  }
  return schrottListe;
}

export function sammleSchrott(schrottListe, index) {
  console.log("kommt noch: sammleSchrott");
  return null;
}