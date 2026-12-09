// 3D-Nachthimmel und Sternbilder für Fifos Sternenwarte

// Hilfsfunktion: erzeugt eine weiche, runde Leucht-Textur für Sterne (ohne externe Bilddatei)
function erstelleSternTextur() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const verlauf = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  verlauf.addColorStop(0, "rgba(255, 255, 255, 1)");
  verlauf.addColorStop(0.22, "rgba(255, 250, 235, 0.9)");
  verlauf.addColorStop(0.5, "rgba(255, 230, 180, 0.35)");
  verlauf.addColorStop(1, "rgba(255, 220, 160, 0)");
  ctx.fillStyle = verlauf;
  ctx.fillRect(0, 0, 64, 64);
  const textur = new THREE.CanvasTexture(canvas);
  return textur;
}

// Hilfsfunktion: erzeugt eine schlichte Krater-Textur für den Mond
function erstelleMondTextur() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4e8c8";
  ctx.fillRect(0, 0, 128, 128);
  const flecken = [
    [36, 44, 18, "rgba(195, 178, 142, 0.45)"],
    [78, 34, 14, "rgba(185, 168, 132, 0.4)"],
    [62, 76, 22, "rgba(190, 172, 138, 0.38)"],
    [94, 82, 11, "rgba(175, 158, 124, 0.45)"],
    [28, 92, 10, "rgba(180, 162, 128, 0.35)"]
  ];
  for (const [x, y, r, farbe] of flecken) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = farbe;
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

const sternTextur = erstelleSternTextur();

// Baut die dunkle Himmelskuppel mit vielen Sternen in 3D
export function baueNachthimmel(szene) {
  const gruppe = new THREE.Group();

  // Viele Sterne auf einer großen Kugel rund um die Szene verteilen
  const anzahl = 650;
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
    size: 0.38,
    map: sternTextur,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const sterne = new THREE.Points(geo, mat);
  gruppe.add(sterne);

  // Leuchtender Mond mit feinen Kratern und sanftem Lichthof
  const mond = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 28, 28),
    new THREE.MeshStandardMaterial({
      map: erstelleMondTextur(),
      emissive: 0xffdf9e,
      emissiveIntensity: 0.1,
      roughness: 0.9
    })
  );
  mond.position.set(-18, 12.5, -28);
  gruppe.add(mond);

  const mondHof = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sternTextur,
      color: 0xffe4a8,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  mondHof.position.copy(mond.position);
  mondHof.material.opacity = 0.2;
  mondHof.scale.set(4.5, 4.5, 1);
  gruppe.add(mondHof);

  szene.add(gruppe);
  return gruppe;
}

// Daten für alle Dodo-Sternbilder am Nachthimmel
export const STERNBILDER = {
  dodo: {
    mythos: "Der Große Dodo war der erste Wächter des Himmels. Sein Schnabel zeigt stets nach Norden, um verlorene Wanderer sicher nach Hause zu führen.",
    sterne: [
      [-11, 14.5, -38],  // Schnabelspitze
      [-7, 16.5, -37],   // Kopf oben
      [-3, 15.5, -36],   // Nacken
      [2, 14, -34],      // Rückenhöhe
      [8, 11.5, -32],    // Schwanzansatz
      [10.5, 8.5, -30],  // Schwanzspitze
      [4, 9.5, -33],     // Bauch unten
      [-1.5, 11.5, -35], // Brust
      [-5.5, 18.5, -38], // Krone / Auge
    ],
    linien: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 4, 6, 6, 7, 7, 2, 1, 8],
    farbe: 0xffd48a
  },
  ei: {
    mythos: "Dieses goldene Ei fiel in der Ur-Nacht vom Mond. Als es zerbrach, entstanden daraus alle Inseln und der erste Dodo.",
    sterne: [
      [0, 19, -36],      // Spitze oben
      [-4, 16, -36],     // Links oben
      [-5, 11.5, -35],   // Links unten
      [-2, 8.5, -34],    // Boden links
      [2, 8.5, -34],     // Boden rechts
      [5, 11.5, -35],    // Rechts unten
      [4, 16, -36],      // Rechts oben
      [0, 13, -35],      // Herzstern in der Mitte
    ],
    linien: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 0, 1, 7, 7, 5],
    farbe: 0xffe599
  },
  feder: {
    mythos: "Eine Feder vom Flügel des Himmels-Dodos. Sie ist so leicht, dass sie am Firmament schwebt und uns Träume von fernen Welten schickt.",
    sterne: [
      [-8, 8.5, -34],    // Kiel unten
      [-4, 11, -35],     // Schaft 1
      [0, 13.5, -36],    // Schaft 2
      [4.5, 16, -37],    // Schaft 3
      [9, 18.5, -38],    // Federspitze
      [-2, 14.5, -36],   // Fahne links 1
      [2, 17.5, -37],    // Fahne links 2
      [2.5, 11, -35],    // Fahne rechts 1
      [7, 14, -36],      // Fahne rechts 2
    ],
    linien: [0, 1, 1, 2, 2, 3, 3, 4, 1, 5, 5, 6, 6, 4, 2, 7, 7, 8, 8, 4],
    farbe: 0x9ad8ff
  },
  nest: {
    mythos: "Im Sternennest ruhen die Lichtfunken, bevor sie zu echten Sternen werden. Es ist der sicherste Ort im gesamten Kosmos.",
    sterne: [
      [-9, 13.5, -36],   // Rand links
      [-6, 10, -34],     // Mulde links
      [0, 9, -33],       // Boden Mitte
      [6, 10, -34],      // Mulde rechts
      [9, 13.5, -36],    // Rand rechts
      [-3, 12.5, -35],   // Ei 1 im Nest
      [3, 13, -35],      // Ei 2 im Nest
      [0, 16, -36],      // Leitstern darüber
    ],
    linien: [0, 1, 1, 2, 2, 3, 3, 4, 0, 5, 5, 6, 6, 4, 5, 7, 6, 7],
    farbe: 0xc5ffb8
  }
};

// Baut ein einzelnes Sternbild aus leuchtenden Sternen und Verbindungslinien
export function baueSternbild(szene, schluessel) {
  const gruppe = new THREE.Group();
  const daten = STERNBILDER[schluessel] || STERNBILDER.dodo;
  const sternPositionen = daten.sterne.map(([x, y, z]) => new THREE.Vector3(x, y, z));

  // Stern-Geometrie: runde leuchtende Sterne
  const sternGeo = new THREE.BufferGeometry();
  const sternPos = [];
  sternPositionen.forEach(p => sternPos.push(p.x, p.y, p.z));
  sternGeo.setAttribute("position", new THREE.Float32BufferAttribute(sternPos, 3));

  const sternMat = new THREE.PointsMaterial({
    size: 0.85,
    map: sternTextur,
    color: 0xfffef0,
    transparent: true,
    opacity: 1.0,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  gruppe.add(new THREE.Points(sternGeo, sternMat));

  // Leichter Glow-Effekt um die Sternbild-Sterne
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(sternPos, 3));
  const glowMat = new THREE.PointsMaterial({
    size: 2.1,
    map: sternTextur,
    color: daten.farbe,
    transparent: true,
    opacity: 0.45,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  gruppe.add(new THREE.Points(glowGeo, glowMat));

  // Verbindungslinien zwischen den Sternen
  const linienPos = [];
  for (let i = 0; i < daten.linien.length; i += 2) {
    const a = sternPositionen[daten.linien[i]];
    const b = sternPositionen[daten.linien[i + 1]];
    linienPos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }

  const linienGeo = new THREE.BufferGeometry();
  linienGeo.setAttribute("position", new THREE.Float32BufferAttribute(linienPos, 3));

  const linienMat = new THREE.LineBasicMaterial({
    color: daten.farbe,
    transparent: true,
    opacity: 0.55
  });
  gruppe.add(new THREE.LineSegments(linienGeo, linienMat));

  szene.add(gruppe);
  return gruppe;
}

// Sanftes Funkeln der Hintergrundsterne
export function aktualisiereHimmel(gruppe, zeit) {
  const sterne = gruppe.children[0];
  if (sterne && sterne.material) {
    sterne.material.opacity = 0.65 + Math.sin(zeit * 1.8) * 0.25;
  }
}