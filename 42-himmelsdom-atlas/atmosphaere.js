// Modul für visuelle Politur: Funkel-Shader für Sterne und sphärische Himmelsdom-Projektion
// M195: Atmosphärische Extinktion & Rayleigh-Streuung für physikalisch korrekte Horizont-Dimmung

import { Store, Events } from "./SceneBootstrap.js";

export const SHADER_KONSTANTEN = {
  FUNKEL: {
    KERN_EXPONENT: 240.0,
    BLOOM_SCHWELLE: 0.85,
    LOD_NAH: 16.0,
    LOD_FERN: 480.0,
    LOD_MIN_OPAZITAET: 0.95,
    SPEKTRAL_AKTIV: 1.0,
    BEWEGUNGS_FAKTOR: 0.0,
    TAA_AKTIV: 1.0,
    TAA_STAERKE: 0.88,
    BASIS_GROESSE: 44.0, 
    MIN_PUNKTGROESSE: 1.2, 
    MAX_PUNKTGROESSE: 3.8,
    INTENSITAET_BASE: 0.92,
    INTENSITAET_VAR: 0.28,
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
    MIKRO_DAempfung: 0.82,
    FOKUS_BEREICH: 22.0,
    MAX_UNSCHAERFE: 1.0
  },
  CLUSTER: {
    LEUCHT_STAERKE: 0.035,
    HALO_WEICHHEIT: 0.38, 
    KERN_KONTRAST: 3.20, 
    BASIS_BLOOM_SCHWELLE: 0.98,
    BASIS_LEUCHT_STAERKE: 0.07,
    ZEIT_FAKTOR: 0.35,
    POS_FAKTOR: 0.08,
    ATEM_FAKTOR: 0.05,
    ATEM_BASE: 0.7,
    CLUSTER_LOD_FAKTOR: 0.85,
    CLUSTER_LOD_START: 120.0,
    CLUSTER_LOD_ENDE: 400.0,
    DOM_TIEFE_START: -150.0,
    DOM_TIEFE_ENDE: -60.0,
    DOM_TIEFE_MIN: 0.15,
    PUNKTGROESSE_BASE: 160.0,
    PUNKTGROESSE_MIN_Z: 20.0,
    PUNKTGROESSE_MIN: 0.65,
    PUNKTGROESSE_MAX: 1.6,
    DOM_TIEFE_GROESSE_FAKTOR: 0.75
  },
  ATMOSPHAERE: {
    EXTINKTIONSKOEFFIZIENT: 0.25,
    RAYLEIGH_BLAU_VERLUST: 0.65,
    RAYLEIGH_GRUEN_VERLUST: 0.35,
    RAYLEIGH_ROT_VERLUST: 0.10,
    HORIZONT_HOEHE: 0.0,
    MIN_TRANSMISSION: 0.08,
    ZENIT_TRANSMISSION: 0.98,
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

function safeUpdate(key, val) {
  const p = getPipe();
  if (p && typeof p.updateUniform === 'function') {
    p.updateUniform(key, val);
  }
}

export function initialisiereAtmosphaereUniforms(pipeline) {
  if (pipeline) setPipe(pipeline);
  const pipe = pipeline || getPipe();
  if (!pipe || typeof pipe.holeUniform !== 'function') return;

  const f = SHADER_KONSTANTEN.FUNKEL;
  const c = SHADER_KONSTANTEN.CLUSTER;
  const spektralProfile = [
    [0.50, 0.70, 1.00], [0.65, 0.80, 1.00], [0.90, 0.95, 1.00], 
    [1.00, 0.95, 0.85], [1.00, 0.90, 0.60], [1.00, 0.70, 0.40], [1.00, 0.50, 0.30]
  ];
  const a = SHADER_KONSTANTEN.ATMOSPHAERE;
  const gw = SHADER_KONSTANTEN.GASWOLKEN;

  const m = {
    uZeit: 0, uAntiFuzzy: 3.2, uStaubDichte: 0.32, uZodiakalStaerke: 0.16,
    uBloomSchwelle: f.BLOOM_SCHWELLE, uKernExponent: f.KERN_EXPONENT,
    uLodNah: f.LOD_NAH, uLodFern: f.LOD_FERN, uLodMinOpazitaet: f.LOD_MIN_OPAZITAET,
    uSpektralAktiv: f.SPEKTRAL_AKTIV, uBewegungsFaktor: f.BEWEGUNGS_FAKTOR,
    uSpektralProfile: spektralProfile.flat(),
    uTaaAktiv: f.TAA_AKTIV, uTaaStaerke: f.TAA_STAERKE,
    uFokusDistanz: 180.0, uUnschaerfeStaerke: 0.0, uFokusBereich: f.FOKUS_BEREICH,
    uExtinktionsKoef: a.EXTINKTIONSKOEFFIZIENT, uRayleighBlauVerlust: a.RAYLEIGH_BLAU_VERLUST,
    uRayleighGruenVerlust: a.RAYLEIGH_GRUEN_VERLUST, uRayleighRotVerlust: a.RAYLEIGH_ROT_VERLUST,
    uHorizontHoehe: a.HORIZONT_HOEHE, uMinTransmission: a.MIN_TRANSMISSION,
    uZenitTransmission: a.ZENIT_TRANSMISSION, uAtmosphaereAktiv: a.AKTIV,
    uLeuchtStaerke: c.BASIS_LEUCHT_STAERKE * 0.8, uHaloWeichheit: c.HALO_WEICHHEIT * 0.9,
    uKernKontrast: c.KERN_KONTRAST,
    uGasDichte: gw.DICHTE, uGasStreuung: gw.STREUUNG, uGasTiefe: gw.TIEFE,
    uGasRayleigh: gw.RAYLEIGH, uGasMie: gw.MIE, uGasAbsorption: gw.ABSORPTION, uGasAnimSpeed: gw.ANIM_SPEED
  };

  Object.entries(m).forEach(([k, v]) => {
    if (typeof pipe.updateUniform === 'function') pipe.updateUniform(k, v);
  });
}

let _clusterLeuchten = null;
let _horizontMesh = null;
let _zodiakalStaubGruppe = null;

const M253_STAUB_FRAGMENT = `
  varying vec3 vWorldPos;
  uniform float uStaubDichte, uZeit;
  void main() {
    vec3 d = normalize(vWorldPos);
    float n1 = sin(d.x * 16.0 + d.y * 22.0 + uZeit * 0.04);
    float n2 = sin(d.z * 19.0 - d.x * 14.0 + uZeit * 0.06);
    float n3 = sin(d.y * 28.0 + d.z * 11.0 - uZeit * 0.05);
    float noise = pow(0.5 + 0.5 * sin(n1 + n2 * 1.5 + n3 * 0.7), 7.5);
    float band = exp(-d.y * d.y * 14.0);
    float filament = noise * band * uStaubDichte;
    vec3 farbe = vec3(0.08, 0.06, 0.04) * (1.3 + noise * 1.2);
    gl_FragColor = vec4(farbe, filament);
  }
`;

const M253_ZODIAKAL_FRAGMENT = `
  varying vec3 vWorldPos;
  uniform float uZodiakalStaerke, uZeit;
  void main() {
    vec3 d = normalize(vWorldPos);
    float ekliptik = d.y * 0.917 - d.z * 0.398;
    float band = exp(-ekliptik * ekliptik * 28.0);
    vec3 sonnenDir = normalize(vec3(0.65, -0.12, -0.74));
    float kegel = pow(max(0.0, dot(d, sonnenDir)), 3.2);
    float horizFade = smoothstep(-0.4, 0.1, d.y + 0.2);
    vec3 glow = vec3(0.85, 0.78, 0.65) * (band * 0.28 + kegel * 0.45) * uZodiakalStaerke;
    gl_FragColor = vec4(glow, (band * 0.08 + kegel * 0.18) * horizFade);
  }
`;

export function erzeugeAtmosphaerenHorizont(szene) {
  if (!szene || _horizontMesh) return _horizontMesh;
  const p = getPipe();
  const geo = new THREE.RingGeometry(94, 102, 64);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: p ? p.holeUniform("uZeit", 0) : { value: 0 },
      uAtmosphaereAktiv: p ? p.holeUniform("uAtmosphaereAktiv", 1.0) : { value: 1.0 },
      uRayleighBlauVerlust: p ? p.holeUniform("uRayleighBlauVerlust", 0.65) : { value: 0.65 }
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

const FUNKEL_VERTEX_SHADER = `
  uniform float uZeit, uLodNah, uLodFern, uLodMinOpazitaet, uBewegungsFaktor, uTaaAktiv;
  uniform float uHorizontHoehe, uFokusDistanz, uUnschaerfeStaerke, uFokusBereich;
  attribute float aPhase, aTempo, aIntensitaet, aSpektral, aGroesse;
  attribute vec3 color;
  varying vec3 vFarbe;
  varying float vFunkeln, vIntensitaet, vLodOpazitaet, vSpektral, vPointSize, vBewegungsStabil, vBokeh;
  varying float vAltitude;

  void main() {
    vFarbe = color;
    vSpektral = aSpektral;
    float bewegung = uBewegungsFaktor * uTaaAktiv;
    vBewegungsStabil = bewegung;

    float welle = 0.5 + 0.5 * sin(uZeit * aTempo + aPhase);
    float mikro = 0.5 + 0.5 * sin(uZeit * (aTempo * 2.3) + aPhase * 1.7);
    float mikroGedaempft = mikro * 0.85;
    vFunkeln = mix(0.58 + 0.42 * (0.65 * welle + 0.35 * mikroGedaempft), 0.92, bewegung * 0.72);
    vIntensitaet = aIntensitaet;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = length(mvPosition.xyz);
    float nahSkala = smoothstep(4.0, uLodNah, dist);
    float fernFaktor = smoothstep(70.0, uLodFern, dist);
    
    // M279: Adaptive Bokeh-Berechnung mit progressiver Distanz-Kompression
    float distDiff = abs(dist - uFokusDistanz);
    float bokehThreshold = 1.2; 
    float bokehRange = mix(uFokusBereich * 1.5, uFokusBereich * 0.45, uUnschaerfeStaerke);
    float bokeh = smoothstep(bokehThreshold, bokehRange, distDiff) * uUnschaerfeStaerke;
    vBokeh = clamp(bokeh, 0.0, 1.0);

    vec4 zentrumMV = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float zentrumDist = length(zentrumMV.xyz);
    vec3 vomZentrum = normalize(mvPosition.xyz - zentrumMV.xyz);
    vec3 zurKamera = normalize(-zentrumMV.xyz);
    float seite = dot(vomZentrum, zurKamera);
    float aussen = smoothstep(85.0, 115.0, zentrumDist);
    float domTiefe = mix(1.0, smoothstep(-0.30, 0.45, seite), aussen);
    float hemiFaktor = mix(0.52, 1.0, domTiefe);
    float lodFading = mix(1.0, uLodMinOpazitaet, fernFaktor);
    vLodOpazitaet = lodFading * hemiFaktor * mix(1.0, 0.90, bewegung) * (1.0 - bokeh * 0.4);

    float sternSkala = pow(clamp(aGroesse * 0.72, 0.38, 3.1), 1.25);
    float basisGroesse = 52.0 / (1.0 + dist * 0.018);
    float sterngroesse = basisGroesse * sternSkala * mix(1.0, 1.05, nahSkala) * (0.92 + 0.25 * aIntensitaet) * mix(0.85, 1.0, domTiefe);
    
    // M279: Feinere Punkt-Radius-Skalierung für präzise Sternenpunkte
    float bokehScale = mix(1.0, 8.0, vBokeh);
    gl_PointSize = clamp(sterngroesse * bokehScale, 0.4, 24.0);
    vPointSize = gl_PointSize;

    vec3 weltPos = (modelMatrix * vec4(position, 1.0)).xyz;
    float hoeheUeberHorizont = weltPos.y - uHorizontHoehe;
    float radiusLen = length(weltPos);
    float sinAlt = clamp(hoeheUeberHorizont / max(0.001, radiusLen), -1.0, 1.0);
    vAltitude = degrees(asin(sinAlt));

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FUNKEL_FRAGMENT_SHADER = `
  uniform float uBloomSchwelle, uKernExponent, uSpektralAktiv, uTaaStaerke, uAntiFuzzy;
  uniform float uExtinktionsKoef, uRayleighBlauVerlust, uRayleighGruenVerlust, uRayleighRotVerlust;
  uniform float uMinTransmission, uZenitTransmission, uAtmosphaereAktiv;
  varying vec3 vFarbe;
  varying float vFunkeln, vIntensitaet, vLodOpazitaet, vSpektral, vPointSize, vBewegungsStabil, vBokeh;
  varying float vAltitude;

  const vec3 SPEKTRAL_FARBEN[7] = vec3[](
    vec3(0.26, 0.58, 1.00), // O: Tiefes Saphirblau
    vec3(0.48, 0.76, 1.00), // B: Eisblau
    vec3(0.86, 0.94, 1.00), // A: Kristallweiß
    vec3(1.00, 0.98, 0.90), // F: Reinweiß-Warm
    vec3(1.00, 0.86, 0.40), // G: Sonnengold
    vec3(1.00, 0.54, 0.18), // K: Bernstein-Orange
    vec3(1.00, 0.26, 0.20)  // M: Rubin-Rot
  );

  vec3 spektralFarbeAusKlasse(float klasse) {
    return SPEKTRAL_FARBEN[int(clamp(klasse, 0.0, 6.0))];
  }

  vec3 wendeAtmosphaereAn(vec3 farbe, float altitudeDeg) {
    if (uAtmosphaereAktiv < 0.5) return farbe;
    float horBand = exp(-pow(altitudeDeg / 14.0, 2.0));
    float transmission = mix(uZenitTransmission, max(0.68, uMinTransmission), horBand * 0.45);
    vec3 transVec = vec3(
      transmission * (1.0 - uRayleighRotVerlust * horBand * 0.15),
      transmission * (1.0 - uRayleighGruenVerlust * horBand * 0.22),
      transmission * (1.0 - uRayleighBlauVerlust * horBand * 0.30)
    );
    return farbe * clamp(transVec, 0.55, 1.0);
  }

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 0.99) discard;

    float taaDamp = mix(1.0, 1.0 - 0.22 * uTaaStaerke, vBewegungsStabil);
    
    // M279: Dynamische Kern-Halo-Verschiebung für organische Unschärfe
    // Ein hoher Bokeh-Wert flacht den Exponenten ab, was die Punkt-Energie auf die Fläche verteilt.
    float eKern = mix(uKernExponent, 8.5, vBokeh);
    float eHalo = mix(16.0, 2.2, vBokeh);
    
    float kern = exp(-r * r * eKern * taaDamp);
    float halo = exp(-r * r * eHalo) * mix(0.15, 0.75, vBokeh);
    
    // Beugungs-Spikes verschwinden bei Unschärfe vollständig
    float spike = (exp(-pow(uv.x, 2.0) * 420.0) * exp(-pow(uv.y, 2.0) * 25.0) + exp(-pow(uv.y, 2.0) * 420.0) * exp(-pow(uv.x, 2.0) * 25.0))
      * smoothstep(5.5, 7.5, vPointSize) * (0.2 + 0.15 * vFunkeln) * pow(1.0 - vBokeh, 2.0);

    vec3 baseCol = mix(vFarbe, spektralFarbeAusKlasse(vSpektral), uSpektralAktiv);
    vec3 kernCol = mix(baseCol, vec3(1.0, 0.98, 0.95), 0.35);
    
    // Energieerhaltung: Anpassung für feinere Punkt-Kerne
    float energieErhaltung = mix(1.0, 0.35, vBokeh);
    vec3 leuchten = mix(baseCol * (0.85 + 0.2 * vFunkeln), kernCol, clamp(kern * 1.2, 0.0, 1.0)) * energieErhaltung;
    leuchten = wendeAtmosphaereAn(leuchten, vAltitude);

    // Alpha-Blender: Reduzierte Halo-Stärke für schärfere Punkte
    float alpha = (kern * 1.2 + halo * 0.4 + spike * 0.6) * vFunkeln * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
    gl_FragColor = vec4(leuchten, clamp(alpha * mix(0.9, 0.3, vBokeh), 0.0, 1.0));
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
    float atmen = 0.7 + 0.05 * sin(uZeit * 0.35 + position.x * 0.08 + position.z * 0.08);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = length(mvPosition.xyz);
    float clusterLod = 1.0 - 0.85 * smoothstep(80.0, 200.0, dist);
    float domTiefe = smoothstep(-150.0, -60.0, mvPosition.z);
    vStaerke = aStaerke * atmen * clusterLod * mix(0.15, 1.0, domTiefe);
    gl_PointSize = clamp(160.0 / max(20.0, -mvPosition.z), 0.65, 1.6) * mix(0.75, 1.0, domTiefe);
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
    float gauss = exp(-dist * dist * (48.0 * uHaloWeichheit)) * (1.0 - dist) * 0.12;
    float kern = exp(-dist * dist * (32.0 + uKernKontrast * 4.0));
    vec3 farbe = mix(vFarbe, vec3(1.0), kern * 0.85) * (gauss * 0.15 + kern * 0.95) * vStaerke * uLeuchtStaerke;
    gl_FragColor = vec4(farbe, clamp((gauss * 0.10 + kern * 0.85) * vStaerke, 0.0, 1.0));
  }
`;

export function aktiviereSternFunkeln(sternMesh) {
  if (!sternMesh || !sternMesh.geometry) return;
  const posAttr = sternMesh.geometry.getAttribute("position");
  const anzahl = posAttr ? posAttr.count : 0;
  if (anzahl === 0) return;

  const phasen = new Float32Array(anzahl);
  const tempi = new Float32Array(anzahl);
  const intensitaeten = new Float32Array(anzahl);
  const hatSpektral = !!sternMesh.geometry.getAttribute("aSpektral");
  const spektral = hatSpektral ? null : new Float32Array(anzahl);

  for (let i = 0; i < anzahl; i++) {
    phasen[i] = Math.random() * Math.PI * 2;
    tempi[i] = SHADER_KONSTANTEN.FUNKEL.TEMPO_BASE + Math.random() * SHADER_KONSTANTEN.FUNKEL.TEMPO_VAR;
    intensitaeten[i] = SHADER_KONSTANTEN.FUNKEL.INTENSITAET_BASE + Math.random() * SHADER_KONSTANTEN.FUNKEL.INTENSITAET_VAR;
    if (spektral) spektral[i] = Math.floor(Math.random() * 7);
  }

  sternMesh.geometry.setAttribute("aPhase", new THREE.BufferAttribute(phasen, 1));
  sternMesh.geometry.setAttribute("aTempo", new THREE.BufferAttribute(tempi, 1));
  sternMesh.geometry.setAttribute("aIntensitaet", new THREE.BufferAttribute(intensitaeten, 1));
  if (spektral) sternMesh.geometry.setAttribute("aSpektral", new THREE.BufferAttribute(spektral, 1));
  
  if (!sternMesh.geometry.getAttribute("aGroesse")) {
    const groessen = new Float32Array(anzahl);
    for(let i=0; i<anzahl; i++) groessen[i] = 1.5 + Math.random() * 2.0;
    sternMesh.geometry.setAttribute("aGroesse", new THREE.BufferAttribute(groessen, 1));
  }

  const pipe = getPipe();
  const funkelMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: pipe?.getUniform("uZeit") || { value: 0 },
      uBloomSchwelle: pipe?.getUniform("uBloomSchwelle") || { value: 0.55 },
      uKernExponent: pipe?.getUniform("uKernExponent") || { value: SHADER_KONSTANTEN.FUNKEL.KERN_EXPONENT * 0.8 },
      uLodNah: pipe?.getUniform("uLodNah") || { value: SHADER_KONSTANTEN.FUNKEL.LOD_NAH },
      uLodFern: pipe?.getUniform("uLodFern") || { value: SHADER_KONSTANTEN.FUNKEL.LOD_FERN },
      uLodMinOpazitaet: pipe?.getUniform("uLodMinOpazitaet") || { value: SHADER_KONSTANTEN.FUNKEL.LOD_MIN_OPAZITAET },
      uSpektralAktiv: pipe?.getUniform("uSpektralAktiv") || { value: 1.0 },
      uBewegungsFaktor: pipe?.getUniform("uBewegungsFaktor") || { value: 0.0 },
      uTaaAktiv: pipe?.getUniform("uTaaAktiv") || { value: 1.0 },
      uTaaStaerke: pipe?.getUniform("uTaaStaerke") || { value: 0.88 },
      uExtinktionsKoef: pipe?.getUniform("uExtinktionsKoef") || { value: 0.25 },
      uRayleighBlauVerlust: pipe?.getUniform("uRayleighBlauVerlust") || { value: 0.65 },
      uRayleighGruenVerlust: pipe?.getUniform("uRayleighGruenVerlust") || { value: 0.35 },
      uRayleighRotVerlust: pipe?.getUniform("uRayleighRotVerlust") || { value: 0.10 },
      uHorizontHoehe: pipe?.getUniform("uHorizontHoehe") || { value: 0 },
      uMinTransmission: pipe?.getUniform("uMinTransmission") || { value: 0.08 },
      uZenitTransmission: pipe?.getUniform("uZenitTransmission") || { value: 0.98 },
      uAtmosphaereAktiv: pipe?.getUniform("uAtmosphaereAktiv") || { value: 1.0 },
      uAntiFuzzy: pipe?.getUniform("uAntiFuzzy") || { value: 2.8 },
      uFokusDistanz: pipe?.getUniform("uFokusDistanz") || { value: 180.0 },
      uUnschaerfeStaerke: pipe?.getUniform("uUnschaerfeStaerke") || { value: 0.0 },
      uFokusBereich: pipe?.getUniform("uFokusBereich") || { value: 45.0 }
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

  if (sternMesh.parent && !_horizontMesh) {
    erzeugeAtmosphaerenHorizont(sternMesh.parent);
  }
}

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
    const zentrum = new THREE.Vector3();
    const gesehen = new Set();
    if (sb.indices) {
      sb.indices.forEach(([a, b]) => {
        [a, b].forEach(idx => {
          if (!gesehen.has(idx)) {
            gesehen.add(idx);
            if (sternPositionen[idx]) zentrum.add(sternPositionen[idx]);
          }
        });
      });
    }
    if (gesehen.size > 0) {
      zentrum.divideScalar(gesehen.size);
      clusterPos.push(zentrum.x, zentrum.y, zentrum.z);
      const farbe = new THREE.Color(sb.farbe || 0x88aaff).lerp(galaxieBasis, 0.6);
      clusterFarben.push(farbe.r, farbe.g, farbe.b);
      clusterStaerke.push(0.05);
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
  safeUpdate("uBloomSchwelle", opt.bloomSchwelle ?? 0.92);
  safeUpdate("uLeuchtStaerke", opt.leuchtStaerke ?? 0.45);
}

export function konfiguriereGaswolkenUniforms(opt = {}) {
  safeUpdate("uGasDichte", opt.dichte ?? 0.35);
  safeUpdate("uGasStreuung", opt.streuung ?? 0.6);
  safeUpdate("uGasTiefe", opt.tiefe ?? 1.2);
  safeUpdate("uGasRayleigh", opt.rayleigh ?? 0.7);
  safeUpdate("uGasMie", opt.mie ?? 0.15);
  safeUpdate("uGasAbsorption", opt.absorption ?? 0.12);
  safeUpdate("uGasAnimSpeed", opt.animSpeed ?? 0.08);
}

export function konfiguriereSternLOD(opt = {}) {
  safeUpdate("uLodNah", opt.nahDistanz ?? 14.0);
  safeUpdate("uLodFern", opt.fernDistanz ?? 320.0);
  safeUpdate("uLodMinOpazitaet", opt.minOpazitaet ?? 0.72);
}

export function aktiviereSpektralFarben(aktiv = true) {
  safeUpdate("uSpektralAktiv", aktiv ? 1.0 : 0.0);
}

export function justiereClusterHalo(opt = {}) {
  safeUpdate("uHaloWeichheit", opt.weichheit ?? 0.35);
  safeUpdate("uKernKontrast", opt.kernKontrast ?? 2.6);
}

export function justiereSternbildLichtstreuung(sternbildName, opt = {}) {
  if (!sternbildName) return;
  justiereClusterHalo(opt);
  safeUpdate("uLeuchtStaerke", SHADER_KONSTANTEN.CLUSTER.BASIS_LEUCHT_STAERKE * (opt.bloomFaktor ?? 1.0));
}

export function konfiguriereTemporalStabilitaet(opt = {}) {
  safeUpdate("uTaaAktiv", (opt.aktiv ?? true) ? 1.0 : 0.0);
  safeUpdate("uTaaStaerke", Math.max(0.0, Math.min(1.0, opt.staerke ?? 0.85)));
}

export function aktualisiereAtmosphaere(kamera, dt) {
  const zeit = performance.now() * 0.001;
  safeUpdate("uZeit", zeit);

  // M279: Interaktiver Tiefen-Fokus (DoF) gekoppelt an Fokus-Zustand und Bewegung
  const fokussiertesSB = Store.get("fokus.sternbild");
  const p = getPipe();
  
  if (p) {
    const uStaerke = p.holeUniform("uUnschaerfeStaerke");
    if (uStaerke) {
      // Schärfentiefe schwingt bei Bewegung leicht mit (Bewegungs-Bokeh)
      const bewegungsBasis = _geglaetteteBewegung * 0.55;
      const ziel = fokussiertesSB ? 1.0 : bewegungsBasis;
      uStaerke.value += (ziel - uStaerke.value) * Math.min(1.0, dt * 2.8);
    }
    
    if (kamera) {
      const zentrum = fokussiertesSB ? (Store.get("fokus.zentrum") || new THREE.Vector3(0,0,0)) : new THREE.Vector3(0,0,0);
      const camDist = kamera.position.distanceTo(zentrum);
      // Sanftes Nachführen der Fokusdistanz
      const uDist = p.holeUniform("uFokusDistanz");
      if (uDist) {
        uDist.value += (camDist - uDist.value) * Math.min(1.0, dt * 4.0);
      }
    }
  }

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
  safeUpdate("uBewegungsFaktor", _geglaetteteBewegung);
}