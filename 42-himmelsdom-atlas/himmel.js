// himmel.js – Sternenfeld, Galaktische Gaswolken (M237), Kometen, Doppelsterne & Highlights
import { getPipe } from "./atmosphaere.js";
import { Store, Events } from "./app.js";

const ZODIAKAL_VERTEX = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ZODIAKAL_FRAGMENT = `
  layout (std140) uniform HimmelUniforms { float uZeit; };
  uniform vec3 uFarbe;
  uniform float uStaerke;
  uniform float uBreite;
  varying vec3 vDir;
  out vec4 fragColor;
  void main() {
    vec3 d = normalize(vDir);
    float band = exp(-d.y * d.y * uBreite);
    float welle = 0.72 + 0.28 * cos(atan(d.z, d.x) * 2.0 + uZeit * 0.04);
    float gegenschein = exp(-length(d - normalize(vec3(0.15, 0.0, -1.0))) * 2.8) * 0.55;
    float alpha = (band * welle + gegenschein * band) * uStaerke;
    if (alpha < 0.004) discard;
    fragColor = vec4(uFarbe, clamp(alpha, 0.0, 0.28));
  }
`;

let _sternPositionen = [];
let _spektralDaten = null;
let _sternMeshRef = null;
let _nebelMesh = null;
let _kometen = [];
let _doppelsterne = [];
let _pulsare = [];
let _deepSkyObjekte = [];
let _highlightGruppe = null;
let _highlightZeit = 0;
let _himmelUniformsGroup = null;

function _sicherHimmelUniforms() {
  if (!_himmelUniformsGroup) {
    _himmelUniformsGroup = new THREE.UniformsGroup();
    _himmelUniformsGroup.setName('HimmelUniforms');
    _himmelUniformsGroup.add(new THREE.Uniform(0)); // uZeit an Index 0
  }
  return _himmelUniformsGroup;
}

export function setzeSternMeshRef(mesh) { _sternMeshRef = mesh; }
export function gibSternPositionen() { return _sternPositionen; }
export function gibSpektralDaten() { return _spektralDaten; }

export function erzeugeSternenfeld(szene, anzahl = 5000) {
  const pos = new Float32Array(anzahl * 3);
  const col = new Float32Array(anzahl * 3);
  const spek = new Float32Array(anzahl);
  const groesse = new Float32Array(anzahl);
  _sternPositionen = new Array(anzahl);
  _spektralDaten = spek;

  const spektralFarben = [
    [0.62, 0.78, 1.0], [0.76, 0.88, 1.0], [0.96, 0.98, 1.0],
    [1.0, 0.97, 0.90], [1.0, 0.93, 0.76], [1.0, 0.78, 0.52], [1.0, 0.62, 0.46]
  ];

  for (let i = 0; i < anzahl; i++) {
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const rXY = Math.sqrt(Math.max(0, 1 - u * u));
    // Leichte Verdichtung entlang der galaktischen Ebene
    const galaktisch = i % 3 === 0 ? u * 0.32 : u;
    const norm = Math.hypot(rXY * Math.cos(phi), galaktisch, rXY * Math.sin(phi)) || 1;
    const radius = 58 + Math.random() * 52;
    const x = (rXY * Math.cos(phi) / norm) * radius;
    const y = (galaktisch / norm) * radius;
    const z = (rXY * Math.sin(phi) / norm) * radius;

    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    _sternPositionen[i] = new THREE.Vector3(x, y, z);

    const sKlasse = Math.floor(Math.pow(Math.random(), 1.15) * 7);
    spek[i] = sKlasse;
    const c = spektralFarben[Math.min(6, sKlasse)];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    groesse[i] = i < 450 ? (1.6 + Math.random() * 1.4) : (0.55 + Math.random() * 0.95);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSpektral", new THREE.BufferAttribute(spek, 1));
  geo.setAttribute("aGroesse", new THREE.BufferAttribute(groesse, 1));

  const mat = new THREE.PointsMaterial({ size: 0.3, vertexColors: true, transparent: true, opacity: 0.95 });
  const mesh = new THREE.Points(geo, mat);
  mesh.name = "Sternenfeld";
  _sternMeshRef = mesh;
  if (szene && !mesh.parent) szene.add(mesh);
  return mesh;
}

export function erzeugeSternenstaub(zielGruppe, anzahl = 1000) {
  if (!zielGruppe) return null;
  const pos = new Float32Array(anzahl * 3);
  const col = new Float32Array(anzahl * 3);
  for (let i = 0; i < anzahl; i++) {
    const phi = Math.random() * Math.PI * 2;
    const band = (Math.random() - 0.5) * 0.42;
    const r = 64 + Math.random() * 38;
    const cPhi = Math.cos(phi), sPhi = Math.sin(phi);
    const x = cPhi * r;
    const y = band * r * 0.7 + sPhi * r * 0.28;
    const z = sPhi * r;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const blau = 0.55 + Math.random() * 0.35;
    col[i * 3] = 0.35 * blau; col[i * 3 + 1] = 0.52 * blau; col[i * 3 + 2] = 0.95 * blau;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.14, vertexColors: true, transparent: true, opacity: 0.24,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  zielGruppe.add(pts);
  return pts;
}

// M237: Prozedurale galaktische Gaswolken mit Tiefeneffekt und Sternenlicht-Streuung
const GASWOLKEN_VERTEX = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GASWOLKEN_FRAGMENT = `
  layout (std140) uniform HimmelUniforms { float uZeit; };
  uniform float uGasDichte, uGasStreuung, uGasTiefe;
  uniform float uGasRayleigh, uGasMie, uGasAbsorption, uGasAnimSpeed;
  varying vec3 vDir;
  out vec4 fragColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i);
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise3(p);
      p = p * 2.07 + vec3(1.7, -1.3, 0.9);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 d = normalize(vDir);
    // Geneigte galaktische Ebene
    float bandKoord = d.y * 0.88 - d.z * 0.34 + d.x * 0.18;
    float bandMaske = exp(-bandKoord * bandKoord * 8.5);
    float kernGlow = exp(-bandKoord * bandKoord * 22.0);
    float t = uZeit * uGasAnimSpeed;

    // Dreischichtige Parallaxe für plastische Tiefenstaffelung
    float schichtNah = fbm(d * 8.2 + vec3(t * 0.12, 0.0, -t * 0.07));
    float schichtMittel = fbm(d * 16.0 * uGasTiefe + vec3(-t * 0.06, t * 0.09, t * 0.04));
    float schichtFern = fbm(d * 30.0 * uGasTiefe + vec3(t * 0.03, -t * 0.04, 1.8));
    float filament = smoothstep(0.12, 0.88, schichtNah * 0.48 + schichtMittel * 0.36 + schichtFern * 0.16);

    // Galaktische Sternhaufen-Verdichtungen (Sagittarius, Schwan, Cassiopeia, Orion-Arm)
    float knotenSagittarius = exp(-length(d - normalize(vec3(0.22, 0.12, -0.96))) * 4.8);
    float knotenSchwan = exp(-length(d - normalize(vec3(-0.55, 0.45, -0.68))) * 5.8);
    float knotenOrion = exp(-length(d - normalize(vec3(0.10, -0.25, -0.95))) * 6.2);
    float knotenCassiopeia = exp(-length(d - normalize(vec3(0.68, 0.52, 0.48))) * 5.5);
    float clusterVerdichtung = (knotenSagittarius * 1.5 + knotenSchwan * 1.0 + knotenOrion * 0.85 + knotenCassiopeia * 0.75) * bandMaske;

    // Staub-Absorptionsbänder in der galaktischen Ebene (Dunkelnebel-Silhouetten)
    float staubAder = smoothstep(0.26, 0.84, fbm(d * 13.5 + vec3(4.1, 1.2, -2.4))) * exp(-bandKoord * bandKoord * 36.0);
    float dichte = max(0.0, (filament * bandMaske * 1.4 + clusterVerdichtung * 0.95) * uGasDichte * 2.8 - staubAder * uGasAbsorption * 1.8);

    // Farbdifferenzierung: Warmes galaktisches Zentrum, H-II Emissions-Magenta & Saphirblau-Streuung
    vec3 kerngold = vec3(1.0, 0.76, 0.48) * (kernGlow * 0.75 + knotenSagittarius * 1.1);
    vec3 emissionPink = vec3(0.95, 0.30, 0.65) * (knotenOrion * 1.1 + knotenSchwan * 0.6 + schichtNah * 0.4);
    vec3 rayleighFarbe = vec3(0.18, 0.45, 0.98) * uGasRayleigh;
    vec3 mieFarbe = vec3(0.72, 0.55, 0.98) * (uGasMie * 1.3 + filament * uGasStreuung * 0.7);

    vec3 nebelFarbe = mix(rayleighFarbe * schichtNah + mieFarbe * schichtMittel, kerngold + emissionPink, clamp(bandMaske * 0.70 + clusterVerdichtung * 0.85, 0.0, 1.0)) * (0.85 + 0.65 * uGasStreuung);

    float alpha = clamp(dichte * 0.62, 0.0, 0.42);
    if (alpha < 0.005) discard;
    fragColor = vec4(nebelFarbe, alpha);
  }
`;

export function erzeugeDeepSpaceNebel(zielGruppe) {
  if (!zielGruppe || _nebelMesh) return _nebelMesh;
  const pipe = getPipe();
  const group = _sicherHimmelUniforms();
  const geo = new THREE.SphereGeometry(105, 48, 32);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uGasDichte: pipe?.holeUniform("uGasDichte", 0.38) || { value: 0.38 },
      uGasStreuung: pipe?.holeUniform("uGasStreuung", 0.65) || { value: 0.65 },
      uGasTiefe: pipe?.holeUniform("uGasTiefe", 1.3) || { value: 1.3 },
      uGasRayleigh: pipe?.holeUniform("uGasRayleigh", 0.72) || { value: 0.72 },
      uGasMie: pipe?.holeUniform("uGasMie", 0.18) || { value: 0.18 },
      uGasAbsorption: pipe?.holeUniform("uGasAbsorption", 0.1) || { value: 0.1 },
      uGasAnimSpeed: pipe?.holeUniform("uGasAnimSpeed", 0.09) || { value: 0.09 }
    },
    uniformsGroups: [group],
    glslVersion: THREE.GLSL3,
    vertexShader: GASWOLKEN_VERTEX,
    fragmentShader: GASWOLKEN_FRAGMENT,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _nebelMesh = new THREE.Mesh(geo, mat);
  _nebelMesh.name = "GalaktischeGaswolken";
  _nebelMesh.frustumCulled = false;
  zielGruppe.add(_nebelMesh);
  
    // M253: Integration der Staubfilamente und Zodiakallicht-Ebenen mit Pipeline-Registrierung
  erzeugeZodiakalLicht(zielGruppe);
  erzeugeStaubFilamente(zielGruppe);

  if (pipe && typeof pipe.registriereShader === "function") {
    pipe.registriereShader("GalaktischeGaswolken", mat, { typ: "Mesh", modul: "himmel" });
  }
  
  // M253: Staubfilamente und Zodiakallicht-Ebenen finalisieren
  erzeugeZodiakalLicht(zielGruppe);
  erzeugeStaubFilamente(zielGruppe);
  
  return _nebelMesh;
}

export function erzeugePulsarLeuchtfeuer(zielGruppe) {
  if (!zielGruppe) return;
  const orte = [[-42, 26, -55], [48, -18, -46], [-18, -38, 52]];
  orte.forEach((p, idx) => {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], p[2]);
    const kern = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x99eeff, transparent: true, opacity: 0.85 })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0x55ccff, side: THREE.DoubleSide, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    g.add(kern, ring);
    g.userData = { ring, phase: idx * 2.1 };
    zielGruppe.add(g);
    _pulsare.push(g);
  });
}

export function aktualisierePulsarSignale(dt, zeit = 0) {
  _pulsare.forEach((p) => {
    const t = (zeit * 1.8 + p.userData.phase) % (Math.PI * 2);
    const s = 0.7 + 0.55 * (0.5 + 0.5 * Math.sin(t));
    p.userData.ring.scale.setScalar(s);
    p.userData.ring.material.opacity = 0.15 + 0.35 * (1.0 - (s - 0.7) / 0.55);
  });
}

export function erzeugeIAUGrenzen(zielGruppe) {
  if (!zielGruppe) return;
  const mat = new THREE.LineBasicMaterial({ color: 0x2a4a7a, transparent: true, opacity: 0.14, depthWrite: false });
  [-30, 0, 30].forEach((deg) => {
    const lat = (deg * Math.PI) / 180;
    const r = Math.cos(lat) * 92;
    const y = Math.sin(lat) * 92;
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    zielGruppe.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat));
  });
}

export function erzeugeKometen(zielGruppe) {
  if (!zielGruppe) return;
  [0, 1].forEach((idx) => {
    const g = new THREE.Group();
    const kopf = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xaaf0ff : 0xffe4aa })
    );
    const schweifPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-4.2, 1.1, -1.8)];
    const schweif = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(schweifPts),
      new THREE.LineBasicMaterial({ color: idx === 0 ? 0x66ccff : 0xffbb66, transparent: true, opacity: 0.55 })
    );
    g.add(kopf, schweif);
    g.userData = { winkel: idx * Math.PI, radius: 54 + idx * 14, tempo: 0.08 + idx * 0.04, neigung: 0.35 - idx * 0.6 };
    zielGruppe.add(g);
    _kometen.push(g);
  });
}

export function aktualisiereKometen(dt) {
  _kometen.forEach((k) => {
    k.userData.winkel += dt * k.userData.tempo;
    const w = k.userData.winkel, r = k.userData.radius;
    k.position.set(Math.cos(w) * r, Math.sin(w * 0.7) * 18 * k.userData.neigung, Math.sin(w) * r * 0.85);
    k.lookAt(0, 0, 0);
  });
}

export function erzeugeDoppelsternsysteme(zielGruppe) {
  if (!zielGruppe) return;
  const orte = [[28, 22, -48], [-34, -14, -44], [14, -28, 46]];
  orte.forEach((p, idx) => {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], p[2]);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0x99ccff }));
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffcc88 }));
    const bahnPts = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      bahnPts.push(new THREE.Vector3(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4));
    }
    const bahn = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(bahnPts),
      new THREE.LineBasicMaterial({ color: 0x5577aa, transparent: true, opacity: 0.28 })
    );
    g.add(s1, s2, bahn);
    g.userData = { s1, s2, phase: idx * 1.7 };
    zielGruppe.add(g);
    _doppelsterne.push(g);
  });
}

export function aktualisiereDoppelsternsysteme(dt, zeit = 0) {
  _doppelsterne.forEach((d) => {
    const w = zeit * 1.2 + d.userData.phase;
    d.userData.s1.position.set(Math.cos(w) * 0.5, 0, Math.sin(w) * 0.5);
    d.userData.s2.position.set(-Math.cos(w) * 1.4, 0, -Math.sin(w) * 1.4);
  });
}

export function initialisiereSektorHighlights(szene) {
  if (!szene || _highlightGruppe) return;
  _highlightGruppe = new THREE.Group();
  _highlightGruppe.name = "HimmelHighlights";
  szene.add(_highlightGruppe);
}

export function aktiviereSektorHighlight() {
  Store.subscribe(Events.FOKUS_WECHSEL, (sb) => {
    if (sb) highlightSternbilderIn3D([sb]);
  });
}
export function deaktiviereSektorHighlights() {
  if (_highlightGruppe) _highlightGruppe.clear();
}

export function highlightSternbilderIn3D(sternbilder = []) {
  if (!_highlightGruppe) return;
  _highlightGruppe.clear();
  // Fokus-Rahmen wird zentral über das schlanke Astrolabium-Retikel in kameraSteuerung.js dargestellt.
  return sternbilder.length;
}

export function aktualisiereHimmelHighlight(dt) {
  _highlightZeit += dt;
  if (_highlightGruppe) {
    _highlightGruppe.children.forEach((c) => {
      c.rotation.z = _highlightZeit * 0.35;
    });
  }
}

export function erzeugeStaubFilamente(zielGruppe) {
  if (!zielGruppe) return null;
  const staubGruppe = new THREE.Group();
  staubGruppe.name = "InterstellareStaubFilamente";
  staubGruppe.rotation.set(0.22, 0.0, -0.34);

  const pos = [];
  const col = [];
  const anzahlStraenge = 10;

  for (let s = 0; s < anzahlStraenge; s++) {
    const startW = (s / anzahlStraenge) * Math.PI * 2;
    const bogenLaenge = 0.85 + (s % 3) * 0.42;
    const rBasis = 68 + (s % 4) * 7.2;
    const yBasis = ((s % 5) - 2) * 3.4;
    const wellenFreq = 2.5 + (s % 3) * 1.3;
    const warm = s % 3 === 0;
    const linienPts = [];

    for (let k = 0; k <= 48; k++) {
      const t = k / 48;
      const w = startW + t * bogenLaenge;
      const r = rBasis + Math.sin(t * Math.PI * 2 + s) * 2.4;
      const y = yBasis + Math.sin(t * Math.PI * wellenFreq + s * 1.7) * 3.2;
      const x = Math.cos(w) * r;
      const z = Math.sin(w) * r;
      linienPts.push(new THREE.Vector3(x, y, z));

      // Feine Staub-Partikel entlang des Filaments
      const schwarm = 2 + (k % 2);
      for (let m = 0; m < schwarm; m++) {
        const streu = 0.9 + Math.random() * 1.8;
        pos.push(
          x + (Math.random() - 0.5) * streu,
          y + (Math.random() - 0.5) * streu * 0.7,
          z + (Math.random() - 0.5) * streu
        );
        const h = 0.65 + Math.random() * 0.35;
        if (warm) {
          col.push(0.88 * h, 0.58 * h, 0.42 * h);
        } else {
          col.push(0.38 * h, 0.62 * h, 0.96 * h);
        }
      }
    }

    const lGeo = new THREE.BufferGeometry().setFromPoints(linienPts);
    const lMat = new THREE.LineBasicMaterial({
      color: warm ? 0xd99264 : 0x5c8ee6,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    staubGruppe.add(new THREE.Line(lGeo, lMat));
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const staubTex = _glowTex("rgba(220,235,255,0.7)", "rgba(100,150,230,0.2)", 0.22);
  const pMat = new THREE.PointsMaterial({
    size: 0.45,
    map: staubTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const punkte = new THREE.Points(pGeo, pMat);
  punkte.userData.isStaub = true;
  punkte.frustumCulled = false;
  staubGruppe.add(punkte);

  const pipe = getPipe();
  if (pipe && typeof pipe.registriereShader === "function") {
    pipe.registriereShader("StaubFilamente", pMat, { typ: "Points", modul: "himmel" });
  }

  zielGruppe.add(staubGruppe);
  return staubGruppe;
}

export function erzeugeZodiakalLicht(zielGruppe) {
  if (!zielGruppe) return null;
  const pipe = getPipe();
  const group = _sicherHimmelUniforms();
  const zodiakalGruppe = new THREE.Group();
  zodiakalGruppe.name = "ZodiakalLichtTiefenebenen";
  zodiakalGruppe.rotation.set(0.16, 0.22, 0.41);

  const ebenen = [
    { radius: 86, farbe: new THREE.Color(0xffcc77), staerke: 0.11, breite: 18.0, name: "ZodiakEbene_Innen" },
    { radius: 99, farbe: new THREE.Color(0x6b9eff), staerke: 0.075, breite: 9.5, name: "ZodiakEbene_Aussen" }
  ];

  ebenen.forEach((eb) => {
    const geo = new THREE.SphereGeometry(eb.radius, 48, 24);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uFarbe: { value: eb.farbe },
        uStaerke: { value: eb.staerke },
        uBreite: { value: eb.breite }
      },
      uniformsGroups: [group],
      glslVersion: THREE.GLSL3,
      vertexShader: ZODIAKAL_VERTEX,
      fragmentShader: ZODIAKAL_FRAGMENT,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = eb.name;
    mesh.frustumCulled = false;
    zodiakalGruppe.add(mesh);
    if (pipe && typeof pipe.registriereShader === "function") {
      pipe.registriereShader(eb.name, mat, { typ: "Mesh", modul: "himmel" });
    }
  });

  zielGruppe.add(zodiakalGruppe);
  return zodiakalGruppe;
}

function _glowTex(innen, mittel, k = 0.16) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const ctx = c.getContext("2d"), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, innen); g.addColorStop(k, mittel);
  g.addColorStop(0.55, mittel.replace(/[\d.]+\)$/, "0.18)")); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}

function _dsLabel(text, farbe) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 48;
  const ctx = c.getContext("2d");
  ctx.font = "600 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(4,10,24,0.58)"; ctx.beginPath(); ctx.roundRect(16, 6, 224, 36, 18); ctx.fill();
  ctx.strokeStyle = farbe; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.stroke();
  ctx.globalAlpha = 0.92; ctx.fillStyle = farbe; ctx.fillText(text, 128, 25);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.88, depthWrite: false }));
  sp.scale.set(9.0, 1.7, 1);
  return sp;
}

function _dsSprite(tex, sx, sy, op, col = 0xffffff) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(sx, sy, 1);
  return sp;
}

export function erzeugeDeepSkyObjekte(zielGruppe) {
  if (!zielGruppe || _deepSkyObjekte.length > 0) return _deepSkyObjekte;

  // 1. Plejaden (M45) - Räumliche Staffelung durch Saphir-Reflexionsnebel & 7-Hauptstern-Cluster
  const plej = new THREE.Group(); plej.name = "DeepSky_Plejaden"; plej.position.set(-24, 15, -48); plej.lookAt(0, 0, 0);
  const pTex = _glowTex("rgba(255,255,255,1)", "rgba(120,185,255,0.72)", 0.08);
  const pNebTex = _glowTex("rgba(100,170,255,0.35)", "rgba(30,80,180,0.15)", 0.35);

  const reflexionsNebel = _dsSprite(pNebTex, 7.2, 5.5, 0.32, 0x80c0ff);
  plej.add(reflexionsNebel);

  [[-1.2, 0.8, 1.4], [-0.5, 1.1, 1.1], [0.3, 0.6, 1.3], [0.8, -0.2, 1.2], [1.1, -0.6, 1.1], [0.4, -0.9, 1.0], [-0.3, -0.7, 1.1]].forEach(([x, y, s]) => {
    const sp = _dsSprite(pTex, s * 0.95, s * 0.95, 0.88, 0xebf6ff); sp.position.set(x * 1.6, y * 1.6, s * 0.15); plej.add(sp);
    const nSp = _dsSprite(pNebTex, s * 2.2, s * 2.2, 0.28, 0x64b4ff); nSp.position.set(x * 1.6, y * 1.6, s * 0.05); plej.add(nSp);
  });

  const pPts = []; for (let i = 0; i < 40; i++) pPts.push((Math.random() - 0.5) * 4.6, (Math.random() - 0.5) * 3.6, (Math.random() - 0.5) * 0.8);
  plej.add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pPts, 3)), new THREE.PointsMaterial({ color: 0xaadeff, size: 0.14, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })));
  const pLbl = _dsLabel("M45 Plejaden", "#9cd4ff"); pLbl.position.set(0, -4.5, 0); plej.add(pLbl);
  zielGruppe.add(plej); _deepSkyObjekte.push(plej);

  // 2. Orionnebel (M42) - Plastische H-II Emissionsschichten & Trapez-Gaskern
  const orion = new THREE.Group(); orion.name = "DeepSky_Orionnebel"; orion.position.set(3, -10, -54); orion.lookAt(0, 0, 0);
  const oAussen = _dsSprite(_glowTex("rgba(255,110,180,0.42)", "rgba(160,30,110,0.20)", 0.45), 10.8, 7.8, 0.32);
  const oMittel = _dsSprite(_glowTex("rgba(120,230,255,0.65)", "rgba(220,100,200,0.38)", 0.28), 6.5, 4.8, 0.48);
  const oKern = _dsSprite(_glowTex("rgba(240,255,255,0.95)", "rgba(100,230,255,0.60)", 0.18), 3.8, 3.0, 0.75);
  const tPts = []; for (let i = 0; i < 64; i++) tPts.push((Math.random() - 0.5) * 4.8, (Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 0.9);
  orion.add(oAussen, oMittel, oKern, new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(tPts, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })));
  const oLbl = _dsLabel("M42 Orionnebel", "#ffb3dc"); oLbl.position.set(0, -5.2, 0); orion.add(oLbl);
  orion.userData = { typ: "nebel", kern: oKern }; zielGruppe.add(orion); _deepSkyObjekte.push(orion);

  // 3. Andromedagalaxie (M31) - Geneigte Spiral-Disk mit warmem galaktischen Kern
  const andro = new THREE.Group(); andro.name = "DeepSky_Andromeda"; andro.position.set(23, 24, -46); andro.lookAt(0, 0, 0);
  const disk = new THREE.Group(); disk.rotation.set(0.95, 0.25, -0.45);
  andro.add(_dsSprite(_glowTex("rgba(165,195,255,0.35)", "rgba(90,130,235,0.20)", 0.22), 9.6, 4.2, 0.30));
  andro.add(_dsSprite(_glowTex("rgba(255,248,220,0.95)", "rgba(255,190,105,0.68)", 0.09), 3.8, 2.4, 0.78));
  const gPos = [], gCol = [];
  for (let i = 0; i < 280; i++) {
    const t = Math.pow(Math.random(), 0.72), r = 0.45 + t * 5.2, w = (i % 2) * Math.PI + t * 3.6 + (Math.random() - 0.5) * (0.42 + t * 0.38), m = Math.min(1, t * 1.12);
    gPos.push(Math.cos(w) * r, (Math.random() - 0.5) * 0.25 * (1 - t * 0.5), Math.sin(w) * r);
    gCol.push(1 - m * 0.40, 0.94 - m * 0.16, 0.78 + m * 0.22);
  }
  const gGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3)).setAttribute("color", new THREE.Float32BufferAttribute(gCol, 3));
  disk.add(new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0.90, blending: THREE.AdditiveBlending, depthWrite: false })));
  const aLbl = _dsLabel("M31 Andromeda", "#ffe0a8"); aLbl.position.set(0, -3.8, 0);
  andro.add(disk, aLbl); andro.userData = { typ: "galaxie", disk }; zielGruppe.add(andro); _deepSkyObjekte.push(andro);
  return _deepSkyObjekte;
}

export function aktualisiereDeepSkyObjekte(dt, zeit = 0) {
  _deepSkyObjekte.forEach((o) => {
    if (o.userData?.typ === "galaxie") o.userData.disk.rotation.y += dt * 0.05;
    else if (o.userData?.typ === "nebel") o.userData.kern.material.opacity = 0.56 + 0.08 * Math.sin(zeit * 1.4);
  });
}


export function aktualisiereHimmel(kamera, dt) {
  _highlightZeit += dt;
  if (_himmelUniformsGroup) {
    _himmelUniformsGroup.uniforms[0].value = _highlightZeit;
  }
  aktualisiereKometen(dt);
  aktualisiereDeepSkyObjekte(dt, _highlightZeit);
}