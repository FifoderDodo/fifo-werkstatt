// Modul für visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden

const _funkelUniforms = {
  uZeit: { value: 0 }
};

const _nebelUniforms = {
  uZeit: { value: 0 }
};

let _nebelKuppel = null;

/**
 * Rüstet das vorhandene Sternen-InstancedMesh mit einem individuellen Funkel-Shader aus.
 * Das Raycasting auf die Instanz-Geometrie bleibt dabei vollständig erhalten.
 */
export function aktiviereSternFunkeln(sternMesh) {
  if (!sternMesh || !sternMesh.geometry) return;

  const anzahl = sternMesh.count;
  const phasen = new Float32Array(anzahl);
  const tempi = new Float32Array(anzahl);

  for (let i = 0; i < anzahl; i++) {
    phasen[i] = Math.random() * Math.PI * 2;
    tempi[i] = 1.1 + Math.random() * 1.8;
  }

  sternMesh.geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phasen, 1));
  sternMesh.geometry.setAttribute("aTempo", new THREE.InstancedBufferAttribute(tempi, 1));

  const funkelMaterial = new THREE.ShaderMaterial({
    uniforms: _funkelUniforms,
    vertexShader: `
      uniform float uZeit;
      attribute float aPhase;
      attribute float aTempo;
      varying vec3 vFarbe;
      varying float vFunkeln;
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

        vec3 lokal = position * (0.85 + 0.3 * vFunkeln);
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
      varying vec3 vFarbe;
      varying float vFunkeln;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        float d = max(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0);
        float kern = pow(d, 5.0);
        float halo = pow(d, 2.0) * 0.42;
        vec3 leuchten = vFarbe * (kern * (1.05 + 0.55 * vFunkeln) + halo * vFunkeln);
        float alpha = clamp(kern + halo, 0.0, 1.0);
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
 * Aktualisiert die Zeit-Uniforms für das Sternfunkeln und die Nebelschwaden.
 */
export function aktualisiereAtmosphaere() {
  const zeit = performance.now() * 0.001;
  _funkelUniforms.uZeit.value = zeit;
  _nebelUniforms.uZeit.value = zeit;

  if (_nebelKuppel) {
    _nebelKuppel.rotation.y += 0.00025;
  }
}