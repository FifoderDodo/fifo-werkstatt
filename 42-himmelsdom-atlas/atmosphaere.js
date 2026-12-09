// Modul für visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden

const _funkelUniforms = {
  uZeit: { value: 0 },
  uBloomSchwelle: { value: 1.0 },
  uLodNah: { value: 18.0 },
  uLodFern: { value: 135.0 },
  uLodMinOpazitaet: { value: 0.50 }
};

const _nebelUniforms = {
  uZeit: { value: 0 }
};

const _clusterUniforms = {
  uZeit: { value: 0 },
  uLeuchtStaerke: { value: 1.0 }
};

let _nebelKuppel = null;
let _clusterLeuchten = null;

/**
 * Rüstet das vorhandene Sternen-InstancedMesh mit einem individuellen Funkel-Shader aus.
 * Das Raycasting auf die Instanz-Geometrie bleibt dabei vollständig erhalten.
 */
export function aktiviereSternFunkeln(sternMesh) {
  if (!sternMesh || !sternMesh.geometry) return;

  const anzahl = sternMesh.count;
  const phasen = new Float32Array(anzahl);
  const tempi = new Float32Array(anzahl);
  const intensitaeten = new Float32Array(anzahl);

  for (let i = 0; i < anzahl; i++) {
    phasen[i] = Math.random() * Math.PI * 2;
    tempi[i] = 1.1 + Math.random() * 1.8;
    intensitaeten[i] = 0.8 + Math.random() * 0.3;
  }

  sternMesh.geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phasen, 1));
  sternMesh.geometry.setAttribute("aTempo", new THREE.InstancedBufferAttribute(tempi, 1));
  sternMesh.geometry.setAttribute("aIntensitaet", new THREE.InstancedBufferAttribute(intensitaeten, 1));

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
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;
      varying float vLodHalo;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        #ifdef USE_INSTANCING_COLOR
          vFarbe = instanceColor;
        #else
          vFarbe = vec3(0.95, 0.97, 1.0);
        #endif

        float welle = 0.5 + 0.5 * sin(uZeit * aTempo + aPhase);
        float mikro = 0.5 + 0.5 * sin(uZeit * (aTempo * 2.3) + aPhase * 1.7);
        vFunkeln = 0.55 + 0.45 * (0.7 * welle + 0.3 * mikro);
        vIntensitaet = aIntensitaet;

        vec4 mvZentrum = vec4(0.0, 0.0, 0.0, 1.0);
        #ifdef USE_INSTANCING
          mvZentrum = instanceMatrix * mvZentrum;
        #endif
        mvZentrum = modelViewMatrix * mvZentrum;
        float dist = length(mvZentrum.xyz);

        float nahSkala = smoothstep(4.0, uLodNah, dist);
        float fernSkala = 1.0 - 0.35 * smoothstep(65.0, uLodFern, dist);
        float lodGroesse = mix(0.45, 0.92, nahSkala) * fernSkala;

        float fernFaktor = smoothstep(65.0, uLodFern, dist);
        vLodOpazitaet = mix(1.0, uLodMinOpazitaet, fernFaktor);
        vLodHalo = mix(1.0, 0.30, fernFaktor);

        vec3 lokal = position * (0.72 + 0.18 * vFunkeln) * lodGroesse;
        vec4 mvPosition = vec4(lokal, 1.0);
        vec3 instNormal = normal;

        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          instNormal = mat3(instanceMatrix) * instNormal;
        #endif

        mvPosition = modelViewMatrix * mvPosition;
        vViewNormal = normalize(normalMatrix * instNormal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uBloomSchwelle;
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying float vIntensitaet;
      varying float vLodOpazitaet;
      varying float vLodHalo;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        float d = max(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0);
        float kern = pow(d, 22.0);
        float halo = pow(d, 7.0) * 0.10 * vLodHalo;
        float gesamt = (kern * (1.05 + 0.45 * vFunkeln) + halo * vFunkeln) * vIntensitaet * uBloomSchwelle * vLodOpazitaet;
        vec3 leuchten = mix(vFarbe, vec3(1.0), min(kern, 1.0) * 0.35) * gesamt;
        float alpha = clamp((kern * 1.1 + halo) * min(vIntensitaet, 1.25) * vLodOpazitaet, 0.0, 1.0);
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
 * Erzeugt eine weit entfernte Hintergrund-Kuppel mit weichen, prozeduralen Nebelschwaden.
 */
export function erzeugeNebelschwaden(szene) {
  if (!szene || _nebelKuppel) return null;

  const kuppelGeo = new THREE.SphereGeometry(130, 32, 24);
  const nebelMat = new THREE.ShaderMaterial({
    uniforms: _nebelUniforms,
    vertexShader: `
      varying vec3 vRichtung;

      void main() {
        vRichtung = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uZeit;
      varying vec3 vRichtung;

      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
      }

      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);

        float n000 = hash(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash(i + vec3(1.0, 1.0, 1.0));

        float nx00 = mix(n000, n100, f.x);
        float nx10 = mix(n010, n110, f.x);
        float nx01 = mix(n001, n101, f.x);
        float nx11 = mix(n011, n111, f.x);

        float nxy0 = mix(nx00, nx10, f.y);
        float nxy1 = mix(nx01, nx11, f.y);

        return mix(nxy0, nxy1, f.z);
      }

      float fbm(vec3 p) {
        float summe = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          summe += amp * noise(p);
          p = p * 2.05 + vec3(1.7, 3.1, 2.3);
          amp *= 0.5;
        }
        return summe;
      }

      void main() {
        vec3 drift = vec3(uZeit * 0.015, -uZeit * 0.008, uZeit * 0.012);
        float schleierA = fbm(vRichtung * 2.4 + drift);
        float schleierB = fbm(vRichtung * 3.8 - drift * 0.7 + vec3(4.2, 1.9, 6.1));

        float band = smoothstep(0.42, 0.82, schleierA);
        float kern = smoothstep(0.52, 0.88, schleierB);

        vec3 tiefBlau = vec3(0.05, 0.1, 0.2);
        vec3 tuerkis = vec3(0.05, 0.15, 0.2);
        vec3 rosenNebel = vec3(0.15, 0.05, 0.15);

        vec3 farbe = mix(tiefBlau, tuerkis, schleierB);
        farbe = mix(farbe, rosenNebel, kern * 0.4);

        float alpha = clamp((band * 0.12 + kern * 0.08), 0.0, 0.15);
        gl_FragColor = vec4(farbe, alpha);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  _nebelKuppel = new THREE.Mesh(kuppelGeo, nebelMat);
  _nebelKuppel.frustumCulled = false;
  szene.add(_nebelKuppel);

  return _nebelKuppel;
}

/**
 * Verfeinert die Lichtintensität pro Sternencluster (aIntensitaet) und erzeugt
 * ein sanftes, additives Galaxien-Leuchten an den Sternbild-Zentren (Bloom-Vorbereitung).
 */
export function verfeinereClusterLeuchten(zielGruppe, sternMesh, sternbilder, sternPositionen) {
  if (!zielGruppe || !sternMesh || !sternbilder || !sternPositionen) return null;

  const intensitaetAttr = sternMesh.geometry.getAttribute("aIntensitaet");
  const anzahlSterne = sternMesh.count;
  const sternClusterFaktor = new Float32Array(anzahlSterne);
  sternClusterFaktor.fill(0.68);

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
      clusterStaerke.push(0.11 * clusterIntensitaet);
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
        gl_PointSize = clamp(1200.0 / max(-mvPosition.z, 10.0), 18.0, 95.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uLeuchtStaerke;
      varying vec3 vFarbe;
      varying float vStaerke;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv) * 2.0;
        if (dist > 1.0) discard;
        float gauss = exp(-dist * dist * 5.2) * (1.0 - dist);
        vec3 farbe = vFarbe * gauss * vStaerke * uLeuchtStaerke;
        gl_FragColor = vec4(farbe, gauss * vStaerke);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  _clusterLeuchten = new THREE.Points(geo, mat);
  _clusterLeuchten.frustumCulled = false;
  zielGruppe.add(_clusterLeuchten);
  return _clusterLeuchten;
}

/**
 * Konfiguriert die vorbereiteten Bloom-Uniforms für Sterne und Cluster-Leuchten.
 */
export function konfiguriereBloomUniforms({ bloomSchwelle = 1.15, leuchtStaerke = 1.25 } = {}) {
  _funkelUniforms.uBloomSchwelle.value = bloomSchwelle;
  _clusterUniforms.uLeuchtStaerke.value = leuchtStaerke;
}

/**
 * Konfiguriert die distanzbasierte LOD-Skalierung für Sterne (Größe, Halo und Opazität).
 */
export function konfiguriereSternLOD({ nahDistanz = 22.0, fernDistanz = 128.0, minOpazitaet = 0.35 } = {}) {
  _funkelUniforms.uLodNah.value = nahDistanz;
  _funkelUniforms.uLodFern.value = fernDistanz;
  _funkelUniforms.uLodMinOpazitaet.value = minOpazitaet;
}

/**
 * Aktualisiert die Zeit-Uniforms für das Sternfunkeln und die Nebelschwaden.
 */
export function aktualisiereAtmosphaere() {
  const zeit = performance.now() * 0.001;
  _funkelUniforms.uZeit.value = zeit;
  _nebelUniforms.uZeit.value = zeit;
  _clusterUniforms.uZeit.value = zeit;

  if (_nebelKuppel) {
    _nebelKuppel.rotation.y += 0.00025;
  }
}