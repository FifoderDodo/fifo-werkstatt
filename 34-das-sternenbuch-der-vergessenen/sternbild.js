// Sternbild-Erzeugung am Nachthimmel

export function erzeugeStern(szene, zielPos) {
  const geo = new THREE.OctahedronGeometry(0.35, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const stern = new THREE.Mesh(geo, mat);

  if (zielPos) {
    const hoehe = 18 + Math.random() * 5;
    stern.position.set(zielPos.x * 1.4, hoehe, zielPos.z * 1.4);
  } else {
    stern.position.set((Math.random() - 0.5) * 30, 20, (Math.random() - 0.5) * 30);
  }

  const licht = new THREE.PointLight(0xfff5cc, 20, 10);
  stern.add(licht);

  szene.add(stern);
  return stern;
}