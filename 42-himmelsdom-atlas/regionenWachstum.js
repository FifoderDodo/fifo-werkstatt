// Organische Himmelsregionen (12 Sektoren) und animiertes Linien-Wachstum beim Fokussieren

export const ANZAHL_SEKTOREN = 12;

const SEKTOR_NAMEN = [
  "Nord-Krone I", "Nord-Krone II", "Nord-Krone III", "Nord-Krone IV",
  "Äquator-Band I", "Äquator-Band II", "Äquator-Band III", "Äquator-Band IV",
  "Süd-Krone I", "Süd-Krone II", "Süd-Krone III", "Süd-Krone IV"
];

let _sternbilderRef = null;
let _aktiveLinie = null;
let _versteckteOriginalLinie = null;
let _wachstum = null;

/**
 * Gruppiert alle Sternbilder in 12 räumliche Himmelssektoren und aktualisiert
 * sowohl die Sternpositionen als auch die InstancedMesh-Matrizen.
 */
export function gruppiereInHimmelssektoren(sternbilder, sternPositionen, sternMesh) {
  if (!sternbilder || !sternPositionen || sternPositionen.length === 0) return;
  _sternbilderRef = sternbilder;

  // Sternbilder gleichmäßig auf die 12 Sektoren verteilen
  const gruppen = Array.from({ length: ANZAHL_SEKTOREN }, () => []);
  sternbilder.forEach((sb, idx) => {
    const sektorIndex = idx % ANZAHL_SEKTOREN;
    sb.sektor = sektorIndex;
    sb.sektorName = SEKTOR_NAMEN[sektorIndex];
    gruppen[sektorIndex].push(sb);
  });

  // Kollisionen bei Stern-Indizes auflösen, damit keine Linien quer über den Himmel laufen
  const belegteSterne = new Set();
  const freieSterne = [];
  const anzahlSterne = sternPositionen.length;

  // Erst alle ursprünglich genutzten Indizes sammeln
  const direktGenutzt = new Set();
  sternbilder.forEach((sb) => {
    sb.indices.forEach(([a, b]) => {
      direktGenutzt.add(a);
      direktGenutzt.add(b);
    });
  });

  for (let i = 0; i < anzahlSterne; i++) {
    if (!direktGenutzt.has(i)) freieSterne.push(i);
  }

  let freierZeiger = 0;
  sternbilder.forEach((sb) => {
    const lokaleZuordnung = new Map();
    sb.indices = sb.indices.map(([a, b]) => {
      const neuA = waehleSternIndex(a, lokaleZuordnung, belegteSterne, freieSterne, () => freierZeiger++);
      const neuB = waehleSternIndex(b, lokaleZuordnung, belegteSterne, freieSterne, () => freierZeiger++);
      return [neuA, neuB];
    });
  });

  // 12 Sektor-Zentren auf der Himmelskugel (3 Höhenbänder × 4 Quadranten)
  const phiBaender = [0.24 * Math.PI, 0.50 * Math.PI, 0.76 * Math.PI];

  gruppen.forEach((sektorListe, sektorIndex) => {
    const band = Math.floor(sektorIndex / 4);
    const quadrant = sektorIndex % 4;
    const basisPhi = phiBaender[band];
    const versatz = (band % 2) * (Math.PI / 4);
    const basisTheta = quadrant * (Math.PI / 2) + versatz;

    sektorListe.forEach((sb, posImSektor) => {
      const anzahlImSektor = sektorListe.length;
      const kreisWinkel = (posImSektor / Math.max(1, anzahlImSektor)) * Math.PI * 2;
      const spreizung = anzahlImSektor > 1 ? 0.16 : 0;

      const sbTheta = basisTheta + Math.cos(kreisWinkel) * spreizung;
      const sbPhi = Math.max(0.18, Math.min(Math.PI - 0.18, basisPhi + Math.sin(kreisWinkel) * spreizung * 0.7));
      const basisRadius = 42 + (sektorIndex % 3) * 2.5 + (posImSektor % 2) * 1.0;

      // Eindeutige Sterne dieses Sternbilds sammeln
      const sternListe = [];
      const gesehen = new Set();
      sb.indices.forEach(([a, b]) => {
        if (!gesehen.has(a)) { gesehen.add(a); sternListe.push(a); }
        if (!gesehen.has(b)) { gesehen.add(b); sternListe.push(b); }
      });

      sternListe.forEach((sternIdx, k) => {
        const pos = sternPositionen[sternIdx];
        if (!pos) return;
        const radius = basisRadius + ((k % 3) - 1) * 0.6;

        // Organische Anordnung innerhalb des Sternbild-Clusters
        const winkel = (k / Math.max(1, sternListe.length)) * Math.PI * 2 + (sb.sektor * 0.37);
        const abstand = 0.042 + ((k % 3) * 0.018);
        const theta = sbTheta + Math.cos(winkel) * abstand;
        const phi = Math.max(0.12, Math.min(Math.PI - 0.12, sbPhi + Math.sin(winkel) * abstand * 0.8));

        pos.set(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta)
        );
      });
    });
  });

  // InstancedMesh-Matrizen an die neuen Sternpositionen anpassen
  if (sternMesh) {
    const matrix = new THREE.Matrix4();
    const altPos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const skalierung = new THREE.Vector3();

    for (let i = 0; i < anzahlSterne; i++) {
      sternMesh.getMatrixAt(i, matrix);
      matrix.decompose(altPos, quat, skalierung);
      matrix.compose(sternPositionen[i], quat, skalierung);
      sternMesh.setMatrixAt(i, matrix);
    }
    sternMesh.instanceMatrix.needsUpdate = true;
    sternMesh.computeBoundingSphere();
  }
}

function waehleSternIndex(originalIdx, lokaleZuordnung, belegteSterne, freieSterne, naechsterFreiFn) {
  if (lokaleZuordnung.has(originalIdx)) {
    return lokaleZuordnung.get(originalIdx);
  }
  if (!belegteSterne.has(originalIdx)) {
    belegteSterne.add(originalIdx);
    lokaleZuordnung.set(originalIdx, originalIdx);
    return originalIdx;
  }
  const pos = naechsterFreiFn();
  if (pos < freieSterne.length) {
    const ersatz = freieSterne[pos];
    belegteSterne.add(ersatz);
    lokaleZuordnung.set(originalIdx, ersatz);
    return ersatz;
  }
  lokaleZuordnung.set(originalIdx, originalIdx);
  return originalIdx;
}

/**
 * Erfasst die von erzeugeSternbilder erzeugte Three.js-Gruppe in der Szene.
 */
export function erfasseSternbilderGruppe(szene, erzeugeFn) {
  const vorher = new Set(szene.children);
  erzeugeFn();
  for (const objekt of szene.children) {
    if (!vorher.has(objekt)) {
      return objekt;
    }
  }
  return null;
}

/**
 * Startet das animierte Linien-Wachstum für das fokussierte Sternbild.
 */
export function starteLinienWachstum(szene, sternbild, sternPositionen, sternbilderGruppe) {
  if (!szene || !sternbild || !sternPositionen) return;

  // Vorherige aktive Wachstums-Linie entfernen
  if (_aktiveLinie) {
    szene.remove(_aktiveLinie);
    _aktiveLinie.geometry.dispose();
    _aktiveLinie.material.dispose();
    _aktiveLinie = null;
  }
  if (_versteckteOriginalLinie) {
    _versteckteOriginalLinie.visible = true;
    _versteckteOriginalLinie = null;
  }

  // Statische Linie dieses Sternbilds während des Wachstums ausblenden
  if (sternbilderGruppe && _sternbilderRef) {
    const idx = _sternbilderRef.indexOf(sternbild);
    if (idx >= 0 && sternbilderGruppe.children[idx]) {
      _versteckteOriginalLinie = sternbilderGruppe.children[idx];
      _versteckteOriginalLinie.visible = false;
    }
  }

  const segmente = [];
  for (const [i, j] of sternbild.indices) {
    if (sternPositionen[i] && sternPositionen[j]) {
      segmente.push([sternPositionen[i], sternPositionen[j]]);
    }
  }
  if (segmente.length === 0) return;

  const punkte = new Float32Array(segmente.length * 6);
  for (let k = 0; k < segmente.length; k++) {
    const start = segmente[k][0];
    punkte[k * 6] = start.x;
    punkte[k * 6 + 1] = start.y;
    punkte[k * 6 + 2] = start.z;
    punkte[k * 6 + 3] = start.x;
    punkte[k * 6 + 4] = start.y;
    punkte[k * 6 + 5] = start.z;
  }

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute("position", new THREE.BufferAttribute(punkte, 3));

  const material = new THREE.LineBasicMaterial({
    color: sternbild.farbe || 0x88ccff,
    transparent: true,
    opacity: 0.95
  });

  const linie = new THREE.LineSegments(geometrie, material);
  linie.frustumCulled = false;
  szene.add(linie);
  _aktiveLinie = linie;

  _wachstum = {
    linie,
    segmente,
    startZeit: performance.now() / 1000,
    dauer: 1.4
  };
}

/**
 * Aktualisiert die wachsenden Verbindungslinien im Animations-Loop.
 */
export function aktualisiereLinienWachstum() {
  if (!_wachstum) return;

  const jetzt = performance.now() / 1000;
  const fortschritt = Math.min((jetzt - _wachstum.startZeit) / _wachstum.dauer, 1);
  const eased = 1 - Math.pow(1 - fortschritt, 2);

  const segmente = _wachstum.segmente;
  const n = segmente.length;
  const posAttr = _wachstum.linie.geometry.getAttribute("position");
  const arr = posAttr.array;

  for (let k = 0; k < n; k++) {
    const start = (k / n) * 0.7;
    const spanne = 0.3 + 0.7 / n;
    const segFortschritt = Math.max(0, Math.min(1, (eased - start) / spanne));

    const a = segmente[k][0];
    const b = segmente[k][1];

    arr[k * 6] = a.x;
    arr[k * 6 + 1] = a.y;
    arr[k * 6 + 2] = a.z;
    arr[k * 6 + 3] = a.x + (b.x - a.x) * segFortschritt;
    arr[k * 6 + 4] = a.y + (b.y - a.y) * segFortschritt;
    arr[k * 6 + 5] = a.z + (b.z - a.z) * segFortschritt;
  }

  posAttr.needsUpdate = true;

  if (fortschritt >= 1) {
    _wachstum = null;
  }
}