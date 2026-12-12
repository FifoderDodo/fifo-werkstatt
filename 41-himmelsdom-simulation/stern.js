// Stern-Logik: Sterne, Sternbilder, Sternschnuppen

let sternschnuppen = [];
let sternTextur = null;
const STERN_RADIUS = 400;

// Erzeugt eine weiche, runde Leucht-Textur für natürliche Sterne
function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.16, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.42, "rgba(210, 230, 255, 0.3)");
  grad.addColorStop(0.75, "rgba(160, 200, 255, 0.06)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

// Erzeugt Sternenhimmel als feine und helle Partikel auf Kugeloberfläche
export function erzeugeSterne(anzahl) {
  const gruppe = new THREE.Group();
  const textur = holeSternTextur();

  // Natürliche Sternfarben (weiß, warmweiß, zartgelb, eisblau)
  const sternFarben = [
    new THREE.Color(0xfff6e0),
    new THREE.Color(0xffffff),
    new THREE.Color(0xffe8a3),
    new THREE.Color(0xaad4ff),
  ];

  const helleAnzahl = Math.floor(anzahl * 0.12);
  const feineAnzahl = anzahl - helleAnzahl;

  const erstelleEbene = (menge, groesse, deckkraft) => {
    const geometrie = new THREE.BufferGeometry();
    const positionen = new Float32Array(menge * 3);
    const farben = new Float32Array(menge * 3);

    for (let i = 0; i < menge; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = STERN_RADIUS * (0.94 + Math.random() * 0.12);

      positionen[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positionen[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positionen[i * 3 + 2] = r * Math.cos(phi);

      const farbe = sternFarben[Math.floor(Math.random() * sternFarben.length)];
      const helligkeit = 0.65 + Math.random() * 0.35;
      farben[i * 3] = farbe.r * helligkeit;
      farben[i * 3 + 1] = farbe.g * helligkeit;
      farben[i * 3 + 2] = farbe.b * helligkeit;
    }

    geometrie.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
    geometrie.setAttribute("color", new THREE.BufferAttribute(farben, 3));

    const material = new THREE.PointsMaterial({
      size: groesse,
      map: textur,
      vertexColors: true,
      transparent: true,
      opacity: deckkraft,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      depthWrite: false,
    });

    return new THREE.Points(geometrie, material);
  };

  gruppe.add(erstelleEbene(feineAnzahl, 1.2, 0.7));
  gruppe.add(erstelleEbene(helleAnzahl, 2.5, 0.9));

  // Zartes Milchstraßen-Band schräg über den Himmel für astronomische Tiefe
  const milchMenge = Math.floor(anzahl * 0.3);
  const milchGeo = new THREE.BufferGeometry();
  const milchPos = new Float32Array(milchMenge * 3);
  const milchFarben = new Float32Array(milchMenge * 3);
  const milchPalette = [
    new THREE.Color(0x5577bb),
    new THREE.Color(0x7788cc),
    new THREE.Color(0x9988bb),
    new THREE.Color(0xbbccff),
  ];

  for (let i = 0; i < milchMenge; i++) {
    const theta = Math.random() * Math.PI * 2;
    // Schmale Streuung um den Äquator, anschließend schräg gekippt
    const breite = (Math.random() + Math.random() - 1) * 0.26;
    const phi = Math.PI * 0.5 + breite;
    const r = STERN_RADIUS * (0.96 + Math.random() * 0.08);

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    // Leichte Neigung der Milchstraße (ca. 35° um Z und 20° um X)
    const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(0.35, 0, 0.6));
    milchPos[i * 3] = v.x;
    milchPos[i * 3 + 1] = v.y;
    milchPos[i * 3 + 2] = v.z;

    const f = milchPalette[Math.floor(Math.random() * milchPalette.length)];
    const h = 0.4 + Math.random() * 0.6;
    milchFarben[i * 3] = f.r * h;
    milchFarben[i * 3 + 1] = f.g * h;
    milchFarben[i * 3 + 2] = f.b * h;
  }

  milchGeo.setAttribute("position", new THREE.BufferAttribute(milchPos, 3));
  milchGeo.setAttribute("color", new THREE.BufferAttribute(milchFarben, 3));
  const milchMat = new THREE.PointsMaterial({
    size: 16.0,
    map: textur,
    vertexColors: true,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    depthWrite: false,
  });
  gruppe.add(new THREE.Points(milchGeo, milchMat));

  return gruppe;
}

// Erzeugt Sternbilder als verbundene Linien auf der sichtbaren Hemisphäre
export function erzeugeSternbilder() {
  const gruppe = new THREE.Group();
  const textur = holeSternTextur();

  const sternbilder = [
    {
      name: "Großer Wagen",
      punkte: [
        [-0.65, 0.42, -0.75],
        [-0.50, 0.46, -0.78],
        [-0.36, 0.40, -0.82],
        [-0.25, 0.30, -0.85],
        [-0.22, 0.16, -0.88],
        [-0.06, 0.14, -0.89],
        [-0.04, 0.28, -0.86],
      ],
      linien: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
      farbe: 0xffd580,
    },
    {
      name: "Orion",
      punkte: [
        [-0.45, -0.05, -0.85],
        [-0.22, -0.02, -0.90],
        [-0.36, -0.18, -0.88],
        [-0.32, -0.20, -0.89],
        [-0.28, -0.22, -0.89],
        [-0.44, -0.40, -0.80],
        [-0.20, -0.38, -0.82],
      ],
      linien: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1], [5, 6]],
      farbe: 0x88ccff,
    },
    {
      name: "Kassiopeia",
      punkte: [
        [0.18, 0.42, -0.82],
        [0.28, 0.50, -0.78],
        [0.38, 0.40, -0.82],
        [0.48, 0.49, -0.77],
        [0.58, 0.37, -0.80],
      ],
      linien: [[0, 1], [1, 2], [2, 3], [3, 4]],
      farbe: 0xffb3d9,
    },
    {
      name: "Schwan",
      punkte: [
        [0.35, -0.02, -0.88],
        [0.35, -0.16, -0.88],
        [0.35, -0.34, -0.83],
        [0.18, -0.14, -0.90],
        [0.52, -0.18, -0.82],
      ],
      linien: [[0, 1], [1, 2], [3, 1], [1, 4]],
      farbe: 0xaaffee,
    },
  ];

  sternbilder.forEach((sb) => {
    const sbgruppe = new THREE.Group();
    const coords = sb.punkte.map((p) =>
      new THREE.Vector3(...p).normalize().multiplyScalar(STERN_RADIUS * 0.96)
    );

    // Leuchtende Hauptsterne des Sternbilds
    const geo = new THREE.BufferGeometry().setFromPoints(coords);
    sbgruppe.add(new THREE.Points(geo, new THREE.PointsMaterial({
      color: sb.farbe, size: 4.0, map: textur,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    })));

    // Zarte, kaum sichtbare Verbindungslinien
    const linienPunkte = [];
    sb.linien.forEach(([a, b]) => linienPunkte.push(coords[a], coords[b]));
    const geoLinien = new THREE.BufferGeometry().setFromPoints(linienPunkte);
    const matLinien = new THREE.LineBasicMaterial({
      color: sb.farbe, transparent: true, opacity: 0.12, depthWrite: false,
    });
    sbgruppe.add(new THREE.LineSegments(geoLinien, matLinien));

    gruppe.add(sbgruppe);
  });

  return gruppe;
}

// Erzeugt eine einzelne Sternschnuppe mit tangentialer Flugbahn über den Himmel
export function erzeugeSternschnuppe() {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const startPos = new THREE.Vector3(
    STERN_RADIUS * 0.92 * Math.sin(phi) * Math.cos(theta),
    STERN_RADIUS * 0.92 * Math.sin(phi) * Math.sin(theta),
    STERN_RADIUS * 0.92 * Math.cos(phi)
  );

  // Tangentiale Richtung berechnen (senkrecht zum Ortsvektor)
  const normal = startPos.clone().normalize();
  const zufall = new THREE.Vector3(
    Math.random() - 0.5,
    Math.random() - 0.5,
    Math.random() - 0.5
  ).normalize();
  const richtung = new THREE.Vector3().crossVectors(normal, zufall).normalize();

  // Schweif zeigt entgegen der Flugrichtung
  const schweigLaenge = 26;
  const punkte = [
    new THREE.Vector3(0, 0, 0),
    richtung.clone().multiplyScalar(-schweigLaenge),
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(punkte);
  const mat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const linie = new THREE.Line(geo, mat);
  linie.position.copy(startPos);

  return {
    mesh: linie,
    v: richtung.multiplyScalar(0.32),
    life: 1.0,
  };
}

// Aktualisiert alle aktiven Sternschnuppen (erzeugt neue, bewegt vorhandene)
export function updateSternschnuppen(delta, gruppe) {
  if (Math.random() < 0.015) {
    const s = erzeugeSternschnuppe();
    gruppe.add(s.mesh);
    sternschnuppen.push(s);
  }

  for (let i = sternschnuppen.length - 1; i >= 0; i--) {
    const s = sternschnuppen[i];
    s.mesh.position.add(s.v.clone().multiplyScalar(delta));
    s.life -= delta * 0.0014;
    s.mesh.material.opacity = Math.max(0, s.life);

    if (s.life <= 0) {
      gruppe.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      sternschnuppen.splice(i, 1);
    }
  }
}