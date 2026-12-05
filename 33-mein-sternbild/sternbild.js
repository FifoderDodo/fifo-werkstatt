// Fifos Sternbild-Werkstatt – hier wachsen nach und nach die Sterne

export function baueLeitstern(szene) {
  // Ein goldener Leitstern aus zwei gekreuzten Oktaedern, damit er schön funkelt
  const gruppe = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: 0xffaa00,
    emissiveIntensity: 0.2,
    roughness: 0.3
  });

  const kern = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), material);
  const spitze = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), material);
  spitze.rotation.y = Math.PI / 4;
  spitze.rotation.z = Math.PI / 4;

  gruppe.add(kern, spitze);
  gruppe.position.set(0, 1.5, 0);
  szene.add(gruppe);
  return gruppe;
}

export function baueSternbild(szene) {
  // Fünf verschieden hohe Sterne in 3D, die wie ein kleines Himmels-W stehen
  const gruppe = new THREE.Group();
  const punkte = [
    [-2.2, 2.6, -0.4],
    [-1.1, 1.3, 0.5],
    [0.0, 2.9, -0.7],
    [1.2, 1.8, 0.6],
    [2.3, 3.2, -0.3]
  ];
  const geometrie = new THREE.OctahedronGeometry(0.22, 0);
  const sterne = [];

  for (const [x, y, z] of punkte) {
    const material = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.7,
      roughness: 0.25
    });
    const stern = new THREE.Mesh(geometrie, material);
    stern.position.set(x, y, z);
    gruppe.add(stern);
    sterne.push(stern);
  }

  szene.add(gruppe);
  return sterne;
}

export function verbindeSterne(szene, sterne) {
  // Dünne, leuchtende Stäbe verbinden je zwei benachbarte Sterne zum Himmels-W
  if (!sterne || sterne.length < 2) return [];

  const gruppe = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.7,
    roughness: 0.3
  });
  const oben = new THREE.Vector3(0, 1, 0);
  const linien = [];

  for (let i = 0; i < sterne.length - 1; i++) {
    const start = sterne[i].position;
    const ende = sterne[i + 1].position;
    const richtung = new THREE.Vector3().subVectors(ende, start);
    const laenge = richtung.length();
    if (laenge === 0) continue;

    const geometrie = new THREE.CylinderGeometry(0.03, 0.03, laenge, 8);
    const stab = new THREE.Mesh(geometrie, material);
    stab.position.copy(start).add(ende).multiplyScalar(0.5);
    stab.quaternion.setFromUnitVectors(oben, richtung.normalize());

    gruppe.add(stab);
    linien.push(stab);
  }

  szene.add(gruppe);
  return linien;
}

export function starteFunkeln(sterne) {
  console.log("kommt noch: starteFunkeln");
}