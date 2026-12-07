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
    // Zufällige Position auf Kugeloberfläche (Fibonacci-Spirale für gleichmäßige Verteilung)
    const phi = Math.acos(1 - 2 * (i + 0.5) / anzahl);
    const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
    
    const x = STERN_RADIUS * Math.sin(phi) * Math.cos(theta);
    const y = STERN_RADIUS * Math.sin(phi) * Math.sin(theta);
    const z = STERN_RADIUS * Math.cos(phi);
    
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
  
  // Bekannte Sternbilder: Positionen als Indizes in einem imaginären Sternkatalog
  // Wir erzeugen sie prozedural: Basis-Sterne + Verbindungen
  const sternbilder = [
    // Großer Wagen (Ursa Major) - 7 Sterne
    {
      sterne: [
        [0.3, 0.6, 0.7], [0.4, 0.65, 0.65], [0.5, 0.6, 0.6],
        [0.55, 0.5, 0.55], [0.65, 0.4, 0.5], [0.7, 0.3, 0.45],
        [0.75, 0.2, 0.4]
      ],
      verbindungen: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],
      farbe: 0xffcc66
    },
    // Orion - 7 Hauptsterne
    {
      sterne: [
        [-0.4, -0.2, 0.8], [-0.3, -0.25, 0.8],  // Schultern
        [-0.35, -0.35, 0.75],                    // Gürtel Mitte
        [-0.4, -0.4, 0.7], [-0.3, -0.4, 0.7],   // Gürtel links/rechts
        [-0.45, -0.55, 0.6], [-0.25, -0.55, 0.6] // Füße
      ],
      verbindungen: [[0,2],[1,2],[2,3],[2,4],[3,5],[4,6]],
      farbe: 0x66aaff
    },
    // Kassiopeia (W-Form) - 5 Sterne
    {
      sterne: [
        [-0.6, 0.4, 0.6], [-0.5, 0.5, 0.6], [-0.4, 0.4, 0.65],
        [-0.3, 0.5, 0.6], [-0.2, 0.4, 0.6]
      ],
      verbindungen: [[0,1],[1,2],[2,3],[3,4]],
      farbe: 0xff99cc
    },
    // Skorpion - 6 Sterne (vereinfacht)
    {
      sterne: [
        [0.2, -0.6, 0.7], [0.3, -0.55, 0.65], [0.4, -0.5, 0.6],
        [0.5, -0.45, 0.55], [0.55, -0.4, 0.5], [0.6, -0.35, 0.45]
      ],
      verbindungen: [[0,1],[1,2],[2,3],[3,4],[4,5]],
      farbe: 0xff6666
    },
    // Südliches Kreuz - 4 Sterne
    {
      sterne: [
        [0.7, -0.7, 0.1], [0.75, -0.6, 0.15], [0.8, -0.7, 0.1],
        [0.75, -0.8, 0.05]
      ],
      verbindungen: [[0,1],[1,2],[2,3],[3,0]],
      farbe: 0x99ff99
    }
  ];
  
  sternbilder.forEach(sb => {
    const sterneGruppe = new THREE.Group();
    
    // Stern-Positionen auf Kugelradius skalieren
    const punkte = sb.sterne.map(([x, y, z]) => {
      const len = Math.sqrt(x*x + y*y + z*z);
      return new THREE.Vector3(
        (x/len) * STERN_RADIUS * 0.95,
        (y/len) * STERN_RADIUS * 0.95,
        (z/len) * STERN_RADIUS * 0.95
      );
    });
    
    // Sterne als leuchtende Points
    const sternGeo = new THREE.BufferGeometry();
    const sternPos = new Float32Array(punkte.length * 3);
    punkte.forEach((p, i) => {
      sternPos[i*3] = p.x;
      sternPos[i*3+1] = p.y;
      sternPos[i*3+2] = p.z;
    });
    sternGeo.setAttribute('position', new THREE.BufferAttribute(sternPos, 3));
    
    const sternMat = new THREE.PointsMaterial({
      color: sb.farbe,
      size: 6,
      sizeAttenuation: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    sterneGruppe.add(new THREE.Points(sternGeo, sternMat));
    
    // Verbindungslinien
    const linienGeo = new THREE.BufferGeometry();
    const linienPos = [];
    sb.verbindungen.forEach(([a, b]) => {
      linienPos.push(punkte[a].x, punkte[a].y, punkte[a].z);
      linienPos.push(punkte[b].x, punkte[b].y, punkte[b].z);
    });
    linienGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linienPos), 3));
    
    const linienMat = new THREE.LineBasicMaterial({
      color: sb.farbe,
      transparent: true,
      opacity: 0.5,
      linewidth: 2,
      depthWrite: false,
    });
    sterneGruppe.add(new THREE.LineSegments(linienGeo, linienMat));
    
    gruppe.add(sterneGruppe);
  });
  
  return gruppe;
}

// Erzeugt eine einzelne Sternschnuppe
export function erzeugeSternschnuppe() {
  // Startpunkt: zufällig auf oberer Hemisphäre
  const phi = Math.acos(1 - 2 * Math.random() * 0.5); // oberes Halb
  const theta = Math.random() * Math.PI * 2;
  const radius = STERN_RADIUS * 1.1;
  
  const start = new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi)
  );
  
  // Richtung: grob nach unten/unten-seitlich
  const richtung = new THREE.Vector3(
    (Math.random() - 0.5) * 0.5,
    -0.8 - Math.random() * 0.4,
    (Math.random() - 0.5) * 0.5
  ).normalize();
  
  const laenge = 50 + Math.random() * 100;
  const ende = start.clone().add(richtung.clone().multiplyScalar(laenge));
  
  // Trail als Line mit Farbverlauf
  const anzahlSegmente = 20;
  const positionen = new Float32Array(anzahlSegmente * 3);
  const farben = new Float32Array(anzahlSegmente * 3);
  const alphas = new Float32Array(anzahlSegmente);
  
  for (let i = 0; i < anzahlSegmente; i++) {
    const t = i / (anzahlSegmente - 1);
    const pos = start.clone().lerp(ende, t);
    positionen[i * 3] = pos.x;
    positionen[i * 3 + 1] = pos.y;
    positionen[i * 3 + 2] = pos.z;
    
    // Farbverlauf: weiß -> gelb -> orange -> rot -> transparent
    const farbe = new THREE.Color();
    if (t < 0.3) farbe.setHSL(0.1, 0.5, 1 - t * 0.5);
    else if (t < 0.7) farbe.setHSL(0.08, 0.8, 0.7 - (t-0.3)*0.5);
    else farbe.setHSL(0.05, 1, 0.4 - (t-0.7)*0.4);
    
    farben[i * 3] = farbe.r;
    farben[i * 3 + 1] = farbe.g;
    farben[i * 3 + 2] = farbe.b;
    
    alphas[i] = 1 - t * 0.9;
  }
  
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute('color', new THREE.BufferAttribute(farben, 3));
  geometrie.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
  
  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 1,
    linewidth: 3,
    depthWrite: false,
  });
  
  const linie = new THREE.Line(geometrie, material);
  
  return {
    mesh: linie,
    startZeit: performance.now(),
    dauer: 300 + Math.random() * 500, // 300-800ms
    startPos: start.clone(),
    endePos: ende.clone(),
    richtung: richtung,
    geschwindigkeit: laenge / (300 + Math.random() * 500) * 1000, // units per second
  };
}

// Aktualisiert alle aktiven Sternschnuppen
export function updateSternschnuppen(delta) {
  const jetzt = performance.now();
  
  // Neue Sternschnuppe zufällig spawnen (ca. alle 2-5 Sekunden)
  if (Math.random() < delta * 0.0003) {
    const schnuppe = erzeugeSternschnuppe();
    if (schnuppe) sternschnuppen.push(schnuppe);
  }
  
  // Existierende aktualisieren und entfernen
  for (let i = sternschnuppen.length - 1; i >= 0; i--) {
    const s = sternschnuppen[i];
    const alter = jetzt - s.startZeit;
    
    if (alter > s.dauer) {
      // Entfernen
      if (s.mesh.parent) s.mesh.parent.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      sternschnuppen.splice(i, 1);
    } else {
      // Fortschritt 0-1
      const fortschritt = alter / s.dauer;
      
      // Trail per Material-Opacity ausblenden (einfacher, ohne Custom-Shader)
      const fortschritt = alter / s.dauer;
      s.mesh.material.opacity = 1 - fortschritt;
      // Zusätzlich: Linie "wachsen" lassen durch Skalierung der Geometrie
      const geo = s.mesh.geometry;
      const posAttr = geo.getAttribute('position');
      const anzahl = posAttr.count;
      const sichtbareAnzahl = Math.max(2, Math.floor(anzahl * fortschritt));
      // Zeichnungsbereich begrenzen: nur erste sichtbareAnzahl Vertices nutzen
      geo.setDrawRange(0, sichtbareAnzahl);
    }
  }
}