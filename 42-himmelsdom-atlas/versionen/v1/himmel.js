// Fifos Himmelsmodul - Hier entstehen die Sterne (Instanced für Performance)
export function initialisiereHimmel(szene) {
    // Stärkeres Umgebungslicht, damit Sterne und Objekte gut sichtbar sind
    const licht = new THREE.AmbientLight(0xffffff, 1.2);
    szene.add(licht);
    
    // Die Szene bekommt eine sichtbare Nachtblau-Farbe (nicht zu dunkel)
    szene.background = new THREE.Color(0x1a1a3a);
}

export function erzeugeSternenfeld(szene, anzahl) {
    // Eine gemeinsame Geometrie für alle Sterne
    const sternGeo = new THREE.SphereGeometry(0.5, 8, 8);
    
    // Material mit Vertex-Farben für per-Instanz-Farbe
    const sternMat = new THREE.MeshBasicMaterial({ 
        vertexColors: true,
        transparent: true,
        opacity: 0.95
    });
    
    // InstancedMesh: ein Draw-Call für alle Sterne
    const sternMesh = new THREE.InstancedMesh(sternGeo, sternMat, anzahl);
    sternMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); // selten geändert, aber erlaubt Updates
    
    // Farb-Array für Instanzen (RGB pro Stern)
    const farbArray = new Float32Array(anzahl * 3);
    const farbPalette = [
        new THREE.Color(0xffffff), // Weiß
        new THREE.Color(0xfffaee), // Gelblich
        new THREE.Color(0xdaeef2), // Bläulich
        new THREE.Color(0xffd1a1)  // Orange
    ];
    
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
        
        // Zufällige Skalierung (3.0 - 7.0) für besser sichtbare Sterne
        const skale = 3.0 + Math.random() * 4.0;
        dummy.scale.set(skale, skale, skale);
        
        dummy.updateMatrix();
        sternMesh.setMatrixAt(i, dummy.matrix);
        
        // Farbe zuweisen
        const farbe = farbPalette[Math.floor(Math.random() * farbPalette.length)];
        farbArray[i * 3] = farbe.r;
        farbArray[i * 3 + 1] = farbe.g;
        farbArray[i * 3 + 2] = farbe.b;
    }
    
    // InstancedBufferAttribute für Farben (muss 'color' heißen für vertexColors)
    sternGeo.setAttribute('color', new THREE.InstancedBufferAttribute(farbArray, 3));
    
    szene.add(sternMesh);
    
    // Referenz zurückgeben für spätere Interaktion (Raycasting etc.)
    return sternMesh;
}