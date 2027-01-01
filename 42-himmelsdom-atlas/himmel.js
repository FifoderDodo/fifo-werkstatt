// himmel.js – Prozedurales Sternenfeld (OBAFGKM), Doppelsterne, Deep-Sky-Nebel und Zodiakallicht
// M284: Fotografischer Sternpunkt-Shader – weiß-heißer Kern, spektraler Halo, Anti-Fuzzy, Magnituden-Staffelung
// M292: Spektrale Neutralisierung – neutrale Airy-Disk-Texture, farbechte Vertex-Farben ohne Weiß-Mix
// M293: Perlin-Noise-basierte galaktische Nebel-Filamente entlang des Milchstraßenbandes

import { getPipe, getDaemmerungsMesh } from "./atmosphaere.js";
import { erzeugeSpektralGlanzTextur } from "./spektralGlanz.js";

// Perlin Noise Implementation (2D/3D) für organische Filament-Strukturen
class PerlinNoise {
  constructor(seed = 0xC0FFEE) {
    this.p = new Array(512);
    this.perm = new Array(256);
    this.seed(seed);
  }
  seed(s) {
    let x = s >>> 0;
    for (let i = 0; i < 256; i++) {
      x = (x * 1664525 + 1013904223) >>> 0;
      this.perm[i] = i;
    }
    for (let i = 255; i > 0; i--) {
      x = (x * 1664525 + 1013904223) >>> 0;
      const j = x % (i + 1);
      [this.perm[i], this.perm[j]] = [this.perm[j], this.perm[i]];
    }
    for (let i = 0; i < 512; i++) this.p[i] = this.perm[i & 255];
  }
  fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  lerp(a, b, t) { return a + t * (b - a); }
  grad(hash, x, y, z) {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }
  noise3D(x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = this.fade(x), v = this.fade(y), w = this.fade(z);
    const A = this.p[X] + Y, AA = this.p[A] + Z, AB = this.p[A + 1] + Z;
    const B = this.p[X + 1] + Y, BA = this.p[B] + Z, BB = this.p[B + 1] + Z;
    return this.lerp(
      this.lerp(
        this.lerp(this.grad(this.p[AA], x, y, z), this.grad(this.p[BA], x - 1, y, z), u),
        this.lerp(this.grad(this.p[AB], x, y - 1, z), this.grad(this.p[BB], x - 1, y - 1, z), u),
        v
      ),
      this.lerp(
        this.lerp(this.grad(this.p[AA + 1], x, y, z - 1), this.grad(this.p[BA + 1], x - 1, y, z - 1), u),
        this.lerp(this.grad(this.p[AB + 1], x, y - 1, z - 1), this.grad(this.p[BB + 1], x - 1, y - 1, z - 1), u),
        v
      ),
      w
    );
  }
  fbm(x, y, z, octaves = 4, lacunarity = 2.0, gain = 0.5) {
    let sum = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * this.noise3D(x * freq, y * freq, z * freq);
      max += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / max;
  }
  ridge(x, y, z, octaves = 4) {
    let sum = 0, amp = 1, freq = 1;
    for (let i = 0; i < octaves; i++) {
      const n = Math.abs(this.noise3D(x * freq, y * freq, z * freq));
      sum += amp * (1 - n);
      amp *= 0.5;
      freq *= 2;
    }
    return sum;
  }
}

const _perlin = new PerlinNoise(0xDEADBEEF);
let _filamentGruppe = null;

let _sternPositionen = [];
let _spektralDaten = [];
let _magnituden = [];
let _sternMeshRef = null;
let _doppelsterneGruppe = null;
let _nebelGruppe = null;
let _staubGruppe = null;
let _zodiakalGruppe = null;
let _doppelsternPaare = [];
const _zielFokusPos = new THREE.Vector3();
let _zielFokusRadius = 20.0;
let _zielFokusAktiv = 0.0;

// Spektralklassen-Daten mit präzisen linearen sRGB-Farben nach Mamajek 2019 (ApJ 875, 103)
// Hauptreihensterne (Leuchtkraftklasse V) – Werte für Vertex-Farben im linearen Farbraum
const OBAFGKM_KLASSEN = [
  { id: 0, typ: "O", farbe: [0.550, 0.645, 1.000], gewicht: 0.00003, groesse: 1.6, temp: 35000 },  // O5V: blau-weiß
  { id: 1, typ: "B", farbe: [0.620, 0.705, 1.000], gewicht: 0.13,   groesse: 1.4, temp: 20000 },  // B0V: blau-weiß
  { id: 2, typ: "A", farbe: [0.785, 0.855, 1.000], gewicht: 0.6,   groesse: 1.2, temp: 8500  },  // A0V: weiß mit Blaustich
  { id: 3, typ: "F", farbe: [0.950, 0.970, 1.000], gewicht: 3.0,   groesse: 1.1, temp: 6500  },  // F0V: reinweiß
  { id: 4, typ: "G", farbe: [1.000, 0.940, 0.900], gewicht: 7.6,   groesse: 1.0, temp: 5500  },  // G2V (Sonne): gelb-weiß
  { id: 5, typ: "K", farbe: [1.000, 0.805, 0.605], gewicht: 12.1,  groesse: 0.9, temp: 4200  },  // K0V: orange
  { id: 6, typ: "M", farbe: [1.000, 0.700, 0.400], gewicht: 76.45,  groesse: 0.7, temp: 3000  }   // M0V: rot-orange
];

function waehleSpektralKlasse(zufall) {
  let summe = 0;
  for (let i = 0; i < OBAFGKM_KLASSEN.length; i++) {
    summe += OBAFGKM_KLASSEN[i].gewicht;
    if (zufall <= summe) return OBAFGKM_KLASSEN[i];
  }
  return OBAFGKM_KLASSEN[4];
}

// M284: Magnitude aus Spektralklasse + Distanz + Zufall (realistische Verteilung)
function berechneMagnitude(klasse, distanz, istKatalogStern) {
  const absMagBasis = [ -3.5, -2.2, -1.0, 0.0, 0.8, 1.4, 2.0 ][klasse.id]; // O..M
  const distMod = 5.0 * Math.log10(distanz / 10.0);
  let mag = absMagBasis + distMod;
  if (istKatalogStern) mag -= 2.4; // Hauptsterne heller
  mag += (Math.random() - 0.5) * 1.4; // Streuung
  return Math.max(-2.5, Math.min(6.5, mag));
}

            // M284: Magnitude -> scheinbare Größe (PointSize-Basis)
function magnitudeZuGroesse(mag, klasseGroesse) {
  const helligkeit = Math.pow(2.512, -mag + 1.0);
  return klasseGroesse * Math.sqrt(helligkeit * 60.0 + 0.5);
}

export function erzeugeSternenfeld(szene, anzahl = 18000) {
  const geo = new THREE.BufferGeometry();
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const groessen = new Float32Array(anzahl);
  const spektral = new Float32Array(anzahl);
  const magnArr = new Float32Array(anzahl);
  const tempArr = new Float32Array(anzahl);
  const istHauptStern = new Float32Array(anzahl);

  _sternPositionen.length = 0;
  _spektralDaten.length = 0;
  _magnituden.length = 0;

  for (let i = 0; i < anzahl; i++) {
    const istKatalogStern = i < 600;
    const istMilchstrasse = !istKatalogStern && i < anzahl * 0.45;

    let x, y, z, distanz;
    if (istMilchstrasse) {
      const lon = Math.random() * Math.PI * 2;
      const bandBreite = (Math.random() - 0.5) * 0.8;
      const r = 95.0 + (Math.random() - 0.5) * 20.0;
      distanz = r;
      const bx = r * Math.cos(bandBreite) * Math.cos(lon);
      const by = r * Math.sin(bandBreite);
      const bz = r * Math.cos(bandBreite) * Math.sin(lon);
      const neig = 0.66;
      x = bx;
      y = by * Math.cos(neig) - bz * Math.sin(neig);
      z = by * Math.sin(neig) + bz * Math.cos(neig);
    } else {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = istKatalogStern ? 90.0 : 70.0 + Math.random() * 60.0;
      distanz = r;
      x = r * Math.sin(phi) * Math.cos(theta);
      y = r * Math.cos(phi);
      z = r * Math.sin(phi) * Math.sin(theta);
    }

    positionen[i * 3] = x;
    positionen[i * 3 + 1] = y;
    positionen[i * 3 + 2] = z;
    _sternPositionen.push(new THREE.Vector3(x, y, z));

    const klasse = waehleSpektralKlasse(Math.random() * 100);
    spektral[i] = klasse.id;
    tempArr[i] = klasse.temp;
    _spektralDaten.push(klasse.id);

    // M286: Spektrale Farbe mit leichtem Rauschen gegen technische Monotonie
    const rausch = 1.0 + (Math.random() - 0.5) * 0.15;
    farben[i * 3] = klasse.farbe[0] * rausch;
    farben[i * 3 + 1] = klasse.farbe[1] * rausch;
    farben[i * 3 + 2] = klasse.farbe[2] * rausch;

    const mag = berechneMagnitude(klasse, distanz, istKatalogStern);
    magnArr[i] = mag;
    _magnituden.push(mag);

    const basisGroesse = magnitudeZuGroesse(mag, klasse.groesse);
    groessen[i] = basisGroesse * (0.85 + Math.random() * 0.3);
    istHauptStern[i] = istKatalogStern ? 1.0 : 0.0;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spektral, 1));
  geo.setAttribute("aMagnitude", new THREE.BufferAttribute(magnArr, 1));
  geo.setAttribute("aTemp", new THREE.BufferAttribute(tempArr, 1));
  geo.setAttribute("aIstHaupt", new THREE.BufferAttribute(istHauptStern, 1));

      const pipe = getPipe();
      const glanzTextur = erzeugeSpektralGlanzTextur();
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uZeit: { value: 1.0 },
          uFokusPos: { value: new THREE.Vector3() },
          uFokusRadius: { value: 20.0 },
          uFokusAktiv: { value: 0.0 },
          uPointTexture: { value: glanzTextur }
        },
        vertexShader: `
          attribute float aGroesse;
          attribute vec3 color;
          attribute float aSpektral;
          attribute float aMagnitude;
          attribute float aTemp;
          attribute float aIstHaupt;
          uniform float uZeit;
          uniform vec3 uFokusPos;
          uniform float uFokusRadius;
          uniform float uFokusAktiv;
          varying vec3 vCol;
          varying float vUnschaerfe;
          varying float vFunkeln;
          varying float vSpektral;
          varying float vSpikes;
          varying float vMagnitude;
          varying float vTemp;
          varying float vIstHaupt;
          varying float vPuls;
          void main() {
            vCol = color;
            vSpektral = aSpektral;
            vMagnitude = aMagnitude;
            vTemp = aTemp;
            vIstHaupt = aIstHaupt;
            
            float pulsPhase = dot(position, vec3(0.127, 0.311, 0.741));
            // Silvester-Stimmung: langsameres, sanfteres Atmen statt hektischem Flackern
            float pulsFreq = mix(0.5, 1.2, fract(sin(pulsPhase) * 43758.5453));
            float puls = 0.98 + 0.03 * sin(uZeit * pulsFreq + pulsPhase);

            // Spikes für helle Sterne (mag < 4.0)
            vSpikes = smoothstep(4.0, 0.0, aMagnitude) * (0.6 + 0.4 * aIstHaupt);
            float distZuFokus = distance(position, uFokusPos);
            vUnschaerfe = smoothstep(uFokusRadius * 1.1, uFokusRadius * 3.0, distZuFokus) * uFokusAktiv;

            // Weiches, warmes Funkeln – Gold-Schimmer bei hellem Puls
            float funkelnBasis = 0.98 + 0.02 * sin(uZeit * 1.5 + pulsPhase);
            vFunkeln = funkelnBasis * puls;
            // Warme Farbverschiebung zum Puls-Höhepunkt (Gold/Champagner) – nur Helligkeit, kein Weiß-Mix
            vCol = color * (0.98 + 0.04 * sin(uZeit * 1.5 + pulsPhase));

            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float camDist = max(1.0, length(mv.xyz));
            float zoomFaktor = clamp(120.0 / camDist, 0.4, 2.8);
            float maxPunkt = mix(18.0, 36.0, aIstHaupt);
            float basisGroesse = clamp(aGroesse * 1.2 * zoomFaktor, 1.5, maxPunkt);
            gl_PointSize = basisGroesse * puls * (1.0 + vUnschaerfe * 0.3);
            gl_Position = projectionMatrix * mv;
          }
        `,
          fragmentShader: `
        uniform sampler2D uPointTexture;
        varying vec3 vCol;
        varying float vUnschaerfe;
        varying float vFunkeln;
        varying float vSpikes;
        varying float vMagnitude;
        void main() {
            vec2 uv = gl_PointCoord;
            float dist = length(uv - vec2(0.5));
            float tex = texture2D(uPointTexture, uv).r;
            
            // Sanfter Halo-Kern
            float kern = smoothstep(0.5, 0.1, dist) * tex;
            
            // Prozedurale 4-fach Spikes für helle Sterne
            vec2 centered = uv - vec2(0.5);
            float spikes = (exp(-pow(abs(centered.y * 22.0), 0.7)) + exp(-pow(abs(centered.x * 22.0), 0.7))) * vSpikes * 0.08;
            
            // Glanz aus Magnitude
            float glanz = clamp((8.0 - vMagnitude) * 0.3, 0.0, 1.2);
            float haloBoost = 0.5 + glanz * 0.5;
            
            // Alpha mit weichem Abfall – Eliminierung der quadratischen Artefakte durch radiale Glättung
            float alpha = (kern * haloBoost + spikes) * vFunkeln * (1.0 - vUnschaerfe * 0.6);
            float mask = smoothstep(0.5, 0.45, dist);
            
            gl_FragColor = vec4(vCol * (1.0 + glanz * 0.2), clamp(alpha * mask, 0.0, 1.0));
        }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
  pipe?.registriereShader?.("HauptSternenfeld", mat, { typ: "Points", modul: "himmel" });

  const mesh = new THREE.Points(geo, mat);
  mesh.name = "HauptSternenfeld";
  mesh.frustumCulled = false;
  if (szene) szene.add(mesh);
  // Dämmerungshorizont in Szene hängen
  const daemmerung = getDaemmerungsMesh();
  if (daemmerung && szene) szene.add(daemmerung);
  _sternMeshRef = mesh;
  return mesh;
}

export function setzeSternMeshRef(mesh) {
  _sternMeshRef = mesh;
}

export function gibSternPositionen() {
  return _sternPositionen;
}

export function gibSpektralDaten() {
  return _spektralDaten;
}

export function gibMagnituden() {
  return _magnituden;
}

export function gibSternMeshRef() {
  return _sternMeshRef;
}

export function erzeugeDoppelsternsysteme(szene) {
  if (!szene || _doppelsterneGruppe) return _doppelsterneGruppe;
  _doppelsterneGruppe = new THREE.Group();
  _doppelsterneGruppe.name = "Doppelsternsysteme";

  const systeme = [
    { pos: [42, 38, -68], farbeA: 0xffcc66, farbeB: 0x66aaff, radius: 1.8, tempo: 0.9 },
    { pos: [-55, 24, -64], farbeA: 0x99ccff, farbeB: 0xffffff, radius: 1.5, tempo: 1.2 },
    { pos: [18, -30, -82], farbeA: 0xff8844, farbeB: 0xffddaa, radius: 2.0, tempo: 0.7 },
    { pos: [-32, 58, 56], farbeA: 0x88bbff, farbeB: 0xffaa66, radius: 1.6, tempo: 1.0 }
  ];

  const sGeo = new THREE.SphereGeometry(0.18, 10, 10);
  systeme.forEach((sys, idx) => {
    const grp = new THREE.Group();
    grp.position.set(...sys.pos);
    const sA = new THREE.Mesh(sGeo, new THREE.MeshBasicMaterial({ color: sys.farbeA }));
    const sB = new THREE.Mesh(sGeo, new THREE.MeshBasicMaterial({ color: sys.farbeB }));
    sB.scale.setScalar(0.7);
    grp.add(sA, sB);
    _doppelsterneGruppe.add(grp);
    _doppelsternPaare.push({ sA, sB, radius: sys.radius, tempo: sys.tempo, phase: idx * 1.4 });
  });

  szene.add(_doppelsterneGruppe);
  return _doppelsterneGruppe;
}

export function aktualisiereDoppelsternsysteme(dt = 0.016) {
  for (let i = 0; i < _doppelsternPaare.length; i++) {
    const p = _doppelsternPaare[i];
    p.phase += dt * p.tempo;
    p.sA.position.set(Math.cos(p.phase) * p.radius * 0.4, 0, Math.sin(p.phase) * p.radius * 0.4);
    p.sB.position.set(-Math.cos(p.phase) * p.radius * 0.6, Math.sin(p.phase) * 0.25, -Math.sin(p.phase) * p.radius * 0.6);
  }
}

export function erzeugeDeepSpaceNebel(szene) {
  if (!szene || _nebelGruppe) return _nebelGruppe;
  _nebelGruppe = new THREE.Group();
  _nebelGruppe.name = "DeepSpaceNebel";

  const anzahl = 900;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3);
  const col = new Float32Array(anzahl * 3);
  const nebelPalette = [
    new THREE.Color(0x3a6ea5), // O-III Türkis-Blau
    new THREE.Color(0x9b4d7c), // H-Alpha Rosé
    new THREE.Color(0x52489c)  // Reflexionsnebel Violett
  ];

  for (let i = 0; i < anzahl; i++) {
    const lon = Math.random() * Math.PI * 2;
    const breite = (Math.random() - 0.5) * 0.32;
    const r = 92.0 + (Math.random() - 0.5) * 8.0;
    const bx = r * Math.cos(breite) * Math.cos(lon);
    const by = r * Math.sin(breite);
    const bz = r * Math.cos(breite) * Math.sin(lon);
    const neig = 0.66;
    pos[i * 3] = bx;
    pos[i * 3 + 1] = by * Math.cos(neig) - bz * Math.sin(neig);
    pos[i * 3 + 2] = by * Math.sin(neig) + bz * Math.cos(neig);

    const c = nebelPalette[i % nebelPalette.length];
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 color;
      varying vec3 vCol;
      void main() {
        vCol = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(240.0 / max(25.0, -mv.z), 1.8, 6.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (d > 1.0) discard;
        float a = exp(-d * d * 4.5) * 0.14;
        gl_FragColor = vec4(vCol, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _nebelGruppe.add(new THREE.Points(geo, mat));
  getPipe()?.registriereShader?.("DeepSpaceNebel", mat, { typ: "Points", modul: "himmel" });
  szene.add(_nebelGruppe);
  return _nebelGruppe;
}

export function erzeugeZodiakalLicht(szene) {
  if (!szene || _zodiakalGruppe) return _zodiakalGruppe;
  _zodiakalGruppe = new THREE.Group();
  _zodiakalGruppe.name = "ZodiakalLicht";
  szene.add(_zodiakalGruppe);
  return _zodiakalGruppe;
}

export function erzeugeSternenstaub(szene) {
  if (_staubGruppe) return _staubGruppe;
  _staubGruppe = new THREE.Group();
  _staubGruppe.name = "Sternenstaub";
  if (szene) szene.add(_staubGruppe);
  return _staubGruppe;
}

export function erzeugeGalaktischeNebelFilamente(szene) {
  if (_filamentGruppe) return _filamentGruppe;
  _filamentGruppe = new THREE.Group();
  _filamentGruppe.name = "GalaktischeNebelFilamente";

  const anzahlFilamente = 120;
  const punkteProFilament = 48;
  const gesamtPunkte = anzahlFilamente * punkteProFilament;

  const positionen = new Float32Array(gesamtPunkte * 3);
  const farben = new Float32Array(gesamtPunkte * 3);
  const alphas = new Float32Array(gesamtPunkte);
  const groessen = new Float32Array(gesamtPunkte);

  // Milchstraßen-Parameter (wie in erzeugeSternenfeld)
  const neigung = 0.66; // ~38 Grad
  const bandRadius = 95.0;
  const bandBreite = 0.8;

  // Farbpalette für Emissions- (H-Alpha), Reflexionsnebel und dunkle Staubgassen – brillanter, sRGB-nah
  const emissionsFarben = [
    new THREE.Color(0xaa4455), // H-Alpha Rosé – kräftiger
    new THREE.Color(0xc86a7a),
    new THREE.Color(0xe89aa8)
  ];
  const reflexionsFarben = [
    new THREE.Color(0x4488cc), // O-III Türkis-Blau – leuchtender
    new THREE.Color(0x6aa8e8),
    new THREE.Color(0x9ac8f8)
  ];
  const staubFarben = [
    new THREE.Color(0x1a1420), // Dunkle Staubgassen – tiefer, kontrastreicher
    new THREE.Color(0x2a2030),
    new THREE.Color(0x3a2c3c)
  ];

  let idx = 0;
  for (let f = 0; f < anzahlFilamente; f++) {
    // Startpunkt entlang der Milchstraße
    const basisLon = (f / anzahlFilamente) * Math.PI * 2;
    const basisBreite = (_perlin.noise3D(f * 0.3, 0, 0) - 0.5) * bandBreite * 0.6;
    const basisR = bandRadius + _perlin.noise3D(f * 0.3, 100, 0) * 12.0;

    // Filament-Typ bestimmen – gewichtet: mehr Emission/Reflexion, weniger Staub
    const typWahl = _perlin.noise3D(f * 0.5, 200, 0);
    let farbPalette, basisAlpha, basisGroesse;
    if (typWahl > 0.15) { // Emissionsnebel (heller, ~60%)
      farbPalette = emissionsFarben;
      basisAlpha = 0.28;
      basisGroesse = 3.6;
    } else if (typWahl > -0.25) { // Reflexionsnebel (~30%)
      farbPalette = reflexionsFarben;
      basisAlpha = 0.22;
      basisGroesse = 3.0;
    } else { // Dunkle Staubfilamente (~10%) – als Absorption sichtbar durch Kontrast
      farbPalette = staubFarben;
      basisAlpha = 0.14;
      basisGroesse = 2.4;
    }

    const farbeBase = farbPalette[f % farbPalette.length];

    // Filament als gekrümmter Pfad mit Perlin-Noise-Versatz
    for (let p = 0; p < punkteProFilament; p++) {
      const t = p / (punkteProFilament - 1);
      const filamentLaenge = 10.0 + _perlin.noise3D(f * 0.7, 300, 0) * 8.0; // längere Filamente
      
      // Hauptkrümmung entlang der galaktischen Ebene
      const lon = basisLon + (t - 0.5) * filamentLaenge / bandRadius * 0.85;
      const breite = basisBreite + _perlin.fbm(lon * 3.0, f * 0.5, t * 2.0) * 0.18;
      const r = basisR + _perlin.fbm(lon * 2.0, f * 0.3, 500) * 5.0;

      // 3D-Position in galaktischen Koordinaten
      const bx = r * Math.cos(breite) * Math.cos(lon);
      const by = r * Math.sin(breite);
      const bz = r * Math.cos(breite) * Math.sin(lon);

      // Neigung der Milchstraße anwenden
      const x = bx;
      const y = by * Math.cos(neigung) - bz * Math.sin(neigung);
      const z = by * Math.sin(neigung) + bz * Math.cos(neigung);

      // Organischer Versatz quer zum Filament – echte Normale in galaktischer Ebene
      const noiseOffset = _perlin.fbm(lon * 5.0, f * 1.2, t * 3.0 + 1000);
      // Tangente in galaktischer Ebene: (-sin(lon), 0, cos(lon)) -> Normale: (cos(lon), 0, sin(lon))
      const perpStrength = noiseOffset * 0.7;
      const px = Math.cos(lon) * perpStrength;
      const py = 0; // keine vertikale Ablenkung aus der Ebene
      const pz = Math.sin(lon) * perpStrength;

      // In geneigtes Koordinatensystem transformieren
      const pzGeneigt = py * Math.sin(neigung) + pz * Math.cos(neigung);
      const pyGeneigt = py * Math.cos(neigung) - pz * Math.sin(neigung);

      positionen[idx * 3] = x + px;
      positionen[idx * 3 + 1] = y + pyGeneigt;
      positionen[idx * 3 + 2] = z + pzGeneigt;

      // Farbvariation entlang des Filaments – stärker, organischer
      const farbVariation = 1.0 + _perlin.noise3D(f * 2.0, t * 8.0, 2000) * 0.22;
      farben[idx * 3] = Math.min(1, farbeBase.r * farbVariation);
      farben[idx * 3 + 1] = Math.min(1, farbeBase.g * farbVariation);
      farben[idx * 3 + 2] = Math.min(1, farbeBase.b * farbVariation);

      // Alpha mit Hüllkurve (heller in der Mitte) + Perlin-Dichte-Modulation
      const huellkurve = Math.sin(t * Math.PI);
      const dichteMod = 0.6 + 0.4 * _perlin.fbm(f * 0.8, t * 5.0, 3000); // FBM für clusterrige Dichte
      alphas[idx] = basisAlpha * huellkurve * dichteMod;

      // Größe variiert organisch mit Dichte-Kopplung
      groessen[idx] = basisGroesse * (0.7 + 0.5 * _perlin.noise3D(f * 1.5, t * 6.0, 4000)) * huellkurve * (0.9 + 0.2 * dichteMod);

      idx++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));

  const pipe = getPipe();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: { value: 0 },
      uPointTexture: { value: erzeugeSpektralGlanzTextur() }
    },
    vertexShader: `
      attribute float aAlpha;
      attribute float aGroesse;
      attribute vec3 color;
      uniform float uZeit;
      varying vec3 vCol;
      varying float vAlpha;
      varying float vPuls;
      varying float vDist;
      void main() {
        vCol = color;
        vAlpha = aAlpha;
        // Langsames, organisches Pulsieren – phasenkohärent entlang des Filaments
        float pulsPhase = position.x * 0.04 + position.y * 0.025 + position.z * 0.055;
        vPuls = 0.90 + 0.10 * sin(uZeit * 0.45 + pulsPhase);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = length(mv.xyz);
        float camDist = max(15.0, vDist);
        float zoomFaktor = clamp(120.0 / camDist, 0.6, 3.5);
        gl_PointSize = aGroesse * zoomFaktor * vPuls;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uPointTexture;
      varying vec3 vCol;
      varying float vAlpha;
      varying float vPuls;
      varying float vDist;
      void main() {
        vec2 uv = gl_PointCoord;
        vec2 centered = uv - vec2(0.5);
        float dist = length(centered) * 2.0;
        float tex = texture2D(uPointTexture, uv).r;
        
        // Weicher Kern-Halo-Übergang: zentraler Kern + auslaufender Halo
        float kern = smoothstep(0.5, 0.15, dist) * tex;
        float halo = smoothstep(0.8, 0.45, dist) * (1.0 - tex * 0.6) * 0.35;
        
        // Distanz-basierte Dämpfung (weitere Filamente dezenter)
        float distFade = clamp(1.0 - (vDist - 80.0) * 0.0015, 0.45, 1.0);
        
        float alpha = (kern + halo) * vAlpha * vPuls * distFade;
        if (alpha < 0.006) discard;
        
        // Farbverstärkung im Kern für Leuchtkraft
        vec3 finalCol = vCol * (1.0 + kern * 0.4);
        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  });

  pipe?.registriereShader?.("GalaktischeNebelFilamente", mat, { typ: "Points", modul: "himmel" });

  const mesh = new THREE.Points(geo, mat);
  mesh.name = "GalaktischeNebelFilamente";
  mesh.frustumCulled = false;
  _filamentGruppe.add(mesh);
  if (szene) szene.add(_filamentGruppe);
  return _filamentGruppe;
}

let _fokusRingMesh = null;

export function setzeTiefenFokus(zentrum, radius = 20.0, aktiv = 1.0) {
  if (zentrum) _zielFokusPos.copy(zentrum);
  _zielFokusRadius = radius;
  _zielFokusAktiv = aktiv;
  
  // Sichtbarer Fokus-Ring an der Zielposition
  if (aktiv > 0.5 && _sternMeshRef && _sternMeshRef.parent) {
    if (!_fokusRingMesh) {
      const ringGeo = new THREE.RingGeometry(radius * 0.985, radius * 1.005, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x70d8ff,
        transparent: true,
        opacity: 0.09,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      _fokusRingMesh = new THREE.Mesh(ringGeo, ringMat);
      _fokusRingMesh.name = "TiefenFokusRing";
      _fokusRingMesh.renderOrder = 999;
      _sternMeshRef.parent.add(_fokusRingMesh);
    }
    _fokusRingMesh.position.copy(_zielFokusPos);
    _fokusRingMesh.lookAt(0, 0, 0);
    _fokusRingMesh.scale.setScalar(radius / 20.0);
    _fokusRingMesh.visible = true;
    _fokusRingMesh.material.opacity = 0.09 * aktiv;
  } else if (_fokusRingMesh) {
    _fokusRingMesh.visible = false;
  }
}

export function aktualisiereHimmel(dt = 0.016) {
  if (_nebelGruppe) _nebelGruppe.rotation.y += dt * 0.002;
  if (_filamentGruppe) {
    _filamentGruppe.rotation.y += dt * 0.0005;
    _filamentGruppe.traverse(obj => {
      if (obj.material && obj.material.uniforms && obj.material.uniforms.uZeit) {
        obj.material.uniforms.uZeit.value += dt;
      }
    });
  }
  if (_sternMeshRef) {
    _sternMeshRef.rotation.y += dt * 0.0008;
    if (_sternMeshRef.material && _sternMeshRef.material.uniforms) {
      const u = _sternMeshRef.material.uniforms;
      if (u.uZeit) u.uZeit.value += dt;
      const k = 1.0 - Math.exp(-dt * 5.0);
      if (u.uFokusPos) u.uFokusPos.value.lerp(_zielFokusPos, k);
      if (u.uFokusRadius) u.uFokusRadius.value += (_zielFokusRadius - u.uFokusRadius.value) * k;
      if (u.uFokusAktiv) u.uFokusAktiv.value += (_zielFokusAktiv - u.uFokusAktiv.value) * k;
      
      // Fokus-Ring mitpulsieren lassen
      if (_fokusRingMesh && _fokusRingMesh.visible) {
        const pulse = 1.0 + Math.sin(performance.now() * 0.0015) * 0.08;
        _fokusRingMesh.scale.setScalar((_zielFokusRadius / 20.0) * pulse);
        _fokusRingMesh.material.opacity = 0.18 * (u.uFokusAktiv ? u.uFokusAktiv.value : 1.0) * (0.7 + 0.3 * Math.sin(performance.now() * 0.003));
      }
    }
  }
}

export function highlightSternbilderIn3D(sternbilder = []) {
  if (!_sternMeshRef || !_sternMeshRef.geometry) return;
  const groesseAttr = _sternMeshRef.geometry.getAttribute("aGroesse");
  const magnitudeAttr = _sternMeshRef.geometry.getAttribute("aMagnitude");
  const istHauptAttr = _sternMeshRef.geometry.getAttribute("aIstHaupt");
  if (!groesseAttr || !magnitudeAttr) return;
  const hervorgehoben = new Set();
  sternbilder.forEach(sb => {
    (sb?.indices || []).forEach(([a, b]) => {
      hervorgehoben.add(a);
      hervorgehoben.add(b);
    });
  });
  for (let i = 0; i < Math.min(600, groesseAttr.count); i++) {
    const mag = magnitudeAttr.array[i] ?? 5.0;
    const istHaupt = istHauptAttr?.array[i] ?? 0.0;
    const basis = magnitudeZuGroesse(mag, 2.4);
    groesseAttr.array[i] = hervorgehoben.has(i) ? basis * 1.5 : basis;
  }
  groesseAttr.needsUpdate = true;
}

export function bindeHimmelView(store, events) {
  if (!store || !events) return;
  store.subscribe(events.FOKUS_WECHSEL, (payload) => {
    const sb = payload?.sternbild || (payload?.name ? payload : null);
    if (!sb) {
      highlightSternbilderIn3D([]);
      setzeTiefenFokus(null, 20.0, 0.0);
      return;
    }
    highlightSternbilderIn3D([sb]);
    const zentrum = new THREE.Vector3();
    let anzahl = 0;
    for (const [a, b] of (sb.indices || [])) {
      if (_sternPositionen[a]) { zentrum.add(_sternPositionen[a]); anzahl++; }
      if (_sternPositionen[b]) { zentrum.add(_sternPositionen[b]); anzahl++; }
    }
    if (anzahl > 0) zentrum.divideScalar(anzahl);
    let maxDist = 0;
    for (const [a, b] of (sb.indices || [])) {
      if (_sternPositionen[a]) maxDist = Math.max(maxDist, _sternPositionen[a].distanceTo(zentrum));
      if (_sternPositionen[b]) maxDist = Math.max(maxDist, _sternPositionen[b].distanceTo(zentrum));
    }
    setzeTiefenFokus(zentrum, Math.max(10.0, (maxDist || 5) * 1.35), 1.0);
  });
  store.subscribe("vergleich:start", (p) => { if (p?.sternbild) highlightSternbilderIn3D([p.sternbild]); });
  store.subscribe("vergleich:stop", () => highlightSternbilderIn3D([]));
  store.subscribe("kamera:reset", () => {
    highlightSternbilderIn3D([]);
    setzeTiefenFokus(null, 20.0, 0.0);
  });
}