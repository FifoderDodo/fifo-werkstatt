export function erzeugeWeltraum(szene) {
    // Ein sehr dunkles Blau für die Tiefe des Alls
    const licht = new THREE.DirectionalLight(0xffffff, 1);
    licht.position.set(5, 10, 7);
    szene.add(licht);
    szene.add(new THREE.AmbientLight(0x404040));

    erzeugeHintergrund(szene);
    platziereSterne(szene);
    verbindeSterne(szene);
}

function erzeugeHintergrund(szene) {
    const geo = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 0; i < 600; i++) {
        pos.push((Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.5 });
    szene.add(new THREE.Points(geo, mat));
}

// Feste 3D-Koordinaten für die Dodo-Silhouette: Schnabel, Kopf, Hals, Rücken, Schwanz, Bauch, Fuß1, Fuß2
const DODO_PUNKTE = [
    [-2.2, 1.9, 0.3], [-1.3, 2.1, 0.1], [-0.8, 1.0, -0.2], [0.4, 1.2, 0.2],
    [1.8, 1.6, -0.3], [0.1, -0.2, 0.1], [-0.5, -1.3, 0.3], [0.7, -1.3, -0.2]
];

const sterne = [];

function platziereSterne(szene) {
    sterne.length = 0;
    const geo = new THREE.SphereGeometry(0.2, 16, 16);
    
    DODO_PUNKTE.forEach((p, index) => {
        const mat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffdf80,
            emissiveIntensity: 1.5
        });
        const stern = new THREE.Mesh(geo, mat);
        stern.position.set(...p);
        stern.userData.versatz = index * 0.9;
        szene.add(stern);
        sterne.push(stern);
    });
}

export function funkleSterne() {
    const zeit = performance.now() * 0.001;
    sterne.forEach(stern => {
        const welle = Math.sin(zeit * 2.2 + stern.userData.versatz);
        stern.material.emissiveIntensity = 1.5 + 0.5 * welle;
        stern.scale.setScalar(1.0 + 0.12 * welle);
    });
}

function verbindeSterne(szene) {
    const mat = new THREE.LineBasicMaterial({ 
        color: 0x88aaff, 
        transparent: true, 
        opacity: 0.7 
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