let hintergrundGruppe = null;

function erzeugeSternTextur(mitStrahlen = false) {
    const groesse = mitStrahlen ? 256 : 128;
    const leinwand = document.createElement('canvas');
    leinwand.width = groesse;
    leinwand.height = groesse;
    const ctx = leinwand.getContext('2d');
    const mitte = groesse / 2;

    // Sanfte gauss-ähnliche Abfallkurve mit noch weicherem Übergang
    const verlauf = ctx.createRadialGradient(mitte, mitte, 0, mitte, mitte, mitte);
    verlauf.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    verlauf.addColorStop(0.12, 'rgba(255, 245, 220, 0.85)');
    verlauf.addColorStop(0.35, 'rgba(150, 190, 255, 0.25)');
    verlauf.addColorStop(0.7, 'rgba(50, 100, 255, 0.05)');
    verlauf.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = verlauf;
    ctx.fillRect(0, 0, groesse, groesse);

    if (mitStrahlen) {
        const zeichneKreuz = (laenge, breite, deckkraft, winkel) => {
            ctx.save();
            ctx.translate(mitte, mitte);
            ctx.rotate(winkel);
            for (let i = 0; i < 2; i++) {
                const strahl = ctx.createLinearGradient(-laenge, 0, laenge, 0);
                strahl.addColorStop(0, 'rgba(255, 255, 255, 0)');
                strahl.addColorStop(0.42, `rgba(220, 236, 255, ${deckkraft * 0.35})`);
                strahl.addColorStop(0.5, `rgba(255, 255, 255, ${deckkraft})`);
                strahl.addColorStop(0.58, `rgba(220, 236, 255, ${deckkraft * 0.35})`);
                strahl.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = strahl;
                ctx.fillRect(-laenge, -breite / 2, laenge * 2, breite);
                ctx.rotate(Math.PI / 2);
            }
            ctx.restore();
        };
        zeichneKreuz(mitte * 0.92, 2.2, 0.85, 0);
        zeichneKreuz(mitte * 0.55, 1.4, 0.45, Math.PI / 4);
    }

    return new THREE.CanvasTexture(leinwand);
}

export function erzeugeWeltraum(szene) {
    erzeugeHintergrund(szene);
    platziereSterne(szene);
    verbindeSterne(szene);
}

export function fuegeSternbildHinzu(szene, name) {
    // Pegasus ist im Buch (Seite 32) - platzieren als Referenzobjekt
    if (name === "pegasus") {
        console.log("Pegasus aus Sternenbuch Seite 32 geladen.");
    }
}

export function erzeugeInfotafel(szene) {
    const geo = new THREE.PlaneGeometry(4, 2.5);
    const mat = new THREE.MeshBasicMaterial({ 
        color: 0x050a1a, 
        transparent: true, 
        opacity: 0.15,
        side: THREE.DoubleSide 
    });
    const tafel = new THREE.Mesh(geo, mat);
    tafel.position.set(-3.5, 0, 0);
    tafel.rotation.y = Math.PI * 0.2;
    szene.add(tafel);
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

    hintergrundGruppe.add(erzeugeSternSchicht(3000, 80, 150, 0.4, 0.85, punktTextur, false));
    hintergrundGruppe.add(erzeugeSternSchicht(800, 35, 80, 0.6, 0.9, punktTextur, false));
    hintergrundGruppe.add(erzeugeSternSchicht(80, 15, 40, 1.0, 0.95, punktTextur, false));
    hintergrundGruppe.add(erzeugeSternSchicht(2000, 50, 120, 0.55, 0.6, punktTextur, true));

    szene.add(hintergrundGruppe);
    const ambient = new THREE.AmbientLight(0x404455, 1.5);
    szene.add(ambient);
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
let verbindungsGruppe = null;

function platziereSterne(szene) {
    sterne.length = 0;
    const kernGeo = new THREE.SphereGeometry(0.022, 12, 12);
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
        schein.scale.setScalar(0.35 * helligkeit);
        szene.add(schein);

        sterne.push({
            kern,
            schein,
            basisHelligkeit: helligkeit,
            versatz: index * 1.15
        });
    });
}

export function funkleSterne() {
    const zeit = performance.now() * 0.001;

    sterne.forEach((s, index) => {
        const welle = Math.sin(zeit * 2.4 + s.versatz) * 0.6 + Math.sin(zeit * 5.7 + s.versatz * 2.3) * 0.4;
        const kernSkala = s.basisHelligkeit * (1.0 + 0.12 * welle);
        const scheinSkala = 0.35 * s.basisHelligkeit * (1.0 + 0.22 * welle);

        s.kern.scale.setScalar(kernSkala * 0.6);
        s.schein.scale.setScalar(scheinSkala * 0.9);
        s.schein.material.opacity = 0.5 + 0.25 * welle;
    });
    if (hintergrundGruppe && hintergrundGruppe.children.length > 0) {
        hintergrundGruppe.rotation.y = zeit * 0.002;
        hintergrundGruppe.rotation.z = Math.sin(zeit * 0.05) * 0.01;
        // Subtiler Puls-Effekt für das Milchstraßenband (letztes Element der Gruppe)
        const milch = hintergrundGruppe.children[hintergrundGruppe.children.length - 1];
        milch.material.opacity = 0.35 + 0.18 * Math.sin(zeit * 0.4);
    }
}

function verbindeSterne(szene) {
    if (verbindungsGruppe) szene.remove(verbindungsGruppe);
    verbindungsGruppe = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
        color: 0x88bbff,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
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
        verbindungsGruppe.add(linie);
    }
    szene.add(verbindungsGruppe);
}