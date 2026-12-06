// Himmelskugel und Sternbilder fuer den Sternenhimmel-Simulator

export function baueHimmelkugel(szene) {
  const gruppe = new THREE.Group();
  gruppe.position.set(0, 1.8, 0);

  // Zarte Himmelskugel als Orientierungsnetz
  const kugelMat = new THREE.MeshStandardMaterial({
    color: 0x1a2a6c,
    emissive: 0x050a1a,
    wireframe: true,
    transparent: true,
    opacity: 0.3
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

  // Sockel unter der Kugel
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
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff }),
    new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffdd99 }),
    new THREE.MeshStandardMaterial({ color: 0xcce6ff, emissive: 0x88bbff })
  ];

  for (let i = 0; i < anzahl; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 1.45;

    const stern = new THREE.Mesh(sternGeo, farben[i % farben.length]);
    stern.position.set(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
    stern.scale.setScalar(0.7 + Math.random() * 0.6);
    gruppe.add(stern);
  }
}

export function zeichneSternbilder(gruppe) {
  erstelleSternbild(gruppe, [
    { phi: 1.0, theta: 0.2 }, { phi: 1.0, theta: -0.2 },
    { phi: 1.2, theta: 0.1 }, { phi: 1.2, theta: 0 }, { phi: 1.2, theta: -0.1 },
    { phi: 1.4, theta: 0.2 }, { phi: 1.4, theta: -0.2 }
  ], [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]]);

  erstelleSternbild(gruppe, [
    { phi: 0.4, theta: 2.3 }, { phi: 0.5, theta: 2.6 }, { phi: 0.7, theta: 2.5 }, { phi: 0.6, theta: 2.2 },
    { phi: 0.8, theta: 2.8 }, { phi: 0.9, theta: 3.0 }, { phi: 1.0, theta: 3.2 }
  ], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6]]);
}

export function erstelleSternbild(gruppe, punkteDaten, verbindungen) {
  const radius = 1.55;
  const sternGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const sternMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff });
  const linienMat = new THREE.LineBasicMaterial({ color: 0x55aaff, transparent: true, opacity: 0.7 });

  const punkte = punkteDaten.map(p => {
    const v = new THREE.Vector3(
      radius * Math.sin(p.phi) * Math.cos(p.theta),
      radius * Math.cos(p.phi),
      radius * Math.sin(p.phi) * Math.sin(p.theta)
    );
    const stern = new THREE.Mesh(sternGeo, sternMat);
    stern.position.copy(v);
    gruppe.add(stern);
    return v;
  });

  verbindungen.forEach(v => {
    const geo = new THREE.BufferGeometry().setFromPoints([punkte[v[0]], punkte[v[1]]]);
    const linie = new THREE.Line(geo, linienMat);
    gruppe.add(linie);
  });
}

let aktuellesTempo = 0.002;
export function dreheHimmel(gruppe, pausiert) {
  const zielTempo = pausiert ? 0 : 0.002;
  aktuellesTempo += (zielTempo - aktuellesTempo) * 0.1;
  gruppe.rotation.y += aktuellesTempo;
}

export function justiereSicht(szene, kamera) {
  // Sanftes Umgebungslicht fuer klare Konturen im Nachthimmel
  const umgebungslicht = new THREE.AmbientLight(0x223355, 0.8);
  szene.add(umgebungslicht);

  // Dezentes gerichtetes Licht zur subtilen Betonung der Kugelform
  const licht = new THREE.DirectionalLight(0xffffff, 0.4);
  licht.position.set(1, 1, 1);
  szene.add(licht);

  // Kameraposition fuer optimalen Blick auf das Himmelszentrum
  kamera.position.set(0, 2.0, 4.5);
}