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
  console.log("kommt noch: baueSternbild");
  return [];
}

export function verbindeSterne(szene, sterne) {
  console.log("kommt noch: verbindeSterne");
  return [];
}

export function starteFunkeln(sterne) {
  console.log("kommt noch: starteFunkeln");
}