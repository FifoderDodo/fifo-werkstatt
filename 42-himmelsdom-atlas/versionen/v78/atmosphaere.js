// Modul für visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden

export const _funkelUniforms = {
  uZeit: { value: 0 },
  uBloomSchwelle: { value: 1.0 },
  uKernExponent: { value: 45.0 },
  uLodNah: { value: 18.0 },
  uLodFern: { value: 135.0 },
  uLodMinOpazitaet: { value: 0.50 },
  uSpektralModulation: { value: 1.0 }
};

export const _clusterUniforms = {
  uZeit: { value: 0 },
  uLeuchtStaerke: { value: 1.0 },
  uHaloWeichheit: { value: 0.85 },
  uKernKontrast: { value: 1.15 }
};

let _clusterLeuchten = null;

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
      attribute float aPhase;
      attribute float aTempo;
      attribute float aIntensitaet;
      attribute vec3 color;
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;

      void main() {
        vFarbe = color;

        float welle = 0.5 + 0.5 * sin(uZeit * aTempo + aPhase);
        float mikro = 0.5 + 0.5 * sin(uZeit * (aTempo * 2.3) + aPhase * 1.7);
        vFunkeln = 0.86 + 0.14 * (0.7 * welle + 0.3 * mikro);
        vIntensitaet = aIntensitaet;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mvPosition.xyz);
        float nahSkala = smoothstep(4.0, uLodNah, dist);
        float fernFaktor = smoothstep(70.0, uLodFern, dist);
        vLodOpazitaet = mix(1.0, uLodMinOpazitaet, fernFaktor);

        float basisGroesse = 520.0 / max(10.0, -mvPosition.z);
        float sterngroesse = basisGroesse * mix(0.92, 1.35, nahSkala) * (0.95 + 0.35 * aIntensitaet);
        gl_PointSize = clamp(sterngroesse, 3.2, 8.2);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uBloomSchwelle;
      uniform float uKernExponent;
      uniform float uSpektralModulation;
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (d > 1.0) discard;
        float randWeich = smoothstep(1.0, 0.12, d);
        float kern = exp(-d * d * uKernExponent);
        float halo = exp(-d * d * 7.5) * 0.18;
        vec3 spektralFarbe = mix(vec3(1.0), vFarbe, uSpektralModulation);
        vec3 leuchten = mix(spektralFarbe, vec3(1.0), min(kern * 1.35, 1.0) * 0.70);
        float staerke = (kern * 1.6 + halo) * randWeich * vFunkeln * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
        float alpha = clamp(staerke, 0.0, 1.0);
        gl_FragColor = vec4(leuchten * (0.95 + 0.45 * kern), alpha);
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
  sternClusterFaktor.fill(0.62);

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
      clusterStaerke.push(0.095 * clusterIntensitaet);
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
        gl_PointSize = clamp(720.0 / max(-mvPosition.z, 10.0), 12.0, 64.0);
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

  // Feines Milchstraßen-Staubband für räumliche Kuppel-Tiefe (weiche Nebelpuffs ohne Pixelrauschen)
  const staubAnzahl = 220;
  const staubPos = new Float32Array(staubAnzahl * 3);
  const staubCol = new Float32Array(staubAnzahl * 3);
  for (let i = 0; i < staubAnzahl; i++) {
    const w = (i / staubAnzahl) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
    const r = 69 + Math.random() * 18;
    const streuY = (Math.random() - 0.5) * 15;
    const x = Math.cos(w) * r;
    const z = Math.sin(w) * r;
    const y = streuY + Math.sin(w * 2.0 + 0.5) * 18;
    staubPos.set([x, y, z], i * 3);
    const hell = 0.24 + Math.random() * 0.30;
    staubCol.set([0.32 * hell, 0.50 * hell, 0.92 * hell], i * 3);
  }
  const staubGeo = new THREE.BufferGeometry();
  staubGeo.setAttribute("position", new THREE.BufferAttribute(staubPos, 3));
  staubGeo.setAttribute("color", new THREE.BufferAttribute(staubCol, 3));
  const staubMat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 color;
      varying vec3 vFarbe;
      void main() {
        vFarbe = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(520.0 / max(10.0, -mvPosition.z), 6.0, 15.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vFarbe;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (d > 1.0) discard;
        float weich = exp(-d * d * 3.5) * (1.0 - d);
        gl_FragColor = vec4(vFarbe, weich * 0.16);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const staubPunkte = new THREE.Points(staubGeo, staubMat);
  staubPunkte.frustumCulled = false;
  zielGruppe.add(staubPunkte);

  return _clusterLeuchten;
}

/**
 * Konfiguriert die vorbereiteten Bloom-Uniforms für Sterne und Cluster-Leuchten.
 */
export function konfiguriereBloomUniforms({ bloomSchwelle = 0.42, leuchtStaerke = 1.65 } = {}) {
  _funkelUniforms.uBloomSchwelle.value = bloomSchwelle;
  _clusterUniforms.uLeuchtStaerke.value = leuchtStaerke;
}

/**
 * Konfiguriert die distanzbasierte LOD-Skalierung für Sterne (Größe, Halo und Opazität).
 */
export function konfiguriereSternLOD({ nahDistanz = 12.0, fernDistanz = 300.0, minOpazitaet = 0.55 } = {}) {
  _funkelUniforms.uLodNah.value = nahDistanz;
  _funkelUniforms.uLodFern.value = fernDistanz;
  _funkelUniforms.uLodMinOpazitaet.value = minOpazitaet;
}

/**
 * Aktiviert spektrale Farbvarianz im Funkel-Shader basierend auf Stern-Temperatur.
 * Erwartet uSpektralModulation Uniform im Shader.
 */
export function aktiviereSpektralFarben(aktiv = true) {
  if (_funkelUniforms.uSpektralModulation) {
    _funkelUniforms.uSpektralModulation.value = aktiv ? 1.0 : 0.0;
  }
}

/**
 * Justiert die Cluster-Halo-Weichheit für organischere Übergänge.
 */
export function justiereClusterHalo({ weichheit = 0.72, kernKontrast = 1.05 } = {}) {
  if (_clusterUniforms.uHaloWeichheit) _clusterUniforms.uHaloWeichheit.value = weichheit;
  if (_clusterUniforms.uKernKontrast) _clusterUniforms.uKernKontrast.value = kernKontrast;
}

/**
 * Feinjustiert die Lichtstreuung für ein spezifisches Sternbild (z. B. „Der Himmlische Nusssammler“).
 * Weichere Halo-Übergänge und reduzierter Kern-Kontrast für 7-Sterne-Gruppierungen.
 */
export function justiereSternbildLichtstreuung(sternbildName, { weichheit = 0.65, kernKontrast = 0.95, bloomFaktor = 0.88 } = {}) {
  if (sternbildName !== "Der Himmlische Nusssammler") return;
  if (_clusterUniforms.uHaloWeichheit) _clusterUniforms.uHaloWeichheit.value = weichheit;
  if (_clusterUniforms.uKernKontrast) _clusterUniforms.uKernKontrast.value = kernKontrast;
  if (_clusterUniforms.uLeuchtStaerke) _clusterUniforms.uLeuchtStaerke.value *= bloomFaktor;
}

/**
 * Aktualisiert die Zeit-Uniforms für das Sternfunkeln und das Cluster-Leuchten.
 */
export function aktualisiereAtmosphaere() {
  const zeit = performance.now() * 0.001;
  _funkelUniforms.uZeit.value = zeit;
  _clusterUniforms.uZeit.value = zeit;
}