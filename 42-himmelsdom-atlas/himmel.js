// himmel.js – Prozedurales Sternenfeld (OBAFGKM), Doppelsterne, Deep-Sky-Nebel und Zodiakallicht
// M284: Fotografischer Sternpunkt-Shader – weiß-heißer Kern, spektraler Halo, Anti-Fuzzy, Magnituden-Staffelung
// M292: Spektrale Neutralisierung – neutrale Airy-Disk-Texture, farbechte Vertex-Farben ohne Weiß-Mix
// M293: Perlin-Noise-basierte galaktische Nebel-Filamente entlang des Milchstraßenbandes

import { getDaemmerungsMesh } from "./atmosphaere.js";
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
let _doppelsternPaare = [];
const _zielFokusPos = new THREE.Vector3();
let _zielFokusRadius = 20.0;
let _zielFokusAktiv = 0.0;

// Spektralklassen-Daten nach Mamajek 2019 (ApJ 875, 103), physikalisch validiert in linearem sRGB aus CIE 1931 xy-Chromatizität
export const OBAFGKM_KLASSEN = [
  { id: 0, typ: "O", farbe: [0.612, 0.725, 1.000], gewicht: 0.00003, groesse: 1.45, temp: 42000, cieXY: [0.237, 0.230] }, // O5V: Tiefes Himmelblau
  { id: 1, typ: "B", farbe: [0.678, 0.792, 1.000], gewicht: 0.13,   groesse: 1.25, temp: 31000, cieXY: [0.245, 0.243] }, // B0V: Eisblau / Zartes Cyan
  { id: 2, typ: "A", farbe: [0.843, 0.890, 1.000], gewicht: 0.6,    groesse: 1.10, temp: 9500,  cieXY: [0.309, 0.317] }, // A0V: Reinweiß mit Blaunuance
  { id: 3, typ: "F", farbe: [0.976, 0.968, 0.961], gewicht: 3.0,    groesse: 0.98, temp: 7200,  cieXY: [0.342, 0.354] }, // F0V: Zartes Platinweiß
  { id: 4, typ: "G", farbe: [1.000, 0.941, 0.871], gewicht: 7.6,    groesse: 0.90, temp: 5800,  cieXY: [0.380, 0.385] }, // G2V: Warmes Sonnengold
  { id: 5, typ: "K", farbe: [1.000, 0.784, 0.529], gewicht: 12.1,   groesse: 0.82, temp: 5200,  cieXY: [0.435, 0.404] }, // K0V: Bernsteinorange
  { id: 6, typ: "M", farbe: [1.000, 0.569, 0.314], gewicht: 76.45,  groesse: 0.72, temp: 3800,  cieXY: [0.505, 0.415] }  // M0V: Glutvolles Orangerot
];

// Pulsations-Typen für veränderliche Überriesen (physikalisch basiert)
export const PULSATIONS_TYPEN = {
  NONE: 0,           // Keine Pulsation
  MIRAS: 1,          // Mira-Typ: große Amplitude, regelmäßige Periode, asymmetrische Lichtkurve (schneller Anstieg, langsamer Abfall)
  SEMI_REG: 2,       // Halbregelmäßig (Beteigeuze): moderate Amplitude, multiple Perioden, unregelmäßiger
  RV_TAURI: 3,       // RV Tauri: flache Minima, tiefe Maxima, periodisch
  CEPHEID: 4         // Cepheiden: sehr regelmäßig, sinusförmig, Perioden-Luminositäts-Beziehung
};

// Bekannte pulsierende Überriesen mit physikalischen Parametern (Periode in Tagen, Amplitude in mag, mittlerer Helligkeit)
export const BEKANNTE_UEBERRIESEN = [
  { name: "Beteigeuze", alpha: "05h 55m 10.3s", delta: "+07° 24' 25\"", spektral: "M1-2 Ia-ab", periode: 420, amplitude: 0.6, typ: 2, basisMag: 0.5 },    // Alpha Ori - halbregelmäßig
  { name: "Mira", alpha: "02h 19m 20.8s", delta: "-02° 58' 39\"", spektral: "M7 IIIe", periode: 332, amplitude: 2.5, typ: 1, basisMag: 3.5 },         // Omi Cet - Mira-Typ
  { name: "Antares", alpha: "16h 29m 24.5s", delta: "-26° 25' 55\"", spektral: "M1.5 Iab", periode: 1733, amplitude: 0.9, typ: 2, basisMag: 1.0 },       // Alpha Sco - halbregelmäßig
  { name: "Aldebaran", alpha: "04h 35m 55.2s", delta: "+16° 30' 33\"", spektral: "K5 III", periode: 520, amplitude: 0.2, typ: 2, basisMag: 0.85 },        // Alpha Tau - schwach halbregelmäßig
  { name: "Wega", alpha: "18h 36m 56.3s", delta: "+38° 47' 01\"", spektral: "A0 Va", periode: 0.5, amplitude: 0.01, typ: 4, basisMag: 0.03 }              // Alpha Lyr - Delta Scuti (kein Überriese, aber pulsierend)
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
  return klasseGroesse * Math.sqrt(Math.max(0.4, helligkeit * 4.0));
}

export function erzeugeSternenfeld(szene, anzahl = 30000) {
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

  // Pulsations-Attribute für alle Sterne
  const pulsPeriode = new Float32Array(anzahl);
  const pulsAmplitude = new Float32Array(anzahl);
  const pulsTyp = new Float32Array(anzahl);
  const pulsBasisMag = new Float32Array(anzahl);
  const pulsPhase0 = new Float32Array(anzahl);

  // Bekannte Überriesen auf Katalogsterne mappen (erste 600 Sterne)
  const ueberrieseIndices = new Map();
  BEKANNTE_UEBERRIESEN.forEach((ur, idx) => {
    if (idx < 600) ueberrieseIndices.set(idx, ur);
  });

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

    // M299: CIE-Farbe nach Mamajek 2019 – farbecht in linearem sRGB
    farben[i * 3] = klasse.farbe[0];
    farben[i * 3 + 1] = klasse.farbe[1];
    farben[i * 3 + 2] = klasse.farbe[2];

    const mag = berechneMagnitude(klasse, distanz, istKatalogStern);
    magnArr[i] = mag;
    _magnituden.push(mag);

    const basisGroesse = magnitudeZuGroesse(mag, klasse.groesse);
    groessen[i] = basisGroesse * (0.85 + Math.random() * 0.3);
    istHauptStern[i] = istKatalogStern ? 1.0 : 0.0;

    // Pulsations-Parameter: Default = keine Pulsation
    pulsPeriode[i] = 0.0;
    pulsAmplitude[i] = 0.0;
    pulsTyp[i] = PULSATIONS_TYPEN.NONE;
    pulsBasisMag[i] = mag;
    pulsPhase0[i] = Math.random() * Math.PI * 2; // Zufällige Startphase

    // Bekannte Überriesen mit physikalischen Parametern versehen
    if (ueberrieseIndices.has(i)) {
      const ur = ueberrieseIndices.get(i);
      // Periode in Shader-Zeit (Sekunden) umrechnen: 1 Tag = 86400s, wir skalieren auf ~100x für Sichtbarkeit
      // 420 Tage -> ~4200s bei 100x, aber wir wollen sichtbare Pulsation in Minuten -> weiterer Faktor ~100
      // Effektiv: 1 Tag im Spiel = 864s (100x Echtzeit), dann noch *0.1 für Shader-Zeit = 86.4
      // Einfacher: Periode in Sekunden * Skalierungsfaktor für sichtbare Animation
      const zeitSkalierung = 0.0001; // Macht 420 Tage -> ~3600s = 1h Zyklus im Spiel
      pulsPeriode[i] = ur.periode * 86400.0 * zeitSkalierung; // Periode in Shader-Sekunden
      pulsAmplitude[i] = ur.amplitude;
      pulsTyp[i] = ur.typ;
      pulsBasisMag[i] = ur.basisMag;
      // Phasen-Offset basierend auf RA für deterministische, aber verteilte Phasen
      const raDeg = parseFloat(ur.alpha.split('h')[0]) * 15 + parseFloat(ur.alpha.split('h')[1].split('m')[0]) * 0.25;
      pulsPhase0[i] = (raDeg / 360.0) * Math.PI * 2;
    }
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spektral, 1));
  geo.setAttribute("aMagnitude", new THREE.BufferAttribute(magnArr, 1));
  geo.setAttribute("aTemp", new THREE.BufferAttribute(tempArr, 1));
  geo.setAttribute("aIstHaupt", new THREE.BufferAttribute(istHauptStern, 1));
  geo.setAttribute("aPulsPeriode", new THREE.BufferAttribute(pulsPeriode, 1));
  geo.setAttribute("aPulsAmplitude", new THREE.BufferAttribute(pulsAmplitude, 1));
  geo.setAttribute("aPulsTyp", new THREE.BufferAttribute(pulsTyp, 1));
  geo.setAttribute("aPulsBasisMag", new THREE.BufferAttribute(pulsBasisMag, 1));
  geo.setAttribute("aPulsPhase0", new THREE.BufferAttribute(pulsPhase0, 1));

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
          attribute float aPulsPeriode;
          attribute float aPulsAmplitude;
          attribute float aPulsTyp;
          attribute float aPulsBasisMag;
          attribute float aPulsPhase0;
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
          varying float vPulsFaktor;
          varying float vPulsMagOffset;
          varying vec3 vPulsFarbe;

          // Physikalische Lichtkurven-Funktionen für verschiedene Pulsations-Typen
          float lichtkurveMira(float phase, float amplitude) {
            // Mira-Typ: Asymmetrisch - schneller Anstieg (ca. 1/3 Periode), langsamer Abfall (2/3)
            // Phase 0..1
            float aufstieg = 0.33;
            if (phase < aufstieg) {
              // Schneller Anstieg: sinusförmig aber steil
              return amplitude * sin(phase / aufstieg * 3.14159 * 0.5);
            } else {
              // Langsamer Abfall: cosinus-artig
              float t = (phase - aufstieg) / (1.0 - aufstieg);
              return amplitude * cos(t * 3.14159 * 0.5);
            }
          }

          float lichtkurveSemiReg(float phase, float amplitude, float phase0) {
            // Halbregelmäßig (Beteigeuze): Überlagerung mehrerer Perioden
            // Hauptperiode + 1. Obertönung (ca. 0.6x Periode) + Rauschen
            float p1 = sin(phase * 2.0 * 3.14159 + phase0);
            float p2 = 0.4 * sin(phase * 2.0 * 3.14159 * 1.65 + phase0 * 1.3);
            float p3 = 0.15 * sin(phase * 2.0 * 3.14159 * 3.2 + phase0 * 0.7);
            // Leichtes stochastisches Element (deterministisch via hash)
            float rausch = 0.05 * sin(phase * 2.0 * 3.14159 * 7.3 + phase0 * 11.0);
            return amplitude * (p1 + p2 + p3 + rausch) / 1.6;
          }

          float lichtkurveCepheid(float phase, float amplitude) {
            // Cepheiden: Fast sinusförmig, aber mit "Zahn"-Form (schneller Anstieg)
            // Klassische Lichtkurve: sawtooth-ähnlich
            float saw = 2.0 * (phase - floor(phase + 0.5));
            return amplitude * (0.7 * sin(phase * 2.0 * 3.14159) + 0.3 * saw);
          }

          float berechnePulsation(float zeit, float periode, float amplitude, float typ, float basisMag, float phase0) {
            if (periode <= 0.0 || amplitude <= 0.0) return 0.0;
            
            float phase = fract(zeit / periode + phase0 / (2.0 * 3.14159));
            
            if (typ == 1.0) { // MIRA
              return lichtkurveMira(phase, amplitude);
            } else if (typ == 2.0) { // SEMI_REG (Beteigeuze)
              return lichtkurveSemiReg(phase, amplitude, phase0);
            } else if (typ == 4.0) { // CEPHEID
              return lichtkurveCepheid(phase, amplitude);
            }
            // Fallback: einfache Sinus
            return amplitude * sin(phase * 2.0 * 3.14159);
          }

          void main() {
            vCol = color;
            vSpektral = aSpektral;
            vMagnitude = aMagnitude;
            vTemp = aTemp;
            vIstHaupt = aIstHaupt;
            
            // Physikalische Pulsation für Überriesen
            float magOffset = berechnePulsation(uZeit, aPulsPeriode, aPulsAmplitude, aPulsTyp, aPulsBasisMag, aPulsPhase0);
            vPulsMagOffset = magOffset;
            
            // Magnitude-Änderung in Helligkeitsfaktor umrechnen: 1 mag = Faktor 2.512
            float helligkeitsFaktor = pow(2.512, -magOffset);
            
            // Pulsations-Faktor für PointSize und Intensität
            vPulsFaktor = helligkeitsFaktor;
            
            // Farbverschiebung bei Pulsation: kühler beim Maximum (größer, röter), wärmer beim Minimum
            // Nur bei echten Überriesen (Amplitude > 0.1)
            float pulsStaerke = step(0.1, aPulsAmplitude);
            float tempShift = magOffset * 0.15 * pulsStaerke; // ~0.1 mag -> 150K Shift
            vec3 pulsFarbe = color;
            if (pulsStaerke > 0.5) {
              // Bei Helligkeitsmaximum (magOffset < 0 = heller) -> kühler (blauer)
              // Bei Minimum -> wärmer (roter)
              float rShift = 1.0 + tempShift * 0.5;
              float bShift = 1.0 - tempShift * 0.3;
              pulsFarbe = color * vec3(rShift, 1.0, bShift);
            }
            vPulsFarbe = pulsFarbe;
            vCol = pulsFarbe;

            // Spikes für helle Sterne (mag < 4.0)
            vSpikes = smoothstep(4.0, 0.0, aMagnitude) * (0.6 + 0.4 * aIstHaupt);
            float distZuFokus = distance(position, uFokusPos);
            vUnschaerfe = smoothstep(uFokusRadius * 1.1, uFokusRadius * 3.0, distZuFokus) * uFokusAktiv;

            // Basis-Funkeln (alle Sterne)
            float pulsPhase = dot(position, vec3(0.127, 0.311, 0.741));
            float funkelnBasis = 0.98 + 0.02 * sin(uZeit * 1.5 + pulsPhase);
            
            // Zusätzlicher Pulsations-Glanz für Überriesen
            float pulsGlanz = 1.0 + abs(magOffset) * 0.5 * pulsStaerke;
            vFunkeln = funkelnBasis * pulsGlanz;

            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float camDist = max(1.0, length(mv.xyz));
            // M299: Fix für brillante, stabile Sternkerne ohne "Klumpen"-Effekt
            float basisGroesse = clamp(aGroesse * 2.8, 1.2, 12.0);
            gl_PointSize = basisGroesse * vPulsFaktor;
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
        varying float vPulsFaktor;
        varying float vPulsMagOffset;
        varying vec3 vPulsFarbe;
        void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float dist2 = dot(uv, uv);
            if (dist2 > 0.25) discard;

            // Airy-Disk-Näherung: harter weißer Kern, sanfter spektraler Abfall
            float kern = exp(-dist2 * 120.0);
            float halo = exp(-sqrt(dist2) * 15.0) * 0.4;
            float spikes = (exp(-abs(uv.y) * 50.0) * exp(-abs(uv.x) * 6.0) + exp(-abs(uv.x) * 50.0) * exp(-abs(uv.y) * 6.0)) * vSpikes;

            // Pulsations-Modulation: Helligkeitsänderung wirkt auf Kern und Halo
            float pulsMod = vPulsFaktor;
            float alpha = (kern * 1.5 + halo + spikes) * vFunkeln * pulsMod * (1.0 - vUnschaerfe * 0.5);
            
            // Farb-Mischung: Kern wird bei Pulsation heller/weißer
            vec3 color = mix(vPulsFarbe, vec3(1.0), kern * 0.6 * pulsMod);
            gl_FragColor = vec4(color, alpha);
        }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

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

export function gibPulsationsDaten() {
  return {
    typen: PULSATIONS_TYPEN,
    ueberriesen: BEKANNTE_UEBERRIESEN
  };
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
        gl_PointSize = clamp(680.0 / max(25.0, -mv.z), 4.0, 18.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (d > 1.0) discard;
        float a = exp(-d * d * 3.2) * 0.24;
        gl_FragColor = vec4(vCol * 1.25, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _nebelGruppe.add(new THREE.Points(geo, mat));
  szene.add(_nebelGruppe);
  return _nebelGruppe;
}

export function erzeugeGalaktischeNebelFilamente(szene) {
  if (_filamentGruppe) return _filamentGruppe;
  _filamentGruppe = new THREE.Group();
  _filamentGruppe.name = "GalaktischeNebelFilamente";

  const anzahlFilamente = 160;
  const punkteProFilament = 64;
  const gesamtPunkte = anzahlFilamente * punkteProFilament;

  const positionen = new Float32Array(gesamtPunkte * 3);
  const farben = new Float32Array(gesamtPunkte * 3);
  const alphas = new Float32Array(gesamtPunkte);
  const groessen = new Float32Array(gesamtPunkte);

  // Milchstraßen-Parameter (wie in erzeugeSternenfeld)
  const neigung = 0.66; // ~38 Grad
  const bandRadius = 95.0;
  const bandBreite = 0.95;

  // Subtile astronomische Farbpalette für Emissions- (H-Alpha), Reflexionsnebel (O-III) und zarte Staubschleier
  const emissionsFarben = [
    new THREE.Color(0x8c4a6b),
    new THREE.Color(0xa35a7e),
    new THREE.Color(0xb87294)
  ];
  const reflexionsFarben = [
    new THREE.Color(0x4a7ab5),
    new THREE.Color(0x5b89c4),
    new THREE.Color(0x7c9ed9)
  ];
  const staubFarben = [
    new THREE.Color(0x161224),
    new THREE.Color(0x1f1930),
    new THREE.Color(0x28203a)
  ];

  let idx = 0;
  for (let f = 0; f < anzahlFilamente; f++) {
    const basisLon = (f / anzahlFilamente) * Math.PI * 2;
    const basisBreite = (_perlin.noise3D(f * 0.3, 0, 0) - 0.5) * bandBreite * 0.7;
    const basisR = bandRadius + _perlin.noise3D(f * 0.3, 100, 0) * 12.0;

    const typWahl = _perlin.noise3D(f * 0.5, 200, 0);
    let farbPalette, basisAlpha, basisGroesse;
    if (typWahl > 0.1) { // Emissionsnebel
      farbPalette = emissionsFarben;
      basisAlpha = 0.068;
      basisGroesse = 13.0;
    } else if (typWahl > -0.3) { // Reflexionsnebel
      farbPalette = reflexionsFarben;
      basisAlpha = 0.062;
      basisGroesse = 12.0;
    } else { // Zarte Staubschleier
      farbPalette = staubFarben;
      basisAlpha = 0.028;
      basisGroesse = 13.5;
    }

    const farbeBase = farbPalette[f % farbPalette.length];

    for (let p = 0; p < punkteProFilament; p++) {
      const t = p / (punkteProFilament - 1);
      const filamentLaenge = 16.0 + _perlin.noise3D(f * 0.7, 300, 0) * 10.0;
      
      const lon = basisLon + (t - 0.5) * filamentLaenge / bandRadius * 0.95;
      const breite = basisBreite + _perlin.fbm(lon * 1.4, f * 0.35, t * 0.75) * 0.20;
      const r = basisR + _perlin.fbm(lon * 1.2, f * 0.25, 500) * 6.0;

      const bx = r * Math.cos(breite) * Math.cos(lon);
      const by = r * Math.sin(breite);
      const bz = r * Math.cos(breite) * Math.sin(lon);

      const x = bx;
      const y = by * Math.cos(neigung) - bz * Math.sin(neigung);
      const z = by * Math.sin(neigung) + bz * Math.cos(neigung);

      const noiseOffset = _perlin.fbm(lon * 2.2, f * 0.8, t * 1.1 + 1000);
      const perpStrength = noiseOffset * 0.75;
      const px = Math.cos(lon) * perpStrength;
      const py = 0;
      const pz = Math.sin(lon) * perpStrength;

      const pzGeneigt = py * Math.sin(neigung) + pz * Math.cos(neigung);
      const pyGeneigt = py * Math.cos(neigung) - pz * Math.sin(neigung);

      positionen[idx * 3] = x + px;
      positionen[idx * 3 + 1] = y + pyGeneigt;
      positionen[idx * 3 + 2] = z + pzGeneigt;

      const farbVariation = 1.0 + _perlin.noise3D(f * 2.0, t * 4.0, 2000) * 0.25;
      farben[idx * 3] = Math.min(1, farbeBase.r * farbVariation);
      farben[idx * 3 + 1] = Math.min(1, farbeBase.g * farbVariation);
      farben[idx * 3 + 2] = Math.min(1, farbeBase.b * farbVariation);

      // Hüllkurve: sanftes Auslaufen an den Filament-Enden
      const huellkurve = 0.25 + 0.75 * Math.sin(t * Math.PI);
      const dichteMod = 0.55 + 0.45 * _perlin.fbm(f * 0.6, t * 2.5, 3000);
      alphas[idx] = basisAlpha * huellkurve * dichteMod;

      groessen[idx] = basisGroesse * (0.8 + 0.4 * _perlin.noise3D(f * 1.2, t * 3.0, 4000)) * huellkurve * (0.9 + 0.2 * dichteMod);

      idx++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: { value: 0 }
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
        float pulsPhase = position.x * 0.04 + position.y * 0.025 + position.z * 0.055;
        vPuls = 0.92 + 0.08 * sin(uZeit * 0.4 + pulsPhase);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = length(mv.xyz);
        float camDist = max(12.0, vDist);
        float zoomFaktor = clamp(140.0 / camDist, 0.8, 3.5);
        gl_PointSize = aGroesse * zoomFaktor * vPuls;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      varying float vPuls;
      varying float vDist;
      void main() {
        vec2 centered = gl_PointCoord - vec2(0.5);
        float r2 = dot(centered, centered) * 4.0;
        if (r2 > 1.0) discard;

        // Weicher Gauß-Gas-Puff ohne harte Ränder
        float falloff = exp(-r2 * 2.2) * (1.0 - smoothstep(0.55, 1.0, r2));
        float distFade = clamp(1.0 - (vDist - 85.0) * 0.0012, 0.55, 1.0);

        float alpha = falloff * vAlpha * vPuls * distFade;
        if (alpha < 0.002) discard;

        vec3 finalCol = vCol * (1.0 + falloff * 0.35);
        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending
  });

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