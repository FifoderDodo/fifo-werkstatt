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
  const radius = 1.55;
  const sternGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const sternMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff });
  const linienMat = new THREE.LineBasicMaterial({ color: 0x55aaff, transparent: true, opacity: 0.7 });

  function erstelleSternbild(punkteDaten, verbindungen) {
    const punkte = punkteDaten.map(p => {
      // Umrechnung: phi (von oben), theta (um die Achse) in X,Y,Z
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

  // Orion (Naehe Himmelsaequator)
  erstelleSternbild([
    { phi: 1.4, theta: 0.2 }, { phi: 1.4, theta: -0.2 }, // 0, 1 (Schultern)
    { phi: 1.6, theta: 0.1 }, { phi: 1.6, theta: 0 }, { phi: 1.6, theta: -0.1 }, // 2, 3, 4 (Guertel)
    { phi: 1.8, theta: 0.2 }, { phi: 1.8, theta: -0.2 } // 5, 6 (Fuesse)
  ], [[0, 1], [2, 3], [3, 4], [0, 2], [1, 4], [2, 5], [4, 6]]);

  // Großer Bär / Wagen (Noerdlicher)
  erstelleSternbild([
    { phi: 0.5, theta: 2.3 }, { phi: 0.6, theta: 2.6 }, { phi: 0.8, theta: 2.5 }, { phi: 0.7, theta: 2.2 }, // 0,1,2,3 (Kasten)
    { phi: 0.9, theta: 2.8 }, { phi: 1.0, theta: 3.0 }, { phi: 1.1, theta: 3.1 } // 4,5,6 (Deichsel)
  ], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6]]);
}

export function dreheHimmel(gruppe, pausiert) {
  if (!drehHinweis) {
    console.log("kommt noch: dreheHimmel", Boolean(gruppe), pausiert);
    drehHinweis = true;
  }
}