let hintergrundGruppe = null;

function erzeugeSternTextur(mitStrahlen = false) {
    const groesse = 128;
    const leinwand = document.createElement('canvas');
    leinwand.width = groesse;
    leinwand.height = groesse;
    const ctx = leinwand.getContext('2d');
    const mitte = groesse / 2;

    // Steiler Abfall: kleiner, scharfer Kern und weiche Korona ohne Pixelklumpen
    const verlauf = ctx.createRadialGradient(mitte, mitte, 0, mitte, mitte, mitte);
    verlauf.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    verlauf.addColorStop(0.1, 'rgba(255, 250, 235, 0.95)');
    verlauf.addColorStop(0.25, 'rgba(210, 228, 255, 0.35)');
    verlauf.addColorStop(0.55, 'rgba(140, 180, 255, 0.06)');
    verlauf.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = verlauf;
    ctx.fillRect(0, 0, groesse, groesse);

    if (mitStrahlen) {
        ctx.save();
        ctx.translate(mitte, mitte);
        for (let i = 0; i < 2; i++) {
            const strahl = ctx.createLinearGradient(-mitte * 0.85, 0, mitte * 0.85, 0);
            strahl.addColorStop(0, 'rgba(255, 255, 255, 0)');
            strahl.addColorStop(0.45, 'rgba(255, 250, 235, 0.25)');
            strahl.addColorStop(0.5, 'rgba(255, 255, 255, 0.7)');
            strahl.addColorStop(0.55, 'rgba(255, 250, 235, 0.25)');
            strahl.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = strahl;
            ctx.fillRect(-mitte * 0.85, -1.2, groesse * 0.85, 2.4);
            ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
    }

    return new THREE.CanvasTexture(leinwand);
}

export function erzeugeWeltraum(szene) {
    erzeugeHintergrund(szene);
    platziereSterne(szene);
    verbindeSterne(szene);
}

function erzeugeSternSchicht(anzahl, minRadius, maxRadius, punktGroesse, deckkraft, textur, milchstrasse = false) {
    const geo = new THREE.BufferGeometry();
    const pos = [];
    const farben = [];
    const palette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0xcce2ff),
        new THREE.Color(0xffe8c2),
        new THREE.Color(0x9ec4ff),
        new THREE.Color(0xffd2a6)
    ];

    for (let i = 0; i < anzahl; i++) {
        let x, y, z;
        const r = minRadius + Math.random() * (maxRadius - minRadius);
        const theta = Math.random() * Math.PI * 2;

        if (milchstrasse) {
            // Leicht gekipptes Band für die Milchstraße
            const streuung = (Math.random() + Math.random() - 1) * 0.22;
            const phi = Math.PI / 2 + streuung;
            const bx = r * Math.sin(phi) * Math.cos(theta);
            const by = r * Math.cos(phi);
            const bz = r * Math.sin(phi) * Math.sin(theta);
            x = bx;
            y = by * 0.78 - bz * 0.62;
            z = by * 0.62 + bz * 0.78;
        } else {
            const u = Math.random() * 2 - 1;
            const s = Math.sqrt(1 - u * u);
            x = r * s * Math.cos(theta);
            y = r * u;
            z = r * s * Math.sin(theta);
        }

        pos.push(x, y, z);
        const c = milchstrasse
            ? new THREE.Color().setHSL(0.6 + Math.random() * 0.08, 0.45, 0.55 + Math.random() * 0.25)
            : palette[Math.floor(Math.random() * palette.length)];
        farben.push(c.r, c.g, c.b);
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3));

    const mat = new THREE.PointsMaterial({
        size: punktGroesse,
        map: textur,
        vertexColors: true,
        transparent: true,
        opacity: deckkraft,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    return new THREE.Points(geo, mat);
}

function erzeugeHintergrund(szene) {
    hintergrundGruppe = new THREE.Group();
    const punktTextur = erzeugeSternTextur(false);

    // Tausende feine Hintergrundsterne in tiefer Kugelschale
    hintergrundGruppe.add(erzeugeSternSchicht(2200, 28, 120, 0.42, 0.85, punktTextur, false));
    // Nähere, etwas hellere Sterne für spürbare Parallax-Tiefe
    hintergrundGruppe.add(erzeugeSternSchicht(420, 18, 70, 0.75, 0.9, punktTextur, false));
    // Zartes Milchstraßenband quer über den Nachthimmel
    hintergrundGruppe.add(erzeugeSternSchicht(1400, 45, 110, 0.55, 0.38, punktTextur, true));

    szene.add(hintergrundGruppe);
}

// Feste 3D-Koordinaten für die Dodo-Silhouette: Schnabel, Kopf, Hals, Rücken, Schwanz, Bauch, Fuß1, Fuß2, Flügel
const DODO_PUNKTE = [
    [-2.2, 1.9, 0.3], [-1.3, 2.1, 0.1], [-0.8, 1.0, -0.2], [0.4, 1.2, 0.2],
    [1.8, 1.6, -0.3], [0.1, -0.2, 0.1], [-0.5, -1.3, 0.3], [0.7, -1.3, -0.2],
    [0.9, 0.5, 0.2]
];
const STERN_HELLIGKEIT = [0.85, 1.2, 0.9, 1.15, 1.0, 1.25, 0.85, 0.85, 0.95];
const STERN_FARBEN = [0xffe7b3, 0xfff3d1, 0xd8e8ff, 0xffe2a8, 0xe0ecff, 0xfff0c4, 0xd8e8ff, 0xffe7b3, 0xcce2ff];

const sterne = [];

function platziereSterne(szene) {
    sterne.length = 0;
    const kernGeo = new THREE.SphereGeometry(0.028, 12, 12);
    const koronaTextur = erzeugeSternTextur(true);

    DODO_PUNKTE.forEach((p, index) => {
        const helligkeit = STERN_HELLIGKEIT[index];
        const kernMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
        const kern = new THREE.Mesh(kernGeo, kernMat);
        kern.position.set(...p);
        kern.scale.setScalar(helligkeit);
        szene.add(kern);

        const scheinMat = new THREE.SpriteMaterial({
            map: koronaTextur,
            color: STERN_FARBEN[index],
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const schein = new THREE.Sprite(scheinMat);
        schein.position.set(...p);
        schein.scale.setScalar(0.38 * helligkeit);
        szene.add(schein);

        sterne.push({
            kern,
            schein,
            basisHelligkeit: helligkeit,
            versatz: index * 0.9
        });
    });
}

const raycaster = new THREE.Raycaster();
const maus = new THREE.Vector2();
window.addEventListener('mousemove', (e) => {
    maus.x = (e.clientX / window.innerWidth) * 2 - 1;
    maus.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

export function funkleSterne(kamera) {
    const zeit = performance.now() * 0.001;
    raycaster.setFromCamera(maus, kamera);
    const intersects = raycaster.intersectObjects(sterne.map(s => s.kern));

    sterne.forEach(s => {
        const istHover = intersects.some(i => i.object === s.kern);
        const welle = Math.sin(zeit * 2.2 + s.versatz);
        const zielSkala = s.basisHelligkeit * (1.0 + 0.08 * welle) * (istHover ? 1.8 : 1.0);
        
        s.kern.scale.setScalar(zielSkala);
        s.schein.scale.setScalar(0.38 * zielSkala * (1.0 + 0.15 * welle));
        s.schein.material.opacity = 0.72 + 0.18 * welle;
    });
    if (hintergrundGruppe) {
        hintergrundGruppe.rotation.y = zeit * 0.006;
    }
}

function verbindeSterne(szene) {
    const mat = new THREE.MeshBasicMaterial({
        color: 0x84bcff,
        transparent: true,
        opacity: 0.55
    });

    // Indizes verbinden: Schnabel-Kopf-Hals-Rücken-Schwanz-Bauch-Hals, Bauch-Füße, Rücken-Flügel-Bauch
    const verbindungen = [0,1, 1,2, 2,3, 3,4, 4,5, 5,2, 5,6, 5,7, 3,8, 8,5];
    const oben = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < verbindungen.length; i += 2) {
        const start = new THREE.Vector3(...DODO_PUNKTE[verbindungen[i]]);
        const ende = new THREE.Vector3(...DODO_PUNKTE[verbindungen[i + 1]]);
        const richtung = new THREE.Vector3().subVectors(ende, start);
        const laenge = richtung.length();

        const geo = new THREE.CylinderGeometry(0.01, 0.01, laenge, 8);
        const linie = new THREE.Mesh(geo, mat);
        linie.position.copy(start).addScaledVector(richtung, 0.5);
        linie.quaternion.setFromUnitVectors(oben, richtung.normalize());
        szene.add(linie);
    }
}