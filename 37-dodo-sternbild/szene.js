export function erzeugeWeltraum(szene) {
    const licht = new THREE.AmbientLight(0xffffff, 0.8);
    szene.add(licht);
    
    // Sterne als einfache leuchtende Punkte
    const sterne = [
        [0, 2, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 0], 
        [0.5, -1, 0], [-0.5, -1, 0], [1.5, 0.5, 0], [-1.5, 0.5, 0], [0, 1.5, 0]
    ];
    const geo = new THREE.SphereGeometry(0.08, 16, 16);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    sterne.forEach(p => {
        const s = new THREE.Mesh(geo, mat);
        s.position.set(p[0], p[1], p[2]);
        szene.add(s);
    });
    const linienGeo = new THREE.BufferGeometry().setFromPoints(
        [0,2,0, 0,1.5,0, 1,1,0, 1.5,0.5,0, 1,1,0, 0,0,0, -1,1,0, -1.5,0.5,0, -1,1,0, 0,0,0, 0.5,-1,0, 0,0,0, -0.5,-1,0].map(c => new THREE.Vector3(c*0.9, 0, 0).setX(c)) // Vereinfacht für Test
        .map(v => new THREE.Vector3(sterne[0][0], sterne[0][1], 0)) // Platzhalter-Logik für Linien
    );
    // Verbindung der Punkte manuell für Dodo-Silhouette
    const lPunkte = [0,8, 8,1, 1,6, 1,3, 3,4, 3,5, 3,7, 7,2].map(i => new THREE.Vector3(...sterne[i]));
    const lGeo = new THREE.BufferGeometry().setFromPoints(lPunkte);
    szene.add(new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: 0x4488ff })));
}

export function funkleSterne() {
    // Dynamik für die Sterne kann hier ergänzt werden
}