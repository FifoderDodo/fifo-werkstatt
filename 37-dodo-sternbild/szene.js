export function erzeugeWeltraum(szene) {
    // Ein sehr dunkles Blau für die Tiefe des Alls
    const licht = new THREE.DirectionalLight(0xffffff, 1);
    licht.position.set(5, 10, 7);
    szene.add(licht);
    szene.add(new THREE.AmbientLight(0x404040));

    platziereSterne(szene);
    verbindeSterne(szene);
}

function platziereSterne(szene) {
    const geo = new THREE.SphereGeometry(0.2, 16, 16);
    const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffdf80,
        emissiveIntensity: 1.5
    });
    // Feste 3D-Koordinaten für die Dodo-Silhouette: Schnabel, Kopf, Hals, Rücken, Schwanz, Bauch, Füße
    const punkte = [
        [-2.2, 1.9, 0.3],
        [-1.3, 2.1, 0.1],
        [-0.8, 1.0, -0.2],
        [0.4, 1.2, 0.2],
        [1.8, 1.6, -0.3],
        [0.1, -0.2, 0.1],
        [-0.5, -1.3, 0.3],
        [0.7, -1.3, -0.2]
    ];
    punkte.forEach(p => {
        const stern = new THREE.Mesh(geo, mat);
        stern.position.set(...p);
        szene.add(stern);
    });
}

function verbindeSterne(szene) {
    console.log("kommt noch: verbindeSterne");
}