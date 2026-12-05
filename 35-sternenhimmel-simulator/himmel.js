// Himmelskugel und Platzhalter fuer den Sternenhimmel-Simulator

let drehHinweis = false;

export function baueHimmelkugel(szene) {
  const gruppe = new THREE.Group();
  gruppe.position.set(0, 1.8, 0);

  // Zarte Himmelskugel als Orientierungsnetz
  const kugelMat = new THREE.MeshStandardMaterial({
    color: 0x3366cc,
    emissive: 0x112255,
    wireframe: true,
    transparent: true,
    opacity: 0.45
  });
  const kugel = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 12), kugelMat);
  gruppe.add(kugel);

  // Leuchtender Himmelsaequator
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x44ddff,
    emissive: 0x1188bb
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.03, 10, 48), ringMat);
  ring.rotation.x = Math.PI / 2;
  gruppe.add(ring);

  // Goldener Polarstern an der Spitze
  const polarMat = new THREE.MeshStandardMaterial({
    color: 0xffdd55,
    emissive: 0xffaa00
  });
  const polarstern = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), polarMat);
  polarstern.position.y = 1.6;
  gruppe.add(polarstern);

  // Kleiner Sockel unter der Kugel
  const sockelMat = new THREE.MeshStandardMaterial({
    color: 0x2a3348,
    emissive: 0x0b1020
  });
  const sockel = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.2, 24), sockelMat);
  sockel.position.y = -1.7;
  gruppe.add(sockel);

  szene.add(gruppe);
  return gruppe;
}

export function streueSterne(gruppe, anzahl) {
  // Gemeinsame Form und drei helle Sternfarben fuer den Nachthimmel
  const sternGeo = new THREE.SphereGeometry(0.025, 6, 6);
  const farben = [
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xddeeff }),
    new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffdd99 }),
    new THREE.MeshStandardMaterial({ color: 0xcce6ff, emissive: 0x88bbff })
  ];

  for (let i = 0; i < anzahl; i++) {
    // Gleichmaessige Verteilung auf der Innenseite der Kugel ohne Pol-Ballung
    const winkel = Math.random() * Math.PI * 2;
    const cosPhi = Math.random() * 2 - 1;
    const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
    const radius = 1.5;

    const stern = new THREE.Mesh(sternGeo, farben[i % farben.length]);
    stern.position.set(
      radius * sinPhi * Math.cos(winkel),
      radius * cosPhi,
      radius * sinPhi * Math.sin(winkel)
    );
    stern.scale.setScalar(0.7 + Math.random() * 0.6);
    gruppe.add(stern);
  }
}

export function zeichneSternbilder(gruppe) {
  console.log("kommt noch: zeichneSternbilder", Boolean(gruppe));
}

export function dreheHimmel(gruppe, pausiert) {
  if (!drehHinweis) {
    console.log("kommt noch: dreheHimmel", Boolean(gruppe), pausiert);
    drehHinweis = true;
  }
}