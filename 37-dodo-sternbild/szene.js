// Sternbild-Klasse und Weltraum-Szene für das Dodo-Sternbild (steht im Winter am Nachthimmel)

let dodoSternbild = null;
let hintergrundSterne = null;
let dodoEi = null;

function erzeugePunktTextur(mitStrahlen = false) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const c = 32;

    const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.22, "rgba(215, 232, 255, 0.75)");
    grad.addColorStop(0.55, "rgba(120, 170, 255, 0.18)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    if (mitStrahlen) {
        ctx.strokeStyle = "rgba(235, 245, 255, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(c, 6);
        ctx.lineTo(c, 58);
        ctx.moveTo(6, c);
        ctx.lineTo(58, c);
        ctx.stroke();
    }

    return new THREE.CanvasTexture(canvas);
}

class Sternbild {
    constructor(szene, sterneDaten, verbindungen) {
        this.gruppe = new THREE.Group();
        this.sterne = [];

        const kernGeo = new THREE.SphereGeometry(0.045, 14, 14);
        const koronaTextur = erzeugePunktTextur(true);

        sterneDaten.forEach((daten, i) => {
            const [x, y, z] = daten.pos;
            const farbe = daten.farbe ?? 0xfff8eb;
            const groesse = daten.groesse ?? 1;

            const kernMat = new THREE.MeshBasicMaterial({ color: farbe });
            const kern = new THREE.Mesh(kernGeo, kernMat);
            kern.position.set(x, y, z);
            kern.scale.setScalar(groesse);
            this.gruppe.add(kern);

            const scheinMat = new THREE.SpriteMaterial({
                map: koronaTextur,
                color: farbe,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const schein = new THREE.Sprite(scheinMat);
            schein.position.set(x, y, z);
            const basisGroesse = 0.42 * groesse;
            schein.scale.set(basisGroesse, basisGroesse, 1);
            this.gruppe.add(schein);

            this.sterne.push({
                kern,
                schein,
                basisGroesse,
                phase: i * 1.37,
                tempo: 1.6 + (i % 4) * 0.45
            });
        });

        const linienPunkte = verbindungen.map(
            idx => new THREE.Vector3(...sterneDaten[idx].pos)
        );
        const linienGeo = new THREE.BufferGeometry().setFromPoints(linienPunkte);
        this.linienMat = new THREE.LineBasicMaterial({
            color: 0x88bbff,
            transparent: true,
            opacity: 0.45
        });
        this.gruppe.add(new THREE.LineSegments(linienGeo, this.linienMat));

        szene.add(this.gruppe);
    }

    funkle(zeit) {
        for (const s of this.sterne) {
            const welle = 0.5 + 0.5 * Math.sin(zeit * s.tempo + s.phase);
            s.schein.material.opacity = 0.5 + welle * 0.35;
            const skalierung = s.basisGroesse * (0.9 + welle * 0.2);
            s.schein.scale.set(skalierung, skalierung, 1);
            s.kern.scale.setScalar((s.basisGroesse / 0.42) * (0.95 + welle * 0.1));
        }
        this.linienMat.opacity = 0.4 + 0.05 * Math.sin(zeit * 0.5);
    }
}

function erzeugeSternenhimmel(szene) {
    const anzahl = 1000;
    const geo = new THREE.SphereGeometry(0.12, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
    hintergrundSterne = new THREE.InstancedMesh(geo, mat, anzahl);

    const dummy = new THREE.Object3D();
    const palette = [0xeaf2ff, 0xfff4dc, 0xbcd6ff, 0xffdfc4];

    for (let i = 0; i < anzahl; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const r = 25 + Math.random() * 45;
        dummy.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
        const s = 0.2 + Math.random() * 0.5;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        hintergrundSterne.setMatrixAt(i, dummy.matrix);
        hintergrundSterne.setColorAt(i, new THREE.Color(palette[i % 4]));
    }
    szene.add(hintergrundSterne);
}

const DODO_STERNE = [
    { pos: [0, 2.0, 0.08], farbe: 0xfff8e6, groesse: 1.15 },
    { pos: [1.0, 1.0, -0.1], farbe: 0xe6f0ff, groesse: 1.0 },
    { pos: [-1.0, 1.0, 0.12], farbe: 0xfff4dc, groesse: 1.0 },
    { pos: [0, 0, 0], farbe: 0xffffff, groesse: 1.25 },
    { pos: [0.5, -1.0, 0.1], farbe: 0xdbe9ff, groesse: 0.95 },
    { pos: [-0.5, -1.0, -0.08], farbe: 0xfff2d6, groesse: 0.95 },
    { pos: [1.5, 0.5, 0.06], farbe: 0xcfe2ff, groesse: 0.9 },
    { pos: [-1.5, 0.5, -0.12], farbe: 0xffe8cc, groesse: 0.9 },
    { pos: [0, 1.5, 0.04], farbe: 0xfffaf0, groesse: 1.05 }
];

const DODO_LINIEN = [0, 8, 8, 1, 1, 6, 1, 3, 3, 4, 3, 5, 3, 7, 7, 2];

export function erzeugeWeltraum(szene) {
    const licht = new THREE.AmbientLight(0xffffff, 0.8);
    szene.add(licht);

    // Ein kleines Dodo-Ei in der Mitte
    const eiGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const eiMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 });
    dodoEi = new THREE.Mesh(eiGeo, eiMat);
    szene.add(dodoEi);

    erzeugeSternenhimmel(szene);
    dodoSternbild = new Sternbild(szene, DODO_STERNE, DODO_LINIEN);
}

export function funkleSterne() {
    const zeit = performance.now() * 0.001;
    if (dodoSternbild) {
        dodoSternbild.funkle(zeit);
    }
    if (hintergrundSterne) {
        hintergrundSterne.rotation.y = zeit * 0.008;
    }
    if (dodoEi) {
        const puls = 1 + Math.sin(zeit * 2) * 0.15;
        dodoEi.scale.setScalar(puls);
        dodoEi.material.opacity = 0.15 + Math.sin(zeit * 2) * 0.05;
    }
}