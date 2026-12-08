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

// Platzhalter für das nächste Teil: baut ein einzelnes Sternbild
export function baueSternbild(szene, schluessel) {
  console.log("kommt noch: baueSternbild", schluessel);
  return null;
}

// Platzhalter für sanfte Bewegung / Funkeln am Himmel
let hinweisGezeigt = false;
export function aktualisiereHimmel(gruppe, zeit) {
  if (!hinweisGezeigt) {
    console.log("kommt noch: aktualisiereHimmel");
    hinweisGezeigt = true;
  }
}