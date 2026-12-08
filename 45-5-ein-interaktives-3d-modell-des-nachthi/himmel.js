// 3D-Nachthimmel und Sternbilder für Fifos Sternenwarte

// Baut die dunkle Himmelskuppel mit vielen Sternen in 3D
export function baueNachthimmel(szene) {
  const gruppe = new THREE.Group();

  // Viele Sterne auf einer großen Kugel rund um die Szene verteilen
  const anzahl = 500;
  const positionen = [];
  const farben = [];
  const sternFarben = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xcce4ff),
    new THREE.Color(0xffe8b8)
  ];

  for (let i = 0; i < anzahl; i++) {
    // Gleichmäßige Verteilung auf einer Kugel (Radius 35 bis 65)
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = 35 + Math.random() * 30;

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = Math.abs(r * Math.cos(phi)) * 0.85 + 1.5; // Sterne über dem Horizont
    const z = r * Math.sin(phi) * Math.sin(theta);
    positionen.push(x, y, z);

    const f = sternFarben[i % sternFarben.length];
    farben.push(f.r, f.g, f.b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.35,
    vertexColors: true,
    transparent: true,
    opacity: 0.9
  });

  const sterne = new THREE.Points(geo, mat);
  gruppe.add(sterne);

  // Ein kleiner leuchtender Mond am Nachthimmel als Orientierungspunkt
  const mond = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffdf9e,
      emissiveIntensity: 0.6
    })
  );
  mond.position.set(-14, 15, -26);
  gruppe.add(mond);

  szene.add(gruppe);
  return gruppe;
}

// Baut ein einzelnes Sternbild aus leuchtenden Sternen und Verbindungslinien
export function baueSternbild(szene, schluessel) {
  const gruppe = new THREE.Group();

  if (schluessel === "dodo") {
    // Koordinaten für "Der große Dodo" – 9 Sterne formen einen Dodo-Vogel
    // Positioniert auf der Himmelskugel (Radius ~45) über dem Horizont
    const sternPositionen = [
      new THREE.Vector3(-12, 18, -40),  // Schnabelspitze
      new THREE.Vector3(-8, 20, -38),   // Kopf oben
      new THREE.Vector3(-4, 19, -36),   // Nacken
      new THREE.Vector3(2, 17, -34),    // Rückenhöhe
      new THREE.Vector3(8, 14, -32),    // Schwanzansatz
      new THREE.Vector3(10, 11, -30),   // Schwanzspitze
      new THREE.Vector3(4, 12, -33),    // Bauch unten
      new THREE.Vector3(-2, 14, -35),   // Brust
      new THREE.Vector3(-6, 22, -39),   // Auge / Krone
    ];

    // Stern-Geometrie: leuchtende Punkte
    const sternGeo = new THREE.BufferGeometry();
    const sternPos = [];
    sternPositionen.forEach(p => sternPos.push(p.x, p.y, p.z));
    sternGeo.setAttribute("position", new THREE.Float32BufferAttribute(sternPos, 3));

    const sternMat = new THREE.PointsMaterial({
      size: 0.8,
      color: 0xfff8e7,
      transparent: true,
      opacity: 1.0,
      sizeAttenuation: true
    });

    const sterne = new THREE.Points(sternGeo, sternMat);
    gruppe.add(sterne);

    // Verbindungslinien zwischen den Sternen (in Dodo-Reihenfolge)
    const linienPunkte = [
      0, 1,  // Schnabel -> Kopf
      1, 2,  // Kopf -> Nacken
      2, 3,  // Nacken -> Rücken
      3, 4,  // Rücken -> Schwanzansatz
      4, 5,  // Schwanzansatz -> Schwanzspitze
      4, 6,  // Schwanzansatz -> Bauch
      6, 7,  // Bauch -> Brust
      7, 2,  // Brust -> Nacken (geschlossen)
      1, 8,  // Kopf -> Auge/Krone
    ];

    const linienPos = [];
    for (let i = 0; i < linienPunkte.length; i += 2) {
      const a = sternPositionen[linienPunkte[i]];
      const b = sternPositionen[linienPunkte[i + 1]];
      linienPos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }

    const linienGeo = new THREE.BufferGeometry();
    linienGeo.setAttribute("position", new THREE.Float32BufferAttribute(linienPos, 3));

    const linienMat = new THREE.LineBasicMaterial({
      color: 0xffd48a,
      transparent: true,
      opacity: 0.6,
      linewidth: 2
    });

    const linien = new THREE.LineSegments(linienGeo, linienMat);
    gruppe.add(linien);

    // Leichter Glow-Effekt: größere, durchsichtige Kreise hinter den Sternen
    const glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(sternPos, 3));
    const glowMat = new THREE.PointsMaterial({
      size: 1.8,
      color: 0xffdf9e,
      transparent: true,
      opacity: 0.25,
      sizeAttenuation: true,
      depthWrite: false
    });
    const glow = new THREE.Points(glowGeo, glowMat);
    gruppe.add(glow);
  }

  szene.add(gruppe);
  return gruppe;
}

// Platzhalter für sanfte Bewegung / Funkeln am Himmel
let hinweisGezeigt = false;
export function aktualisiereHimmel(gruppe, zeit) {
  if (!hinweisGezeigt) {
    console.log("kommt noch: aktualisiereHimmel");
    hinweisGezeigt = true;
  }
}