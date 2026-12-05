export function erzeugeWeltraum(szene) {
    // Ein sehr dunkles Blau für die Tiefe des Alls
    const licht = new THREE.DirectionalLight(0xffffff, 1);
    licht.position.set(5, 10, 7);
    szene.add(licht);
    szene.add(new THREE.AmbientLight(0x404040));

    platziereSterne(szene);
    verbindeSterne(szene);
}

// Feste 3D-Koordinaten für die Dodo-Silhouette: Schnabel, Kopf, Hals, Rücken, Schwanz, Bauch, Fuß1, Fuß2
const DODO_PUNKTE = [
    [-2.2, 1.9, 0.3], [-1.3, 2.1, 0.1], [-0.8, 1.0, -0.2], [0.4, 1.2, 0.2],
    [1.8, 1.6, -0.3], [0.1, -0.2, 0.1], [-0.5, -1.3, 0.3], [0.7, -1.3, -0.2]
];

function platziereSterne(szene) {
    const geo = new THREE.SphereGeometry(0.2, 16, 16);
    const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffdf80,
        emissiveIntensity: 1.5
    });
    
    DODO_PUNKTE.forEach(p => {
        const stern = new THREE.Mesh(geo, mat);
        stern.position.set(...p);
        szene.add(stern);
    });
}

function verbindeSterne(szene) {
    const mat = new THREE.LineBasicMaterial({ 
        color: 0x88aaff, 
        transparent: true, 
        opacity: 0.4 
    });
    
    const pfad = [];
    // Indizes verbinden: Schnabel-Kopf-Hals-Rücken-Schwanz-Bauch-Hals, dann Bauch-Füße
    const verbindungen = [0,1, 1,2, 2,3, 3,4, 4,5, 5,2, 5,6, 5,7];
    
    verbindungen.forEach(index => {
        pfad.push(new THREE.Vector3(...DODO_PUNKTE[index]));
    });

    const geo = new THREE.BufferGeometry().setFromPoints(pfad);
    const linien = new THREE.LineSegments(geo, mat);
    szene.add(linien);
}