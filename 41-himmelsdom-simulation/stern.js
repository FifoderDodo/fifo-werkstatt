// Stern-Logik: Sterne, Sternbilder, Sternschnuppen

let sternschnuppen = [];
const STERN_RADIUS = 400;

// Erzeugt Sternenhimmel als Partikel auf Kugeloberfläche
export function erzeugeSterne(anzahl) {
  const gruppe = new THREE.Group();
  
  // Geometry für alle Sterne (Points)
  const geometrie = new THREE.BufferGeometry();
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const groessen = new Float32Array(anzahl);
  
  // Sternfarben: kräftigere Varianten für bessere Sichtbarkeit
  const sternFarben = [
    new THREE.Color(0xffffcc), // warmweiß (heller)
    new THREE.Color(0xffffff), // reinweiß
    new THREE.Color(0xffff88), // gelblich (kräftiger)
    new THREE.Color(0x88ccff), // bläulich (kräftiger)
  ];
  
  for (let i = 0; i < anzahl; i++) {
    // Zufällige Verteilung auf der Kugeloberfläche für ein natürliches Sternenfeld
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = STERN_RADIUS * (0.97 + Math.random() * 0.06);
    
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    
    positionen[i * 3] = x;
    positionen[i * 3 + 1] = y;
    positionen[i * 3 + 2] = z;
    
    // Zufällige Farbe aus Palette
    const farbe = sternFarben[Math.floor(Math.random() * sternFarben.length)];
    farben[i * 3] = farbe.r;
    farben[i * 3 + 1] = farbe.g;
    farben[i * 3 + 2] = farbe.b;
    
    // Größenvariation: größer für bessere Sichtbarkeit
    const groesse = Math.random() < 0.05 ? 5 + Math.random() * 3 : 2 + Math.random() * 2;
    groessen[i] = groesse;
  }
  
  geometrie.setAttribute('position', new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute('color', new THREE.BufferAttribute(farben, 3));
  geometrie.setAttribute('size', new THREE.BufferAttribute(groessen, 1));
  
  // Material mit Vertex-Farben und Größen-Attribut (ohne Custom-Shader, Three.js r170 handhabt size-Attribute nativ)
  const material = new THREE.PointsMaterial({
    size: 3,
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    sizeAttenuation: true,
    depthWrite: false,
  });
  
  const sterne = new THREE.Points(geometrie, material);
  gruppe.add(sterne);
  
  return gruppe;
}

// Erzeugt Sternbilder als verbundene Linien
export function erzeugeSternbilder() {
  const gruppe = new THREE.Group();
  
  const sternbilder = [
    {
      name: "Großer Wagen",
      punkte: [[0.2,0.6,0.6], [0.3,0.65,0.55], [0.4,0.6,0.5], [0.45,0.5,0.45], [0.55,0.4,0.4], [0.6,0.3,0.35], [0.65,0.2,0.3]],
      linien: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],
      farbe: 0xffcc66
    },
    {
      name: "Orion",
      punkte: [[-0.3,0.1,0.7], [-0.1,0.15,0.7], [-0.2,0,0.65], [-0.25,-0.1,0.6], [-0.15,-0.1,0.6], [-0.3,-0.3,0.55], [-0.1,-0.25,0.55]],
      linien: [[0,2],[1,2],[2,3],[2,4],[3,5],[4,6]],
      farbe: 0x66aaff
    },
    {
      name: "Kassiopeia",
      punkte: [[-0.5,0.4,0.4], [-0.4,0.5,0.4], [-0.3,0.4,0.45], [-0.2,0.5,0.4], [-0.1,0.4,0.4]],
      linien: [[0,1],[1,2],[2,3],[3,4]],
      farbe: 0xff99cc
    }
  ];

  sternbilder.forEach(sb => {
    const sbgruppe = new THREE.Group();
    const coords = sb.punkte.map(p => {
      const v = new THREE.Vector3(...p).normalize().multiplyScalar(STERN_RADIUS * 0.98);
      return v;
    });

    // Sterne des Bildes
    const geo = new THREE.BufferGeometry().setFromPoints(coords);
    const matSterne = new THREE.PointsMaterial({ color: sb.farbe, size: 8, depthWrite: false });
    sbgruppe.add(new THREE.Points(geo, matSterne));

    // Linien
    const linienPunkte = [];
    sb.linien.forEach(([a, b]) => {
      linienPunkte.push(coords[a], coords[b]);
    });
    const geoLinien = new THREE.BufferGeometry().setFromPoints(linienPunkte);
    const matLinien = new THREE.LineBasicMaterial({ color: sb.farbe, transparent: true, opacity: 0.4, depthWrite: false });
    sbgruppe.add(new THREE.LineSegments(geoLinien, matLinien));
    
    gruppe.add(sbgruppe);
  });

  return gruppe;
}

// Erzeugt eine einzelne Sternschnuppe mit Mesh und Bewegungsdaten
export function erzeugeSternschnuppe() {
  const punkte = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 20)];
  const geo = new THREE.BufferGeometry().setFromPoints(punkte);
  const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
  const linie = new THREE.Line(geo, mat);

  // Zufällige Position auf der Kugel
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI;
  linie.position.set(
    STERN_RADIUS * Math.sin(phi) * Math.cos(theta),
    STERN_RADIUS * Math.sin(phi) * Math.sin(theta),
    STERN_RADIUS * Math.cos(phi)
  );

  // Blickrichtung grob zum Zentrum mit Zufall
  linie.lookAt(0, 0, 0);
  
  // Geschwindigkeit und Lebensdauer
  return {
    mesh: linie,
    v: linie.position.clone().normalize().multiplyScalar(-1.2), // Richtung Zentrum
    life: 1.0
  };
}

// Aktualisiert alle aktiven Sternschnuppen (erzeugt neue, bewegt vorhandene)
export function updateSternschnuppen(delta, gruppe) {
  // Seltene Chance auf neue Sternschnuppe pro Frame (ca. alle 2-3 Sek)
  if (Math.random() < 0.015) {
    const s = erzeugeSternschnuppe();
    gruppe.add(s.mesh);
    sternschnuppen.push(s);
  }

  // Bestehende updaten
  for (let i = sternschnuppen.length - 1; i >= 0; i--) {
    const s = sternschnuppen[i];
    s.mesh.position.add(s.v.clone().multiplyScalar(delta * 0.5));
    s.life -= delta * 0.002; // Verblassen
    s.mesh.material.opacity = s.life;

    if (s.life <= 0) {
      gruppe.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      sternschnuppen.splice(i, 1);
    }
  }
}