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
    const geo = new THREE.SphereGeometry(0.2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const punkte = [[0, 2, 0], [-1, 1, 0], [1, 1, 0], [-0.5, -1, 0], [0.5, -1, 0]];
    punkte.forEach(p => {
        const stern = new THREE.Mesh(geo, mat);
        stern.position.set(...p);
        szene.add(stern);
    });
}

function verbindeSterne(szene) {
    // Linien werden im nächsten Schritt hinzugefügt
}