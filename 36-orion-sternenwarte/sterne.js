// Fifos Sternenkatalog für die Orion-Sternenwarte

export function erstelleOrion(szene) {
  const gruppe = new THREE.Group();
  gruppe.name = "orion";

  // Die Hauptsterne des Orion: Name, Position (x, y, z), Farbe, Groesse
  const sterneDaten = [
    { name: "Beteigeuze", pos: [-1.4, 4.8, -7], farbe: 0xff6633, groesse: 0.22 }, // Roter Riese
    { name: "Bellatrix", pos: [1.3, 4.5, -7], farbe: 0xaaccff, groesse: 0.17 },
    { name: "Alnitak", pos: [-0.5, 3.2, -7], farbe: 0xddeeff, groesse: 0.14 },   // Gürtelstern 1
    { name: "Alnilam", pos: [0.0, 3.0, -7], farbe: 0xeeffff, groesse: 0.15 },    // Gürtelstern 2
    { name: "Mintaka", pos: [0.5, 2.8, -7], farbe: 0xddeeff, groesse: 0.14 },    // Gürtelstern 3
    { name: "Saiph", pos: [-1.1, 1.3, -7], farbe: 0x99bbff, groesse: 0.16 },
    { name: "Rigel", pos: [1.4, 1.1, -7], farbe: 0xbbddff, groesse: 0.21 },      // Blauer Superriese
    // Kleines Schwertgehaenge unter dem Guertel
    { name: "Orionnebel-Stern", pos: [0.0, 2.2, -7], farbe: 0xff99bb, groesse: 0.11 }
  ];

  const geoKugel = new THREE.SphereGeometry(1, 12, 12);

  sterneDaten.forEach((daten) => {
    const mat = new THREE.MeshBasicMaterial({ color: daten.farbe });
    const sternMesh = new THREE.Mesh(geoKugel, mat);
    sternMesh.scale.setScalar(daten.groesse);
    sternMesh.position.set(...daten.pos);
    sternMesh.userData = { name: daten.name, basisFarbe: daten.farbe };
    gruppe.add(sternMesh);

    // Ein sanftes Leuchten drumherum
    const haloMat = new THREE.MeshBasicMaterial({
      color: daten.farbe,
      transparent: true,
      opacity: 0.35
    });
    const halo = new THREE.Mesh(geoKugel, haloMat);
    halo.scale.setScalar(daten.groesse * 1.9);
    halo.position.set(...daten.pos);
    gruppe.add(halo);
  });

  // Ein paar Hintergrundsterne ringsum fuer die Himmelsstimmung
  const geoFeld = new THREE.BufferGeometry();
  const anzahlFeld = 120;
  const posArray = new Float32Array(anzahlFeld * 3);
  for (let i = 0; i < anzahlFeld; i++) {
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.random() * Math.PI * 0.45;
    const dist = 14;
    posArray[i * 3] = dist * Math.sin(theta) * Math.sin(phi);
    posArray[i * 3 + 1] = dist * Math.cos(theta);
    posArray[i * 3 + 2] = -dist * Math.sin(theta) * Math.cos(phi);
  }
  geoFeld.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  const matFeld = new THREE.PointsMaterial({ color: 0x99bbdd, size: 0.08 });
  const sternenHimmel = new THREE.Points(geoFeld, matFeld);
  gruppe.add(sternenHimmel);

  szene.add(gruppe);
  return gruppe;
}

export function erstelleLinien(orionGruppe) {
  // Eine Liste, welche Sterne verbunden werden sollen (Name zu Name)
  const verbindungen = [
    ["Beteigeuze", "Bellatrix"], // Schultern
    ["Beteigeuze", "Alnitak"],    // Oberkoerper links
    ["Bellatrix", "Mintaka"],     // Oberkoerper rechts
    ["Alnitak", "Alnilam"],       // Guertel 1-2
    ["Alnilam", "Mintaka"],       // Guertel 2-3
    ["Alnitak", "Saiph"],         // Bein links
    ["Mintaka", "Rigel"],         // Bein rechts
    ["Alnilam", "Orionnebel-Stern"] // Das Schwertgehaenge
  ];

  // Map erstellen, um die Positionen der Sterne schnell nach Namen zu finden
  const sternPositionen = new Map();
  orionGruppe.children.forEach(kind => {
    if (kind.userData && kind.userData.name) {
      // Nur die echten Sterne nehmen, nicht die Halos
      if (kind.material && kind.material.opacity === undefined) {
         sternPositionen.set(kind.userData.name, kind.position.clone());
      }
    }
  });

  const linienMaterial = new THREE.LineBasicMaterial({ 
    color: 0x88aaff, 
    transparent: true, 
    opacity: 0.4 
  });

  verbindungen.forEach(([vonName, zuName]) => {
    const vonPos = sternPositionen.get(vonName);
    const zuPos = sternPositionen.get(zuName);

    if (vonPos && zuPos) {
      const punkte = [vonPos, zuPos];
      const geoLinie = new THREE.BufferGeometry().setFromPoints(punkte);
      const linie = new THREE.Line(geoLinie, linienMaterial);
      orionGruppe.add(linie);
    }
  });
}

export function erstelleKuppel(szene) {
  const gruppe = new THREE.Group();

  // Die Beobachtungsplattform (Boden)
  const geoBoden = new THREE.CylinderGeometry(8, 8.5, 0.4, 32);
  const matBoden = new THREE.MeshStandardMaterial({ color: 0x151515 });
  const boden = new THREE.Mesh(geoBoden, matBoden);
  boden.position.y = -0.2;
  gruppe.add(boden);

  // Eine Brüstung am Rand
  const geoRand = new THREE.TorusGeometry(8, 0.1, 12, 64);
  const matRand = new THREE.MeshStandardMaterial({ color: 0x333333 });
  const rand = new THREE.Mesh(geoRand, matRand);
  rand.rotation.x = Math.PI / 2;
  rand.position.y = 0.4;
  gruppe.add(rand);

  // Die angedeutete Kuppel als feines Gitter
  const geoKuppel = new THREE.SphereGeometry(12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const matKuppel = new THREE.MeshBasicMaterial({ 
    color: 0x223344, 
    wireframe: true, 
    transparent: true, 
    opacity: 0.1 
  });
  const kuppel = new THREE.Mesh(geoKuppel, matKuppel);
  kuppel.position.y = -0.5;
  gruppe.add(kuppel);

  szene.add(gruppe);
}

const strahlPruefer = new THREE.Raycaster();
export function checkeFokus(kamera, maus, orion, info) {
  strahlPruefer.setFromCamera(maus, kamera);
  const treffer = strahlPruefer.intersectObjects(orion.children);

  if (treffer.length > 0) {
    // Finde das erste Objekt mit einem Namen in userData (Stern oder Halo)
    const fund = treffer.find(t => t.object.userData && t.object.userData.name);
    if (fund) {
      info.innerText = "⭐ Stern: " + fund.object.userData.name;
      return;
    }
  }
  info.innerText = "Blick in den Orion... (Maus bewegen)";
}

function zoomEffekt() {
  console.log("kommt noch: Zoom-Details");
}