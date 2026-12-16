// Modul für visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden
import { gibAudioResonanz } from "./infokarte.js";

export const _funkelUniforms = {
  uZeit: { value: 0 },
  uBloomSchwelle: { value: 0.36 },
  uKernExponent: { value: 145.0 },
  uLodNah: { value: 16.0 },
  uLodFern: { value: 250.0 },
  uLodMinOpazitaet: { value: 0.45 },
  uSpektralModulation: { value: 1.0 },
  uSpektralAktiv: { value: 1.0 },
  uBewegungsFaktor: { value: 0.0 },
  uTaaAktiv: { value: 1.0 },
  uTaaStaerke: { value: 0.85 }
};

export const _clusterUniforms = {
  uZeit: { value: 0 },
  uLeuchtStaerke: { value: 1.05 },
    uHaloWeichheit: { value: 0.48 }, // Straffere Halo-Übergänge für klare Konturen
    uKernKontrast: { value: 1.62 }   // Höherer Kontrast für eisige Brillanz
};

let _clusterLeuchten = null;
let _vorigeKameraPos = null;
let _vorigeKameraQuat = null;
let _geglaetteteBewegung = 0.0;

/**
 * Rüstet das vorhandene Sternen-Points-Mesh mit einem individuellen Funkel-Radial-Shader aus.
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
    tempi[i] = 1.1 + Math.random() * 1.8;
    intensitaeten[i] = 0.72 + Math.random() * 0.32;
  }

  sternMesh.geometry.setAttribute("aPhase", new THREE.BufferAttribute(phasen, 1));
  sternMesh.geometry.setAttribute("aTempo", new THREE.BufferAttribute(tempi, 1));
  sternMesh.geometry.setAttribute("aIntensitaet", new THREE.BufferAttribute(intensitaeten, 1));

  const funkelMaterial = new THREE.ShaderMaterial({
    uniforms: _funkelUniforms,
    vertexShader: `
      uniform float uZeit;
      uniform float uLodNah;
      uniform float uLodFern;
      uniform float uLodMinOpazitaet;
      uniform float uBewegungsFaktor;
      uniform float uTaaAktiv;
      attribute float aPhase;
      attribute float aTempo;
      attribute float aIntensitaet;
      attribute float aSpektral;
      attribute vec3 color;
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;
      varying float vSpektral;
      varying float vPointSize;
      varying float vBewegungsStabil;

      void main() {
        vFarbe = color;
        vSpektral = aSpektral;

        float bewegung = uBewegungsFaktor * uTaaAktiv;
        vBewegungsStabil = bewegung;

        float welle = 0.5 + 0.5 * sin(uZeit * aTempo + aPhase);
        float mikro = 0.5 + 0.5 * sin(uZeit * (aTempo * 2.3) + aPhase * 1.7);
        float rohFunkeln = 0.86 + 0.14 * (0.7 * welle + 0.3 * mikro);
        vFunkeln = mix(rohFunkeln, 0.94, bewegung * 0.72);
        vIntensitaet = aIntensitaet;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mvPosition.xyz);
        float nahSkala = smoothstep(4.0, uLodNah, dist);
        float fernFaktor = smoothstep(70.0, uLodFern, dist);
        vLodOpazitaet = mix(1.0, uLodMinOpazitaet, fernFaktor) * mix(1.0, 0.90, bewegung);

        float basisGroesse = 560.0 / max(10.0, -mvPosition.z);
        float sterngroesse = basisGroesse * mix(1.0, 1.35, nahSkala) * (1.0 + 0.85 * aIntensitaet);
        float minGroesse = 1.5;
        gl_PointSize = clamp(sterngroesse, minGroesse, 5.2);
        vPointSize = gl_PointSize;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uBloomSchwelle;
      uniform float uKernExponent;
      uniform float uSpektralModulation;
      uniform float uSpektralAktiv;
      uniform float uTaaStaerke;
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;
      varying float vSpektral;
      varying float vPointSize;
      varying float vBewegungsStabil;

      // Black-Body-Farben für Spektralklassen O B A F G K M (approximiert)
      vec3 spektralFarbeAusKlasse(float klasse) {
        if (klasse < 0.5) return vec3(0.60, 0.78, 1.00);
        else if (klasse < 1.5) return vec3(0.75, 0.88, 1.00);
        else if (klasse < 2.5) return vec3(0.98, 0.99, 1.00);
        else if (klasse < 3.5) return vec3(1.00, 0.98, 0.90);
        else if (klasse < 4.5) return vec3(1.00, 0.94, 0.75);
        else if (klasse < 5.5) return vec3(1.00, 0.78, 0.50);
        else return vec3(1.00, 0.60, 0.45);
      }

      void main() {
        float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (d > 1.0) discard;
        float randWeich = smoothstep(1.0, mix(0.28, 0.20, vBewegungsStabil), d);
        float taaDaempfung = mix(1.0, 1.0 - 0.25 * uTaaStaerke, vBewegungsStabil);
        float kernExp = uKernExponent * taaDaempfung;
        float kern = exp(-d * d * kernExp);
        float hellFaktor = smoothstep(0.70, 1.45, vIntensitaet);
        float halo = exp(-d * d * 9.5) * (0.14 + 0.10 * hellFaktor);

        // Spektrale Farbe: bei aktiv = Mischung aus Shader-Berechnung und Vertex-Farbe
        vec3 spektralBerechnet = spektralFarbeAusKlasse(vSpektral);
        vec3 spektralFarbe = mix(vFarbe, spektralBerechnet, uSpektralAktiv);
        spektralFarbe = mix(vec3(1.0), spektralFarbe, uSpektralModulation);

        // Subtile Farbtrennung bei hellen Sternen: weißer Kern, spektral betonte Korona
        float kernMix = kern * (0.60 + 0.25 * hellFaktor);
        vec3 koronaFarbe = mix(spektralFarbe, spektralBerechnet, uSpektralAktiv * hellFaktor * 0.48);
        vec3 leuchten = mix(koronaFarbe, vec3(1.0), kernMix);
        float staerke = (kern * 4.4 + halo * 0.95) * randWeich * vFunkeln * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
        float alpha = clamp(staerke, 0.0, 1.0);
        gl_FragColor = vec4(leuchten, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  if (sternMesh.material) {
    sternMesh.material.dispose();
  }
  sternMesh.material = funkelMaterial;
}

/**
 * Verfeinert die Lichtintensität pro Sternencluster (aIntensitaet) und erzeugt
 * ein sanftes, additives Galaxien-Leuchten an den Sternbild-Zentren (Bloom-Vorbereitung).
 */
export function verfeinereClusterLeuchten(zielGruppe, sternMesh, sternbilder, sternPositionen) {
  if (!zielGruppe || !sternMesh || !sternbilder || !sternPositionen) return null;

  const intensitaetAttr = sternMesh.geometry.getAttribute("aIntensitaet");
  const posAttr = sternMesh.geometry.getAttribute("position");
  const anzahlSterne = posAttr ? posAttr.count : 0;
  if (anzahlSterne === 0) return null;
  const sternClusterFaktor = new Float32Array(anzahlSterne);
  for (let i = 0; i < anzahlSterne; i++) {
    sternClusterFaktor[i] = intensitaetAttr ? intensitaetAttr.array[i] : 0.62;
  }

  const clusterPos = [];
  const clusterFarben = [];
  const clusterStaerke = [];
  const galaxieBasis = new THREE.Color(0x4c78d8);

  sternbilder.forEach((sb) => {
    const sektor = typeof sb.sektor === "number" ? sb.sektor : 0;
    const istGalaxienBand = sektor >= 4 && sektor <= 7;
    const mag = typeof sb.mag === "number" ? sb.mag : 2.5;
    const magFaktor = Math.max(0.85, Math.min(1.65, 1.55 - (mag - 1.0) * 0.16));
    const sektorBonus = istGalaxienBand ? 1.18 : 1.0;
    const clusterIntensitaet = magFaktor * sektorBonus;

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
    for (let i = 0; i < anzahlSterne; i++) {
      intensitaetAttr.array[i] = sternClusterFaktor[i];
    }
    intensitaetAttr.needsUpdate = true;
  }

  if (clusterPos.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(clusterPos, 3));
  geo.setAttribute("aFarbe", new THREE.Float32BufferAttribute(clusterFarben, 3));
  geo.setAttribute("aStaerke", new THREE.Float32BufferAttribute(clusterStaerke, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: _clusterUniforms,
    vertexShader: `
      uniform float uZeit;
      attribute vec3 aFarbe;
      attribute float aStaerke;
      varying vec3 vFarbe;
      varying float vStaerke;

      void main() {
        vFarbe = aFarbe;
        float atmen = 0.9 + 0.1 * sin(uZeit * 0.45 + position.x * 0.12 + position.z * 0.12);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mvPosition.xyz);
        float clusterLod = 1.0 - 0.55 * smoothstep(55.0, 128.0, dist);
        vStaerke = aStaerke * atmen * clusterLod;
        gl_PointSize = clamp(480.0 / max(-mvPosition.z, 10.0), 8.0, 38.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uLeuchtStaerke;
      uniform float uHaloWeichheit;
      uniform float uKernKontrast;
      varying vec3 vFarbe;
      varying float vStaerke;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv) * 2.0;
        if (dist > 1.0) discard;
        float gauss = exp(-dist * dist * (7.2 * uHaloWeichheit)) * (1.0 - dist);
        float kern = pow(1.0 - dist, uKernKontrast);
        vec3 farbe = vFarbe * (gauss + kern * 0.18) * vStaerke * uLeuchtStaerke;
        gl_FragColor = vec4(farbe, (gauss + kern * 0.12) * vStaerke);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  _clusterLeuchten = new THREE.Points(geo, mat);
  _clusterLeuchten.frustumCulled = false;
  zielGruppe.add(_clusterLeuchten);

  // Redundantes statisches Staubband entfernt (Logik nun zentral in himmel.js)
  return _clusterLeuchten;
}

/**
 * Konfiguriert die vorbereiteten Bloom-Uniforms für Sterne und Cluster-Leuchten.
 */
export function konfiguriereBloomUniforms(opt = {}) {
  if (_funkelUniforms?.uBloomSchwelle) _funkelUniforms.uBloomSchwelle.value = opt.bloomSchwelle ?? 0.72;
  if (_clusterUniforms?.uLeuchtStaerke) _clusterUniforms.uLeuchtStaerke.value = opt.leuchtStaerke ?? 0.45;
}

/**
 * Konfiguriert die distanzbasierte LOD-Skalierung für Sterne (Größe, Halo und Opazität).
 */
export function konfiguriereSternLOD(opt = {}) {
  _funkelUniforms.uLodNah.value = opt.nahDistanz || 12.0;
  _funkelUniforms.uLodFern.value = opt.fernDistanz || 280.0;
  _funkelUniforms.uLodMinOpazitaet.value = opt.minOpazitaet || 0.42;
}

/**
 * Aktiviert spektrale Farbvarianz im Funkel-Shader basierend auf Stern-Temperatur.
 * uSpektralAktiv: 1.0 = Spektralfarben an (O–M), 0.0 = Vertex-Farben nutzen
 * uSpektralModulation: Stärke der Farbsättigung (1.0 = voll, 0.0 = weiß)
 */
export function aktiviereSpektralFarben(aktiv = true) {
  if (_funkelUniforms.uSpektralAktiv) {
    _funkelUniforms.uSpektralAktiv.value = aktiv ? 1.0 : 0.0;
  }
  if (_funkelUniforms.uSpektralModulation) {
    _funkelUniforms.uSpektralModulation.value = 1.0; // Sättigung immer voll, ein/aus über uSpektralAktiv
  }
}

/**
 * Justiert die Cluster-Halo-Weichheit für organischere Übergänge.
 * Standardwerte auf eisige Klarheit kalibriert.
 */
export function justiereClusterHalo(opt = {}) {
  if (_clusterUniforms.uHaloWeichheit) _clusterUniforms.uHaloWeichheit.value = opt.weichheit || 0.55;
  if (_clusterUniforms.uKernKontrast) _clusterUniforms.uKernKontrast.value = opt.kernKontrast || 1.45;
}

/**
 * Feinjustiert die Lichtstreuung für ein spezifisches Sternbild (z. B. „Der Himmlische Nusssammler“).
 * Weichere Halo-Übergänge und reduzierter Kern-Kontrast für 7-Sterne-Gruppierungen.
 * Basis-Werte v115: weichheit 0.62, kernKontrast 1.35.
 */
export function justiereSternbildLichtstreuung(sternbildName, { weichheit = 0.55, kernKontrast = 1.45, bloomFaktor = 0.85 } = {}) {
  if (sternbildName !== "Der Himmlische Nusssammler") return;
  if (_clusterUniforms.uHaloWeichheit) _clusterUniforms.uHaloWeichheit.value = weichheit;
  if (_clusterUniforms.uKernKontrast) _clusterUniforms.uKernKontrast.value = kernKontrast;
  if (_clusterUniforms.uLeuchtStaerke) _clusterUniforms.uLeuchtStaerke.value *= bloomFaktor;
}

/**
 * Konfiguriert Temporal Anti-Aliasing und Bewegungs-Stabilisierung für flimmerfreie Sterne.
 */
export function konfiguriereTemporalStabilitaet({ aktiv = true, staerke = 0.85 } = {}) {
  _funkelUniforms.uTaaAktiv.value = aktiv ? 1.0 : 0.0;
  _funkelUniforms.uTaaStaerke.value = Math.max(0.0, Math.min(1.0, staerke));
}

/**
 * Aktualisiert die Zeit-Uniforms und die bewegungsabhängige Temporal-Stabilität.
 */
export function aktualisiereAtmosphaere(kamera = null, dt = 0.016) {
  const zeit = performance.now() * 0.001;
  _funkelUniforms.uZeit.value = zeit;
  _clusterUniforms.uZeit.value = zeit;

  const audioWert = typeof gibAudioResonanz === "function" ? (gibAudioResonanz() || 0) : 0;
  if (_clusterUniforms.uLeuchtStaerke) {
    const auraPulse = Math.sin(zeit * 2.4) * 0.1 + audioWert * 0.5;
    _clusterUniforms.uLeuchtStaerke.value = 1.05 + auraPulse;
  }
  if (_funkelUniforms.uBloomSchwelle) {
    _funkelUniforms.uBloomSchwelle.value = 0.36 + Math.sin(zeit * 1.7) * 0.04 + audioWert * 0.15;
  }

  if (kamera && kamera.position && kamera.quaternion) {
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
  _funkelUniforms.uBewegungsFaktor.value = _geglaetteteBewegung;
}