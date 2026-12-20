// Modul für visuelle Politur: Funkel-Shader für Sterne und sphärische Himmelsdom-Projektion
// M195: Atmosphärische Extinktion & Rayleigh-Streuung für physikalisch korrekte Horizont-Dimmung

export const SHADER_KONSTANTEN = {
  FUNKEL: {
    KERN_EXPONENT: 124.0, // M216: Ultra-scharfer Kern für Anti-Fuzzy-Präzision
    BLOOM_SCHWELLE: 0.92,
    LOD_NAH: 14.0,
    LOD_FERN: 320.0,
    LOD_MIN_OPAZITAET: 0.52,
    SPEKTRAL_AKTIV: 1.0,
    BEWEGUNGS_FAKTOR: 0.0,
    TAA_AKTIV: 1.0,
    TAA_STAERKE: 0.85,
    BASIS_GROESSE: 340.0,
    MIN_PUNKTGROESSE: 1.8, // M216: Leicht erhöht für 4K-Klarheit
    MAX_PUNKTGROESSE: 3.8, 
    INTENSITAET_BASE: 0.85,
    INTENSITAET_VAR: 0.25,
    TEMPO_BASE: 1.1,
    TEMPO_VAR: 1.8,
    FUNKEL_WELLE_GEWICHT: 0.7,
    FUNKEL_MIKRO_GEWICHT: 0.3,
    MIKRO_FAKTOR: 2.3,
    PHASE_MIKRO_FAKTOR: 1.7,
    BEWEGUNGS_DAempfung: 0.72,
    NAH_SKALA_START: 4.0,
    FERN_FAKTOR_START: 70.0,
    ZENTRUM_DIST_AUSSEN_START: 85.0,
    ZENTRUM_DIST_AUSSEN_ENDE: 115.0,
    SEITE_GLATT_START: -0.30,
    SEITE_GLATT_ENDE: 0.45,
    HEMI_FAKTOR_MIN: 0.38,
    BEWEGUNGS_OPACITY_FAKTOR: 0.90,
    GROESSE_NAH_FAKTOR: 1.08,
    GROESSE_INTENSITAET_FAKTOR: 0.20,
    DOM_TIEFE_GROESSE_FAKTOR: 0.8,
    RAND_WEICH_GLATT_START: 0.90,
    RAND_WEICH_GLATT_ENDE: 0.05,
    TAA_KERN_DAempfung: 0.25,
    HALO_EXPONENT: 14.0, // M216: Engeres Halo für mehr Definition
    HALO_BASE: 0.0012,
    HALO_INTENSITAET_FAKTOR: 0.005,
    HALO_INTENSITAET_GLATT_START: 0.7,
    KERN_MULTIPLIKATOR: 2.7,
    HALO_MULTIPLIKATOR: 0.035,
    SPEKTRAL_KERN_GLATT_START: 0.0,
    SPEKTRAL_KERN_GLATT_ENDE: 0.8,
    SPEKTRAL_KERN_FAKTOR: 0.35,
    // Politur: leicht gedämpftes Mikro-Funkeln für ruhigere Sterne
    MIKRO_DAempfung: 0.85
  },
  // Cluster-Shader
    CLUSTER: {
    LEUCHT_STAERKE: 0.95,
    HALO_WEICHHEIT: 0.55,
    KERN_KONTRAST: 1.85,
    BASIS_BLOOM_SCHWELLE: 0.65,
    BASIS_LEUCHT_STAERKE: 0.72,
    ZEIT_FAKTOR: 0.45,
    POS_FAKTOR: 0.12,
    ATEM_FAKTOR: 0.1,
    ATEM_BASE: 0.9,
    CLUSTER_LOD_FAKTOR: 0.55,
    CLUSTER_LOD_START: 55.0,
    CLUSTER_LOD_ENDE: 128.0,
    DOM_TIEFE_START: -115.0,
    DOM_TIEFE_ENDE: -45.0,
    DOM_TIEFE_MIN: 0.32,
    PUNKTGROESSE_BASE: 480.0,
    PUNKTGROESSE_MIN_Z: 10.0,
    PUNKTGROESSE_MIN: 2.0,
    PUNKTGROESSE_MAX: 12.0,
    DOM_TIEFE_GROESSE_FAKTOR: 0.75,
    GAUSS_FAKTOR: 7.2,
    GAUSS_ABFALL: 1.0,
    KERN_POTENZ_BASE: 1.0,
    KERN_FAKTOR: 0.18,
    ALPHA_KERN_FAKTOR: 0.12
  },
  // M195: Atmosphärische Extinktion & Rayleigh-Streuung
  ATMOSPHAERE: {
    // Extinktion: Magnituden-Verlust pro Luftmasse (mag/airmass)
    EXTINKTIONSKOEFFIZIENT: 0.25,      // typisch ~0.2-0.3 mag/airmass im Visuellen
    // Rayleigh-Streuung: Wellenlängenabhängigkeit ~ λ^-4
    // Relativer Blau-Verlust vs Rot bei Horizont (Zentrum=1.0, Horizont~0.3)
    RAYLEIGH_BLAU_VERLUST: 0.65,       // Blau-Kanal wird stärker gestreut
    RAYLEIGH_GRUEN_VERLUST: 0.35,      // Grün moderat
    RAYLEIGH_ROT_VERLUST: 0.10,        // Rot am wenigsten
    // Horizont-Höhe in Weltkoordinaten (Y=0), Sternkuppel Radius ~100
    HORIZONT_HOEHE: 0.0,
    // Minimale Transmission am Horizont (verhindert komplettes Verschwinden)
    MIN_TRANSMISSION: 0.08,
    // Zenit-Transmission (über Kopf ~keine Extinktion)
    ZENIT_TRANSMISSION: 0.98,
    // Aktivierungsschalter (1.0 = an, 0.0 = aus)
    AKTIV: 1.0
  }
};

// Registry-Integration: Uniforms werden zentral über die Pipeline verwaltet
const getPipe = () => (window.APP_PIPELINE ? window.APP_PIPELINE : null);

const _lokaleUniforms = new Map();

export function holeUniform(name, standardWert) {
  const pipe = getPipe();
  if (pipe?.holeUniform) {
    return pipe.holeUniform(name, standardWert);
  }
  if (!_lokaleUniforms.has(name)) {
    _lokaleUniforms.set(name, { value: standardWert });
  }
  return _lokaleUniforms.get(name);
}

export function initialisiereAtmosphaereUniforms(pipeline) {
  const pipe = pipeline || getPipe();
  const defs = {
    uZeit: 0,
    uBloomSchwelle: SHADER_KONSTANTEN.FUNKEL.BLOOM_SCHWELLE,
    uKernExponent: SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT,
    uNahDistanz: SHADER_KONSTANTEN.FUNKEL.LOD_NAH,
    uFernDistanz: SHADER_KONSTANTEN.FUNKEL.LOD_FERN,
    uLodMinOpazitaet: SHADER_KONSTANTEN.FUNKEL.LOD_MIN_OPAZITAET,
    uSpektralAktiv: SHADER_KONSTANTEN.FUNKEL.SPEKTRAL_AKTIV,
    uBewegungsFaktor: SHADER_KONSTANTEN.FUNKEL.BEWEGUNGS_FAKTOR,
    uTaaAktiv: SHADER_KONSTANTEN.FUNKEL.TAA_AKTIV,
    uTaaStaerke: SHADER_KONSTANTEN.FUNKEL.TAA_STAERKE,
    uExtinktionsKoef: SHADER_KONSTANTEN.ATMOSPHAERE.EXTINKTIONSKOEFFIZIENT,
    uRayleighBlauVerlust: SHADER_KONSTANTEN.ATMOSPHAERE.RAYLEIGH_BLAU_VERLUST,
    uRayleighGruenVerlust: SHADER_KONSTANTEN.ATMOSPHAERE.RAYLEIGH_GRUEN_VERLUST,
    uRayleighRotVerlust: SHADER_KONSTANTEN.ATMOSPHAERE.RAYLEIGH_ROT_VERLUST,
    uHorizontHoehe: SHADER_KONSTANTEN.ATMOSPHAERE.HORIZONT_HOEHE,
    uMinTransmission: SHADER_KONSTANTEN.ATMOSPHAERE.MIN_TRANSMISSION,
    uZenitTransmission: SHADER_KONSTANTEN.ATMOSPHAERE.ZENIT_TRANSMISSION,
    uAtmosphaereAktiv: SHADER_KONSTANTEN.ATMOSPHAERE.AKTIV,
    uAntiFuzzy: 1.0,
    uLeuchtStaerke: SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE,
    uHaloWeichheit: SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT,
    uKernKontrast: SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST
  };
  for (const [key, val] of Object.entries(defs)) {
    if (pipe?.holeUniform) {
      pipe.holeUniform(key, val);
    } else {
      holeUniform(key, val);
    }
  }
}

export const _funkelUniforms = {
  get uZeit() { return holeUniform("uZeit", 0); },
  get uBloomSchwelle() { return holeUniform("uBloomSchwelle", 0.72); },
  get uKernExponent() { return holeUniform("uKernExponent", SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT); },
  get uLodNah() { return holeUniform("uNahDistanz", 12.0); },
  get uLodFern() { return holeUniform("uFernDistanz", 550.0); },
  get uLodMinOpazitaet() { return holeUniform("uLodMinOpazitaet", 0.92); },
  get uSpektralAktiv() { return holeUniform("uSpektralAktiv", 1.0); },
  get uBewegungsFaktor() { return holeUniform("uBewegungsFaktor", 0.0); },
  get uTaaAktiv() { return holeUniform("uTaaAktiv", 1.0); },
  get uTaaStaerke() { return holeUniform("uTaaStaerke", 0.88); },
  get uExtinktionsKoef() { return holeUniform("uExtinktionsKoef", 0.25); },
  get uRayleighBlauVerlust() { return holeUniform("uRayleighBlauVerlust", 0.65); },
  get uRayleighGruenVerlust() { return holeUniform("uRayleighGruenVerlust", 0.35); },
  get uRayleighRotVerlust() { return holeUniform("uRayleighRotVerlust", 0.10); },
  get uHorizontHoehe() { return holeUniform("uHorizontHoehe", 0); },
  get uMinTransmission() { return holeUniform("uMinTransmission", 0.08); },
  get uZenitTransmission() { return holeUniform("uZenitTransmission", 0.98); },
  get uAtmosphaereAktiv() { return holeUniform("uAtmosphaereAktiv", 1.0); }
};

let _clusterLeuchten = null;
export const _clusterUniforms = {
  get uLeuchtStaerke() { return holeUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE); },
  get uHaloWeichheit() { return holeUniform("uHaloWeichheit", SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT); },
  get uKernKontrast() { return holeUniform("uKernKontrast", SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST); },
  get uZeit() { return holeUniform("uZeit", 0); }
};
let _horizontMesh = null;

export function erzeugeAtmosphaerenHorizont(szene) {
  if (!szene || _horizontMesh) return _horizontMesh;
  const geo = new THREE.RingGeometry(94, 102, 64);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: holeUniform("uZeit", 0),
      uAtmosphaereAktiv: holeUniform("uAtmosphaereAktiv", 1.0),
      uRayleighBlauVerlust: holeUniform("uRayleighBlauVerlust", 0.65)
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uZeit, uAtmosphaereAktiv, uRayleighBlauVerlust;
      varying vec3 vWorldPos;
      void main() {
        if (uAtmosphaereAktiv < 0.5) discard;
        float dist = length(vWorldPos.xz);
        float rand = smoothstep(94.0, 98.0, dist) * (1.0 - smoothstep(98.0, 102.0, dist));
        float puls = 0.85 + 0.15 * sin(uZeit * 0.9 + dist * 0.1);
        vec3 farbe = mix(vec3(0.25, 0.55, 0.95), vec3(0.95, 0.50, 0.25), uRayleighBlauVerlust * 0.75);
        gl_FragColor = vec4(farbe, rand * 0.35 * puls);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  _horizontMesh = new THREE.Mesh(geo, mat);
  _horizontMesh.position.y = 0;
  szene.add(_horizontMesh);
  if (typeof getPipe()?.registriereShader === "function") {
    getPipe().registriereShader("AtmosphaerenHorizont", mat, { typ: "Mesh", modul: "atmosphaere" });
  }
  return _horizontMesh;
}

let _vorigeKameraPos = null;
let _vorigeKameraQuat = null;
let _geglaetteteBewegung = 0.0;
let _basisBloomSchwelle = SHADER_KONSTANTEN.CLUSTER.BASIS_BLOOM_SCHWELLE;
let _basisLeuchtStaerke = SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE;

// Vertex-Shader als Konstante (wiederverwendbar, besser cachebar)
// M195: vAltitude (Höhenwinkel in Grad) für atmosphärische Extinktion berechnet
const FUNKEL_VERTEX_SHADER = `
  uniform float uZeit, uLodNah, uLodFern, uLodMinOpazitaet, uBewegungsFaktor, uTaaAktiv;
  uniform float uHorizontHoehe;
  attribute float aPhase, aTempo, aIntensitaet, aSpektral;
  attribute vec3 color;
  varying vec3 vFarbe;
  varying float vFunkeln, vIntensitaet, vLodOpazitaet, vSpektral, vPointSize, vBewegungsStabil;
  varying float vAltitude;  // M195: Höhenwinkel über Horizont in Grad (-90..+90)

  void main() {
    vFarbe = color;
    vSpektral = aSpektral;
    float bewegung = uBewegungsFaktor * uTaaAktiv;
    vBewegungsStabil = bewegung;

    float welle = 0.5 + 0.5 * sin(uZeit * aTempo + aPhase);
    float mikro = 0.5 + 0.5 * sin(uZeit * (aTempo * ${SHADER_KONSTANTEN.FUNKEL.MIKRO_FAKTOR.toFixed(1)}) + aPhase * ${SHADER_KONSTANTEN.FUNKEL.PHASE_MIKRO_FAKTOR.toFixed(1)});
    float mikroGedaempft = mikro * ${SHADER_KONSTANTEN.FUNKEL.MIKRO_DAempfung.toFixed(2)};
    vFunkeln = mix(${SHADER_KONSTANTEN.FUNKEL.FUNKEL_WELLE_GEWICHT.toFixed(2)} + ${SHADER_KONSTANTEN.FUNKEL.FUNKEL_MIKRO_GEWICHT.toFixed(2)} * (${SHADER_KONSTANTEN.FUNKEL.FUNKEL_WELLE_GEWICHT.toFixed(1)} * welle + ${SHADER_KONSTANTEN.FUNKEL.FUNKEL_MIKRO_GEWICHT.toFixed(1)} * mikroGedaempft), 0.94, bewegung * ${SHADER_KONSTANTEN.FUNKEL.BEWEGUNGS_DAempfung.toFixed(2)});
    vIntensitaet = aIntensitaet;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = length(mvPosition.xyz);
    float nahSkala = smoothstep(${SHADER_KONSTANTEN.FUNKEL.NAH_SKALA_START.toFixed(1)}, uLodNah, dist);
    float fernFaktor = smoothstep(${SHADER_KONSTANTEN.FUNKEL.FERN_FAKTOR_START.toFixed(1)}, uLodFern, dist);

    vec4 zentrumMV = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float zentrumDist = length(zentrumMV.xyz);
    vec3 vomZentrum = normalize(mvPosition.xyz - zentrumMV.xyz);
    vec3 zurKamera = normalize(-zentrumMV.xyz);
    float seite = dot(vomZentrum, zurKamera);
    float aussen = smoothstep(${SHADER_KONSTANTEN.FUNKEL.ZENTRUM_DIST_AUSSEN_START.toFixed(1)}, ${SHADER_KONSTANTEN.FUNKEL.ZENTRUM_DIST_AUSSEN_ENDE.toFixed(1)}, zentrumDist);
    float domTiefe = mix(1.0, smoothstep(${SHADER_KONSTANTEN.FUNKEL.SEITE_GLATT_START.toFixed(2)}, ${SHADER_KONSTANTEN.FUNKEL.SEITE_GLATT_ENDE.toFixed(2)}, seite), aussen);
    float hemiFaktor = mix(${SHADER_KONSTANTEN.FUNKEL.HEMI_FAKTOR_MIN.toFixed(2)}, 1.0, domTiefe);
    // LOD-Opazität: eine mix-Kette statt drei, fernFaktor dominiert
    vLodOpazitaet = mix(hemiFaktor, uLodMinOpazitaet * hemiFaktor, fernFaktor) * mix(1.0, ${SHADER_KONSTANTEN.FUNKEL.BEWEGUNGS_OPACITY_FAKTOR.toFixed(2)}, bewegung);

    float basisGroesse = ${SHADER_KONSTANTEN.FUNKEL.BASIS_GROESSE.toFixed(1)} / (1.0 + length(mvPosition.xyz) * 0.15);
    float sterngroesse = basisGroesse * mix(1.0, ${SHADER_KONSTANTEN.FUNKEL.GROESSE_NAH_FAKTOR.toFixed(2)}, nahSkala) * (1.0 + ${SHADER_KONSTANTEN.FUNKEL.GROESSE_INTENSITAET_FAKTOR.toFixed(2)} * aIntensitaet) * mix(${SHADER_KONSTANTEN.FUNKEL.DOM_TIEFE_GROESSE_FAKTOR.toFixed(1)}, 1.0, domTiefe);
    gl_PointSize = clamp(sterngroesse, ${SHADER_KONSTANTEN.FUNKEL.MIN_PUNKTGROESSE.toFixed(1)}, ${SHADER_KONSTANTEN.FUNKEL.MAX_PUNKTGROESSE.toFixed(1)});
    vPointSize = gl_PointSize;

    // M195: Höhenwinkel berechnen (Weltkoordinaten, Y=Höhe)
    // position ist in Weltkoordinaten (da modelMatrix = Identity für Sterne auf Kugel)
    // Horizont bei Y = uHorizontHoehe, Zenit bei Y = +Radius
    vec3 weltPos = (modelMatrix * vec4(position, 1.0)).xyz;
    float hoeheUeberHorizont = weltPos.y - uHorizontHoehe;
    float radius = length(weltPos);
    // sin(Altitude) = Höhe / Radius
    float sinAlt = clamp(hoeheUeberHorizont / max(0.001, radius), -1.0, 1.0);
    vAltitude = degrees(asin(sinAlt));  // -90° (Nadir) bis +90° (Zenit)

    gl_Position = projectionMatrix * mvPosition;
  }
`;

  // Fragment-Shader optimiert: weniger Branching, vorgebackene Spektral-Farben als Array, toter uSpektralModulation entfernt
// M195: Atmosphärische Extinktion (Dimmen) & Rayleigh-Streuung (rötliche Färbung am Horizont)
const FUNKEL_FRAGMENT_SHADER = `
  uniform float uBloomSchwelle, uKernExponent, uSpektralAktiv, uTaaStaerke;
  // M195: Atmosphäre-Uniforms
  uniform float uExtinktionsKoef, uRayleighBlauVerlust, uRayleighGruenVerlust, uRayleighRotVerlust;
  uniform float uMinTransmission, uZenitTransmission, uAtmosphaereAktiv, uAntiFuzzy;
  varying vec3 vFarbe;
  varying float vFunkeln, vIntensitaet, vLodOpazitaet, vSpektral, vPointSize, vBewegungsStabil;
  varying float vAltitude;  // M195: Höhenwinkel in Grad

  // Spektral-Farben als Const-Array (schneller als if-Kette)
  const vec3 SPEKTRAL_FARBEN[7] = vec3[](
    vec3(0.60, 0.78, 1.00),  // O
    vec3(0.75, 0.88, 1.00),  // B
    vec3(0.98, 0.99, 1.00),  // A
    vec3(1.00, 0.98, 0.90),  // F
    vec3(1.00, 0.94, 0.75),  // G
    vec3(1.00, 0.78, 0.50),  // K
    vec3(1.00, 0.60, 0.45)   // M
  );

  vec3 spektralFarbeAusKlasse(float klasse) {
    int idx = int(clamp(klasse, 0.0, 6.0));
    return SPEKTRAL_FARBEN[idx];
  }

  // M195: Extinktion & Rayleigh für gegebenen Höhenwinkel (Grad)
  vec3 wendeAtmosphaereAn(vec3 farbe, float altitudeDeg) {
    if (uAtmosphaereAktiv < 0.5) return farbe;

    float altDeg = max(0.0, altitudeDeg);
    float sinAlt = sin(radians(max(1.0, altDeg)));
    float airmass = 1.0 / (sinAlt + 0.025 * exp(-0.05 * altDeg));

    float rawTrans = exp(-uExtinktionsKoef * airmass * 0.25);
    float transmission = mix(uMinTransmission, uZenitTransmission, clamp(rawTrans, 0.0, 1.0));

    float blauTrans  = transmission * (1.0 - uRayleighBlauVerlust  * (1.0 - transmission));
    float gruenTrans = transmission * (1.0 - uRayleighGruenVerlust * (1.0 - transmission));
    float rotTrans   = transmission * (1.0 - uRayleighRotVerlust   * (1.0 - transmission));

    vec3 transVec = clamp(vec3(rotTrans, gruenTrans, blauTrans), 0.05, 1.0);
    return farbe * transVec;
  }

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Anti-Fuzzy: Drastische Schärfung von Kern und Rand (M216)
    float praezision = clamp(uAntiFuzzy, 0.5, 4.5);
    float edge = 0.045 / (praezision * max(0.5, vPointSize)); 
    float randWeich = 1.0 - smoothstep(1.0 - edge, 1.0, d);
    
    float taaDaempfung = mix(1.0, 1.0 - ${SHADER_KONSTANTEN.FUNKEL.TAA_KERN_DAempfung.toFixed(2)} * uTaaStaerke, vBewegungsStabil);
    // Kern-Kompression: Höhere Präzision macht den Punkt "härter"
    float kern = exp(-d * d * uKernExponent * taaDaempfung * praezision);
    float halo = exp(-d * d * ${SHADER_KONSTANTEN.FUNKEL.HALO_EXPONENT.toFixed(1)}) * (${(SHADER_KONSTANTEN.FUNKEL.HALO_BASE * 0.6).toFixed(3)} + ${SHADER_KONSTANTEN.FUNKEL.HALO_INTENSITAET_FAKTOR.toFixed(2)} * smoothstep(${SHADER_KONSTANTEN.FUNKEL.HALO_INTENSITAET_GLATT_START.toFixed(1)}, 1.0, vIntensitaet));

    vec3 spektral = mix(vFarbe, spektralFarbeAusKlasse(vSpektral), uSpektralAktiv);
    vec3 leuchten = mix(spektral, vec3(1.0), smoothstep(${SHADER_KONSTANTEN.FUNKEL.SPEKTRAL_KERN_GLATT_START.toFixed(1)}, ${SHADER_KONSTANTEN.FUNKEL.SPEKTRAL_KERN_GLATT_ENDE.toFixed(1)}, kern) * ${SHADER_KONSTANTEN.FUNKEL.SPEKTRAL_KERN_FAKTOR.toFixed(1)});

    leuchten = wendeAtmosphaereAn(leuchten, vAltitude);

    float staerke = (kern * ${(SHADER_KONSTANTEN.FUNKEL.KERN_MULTIPLIKATOR * 0.9).toFixed(1)} + halo * ${(SHADER_KONSTANTEN.FUNKEL.HALO_MULTIPLIKATOR * 0.5).toFixed(2)}) * randWeich * vFunkeln * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
    gl_FragColor = vec4(leuchten, clamp(staerke * 0.85, 0.0, 1.0));
  }
`;

const CLUSTER_VERTEX_SHADER = `
  uniform float uZeit;
  attribute vec3 aFarbe;
  attribute float aStaerke;
  varying vec3 vFarbe;
  varying float vStaerke;

  void main() {
    vFarbe = aFarbe;
    float atmen = ${SHADER_KONSTANTEN.CLUSTER.ATEM_BASE.toFixed(1)} + ${SHADER_KONSTANTEN.CLUSTER.ATEM_FAKTOR.toFixed(1)} * sin(uZeit * ${SHADER_KONSTANTEN.CLUSTER.ZEIT_FAKTOR.toFixed(2)} + position.x * ${SHADER_KONSTANTEN.CLUSTER.POS_FAKTOR.toFixed(2)} + position.z * ${SHADER_KONSTANTEN.CLUSTER.POS_FAKTOR.toFixed(2)});
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = length(mvPosition.xyz);
    float clusterLod = 1.0 - ${SHADER_KONSTANTEN.CLUSTER.CLUSTER_LOD_FAKTOR.toFixed(2)} * smoothstep(${SHADER_KONSTANTEN.CLUSTER.CLUSTER_LOD_START.toFixed(1)}, ${SHADER_KONSTANTEN.CLUSTER.CLUSTER_LOD_ENDE.toFixed(1)}, dist);
    float domTiefe = smoothstep(${SHADER_KONSTANTEN.CLUSTER.DOM_TIEFE_START.toFixed(1)}, ${SHADER_KONSTANTEN.CLUSTER.DOM_TIEFE_ENDE.toFixed(1)}, mvPosition.z);
    vStaerke = aStaerke * atmen * clusterLod * mix(${SHADER_KONSTANTEN.CLUSTER.DOM_TIEFE_MIN.toFixed(2)}, 1.0, domTiefe);
    gl_PointSize = clamp(${SHADER_KONSTANTEN.CLUSTER.PUNKTGROESSE_BASE.toFixed(1)} / max(${SHADER_KONSTANTEN.CLUSTER.PUNKTGROESSE_MIN_Z.toFixed(1)}, -mvPosition.z), ${SHADER_KONSTANTEN.CLUSTER.PUNKTGROESSE_MIN.toFixed(1)}, ${SHADER_KONSTANTEN.CLUSTER.PUNKTGROESSE_MAX.toFixed(1)}) * mix(${SHADER_KONSTANTEN.CLUSTER.DOM_TIEFE_GROESSE_FAKTOR.toFixed(2)}, 1.0, domTiefe);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CLUSTER_FRAGMENT_SHADER = `
  uniform float uLeuchtStaerke, uHaloWeichheit, uKernKontrast;
  varying vec3 vFarbe;
  varying float vStaerke;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv) * 2.0;
    if (dist > 1.0) discard;
    float gauss = exp(-dist * dist * (${SHADER_KONSTANTEN.CLUSTER.GAUSS_FAKTOR.toFixed(1)} * uHaloWeichheit)) * 0.8;
    float kern = pow(1.0 - dist, uKernKontrast + 1.0);
    vec3 farbe = vFarbe * (gauss * 0.6 + kern * 0.4) * vStaerke * uLeuchtStaerke;
    gl_FragColor = vec4(farbe, (gauss * 0.7 + kern * 0.3) * vStaerke);
  }
`;

/**
 * Rüstet das Sternen-Points-Mesh mit Radial-Funkel-Shader und Hemisphären-Tiefendämpfung aus.
 */
export function aktiviereSternFunkeln(sternMesh) {
  if (!sternMesh || !sternMesh.geometry) return;
  const posAttr = sternMesh.geometry.getAttribute("position");
  const anzahl = posAttr ? posAttr.count : 0;
  if (anzahl === 0) return;

  const phasen = new Float32Array(anzahl);
  const tempi = new Float32Array(anzahl);
  const intensitaeten = new Float32Array(anzahl);

  for (let i = 0; i < anzahl; i++) {
    phasen[i] = Math.random() * Math.PI * 2;
    tempi[i] = SHADER_KONSTANTEN.FUNKEL.TEMPO_BASE + Math.random() * SHADER_KONSTANTEN.FUNKEL.TEMPO_VAR;
    intensitaeten[i] = SHADER_KONSTANTEN.FUNKEL.INTENSITAET_BASE + Math.random() * SHADER_KONSTANTEN.FUNKEL.INTENSITAET_VAR;
  }

  sternMesh.geometry.setAttribute("aPhase", new THREE.BufferAttribute(phasen, 1));
  sternMesh.geometry.setAttribute("aTempo", new THREE.BufferAttribute(tempi, 1));
  sternMesh.geometry.setAttribute("aIntensitaet", new THREE.BufferAttribute(intensitaeten, 1));

  const funkelMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: holeUniform("uZeit", 0),
      uBloomSchwelle: holeUniform("uBloomSchwelle", 0.55),
      uKernExponent: holeUniform("uKernExponent", SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT * 0.8),
      uNahDistanz: holeUniform("uNahDistanz", 12.0),
      uFernDistanz: holeUniform("uFernDistanz", 550.0),
      uLodMinOpazitaet: holeUniform("uLodMinOpazitaet", 0.92),
      uSpektralAktiv: holeUniform("uSpektralAktiv", 1.0),
      uBewegungsFaktor: holeUniform("uBewegungsFaktor", 0.0),
      uTaaAktiv: holeUniform("uTaaAktiv", 1.0),
      uTaaStaerke: holeUniform("uTaaStaerke", 0.88),
      uExtinktionsKoef: holeUniform("uExtinktionsKoef", 0.25),
      uRayleighBlauVerlust: holeUniform("uRayleighBlauVerlust", 0.65),
      uRayleighGruenVerlust: holeUniform("uRayleighGruenVerlust", 0.35),
      uRayleighRotVerlust: holeUniform("uRayleighRotVerlust", 0.10),
      uHorizontHoehe: holeUniform("uHorizontHoehe", 0),
      uMinTransmission: holeUniform("uMinTransmission", 0.08),
      uZenitTransmission: holeUniform("uZenitTransmission", 0.98),
      uAtmosphaereAktiv: holeUniform("uAtmosphaereAktiv", 1.0)
    },
    vertexShader: FUNKEL_VERTEX_SHADER,
    fragmentShader: FUNKEL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  if (sternMesh.material) sternMesh.material.dispose();
  sternMesh.material = funkelMaterial;
  if (typeof getPipe()?.registriereShader === "function") {
    getPipe().registriereShader("SternFunkeln", funkelMaterial, { typ: "Points", modul: "atmosphaere" });
  }

  // Atmosphaeren-Horizontring direkt in die uebergeordnete Szene einbinden
  if (sternMesh.parent && !_horizontMesh) {
    erzeugeAtmosphaerenHorizont(sternMesh.parent);
  }
}

/**
 * Erzeugt sanftes additives Galaxien-Leuchten mit tiefenstaffulierter Himmelskuppel-Ausrichtung.
 */
export function verfeinereClusterLeuchten(zielGruppe, sternMesh, sternbilder, sternPositionen) {
  if (!zielGruppe || !sternMesh || !sternbilder || !sternPositionen) return null;
  const intensitaetAttr = sternMesh.geometry.getAttribute("aIntensitaet");
  const posAttr = sternMesh.geometry.getAttribute("position");
  const anzahlSterne = posAttr ? posAttr.count : 0;
  if (anzahlSterne === 0) return null;

  const sternClusterFaktor = new Float32Array(anzahlSterne);
  for (let i = 0; i < anzahlSterne; i++) sternClusterFaktor[i] = intensitaetAttr ? intensitaetAttr.array[i] : 0.62;

  const clusterPos = [], clusterFarben = [], clusterStaerke = [];
  const galaxieBasis = new THREE.Color(0x4c78d8);

  sternbilder.forEach((sb) => {
    const sektor = typeof sb.sektor === "number" ? sb.sektor : 0;
    const mag = typeof sb.mag === "number" ? sb.mag : 2.5;
    const magFaktor = Math.max(0.85, Math.min(1.65, 1.55 - (mag - 1.0) * 0.16));
    const bonus = (sektor >= 4 && sektor <= 7) ? 1.18 : 1.0;
    const clusterIntensitaet = magFaktor * bonus;

    const zentrum = new THREE.Vector3();
    const gesehen = new Set();
    if (sb.indices) {
      sb.indices.forEach(([a, b]) => {
        if (!gesehen.has(a)) {
          gesehen.add(a);
          if (sternPositionen[a]) zentrum.add(sternPositionen[a]);
          if (a < anzahlSterne) sternClusterFaktor[a] = Math.max(sternClusterFaktor[a], clusterIntensitaet);
        }
        if (!gesehen.has(b)) {
          gesehen.add(b);
          if (sternPositionen[b]) zentrum.add(sternPositionen[b]);
          if (b < anzahlSterne) sternClusterFaktor[b] = Math.max(sternClusterFaktor[b], clusterIntensitaet);
        }
      });
    }

    if (gesehen.size > 0) {
      zentrum.divideScalar(gesehen.size);
      clusterPos.push(zentrum.x, zentrum.y, zentrum.z);
      const farbe = new THREE.Color(sb.farbe || 0x88aaff).lerp(galaxieBasis, 0.45);
      clusterFarben.push(farbe.r, farbe.g, farbe.b);
      clusterStaerke.push(0.085 * clusterIntensitaet);
    }
  });

  if (intensitaetAttr) {
    for (let i = 0; i < anzahlSterne; i++) intensitaetAttr.array[i] = sternClusterFaktor[i];
    intensitaetAttr.needsUpdate = true;
  }
  if (clusterPos.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(clusterPos, 3));
  geo.setAttribute("aFarbe", new THREE.Float32BufferAttribute(clusterFarben, 3));
  geo.setAttribute("aStaerke", new THREE.Float32BufferAttribute(clusterStaerke, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uLeuchtStaerke: holeUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE),
      uHaloWeichheit: holeUniform("uHaloWeichheit", SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT),
      uKernKontrast: holeUniform("uKernKontrast", SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST),
      uZeit: holeUniform("uZeit", 0)
    },
    vertexShader: CLUSTER_VERTEX_SHADER,
    fragmentShader: CLUSTER_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  _clusterLeuchten = new THREE.Points(geo, mat);
  _clusterLeuchten.frustumCulled = false;
  zielGruppe.add(_clusterLeuchten);
  if (typeof getPipe()?.registriereShader === "function") {
    getPipe().registriereShader("ClusterLeuchten", mat, { typ: "Points", modul: "atmosphaere" });
  }
  return _clusterLeuchten;
}

export function konfiguriereBloomUniforms(opt = {}) {
  _basisBloomSchwelle = opt.bloomSchwelle ?? 0.65;
  _basisLeuchtStaerke = opt.leuchtStaerke ?? 0.85;
  getPipe() ? getPipe().updateUniform("uBloomSchwelle", _basisBloomSchwelle) : holeUniform("uBloomSchwelle", 0.72).value = _basisBloomSchwelle;
  getPipe() ? getPipe().updateUniform("uLeuchtStaerke", _basisLeuchtStaerke) : holeUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE).value = _basisLeuchtStaerke;
}

export function konfiguriereSternLOD(opt = {}) {
  getPipe() ? getPipe().updateUniform("uNahDistanz", opt.nahDistanz ?? 22.0) : holeUniform("uNahDistanz", 12.0).value = opt.nahDistanz ?? 22.0;
  getPipe() ? getPipe().updateUniform("uFernDistanz", opt.fernDistanz ?? 250.0) : holeUniform("uFernDistanz", 550.0).value = opt.fernDistanz ?? 250.0;
  holeUniform("uLodMinOpazitaet", 0.92).value = opt.minOpazitaet ?? 0.65;
}

export function aktiviereSpektralFarben(aktiv = true) {
  const val = aktiv ? 1.0 : 0.0;
  getPipe() ? getPipe().updateUniform("uSpektralAktiv", val) : holeUniform("uSpektralAktiv", 1.0).value = val;
}

export function justiereClusterHalo(opt = {}) {
  const w = opt.weichheit ?? SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT;
  const k = opt.kernKontrast ?? SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST;
  getPipe() ? getPipe().updateUniform("uHaloWeichheit", w) : holeUniform("uHaloWeichheit", w).value = w;
  getPipe() ? getPipe().updateUniform("uKernKontrast", k) : holeUniform("uKernKontrast", k).value = k;
}

export function justiereSternbildLichtstreuung(sternbildName, opt = {}) {
  const { weichheit = SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT, kernKontrast = SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST, bloomFaktor = 0.85 } = opt;
  if (sternbildName !== "Der Himmlische Nusssammler") return;
  justiereClusterHalo({ weichheit, kernKontrast });
  const alt = holeUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE).value;
  getPipe() ? getPipe().updateUniform("uLeuchtStaerke", alt * bloomFaktor) : holeUniform("uLeuchtStaerke", alt * bloomFaktor).value = alt * bloomFaktor;
}

export function konfiguriereTemporalStabilitaet(opt = {}) {
  const aktiv = opt.aktiv !== undefined ? opt.aktiv : true;
  const staerke = opt.staerke !== undefined ? opt.staerke : 0.85;
  window.APP_PIPELINE?.updateUniform("uTaaAktiv", aktiv ? 1.0 : 0.0);
  window.APP_PIPELINE?.updateUniform("uTaaStaerke", Math.max(0.0, Math.min(1.0, staerke)));
}

let _frameTimeMs = 0;
let _frameCount = 0;
let _lastPerfLog = 0;

export function aktualisiereAtmosphaere(kamera, dt = 0.016) {
  const zeit = performance.now() * 0.001;
  getPipe() ? getPipe().updateUniform("uZeit", zeit) : holeUniform("uZeit", 0).value = zeit;

  // Horizontring nachreichen falls beim Setup noch kein Parent vorhanden war
  if (!_horizontMesh && kamera?.parent) {
    erzeugeAtmosphaerenHorizont(kamera.parent);
  }

  if (kamera?.position && kamera?.quaternion) {
    if (!_vorigeKameraPos) {
      _vorigeKameraPos = kamera.position.clone();
      _vorigeKameraQuat = kamera.quaternion.clone();
    } else {
      const sicherDt = Math.max(0.001, Math.min(0.1, dt));
      const posDelta = kamera.position.distanceTo(_vorigeKameraPos);
      const winkelDelta = kamera.quaternion.angleTo(_vorigeKameraQuat);
      const rohesTempo = (posDelta * 0.08 + winkelDelta * 2.4) / sicherDt;
      const zielBewegung = Math.min(1.0, rohesTempo * 0.35);
      const glaettung = Math.min(1.0, sicherDt * 12.0);
      _geglaetteteBewegung += (zielBewegung - _geglaetteteBewegung) * glaettung;
      _vorigeKameraPos.copy(kamera.position);
      _vorigeKameraQuat.copy(kamera.quaternion);
    }
  } else {
    _geglaetteteBewegung *= 0.9;
  }
  getPipe() ? getPipe().updateUniform("uBewegungsFaktor", _geglaetteteBewegung) : holeUniform("uBewegungsFaktor", 0).value = _geglaetteteBewegung;

  // Framezeit-Messung für Performance-Budget (< 16 ms)
  const jetzt = performance.now();
  _frameTimeMs += jetzt - (zeit * 1000);
  _frameCount++;
  if (jetzt - _lastPerfLog > 1000) {
    _frameTimeMs = _frameTimeMs / _frameCount;
    _frameCount = 0;
    _lastPerfLog = jetzt;
  }
}