// Fifos Himmelsmodul - Hier entstehen die Sterne (Instanced für Performance)
// und die Sternbild-Linien (Verbindungslisten auf Stern-Indizes)

let _sternPositionen = null; // Interner Speicher für Sternpositionen (Vector3[])
let _sternMesh = null;       // Referenz auf das InstancedMesh für Raycasting
let _sternbilderDaten = null; // Speichern der Sternbild-Definitionen für Zuordnung Stern -> Sternbild

let _sternMeshRef = null;
let _sternPositionenRef = null;
let _sternbildZuSternRef = null;
let _highlightAnimFrame = null;
let _highlightZeit = 0;
let _originalFarben = null;

export function initialisiereHimmel(szene) {
    // Sehr dezentes Umgebungslicht, damit Sterne nicht ausbrennen
    const licht = new THREE.AmbientLight(0xffffff, 0.25);
    szene.add(licht);
    
    // Die Szene bekommt eine sichtbare Nachtblau-Farbe (nicht zu dunkel)
    szene.background = new THREE.Color(0x1a1a3a);
}

export function setzeSternMeshRef(mesh, positionen, sternbildZuSternFn) {
  _sternMeshRef = mesh;
  _sternPositionenRef = positionen;
  _sternbildZuSternRef = sternbildZuSternFn;
  
  // Original-Farben speichern für Reset
  if (mesh && mesh.geometry && mesh.geometry.attributes.color) {
    const colors = mesh.geometry.attributes.color;
    _originalFarben = new Float32Array(colors.array.length);
    _originalFarben.set(colors.array);
  }
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMeshRef || !_sternPositionenRef || !_sternbildZuSternRef) return;
  
  const geometry = _sternMeshRef.geometry;
  const colors = geometry.attributes.color;
  const instanceCount = _sternMeshRef.count;
  
  // Erst alle auf Basis-Farbe zurücksetzen
  if (_originalFarben) {
    colors.array.set(_originalFarben);
  }
  
  if (!sternbilder || sternbilder.length === 0) {
    colors.needsUpdate = true;
    return;
  }
  
  // Indizes der Sterne sammeln, die zu den gefilterten Sternbildern gehören
  const highlightIndices = new Set();
  for (const sb of sternbilder) {
    if (sb.indices) {
      for (const pair of sb.indices) {
        highlightIndices.add(pair[0]);
        highlightIndices.add(pair[1]);
      }
    }
  }
  
  // Highlight-Farbe anwenden (warmes Gold)
  const highlightColor = new THREE.Color(0xffcc66);
  const baseColor = new THREE.Color(0xffffff);
  
  for (let i = 0; i < instanceCount; i++) {
    if (highlightIndices.has(i)) {
      colors.setXYZ(i, highlightColor.r, highlightColor.g, highlightColor.b);
    }
  }
  
  colors.needsUpdate = true;
  
  // Pulsier-Animation starten
  starteHighlightAnimation(sternbilder);
}

function starteHighlightAnimation(sternbilder) {
  if (_highlightAnimFrame) cancelAnimationFrame(_highlightAnimFrame);
  _highlightZeit = 0;
  
  const highlightIndices = new Set();
  for (const sb of sternbilder) {
    if (sb.indices) {
      for (const pair of sb.indices) {
        highlightIndices.add(pair[0]);
        highlightIndices.add(pair[1]);
      }
    }
  }
  
  function animate() {
    _highlightZeit += 0.05;
    const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2);
    
    if (!_sternMeshRef || !_sternMeshRef.geometry) return;
    const colors = _sternMeshRef.geometry.attributes.color;
    
    for (const idx of highlightIndices) {
      const baseIdx = idx * 3;
      // Pulsieren zwischen Gold und hellerem Gold
      const r = 1.0;
      const g = 0.8 * pulse + 0.2;
      const b = 0.0;
      colors.array[baseIdx] = r;
      colors.array[baseIdx + 1] = g;
      colors.array[baseIdx + 2] = b;
    }
    colors.needsUpdate = true;
    _highlightAnimFrame = requestAnimationFrame(animate);
  }
  animate();
}

export function stoppeHighlightAnimation() {
  if (_highlightAnimFrame) {
    cancelAnimationFrame(_highlightAnimFrame);
    _highlightAnimFrame = null;
  }
  // Farben zurücksetzen
  if (_sternMeshRef && _sternMeshRef.geometry && _originalFarben) {
    _sternMeshRef.geometry.attributes.color.array.set(_originalFarben);
    _sternMeshRef.geometry.attributes.color.needsUpdate = true;
  }
}

export function erzeugeSternenfeld(szene, anzahl) {
    // Eine gemeinsame Geometrie für alle Sterne
    const sternGeo = new THREE.SphereGeometry(0.5, 8, 8);
    
    // Material mit Vertex-Farben für per-Instanz-Farbe
    const sternMat = new THREE.MeshBasicMaterial({ 
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false
    });
    
    // InstancedMesh: ein Draw-Call für alle Sterne
    const sternMesh = new THREE.InstancedMesh(sternGeo, sternMat, anzahl);
    sternMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Wichtig für Raycasting auf InstancedMesh
    sternMesh.count = anzahl;
    sternMesh.frustumCulled = false;
    
    // Farb-Array für Instanzen (RGB pro Stern)
    const farbArray = new Float32Array(anzahl * 3);
    const farbPalette = [
        new THREE.Color(0xffffff), // Weiß
        new THREE.Color(0xfffaee), // Gelblich
        new THREE.Color(0xdaeef2), // Bläulich
        new THREE.Color(0xffd1a1)  // Orange
    ];
    
    // Positionen speichern für spätere Sternbild-Linien
    _sternPositionen = new Array(anzahl);
    
    const dummy = new THREE.Object3D();
    
    for (let i = 0; i < anzahl; i++) {
        // Position auf Himmelskugel (Radius 20-50, näher für bessere Sichtbarkeit)
        const radius = 20 + Math.random() * 30;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);
        
        dummy.position.set(x, y, z);
        
        // Feine Sternpunkte statt großer Klumpen
        const skale = 0.3 + Math.random() * 0.7;
        dummy.scale.set(skale, skale, skale);
        
        dummy.updateMatrix();
        sternMesh.setMatrixAt(i, dummy.matrix);
        
        // Position merken (für Sternbild-Linien)
        _sternPositionen[i] = new THREE.Vector3(x, y, z);
        
        // Farbe zuweisen
        const farbe = farbPalette[Math.floor(Math.random() * farbPalette.length)];
        farbArray[i * 3] = farbe.r;
        farbArray[i * 3 + 1] = farbe.g;
        farbArray[i * 3 + 2] = farbe.b;
    }
    
    // InstancedBufferAttribute für Farben (muss 'color' heißen für vertexColors)
    sternGeo.setAttribute('color', new THREE.InstancedBufferAttribute(farbArray, 3));
    
    szene.add(sternMesh);
    _sternMesh = sternMesh;
    
    // Referenz zurückgeben für spätere Interaktion (Raycasting etc.)
    return sternMesh;
}

/**
 * Gibt die gespeicherten Sternpositionen zurück (für Sternbild-Linien, Raycasting, etc.)
 * @returns {THREE.Vector3[]} Array der Sternpositionen
 */
export function gibSternPositionen() {
    return _sternPositionen;
}

/**
 * Gibt das InstancedMesh der Sterne zurück (für Raycasting)
 * @returns {THREE.InstancedMesh}
 */
export function gibSternMesh() {
    return _sternMesh;
}

/**
 * Speichert die Sternbild-Daten für spätere Zuordnung (Stern-Index -> Sternbild)
 * @param {Object[]} sternbilder - Array von Sternbild-Definitionen
 */
export function setzeSternbilderDaten(sternbilder) {
    _sternbilderDaten = sternbilder;
}

/**
 * Findet das Sternbild, zu dem ein gegebener Stern-Index gehört.
 * @param {number} sternIndex - Index des Sterns
 * @returns {Object|null} Sternbild-Definition oder null
 */
export function findeSternbildZuStern(sternIndex) {
    if (!_sternbilderDaten) return null;
    for (const sb of _sternbilderDaten) {
        for (const paar of sb.indices) {
            if (paar[0] === sternIndex || paar[1] === sternIndex) {
                return sb;
            }
        }
    }
    return null;
}

/**
 * Rotiert ein Objekt (Gruppe oder Mesh) um die Y-Achse.
 * @param {THREE.Object3D} objekt 
 * @param {number} rotation 
 */
export function rotiereHimmel(objekt, rotation) {
    if (objekt) {
        objekt.rotation.y = rotation;
    }
}

/**
 * Berechnet das Zentrum eines Sternbilds aus seinen Stern-Indizes.
 * @param {Object} sternbild - Sternbild-Definition mit indices
 * @returns {THREE.Vector3} Zentrumsposition
 */
export function berechneSternbildZentrum(sternbild) {
    const zentrum = new THREE.Vector3();
    let anzahl = 0;
    const geseheneIndizes = new Set();
    
    for (const paar of sternbild.indices) {
        for (const idx of paar) {
            if (!geseheneIndizes.has(idx) && _sternPositionen[idx]) {
                zentrum.add(_sternPositionen[idx]);
                geseheneIndizes.add(idx);
                anzahl++;
            }
        }
    }
    
    if (anzahl > 0) {
        zentrum.divideScalar(anzahl);
    }
    return zentrum;
}

/**
 * Erzeugt Sternbild-Linien als LineSegments zwischen vorgegebenen Stern-Indizes.
 * @param {THREE.Scene} szene - Die Three.js-Szene
 * @param {Object[]} sternbilder - Array von Sternbild-Definitionen: { name, indices, farbe }
 * @returns {THREE.Group} Gruppe mit allen Sternbild-Linien
 */
export function erzeugeSternbilder(szene, sternbilder) {
    const gruppe = new THREE.Group();
    
    // Daten speichern für spätere Zuordnung
    setzeSternbilderDaten(sternbilder);
    
    sternbilder.forEach(sb => {
        // Linien-Material für dieses Sternbild
        const linienMat = new THREE.LineBasicMaterial({ 
            color: sb.farbe || 0x88aaff, 
            transparent: true, 
            opacity: 0.7,
            linewidth: 2 // Hinweis: linewidth wird von WebGLRenderer oft ignoriert (außer ANGLE)
        });
        
        // Punkte für LineSegments sammeln (je 2 Punkte = 1 Segment)
        const punkte = [];
        
        sb.indices.forEach(paar => {
            const i = paar[0];
            const j = paar[1];
            if (_sternPositionen[i] && _sternPositionen[j]) {
                punkte.push(_sternPositionen[i].clone());
                punkte.push(_sternPositionen[j].clone());
            }
        });
        
        if (punkte.length > 0) {
            const geo = new THREE.BufferGeometry().setFromPoints(punkte);
            const linien = new THREE.LineSegments(geo, linienMat);
            linien.userData = { sternbildName: sb.name };
            gruppe.add(linien);
        }
    });
    
    szene.add(gruppe);
    return gruppe;
}