// himmel.js – Prozedurales Sternenfeld (OBAFGKM), Doppelsterne, Deep-Sky-Nebel und Zodiakallicht
// M284: Fotografischer Sternpunkt-Shader – weiß-heißer Kern, spektraler Halo, Anti-Fuzzy, Magnituden-Staffelung

import { getPipe } from "./atmosphaere.js";

const _sternPositionen = [];
const _spektralDaten = [];
const _magnituden = [];
let _sternMeshRef = null;
let _doppelsterneGruppe = null;
let _nebelGruppe = null;
let _staubGruppe = null;
let _zodiakalGruppe = null;
const _doppelsternPaare = [];
const _zielFokusPos = new THREE.Vector3();
let _zielFokusRadius = 20.0;
let _zielFokusAktiv = 0.0;

// OBAFGKM Spektralklassen: [Klasse, RGB, Anteil-Gewicht, Basis-Groesse, Temp-Kelvin]
const OBAFGKM_KLASSEN = [
  { id: 0, name: "O", farbe: [0.26, 0.58, 1.00], gewicht: 0.08, groesse: 3.8, temp: 42000 },
  { id: 1, name: "B", farbe: [0.48, 0.76, 1.00], gewicht: 0.16, groesse: 3.2, temp: 20000 },
  { id: 2, name: "A", farbe: [0.86, 0.94, 1.00], gewicht: 0.18, groesse: 2.6, temp: 8500 },
  { id: 3, name: "F", farbe: [1.00, 0.98, 0.90], gewicht: 0.16, groesse: 2.3, temp: 6500 },
  { id: 4, name: "G", farbe: [1.00, 0.86, 0.40], gewicht: 0.16, groesse: 2.6, temp: 5500 },
  { id: 5, name: "K", farbe: [1.00, 0.54, 0.18], gewicht: 0.14, groesse: 2.9, temp: 4200 },
  { id: 6, name: "M", farbe: [1.00, 0.26, 0.20], gewicht: 0.12, groesse: 3.1, temp: 3000 }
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
  const absMagBasis = [ -4.5, -2.0, 0.5, 2.5, 4.0, 5.5, 8.0 ][klasse.id]; // O..M
  const distMod = 5.0 * Math.log10(distanz / 10.0);
  let mag = absMagBasis + distMod;
  if (istKatalogStern) mag -= 1.5; // Hauptsterne heller
  mag += (Math.random() - 0.5) * 0.8; // Streuung
  return Math.max(-2.5, Math.min(10.0, mag));
}

// M284: Magnitude -> scheinbare Größe (PointSize-Basis)
function magnitudeZuGroesse(mag, klasseGroesse) {
  // Pogson: Helligkeit ~ 2.512^(-mag), Größe ~ sqrt(Helligkeit)
  const helligkeit = Math.pow(2.512, -mag);
  return klasseGroesse * Math.sqrt(helligkeit * 80.0 + 0.5);
}

export function erzeugeSternenfeld(szene, anzahl = 12000) {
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

    const klasse = waehleSpektralKlasse(Math.random());
    spektral[i] = klasse.id;
    tempArr[i] = klasse.temp;
    _spektralDaten.push(klasse.id);

    // M284: Spektrale Farbe als Basis (nicht vorgebacken)
    farben[i * 3] = klasse.farbe[0];
    farben[i * 3 + 1] = klasse.farbe[1];
    farben[i * 3 + 2] = klasse.farbe[2];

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

  const uZeit = { value: 1.0 };
  const uFokusPos = { value: new THREE.Vector3() };
  const uFokusRadius = { value: 20.0 };
  const uFokusAktiv = { value: 0.0 };

  const pipe = getPipe();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: { value: 1.0 },
      uFokusPos: { value: new THREE.Vector3() },
      uFokusRadius: { value: 20.0 },
      uFokusAktiv: { value: 0.0 }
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
        float pulsFreq = mix(1.0, 2.5, fract(sin(pulsPhase) * 43758.5453));
        float puls = 0.90 + 0.12 * sin(uZeit * pulsFreq + pulsPhase);
        vPuls = puls;

        vSpikes = smoothstep(0.0, 4.0, -aMagnitude) * aIstHaupt;
        float distZuFokus = distance(position, uFokusPos);
        vUnschaerfe = smoothstep(uFokusRadius * 1.1, uFokusRadius * 3.0, distZuFokus) * uFokusAktiv;

        float funkelnBasis = 0.94 + 0.06 * sin(uZeit * 3.2 + pulsPhase);
        vFunkeln = funkelnBasis * puls;

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float camDist = max(1.0, length(mv.xyz));
        float zoomFaktor = clamp(600.0 / camDist, 0.5, 6.0);
        float basisGroesse = clamp(aGroesse * zoomFaktor, 3.0, 48.0);
        gl_PointSize = basisGroesse * puls * (1.15 + vUnschaerfe * 1.3);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vUnschaerfe;
      varying float vFunkeln;
      varying float vSpektral;
      varying float vSpikes;
      varying float vMagnitude;
      varying float vTemp;
      varying float vIstHaupt;
      varying float vPuls;

      vec3 blackbodyToRGB(float T) {
        float t = clamp(T / 10000.0, 0.1, 4.2);
        vec3 c;
        if (t < 0.66) {
          c.r = 1.0;
          c.g = 0.45 + 0.85 * t;
          c.b = 0.0;
        } else if (t < 1.5) {
          c.r = 1.0;
          c.g = 0.98;
          c.b = 0.6 + 0.4 * (t - 0.66) / 0.84;
        } else {
          c.r = 1.05 - 0.15 * (t - 1.5);
          c.g = 1.0;
          c.b = 1.0;
        }
        return clamp(c, 0.0, 1.0);
      }

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float edge = 1.0 - smoothstep(0.42, 0.50, d);
        
        // M285: Spektrales Glanz-Profil – weicher Kern, sichtbarer Halo, keine Dunkelfelder
        float u = vUnschaerfe;
        float dist = d * 2.0; // 0.0 – 1.0 am Punkt-Rand
        // Breiterer, hellerer Kern (Airy-nah), Halo & Glow großzügiger – keine Dunkelfelder
        float core = exp(-dist * mix(8.0, 4.0, u)) * 7.0;
        float halo = exp(-dist * mix(3.5, 2.5, u)) * 2.5;
        float glow = exp(-dist * 1.2) * 0.6;

        // Beugungs-Spikes für helle Hauptsterne
        float sX = exp(-abs(uv.y) * 48.0) * exp(-abs(uv.x) * 12.0);
        float sY = exp(-abs(uv.x) * 48.0) * exp(-abs(uv.y) * 12.0);
        float spikes = (sX + sY) * vSpikes * 0.85 * (1.0 - u);

        // Alpha: additiv, kein Abfall zu 0 im Übergang – durch Basis-Glow immer sichtbar
        float alpha = clamp((core + halo + glow + spikes) * edge + 0.02, 0.0, 1.0);
        alpha *= mix(1.0, 0.7, u); // Fokus-Blur dämpft nur noch leicht

        vec3 bbColor = blackbodyToRGB(vTemp);
        vec3 specWhite = mix(vec3(1.0, 1.0, 1.0), vec3(0.95, 0.98, 1.0), vSpektral / 6.0);
        
        // Weiche Überblendung: Kern weiß-heiß, Halo spektral, Glow grundhell – lückenlos
        vec3 baseCol = mix(vCol * 0.65 + bbColor * 0.35, specWhite, clamp(core * 0.3, 0.0, 1.0));
        vec3 finalCol = baseCol * (halo + glow + 0.25) + (specWhite * core * 1.6) + (specWhite * spikes * 0.95);
        finalCol *= vFunkeln * (1.2 + vIstHaupt * 0.6);
        
        gl_FragColor = vec4(finalCol, alpha);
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