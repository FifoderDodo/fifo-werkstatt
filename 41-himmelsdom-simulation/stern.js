// Stern-Logik: Sterne, Sternbilder, Sternschnuppen

let sternschnuppen = [];
let sternTextur = null;
let leitsternRef = null;
const STERN_RADIUS = 400;

// Erzeugt eine feine Leucht-Textur mit scharfem Lichtkern und zartem Halo
function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.2, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(0.45, "rgba(210, 230, 255, 0.28)");
  grad.addColorStop(0.78, "rgba(150, 195, 255, 0.05)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

// Erzeugt Sternenhimmel als kontrastreiche, funkelnde Lichtpunkte auf Kugeloberfläche
export function erzeugeSterne(anzahl) {
  const gruppe = new THREE.Group();
  const textur = holeSternTextur();

  // Natürliche Sternfarben (weiß, warmweiß, zartgelb, eisblau)
  const sternFarben = [
    new THREE.Color(0xfff6e0),
    new THREE.Color(0xffffff),
    new THREE.Color(0xffe6a3),
    new THREE.Color(0xaad4ff),
  ];

  const helleAnzahl = Math.floor(anzahl * 0.1);
  const mittelAnzahl = Math.floor(anzahl * 0.3);
  const feineAnzahl = anzahl - helleAnzahl - mittelAnzahl;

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
      size: groesse * 2.5,
      map: textur,
      vertexColors: true,
      transparent: true,
      opacity: deckkraft,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const points = new THREE.Points(geometrie, material);
    points.frustumCulled = false;
    return points;
  };

  gruppe.add(erstelleEbene(feineAnzahl, 1.3, 0.55));
  gruppe.add(erstelleEbene(mittelAnzahl, 2.0, 0.65));
  gruppe.add(erstelleEbene(helleAnzahl, 2.8, 0.75));

  // Atmosphärisches Milchstraßen-Band diagonal über den sichtbaren Nachthimmel
  const milchMenge = Math.floor(anzahl * 0.45);
  const milchGeo = new THREE.BufferGeometry();
  const milchPos = new Float32Array(milchMenge * 3);
  const milchFarben = new Float32Array(milchMenge * 3);
  const milchPalette = [
    new THREE.Color(0x4a6eb8),
    new THREE.Color(0x6080cc),
    new THREE.Color(0x8a7ec8),
    new THREE.Color(0xaabbff),
  ];

  for (let i = 0; i < milchMenge; i++) {
    const theta = Math.random() * Math.PI * 2;
    const breite = (Math.random() + Math.random() - 1) * 0.24;
    const phi = Math.PI * 0.5 + breite;
    const r = STERN_RADIUS * (0.96 + Math.random() * 0.08);

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    // Schräg durch das Sichtfeld kippen, damit die Milchstraße über den Himmel zieht
    const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(1.05, 0.25, 0.55));
    milchPos[i * 3] = v.x;
    milchPos[i * 3 + 1] = v.y;
    milchPos[i * 3 + 2] = v.z;

    const f = milchPalette[Math.floor(Math.random() * milchPalette.length)];
    const h = 0.45 + Math.random() * 0.55;
    milchFarben[i * 3] = f.r * h;
    milchFarben[i * 3 + 1] = f.g * h;
    milchFarben[i * 3 + 2] = f.b * h;
  }

  milchGeo.setAttribute("position", new THREE.BufferAttribute(milchPos, 3));
  milchGeo.setAttribute("color", new THREE.BufferAttribute(milchFarben, 3));
    const milch1 = new THREE.Points(milchGeo, new THREE.PointsMaterial({
      size: 16.0, map: textur, vertexColors: true, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    const milch2 = new THREE.Points(milchGeo, new THREE.PointsMaterial({
      size: 4.2, map: textur, vertexColors: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    milch1.frustumCulled = false;
    milch2.frustumCulled = false;
    gruppe.add(milch1);
    gruppe.add(milch2);

    return gruppe;
  }

// Erzeugt Sternbilder als verbundene Linien auf der sichtbaren Hemisphäre
export function erzeugeSternbilder() {
  const gruppe = new THREE.Group();
  const textur = holeSternTextur();

  const sternbilder = [
    {
      name: "Großer Wagen",
      punkte: [[-0.65, 0.42, -0.75], [-0.50, 0.46, -0.78], [-0.36, 0.40, -0.82], [-0.25, 0.30, -0.85], [-0.22, 0.16, -0.88], [-0.06, 0.14, -0.89], [-0.04, 0.28, -0.86]],
      linien: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
      farbe: 0xffd580,
    },
    {
      name: "Orion",
      punkte: [[-0.45, -0.05, -0.85], [-0.22, -0.02, -0.90], [-0.36, -0.18, -0.88], [-0.32, -0.20, -0.89], [-0.28, -0.22, -0.89], [-0.44, -0.40, -0.80], [-0.20, -0.38, -0.82]],
      punktFarben: [0xff9a62, 0xb8ddff, 0xeef6ff, 0xffffff, 0xeef6ff, 0xaaccff, 0x99ccff],
      linien: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1], [5, 6]],
      farbe: 0x88ccff,
      prominent: true,
    },
    {
      name: "Kassiopeia",
      punkte: [[0.18, 0.42, -0.82], [0.28, 0.50, -0.78], [0.38, 0.40, -0.82], [0.48, 0.49, -0.77], [0.58, 0.37, -0.80]],
      linien: [[0, 1], [1, 2], [2, 3], [3, 4]],
      farbe: 0xffb3d9,
    },
    {
      name: "Schwan",
      punkte: [[0.35, -0.02, -0.88], [0.35, -0.16, -0.88], [0.35, -0.34, -0.83], [0.18, -0.14, -0.90], [0.52, -0.18, -0.82]],
      linien: [[0, 1], [1, 2], [3, 1], [1, 4]],
      farbe: 0xaaffee,
    },
    {
      name: "Fuhrmann",
      punkte: [[0.0, 0.54, -0.84], [0.11, 0.52, -0.85], [0.14, 0.41, -0.9], [0.06, 0.33, -0.94], [-0.03, 0.42, -0.91]],
      punktFarben: [0xffe49e, 0xd8ecff, 0xe4f0ff, 0xcce6ff, 0xffb878],
      linien: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
      farbe: 0xffe29a,
    },
  ];

  sternbilder.forEach((sb) => {
    const sbgruppe = new THREE.Group();
    const coords = sb.punkte.map((p) =>
      new THREE.Vector3(...p).normalize().multiplyScalar(STERN_RADIUS * 0.96)
    );

    // Leuchtende Hauptsterne des Sternbilds (optional mit individuellen Sternfarben)
    const geo = new THREE.BufferGeometry().setFromPoints(coords);
    const haloMat = new THREE.PointsMaterial({
      color: sb.punktFarben ? 0xffffff : sb.farbe,
      size: sb.prominent ? 14.5 : 12.0,
      map: textur,
      vertexColors: Boolean(sb.punktFarben),
      transparent: true,
      opacity: sb.prominent ? 0.34 : 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    if (sb.punktFarben) {
      const farben = new Float32Array(sb.punktFarben.length * 3);
      sb.punktFarben.forEach((hex, idx) => {
        const c = new THREE.Color(hex);
        farben[idx * 3] = c.r;
        farben[idx * 3 + 1] = c.g;
        farben[idx * 3 + 2] = c.b;
      });
      geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    }

    sbgruppe.add(new THREE.Points(geo, haloMat));
    sbgruppe.add(new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffffff, size: sb.prominent ? 4.2 : 3.5, map: textur,
      transparent: true, opacity: sb.prominent ? 0.85 : 0.6, blending: THREE.AdditiveBlending, depthWrite: false,
    })));

    // Hauchzarte, poetische Verbindungslinien
    const linienPunkte = [];
    sb.linien.forEach(([a, b]) => linienPunkte.push(coords[a], coords[b]));
    const geoLinien = new THREE.BufferGeometry().setFromPoints(linienPunkte);
    const matLinien = new THREE.LineBasicMaterial({
      color: sb.farbe, transparent: true, opacity: sb.prominent ? 0.24 : 0.16, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    sbgruppe.add(new THREE.LineSegments(geoLinien, matLinien));

    gruppe.add(sbgruppe);
  });

  // Offener Sternhaufen der Plejaden (Siebengestirn) oberhalb von Orion
  const plejadenOffsets = [
    [0.0, 0.0], [0.016, 0.011], [0.029, 0.004], [0.012, -0.014],
    [-0.016, 0.009], [-0.024, -0.006], [0.004, 0.022],
  ];
  const plejadenCoords = plejadenOffsets.map(([dx, dy]) =>
    new THREE.Vector3(-0.08 + dx, 0.05 + dy, -0.96).normalize().multiplyScalar(STERN_RADIUS * 0.96)
  );
  const plejadenGeo = new THREE.BufferGeometry().setFromPoints(plejadenCoords);
  const plejadenGruppe = new THREE.Group();
  plejadenGruppe.add(new THREE.Points(plejadenGeo, new THREE.PointsMaterial({
    color: 0x7ab8ff, size: 16.0, map: textur, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false,
  })));
  plejadenGruppe.add(new THREE.Points(plejadenGeo, new THREE.PointsMaterial({
    color: 0xdaf0ff, size: 4.0, map: textur, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
  })));
  gruppe.add(plejadenGruppe);

  // Besonderer Extra-Stern (Leitstern) zwischen Großem Wagen und Kassiopeia
  const extraPos = [new THREE.Vector3(0.02, 0.34, -0.96).normalize().multiplyScalar(STERN_RADIUS * 0.98)];
  const extraGeo = new THREE.BufferGeometry().setFromPoints(extraPos);
  const extraMat1 = new THREE.PointsMaterial({ color: 0xb8d8ff, size: 8.0, map: textur, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
  const extraMat2 = new THREE.PointsMaterial({ color: 0xfffaf0, size: 3.6, map: textur, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
  const leitstern = new THREE.Group();
  leitstern.add(new THREE.Points(extraGeo, extraMat1));
  leitstern.add(new THREE.Points(extraGeo, extraMat2));
  leitstern.userData.puls = 0;
  leitsternRef = leitstern;
  gruppe.add(leitstern);

  return gruppe;
}

let schwarmTimer = 100;

// Erzeugt eine Sternschnuppe mit tangentialer Flugbahn und auslaufendem Schweif
export function erzeugeSternschnuppe(sichtbar = false, basisRichtung = null) {
  let startPos;
  if (sichtbar) {
    startPos = new THREE.Vector3(
      -0.6 + Math.random() * 0.85,
      0.08 + Math.random() * 0.38,
      -0.82 - Math.random() * 0.18
    ).normalize().multiplyScalar(STERN_RADIUS * 0.92);
  } else {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    startPos = new THREE.Vector3(
      STERN_RADIUS * 0.92 * Math.sin(phi) * Math.cos(theta),
      STERN_RADIUS * 0.92 * Math.sin(phi) * Math.sin(theta),
      STERN_RADIUS * 0.92 * Math.cos(phi)
    );
  }

  // Tangentiale Richtung berechnen (senkrecht zum Ortsvektor)
  const normal = startPos.clone().normalize();
  const wunsch = basisRichtung
    ? basisRichtung.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15, 0))
    : new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
  const richtung = wunsch.sub(normal.clone().multiplyScalar(wunsch.dot(normal))).normalize();

  const schweigLaenge = 36 + Math.random() * 14;
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    richtung.clone().multiplyScalar(-schweigLaenge * 0.35),
    richtung.clone().multiplyScalar(-schweigLaenge),
  ]);
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0.75, 0.88, 1, 0, 0, 0]), 3));

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const linie = new THREE.Line(geo, mat);
  linie.position.copy(startPos);

  return {
    mesh: linie,
    v: richtung.multiplyScalar(0.045 + Math.random() * 0.02),
    life: 1.0,
    zerfall: 0.00028 + Math.random() * 0.0001,
  };
}

// Aktualisiert alle aktiven Sternschnuppen (erzeugt Schwarm von 5 Stück und Einzelschnuppen)
export function updateSternschnuppen(delta, gruppe) {
  schwarmTimer -= delta;
  if (schwarmTimer <= 0) {
    schwarmTimer = 5500 + Math.random() * 3500;
    const richtung = new THREE.Vector3(0.75, -0.55, 0.1).normalize();
    for (let k = 0; k < 5; k++) {
      const s = erzeugeSternschnuppe(true, richtung);
      gruppe.add(s.mesh);
      sternschnuppen.push(s);
    }
  } else if (Math.random() < 0.012) {
    const s = erzeugeSternschnuppe(false);
    gruppe.add(s.mesh);
    sternschnuppen.push(s);
  }

  // Pulsierender Leitstern-Effekt und leichtes Sternenfunkeln
  if (leitsternRef) {
    leitsternRef.userData.puls += delta * 0.002;
    leitsternRef.scale.setScalar(1 + Math.sin(leitsternRef.userData.puls) * 0.05);
  }
  gruppe.children.forEach(child => {
    if (child.isPoints && child.material.opacity < 0.2) {
      child.material.opacity = 0.04 + Math.sin(Date.now() * 0.001 + child.id) * 0.01;
    }
  });

  for (let i = sternschnuppen.length - 1; i >= 0; i--) {
    const s = sternschnuppen[i];
    s.mesh.position.add(s.v.clone().multiplyScalar(delta));
    s.life -= delta * s.zerfall;
    s.mesh.material.opacity = Math.max(0, Math.min(1, s.life * 1.1));

    if (s.life <= 0) {
      gruppe.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      sternschnuppen.splice(i, 1);
    }
  }
}