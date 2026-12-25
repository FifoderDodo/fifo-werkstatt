// Modul für visuelle Politur: Funkel-Shader für Sterne und sphärische Himmelsdom-Projektion
// M195: Atmosphärische Extinktion & Rayleigh-Streuung für physikalisch korrekte Horizont-Dimmung

import { Store, Events } from "./app.js";

export const SHADER_KONSTANTEN = {
  FUNKEL: {
    KERN_EXPONENT: 85.0, // Höherer Kern-Kontrast für Schärfe
    BLOOM_SCHWELLE: 0.99, // Weniger Überstrahlung
    LOD_NAH: 14.0,
    LOD_FERN: 320.0,
    LOD_MIN_OPAZITAET: 0.78,
    SPEKTRAL_AKTIV: 1.0,
    BEWEGUNGS_FAKTOR: 0.0,
    TAA_AKTIV: 1.0,
    TAA_STAERKE: 0.88,
    BASIS_GROESSE: 24.0,
    MIN_PUNKTGROESSE: 0.6, // Feine Hintergrundsterne als zarte Lichtpunkte
    MAX_PUNKTGROESSE: 2.2, // Reduziert für schärfere, punktförmige Brillanz
    INTENSITAET_BASE: 0.65,
    INTENSITAET_VAR: 0.24,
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
    HEMI_FAKTOR_MIN: 0.45,
    BEWEGUNGS_OPACITY_FAKTOR: 0.90,
    GROESSE_NAH_FAKTOR: 1.08,
    GROESSE_INTENSITAET_FAKTOR: 0.28,
    DOM_TIEFE_GROESSE_FAKTOR: 0.78,
    TAA_KERN_DAempfung: 0.25,
    // Politur: leicht gedämpftes Mikro-Funkeln für ruhigere Sterne
    MIKRO_DAempfung: 0.85
  },
  // Cluster-Shader: Ruhigeres Galaxie-Zentrum, weniger Klumpen
  CLUSTER: {
    LEUCHT_STAERKE: 0.08,
    HALO_WEICHHEIT: 0.28, // Strafferes Halo für Plastizität
    KERN_KONTRAST: 4.20, // Erhöhter Kontrast für definiertere Deep-Sky-Struktur
    BASIS_BLOOM_SCHWELLE: 0.96,
    BASIS_LEUCHT_STAERKE: 0.10, // Deutlich gedämpft für ruhigeres Zentrum
    ZEIT_FAKTOR: 0.35,
    POS_FAKTOR: 0.08,
    ATEM_FAKTOR: 0.05,
    ATEM_BASE: 0.7,
    CLUSTER_LOD_FAKTOR: 0.85,
    CLUSTER_LOD_START: 80.0,
    CLUSTER_LOD_ENDE: 200.0,
    DOM_TIEFE_START: -150.0,
    DOM_TIEFE_ENDE: -60.0,
    DOM_TIEFE_MIN: 0.15,
    PUNKTGROESSE_BASE: 160.0,
    PUNKTGROESSE_MIN_Z: 20.0,
    PUNKTGROESSE_MIN: 0.65,
    PUNKTGROESSE_MAX: 1.6,
    DOM_TIEFE_GROESSE_FAKTOR: 0.75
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
  },
  GASWOLKEN: {
    DICHTE: 0.35,
    STREUUNG: 0.6,
    TIEFE: 1.2,
    RAYLEIGH: 0.7,
    MIE: 0.15,
    ABSORPTION: 0.12,
    ANIM_SPEED: 0.08
  }
};

let _renderPipeline = null;
export function setPipe(pipeline) {
  _renderPipeline = pipeline;
}
export function getPipe() {
  return _renderPipeline || window.APP_PIPELINE;
}

export function initialisiereAtmosphaereUniforms(pipeline) {
  if (pipeline) setPipe(pipeline);
  const pipe = pipeline || getPipe();
  if (!pipe || typeof pipe.holeUniform !== 'function') return;

  const gw = SHADER_KONSTANTEN.GASWOLKEN;
  const uniforms = {
    uZeit: 0,
    uBloomSchwelle: SHADER_KONSTANTEN.FUNKEL.BLOOM_SCHWELLE,
    uKernExponent: SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT,
    uLodNah: SHADER_KONSTANTEN.FUNKEL.LOD_NAH,
    uLodFern: SHADER_KONSTANTEN.FUNKEL.LOD_FERN,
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
    uAntiFuzzy: 4.5,
    uStaubDichte: 0.48,
    uZodiakalStaerke: 0.68,
    uLeuchtStaerke: SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE * 0.7,
    uHaloWeichheit: SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT * 0.8,
    uKernKontrast: SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST,
    uGasDichte: gw.DICHTE,
    uGasStreuung: gw.STREUUNG,
    uGasTiefe: gw.TIEFE,
    uGasRayleigh: gw.RAYLEIGH,
    uGasMie: gw.MIE,
    uGasAbsorption: gw.ABSORPTION,
    uGasAnimSpeed: gw.ANIM_SPEED
  };

  Object.entries(uniforms).forEach(([key, val]) => pipe.holeUniform(key, val));
}

let _clusterLeuchten = null;
let _horizontMesh = null;
let _zodiakalStaubGruppe = null;

const M253_STAUB_FRAGMENT = `
  varying vec3 vWorldPos;
  uniform float uStaubDichte, uZeit;
  void main() {
    vec3 d = normalize(vWorldPos);
    // Mehrschichtiges Rauschen für organische Filamente (Frequenzen erhöht für M253)
    float n1 = sin(d.x * 16.0 + d.y * 22.0 + uZeit * 0.04);
    float n2 = sin(d.z * 19.0 - d.x * 14.0 + uZeit * 0.06);
    float n3 = sin(d.y * 28.0 + d.z * 11.0 - uZeit * 0.05);
    float noise = pow(0.5 + 0.5 * sin(n1 + n2 * 1.5 + n3 * 0.7), 7.5);
    // Konzentration am galaktischen Äquator
    float band = exp(-d.y * d.y * 14.0);
    float filament = noise * band * uStaubDichte;
    // Rötlich-braune Staubfarbe für bessere Sichtbarkeit vor dem Sternenfeld
    vec3 farbe = vec3(0.08, 0.06, 0.04) * (1.3 + noise * 1.2);
    gl_FragColor = vec4(farbe, filament);
  }
`;

const M253_ZODIAKAL_FRAGMENT = `
  varying vec3 vWorldPos;
  uniform float uZodiakalStaerke, uZeit;
  void main() {
    vec3 d = normalize(vWorldPos);
    // Ekliptik-Ebene (ca. 23.4° Neigung)
    float ekliptik = d.y * 0.917 - d.z * 0.398;
    float band = exp(-ekliptik * ekliptik * 24.0);
    // Lichtkegel zur Sonne hin (Intensiviert für Tiefeneffekt)
    vec3 sonnenDir = normalize(vec3(0.65, -0.12, -0.74));
    float kegel = pow(max(0.0, dot(d, sonnenDir)), 2.2);
    float horizFade = smoothstep(-0.4, 0.1, d.y + 0.2);
    vec3 glow = vec3(1.0, 0.88, 0.65) * (band * 0.4 + kegel * 1.6) * uZodiakalStaerke;
    gl_FragColor = vec4(glow, (band * 0.15 + kegel * 0.6) * horizFade);
  }
`;

export function erzeugeAtmosphaerenHorizont(szene) {
  if (!szene || _horizontMesh) return _horizontMesh;
  const geo = new THREE.RingGeometry(94, 102, 64);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: getPipe()?.holeUniform("uZeit", 0),
      uAtmosphaereAktiv: getPipe()?.holeUniform("uAtmosphaereAktiv", 1.0),
      uRayleighBlauVerlust: getPipe()?.holeUniform("uRayleighBlauVerlust", 0.65)
    },
    vertexShader: `varying vec3 vWorldPos; void main() { vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uZeit, uAtmosphaereAktiv, uRayleighBlauVerlust;
      varying vec3 vWorldPos;
      void main() {
        if (uAtmosphaereAktiv < 0.5) discard;
        float dist = length(vWorldPos.xz);
        float rand = smoothstep(94.0, 98.0, dist) * (1.0 - smoothstep(98.0, 102.0, dist));
        float puls = 0.85 + 0.15 * sin(uZeit * 0.9 + dist * 0.1);
        vec3 farbe = mix(vec3(0.15, 0.35, 0.75), vec3(0.75, 0.40, 0.20), uRayleighBlauVerlust * 0.5);
        gl_FragColor = vec4(farbe, rand * 0.15 * puls);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  _horizontMesh = new THREE.Mesh(geo, mat);
  szene.add(_horizontMesh);

    // M253: Zodiakallicht und Staubfilamente sicher integrieren
  _zodiakalStaubGruppe = new THREE.Group();
  const kuppelGeo = new THREE.SphereGeometry(105, 32, 24);
  const staubMat = new THREE.ShaderMaterial({
    uniforms: { 
      uStaubDichte: { value: 0.38 }, 
      uZeit: getPipe()?.holeUniform("uZeit", 0)
    },
    vertexShader: `varying vec3 vWorldPos; void main() { vWorldPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: M253_STAUB_FRAGMENT,
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending
  });
  const zodMat = new THREE.ShaderMaterial({
    uniforms: { 
      uZodiakalStaerke: { value: 0.55 }, 
      uZeit: getPipe()?.holeUniform("uZeit", 0)
    },
    vertexShader: `varying vec3 vWorldPos; void main() { vWorldPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: M253_ZODIAKAL_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide
  });
  _zodiakalStaubGruppe.add(new THREE.Mesh(kuppelGeo, staubMat), new THREE.Mesh(kuppelGeo, zodMat));
  szene.add(_zodiakalStaubGruppe);

  if (typeof getPipe()?.registriereShader === "function") {
    getPipe().registriereShader("AtmosphaerenHorizont", mat, { typ: "Mesh", modul: "atmosphaere" });
    getPipe().registriereShader("StaubFilamente", staubMat, { typ: "Mesh", modul: "atmosphaere" });
    getPipe().registriereShader("Zodiakallicht", zodMat, { typ: "Mesh", modul: "atmosphaere" });
  }
  return _horizontMesh;
}

let _vorigeKameraPos = null;
let _vorigeKameraQuat = null;
let _geglaetteteBewegung = 0.0;

// Vertex-Shader als Konstante (wiederverwendbar, besser cachebar)
// M195: vAltitude (Höhenwinkel in Grad) für atmosphärische Extinktion berechnet
const FUNKEL_VERTEX_SHADER = `
  uniform float uZeit, uLodNah, uLodFern, uLodMinOpazitaet, uBewegungsFaktor, uTaaAktiv;
  uniform float uHorizontHoehe;
  attribute float aPhase, aTempo, aIntensitaet, aSpektral, aGroesse;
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

    float sternSkala = pow(clamp(aGroesse * 0.68, 0.35, 2.5), 1.45);
    float basisGroesse = ${SHADER_KONSTANTEN.FUNKEL.BASIS_GROESSE.toFixed(1)} / (1.0 + dist * 0.032);
    float sterngroesse = basisGroesse * sternSkala * mix(1.0, ${SHADER_KONSTANTEN.FUNKEL.GROESSE_NAH_FAKTOR.toFixed(2)}, nahSkala) * (1.0 + ${SHADER_KONSTANTEN.FUNKEL.GROESSE_INTENSITAET_FAKTOR.toFixed(2)} * aIntensitaet) * mix(${SHADER_KONSTANTEN.FUNKEL.DOM_TIEFE_GROESSE_FAKTOR.toFixed(2)}, 1.0, domTiefe);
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

  // Fragment-Shader: Schärfere Kerne, reduzierte Halos, sauberere Additiv-Mischung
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

    // Natürlicher Lichtpunkt: strahlender Airy-Disk-Kern + weicher spektraler Lichthof + klare 4-fach Beugungsspitzen
    float praezision = clamp(uAntiFuzzy * 0.32, 0.75, 1.8);
    float randWeich = 1.0 - smoothstep(0.78, 1.0, d);
    float taaDaempfung = mix(1.0, 1.0 - ${SHADER_KONSTANTEN.FUNKEL.TAA_KERN_DAempfung.toFixed(2)} * uTaaStaerke, vBewegungsStabil);

    float kern = exp(-d * d * 32.0 * praezision * taaDaempfung);
    float halo = exp(-d * d * 14.0) * 0.12 * (1.0 - d * d);
    float spike = (exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.0) + exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.0))
      * smoothstep(3.0, 4.0, vPointSize) * 0.40;

    vec3 spektral = mix(vFarbe, spektralFarbeAusKlasse(vSpektral), uSpektralAktiv);
    vec3 leuchten = mix(spektral, vec3(1.0), clamp(kern * 0.85 + spike * 0.45, 0.0, 0.96));

    leuchten = wendeAtmosphaereAn(leuchten, vAltitude);

    float staerke = (kern * 1.25 + halo + spike) * randWeich * vFunkeln * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
    gl_FragColor = vec4(leuchten, clamp(staerke, 0.0, 1.0));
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
    // M232: Strafferes Gauß-Halo (höherer Basis-Faktor), stärkerer Kern-Kontrast
    float gauss = exp(-dist * dist * (48.0 * uHaloWeichheit)) * (1.0 - dist) * 0.12;
    float kern = exp(-dist * dist * (32.0 + uKernKontrast * 4.0));
    vec3 farbe = mix(vFarbe, vec3(1.0), kern * 0.85) * (gauss * 0.15 + kern * 0.95) * vStaerke * uLeuchtStaerke;
    gl_FragColor = vec4(farbe, clamp((gauss * 0.10 + kern * 0.85) * vStaerke, 0.0, 1.0));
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
  if (!sternMesh.geometry.getAttribute("aGroesse")) {
    const groessen = new Float32Array(anzahl).fill(2.4);
    sternMesh.geometry.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));
  }

  const funkelMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: getPipe()?.holeUniform("uZeit", 0),
      uBloomSchwelle: getPipe()?.holeUniform("uBloomSchwelle", 0.55),
      uKernExponent: getPipe()?.holeUniform("uKernExponent", SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT * 0.8),
      uLodNah: getPipe()?.holeUniform("uLodNah", SHADER_KONSTANTEN.FUNKEL.LOD_NAH),
      uLodFern: getPipe()?.holeUniform("uLodFern", SHADER_KONSTANTEN.FUNKEL.LOD_FERN),
      uLodMinOpazitaet: getPipe()?.holeUniform("uLodMinOpazitaet", 0.92),
      uSpektralAktiv: getPipe()?.holeUniform("uSpektralAktiv", 1.0),
      uBewegungsFaktor: getPipe()?.holeUniform("uBewegungsFaktor", 0.0),
      uTaaAktiv: getPipe()?.holeUniform("uTaaAktiv", 1.0),
      uTaaStaerke: getPipe()?.holeUniform("uTaaStaerke", 0.88),
      uExtinktionsKoef: getPipe()?.holeUniform("uExtinktionsKoef", 0.25),
      uRayleighBlauVerlust: getPipe()?.holeUniform("uRayleighBlauVerlust", 0.65),
      uRayleighGruenVerlust: getPipe()?.holeUniform("uRayleighGruenVerlust", 0.35),
      uRayleighRotVerlust: getPipe()?.holeUniform("uRayleighRotVerlust", 0.10),
      uHorizontHoehe: getPipe()?.holeUniform("uHorizontHoehe", 0),
      uMinTransmission: getPipe()?.holeUniform("uMinTransmission", 0.08),
      uZenitTransmission: getPipe()?.holeUniform("uZenitTransmission", 0.98),
      uAtmosphaereAktiv: getPipe()?.holeUniform("uAtmosphaereAktiv", 1.0),
      uAntiFuzzy: getPipe()?.holeUniform("uAntiFuzzy", 2.8)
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

  // Atmosphaeren-Horizontring und Staub-Layer direkt in die uebergeordnete Szene einbinden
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
  for (let i = 0; i < anzahlSterne; i++) sternClusterFaktor[i] = intensitaetAttr ? intensitaetAttr.array[i] : 0.45;
  const clusterPos = [], clusterFarben = [], clusterStaerke = [];
  const galaxieBasis = new THREE.Color(0x3060a0);
  sternbilder.forEach((sb) => {
    const mag = typeof sb.mag === "number" ? sb.mag : 2.5;
    const magFaktor = Math.max(0.4, 1.1 - (mag - 1.0) * 0.1);
    const zentrum = new THREE.Vector3();
    const gesehen = new Set();
    if (sb.indices) {
      sb.indices.forEach(([a, b]) => {
        [a, b].forEach(idx => {
          if (!gesehen.has(idx)) {
            gesehen.add(idx);
            if (sternPositionen[idx]) {
              zentrum.add(sternPositionen[idx]);
              if (idx < anzahlSterne) sternClusterFaktor[idx] = Math.min(0.8, magFaktor * 0.6);
            }
          }
        });
      });
    }
    if (gesehen.size > 0) {
      zentrum.divideScalar(gesehen.size);
      clusterPos.push(zentrum.x, zentrum.y, zentrum.z);
      const farbe = new THREE.Color(sb.farbe || 0x88aaff).lerp(galaxieBasis, 0.6);
      clusterFarben.push(farbe.r, farbe.g, farbe.b);
      const distFaktor = 1.0 / Math.max(1.0, zentrum.length() * 0.08);
      clusterStaerke.push(0.04 * magFaktor * distFaktor);
    }
  });
  if (intensitaetAttr) { intensitaetAttr.array.set(sternClusterFaktor); intensitaetAttr.needsUpdate = true; }
  if (clusterPos.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(clusterPos, 3));
  geo.setAttribute("aFarbe", new THREE.Float32BufferAttribute(clusterFarben, 3));
  geo.setAttribute("aStaerke", new THREE.Float32BufferAttribute(clusterStaerke, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uLeuchtStaerke: getPipe()?.holeUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE),
      uHaloWeichheit: getPipe()?.holeUniform("uHaloWeichheit", SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT),
      uKernKontrast: getPipe()?.holeUniform("uKernKontrast", SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST),
      uZeit: getPipe()?.holeUniform("uZeit", 0)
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
  if (typeof getPipe()?.registriereShader === "function") getPipe().registriereShader("ClusterLeuchten", mat, { typ: "Points", modul: "atmosphaere" });
  return _clusterLeuchten;
}

export function konfiguriereBloomUniforms(opt = {}) {
  const bloomSchwelle = opt.bloomSchwelle !== undefined ? opt.bloomSchwelle : 0.92;
  const leuchtStaerke = opt.leuchtStaerke !== undefined ? opt.leuchtStaerke : 0.45;
  const pipe = getPipe();
  if (pipe && typeof pipe.updateUniform === 'function') {
    pipe.updateUniform("uBloomSchwelle", bloomSchwelle);
    pipe.updateUniform("uLeuchtStaerke", leuchtStaerke);
  }
}

// Gaswolken-spezifische Uniforms für Streuung und Tiefe
export function konfiguriereGaswolkenUniforms(opt = {}) {
  const pipe = getPipe();
  if (!pipe || typeof pipe.updateUniform !== 'function') return;
  pipe.updateUniform("uGasDichte", opt.dichte ?? 0.35);
  pipe.updateUniform("uGasStreuung", opt.streuung ?? 0.6);
  pipe.updateUniform("uGasTiefe", opt.tiefe ?? 1.2);
  pipe.updateUniform("uGasRayleigh", opt.rayleigh ?? 0.7);
  pipe.updateUniform("uGasMie", opt.mie ?? 0.15);
  pipe.updateUniform("uGasAbsorption", opt.absorption ?? 0.12);
  pipe.updateUniform("uGasAnimSpeed", opt.animSpeed ?? 0.08);
}

export function konfiguriereSternLOD(opt = {}) {
  getPipe()?.updateUniform("uLodNah", opt.nahDistanz ?? 14.0);
  getPipe()?.updateUniform("uLodFern", opt.fernDistanz ?? 320.0);
  getPipe()?.updateUniform("uLodMinOpazitaet", opt.minOpazitaet ?? 0.72);
}

export function aktiviereSpektralFarben(aktiv = true) {
  getPipe()?.updateUniform("uSpektralAktiv", aktiv ? 1.0 : 0.0);
}

export function justiereClusterHalo(opt = {}) {
  const w = opt.weichheit ?? 0.85;
  const k = opt.kernKontrast ?? 2.2;
  getPipe()?.updateUniform("uHaloWeichheit", w);
  getPipe()?.updateUniform("uKernKontrast", k);
}

export function justiereSternbildLichtstreuung(sternbildName, opt = {}) {
  if (!sternbildName) return;
  const { weichheit = SHADER_KONSTANTEN.CLUSTER.HALO_WEICHHEIT, kernKontrast = SHADER_KONSTANTEN.CLUSTER.KERN_KONTRAST, bloomFaktor = 1.0 } = opt;
  justiereClusterHalo({ weichheit, kernKontrast });
  getPipe()?.updateUniform("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE * bloomFaktor);
}

export function konfiguriereTemporalStabilitaet(opt = {}) {
  const aktiv = opt.aktiv !== undefined ? opt.aktiv : true;
  const staerke = opt.staerke !== undefined ? opt.staerke : 0.85;
  getPipe()?.updateUniform("uTaaAktiv", aktiv ? 1.0 : 0.0);
  getPipe()?.updateUniform("uTaaStaerke", Math.max(0.0, Math.min(1.0, staerke)));
}

export function aktualisiereAtmosphaere(kamera, dt) {
  const zeit = performance.now() * 0.001;
  getPipe()?.updateUniform("uZeit", zeit);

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
  getPipe()?.updateUniform("uBewegungsFaktor", _geglaetteteBewegung);
}