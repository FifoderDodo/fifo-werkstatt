// Dezenter Sternenstaub und ein feines Milchstraßen-Band für atmosphärische Tiefe

export function erzeugeDezentenNebel(szene) {
  const anzahl = 900;
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const palette = [
    new THREE.Color(0x2d488a),
    new THREE.Color(0x443b7a),
    new THREE.Color(0x234475),
    new THREE.Color(0x3a5b9c)
  ];

  // Leicht geneigte galaktische Ebene (~32 Grad)
  const neigung = new THREE.Euler(0.56, 0.28, -0.35);
  const punkt = new THREE.Vector3();

  for (let i = 0; i < anzahl; i++) {
    const istBand = i < 650;
    const theta = Math.random() * Math.PI * 2;
    const radius = 78 + Math.random() * 34;

    if (istBand) {
      // Konzentration entlang der galaktischen Ebene (weiche Streuung um Äquator)
      const streuung = (Math.random() + Math.random() - 1.0) * 0.28;
      const y = Math.sin(streuung) * radius;
      const rEbene = Math.cos(streuung) * radius;
      punkt.set(Math.cos(theta) * rEbene, y, Math.sin(theta) * rEbene);
      punkt.applyEuler(neigung);
    } else {
      const phi = Math.acos(2 * Math.random() - 1);
      punkt.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
    }

    positionen[i * 3] = punkt.x;
    positionen[i * 3 + 1] = punkt.y;
    positionen[i * 3 + 2] = punkt.z;

    const farbe = palette[i % palette.length];
    const helligkeit = istBand ? 0.75 + Math.random() * 0.45 : 0.45 + Math.random() * 0.3;
    farben[i * 3] = farbe.r * helligkeit;
    farben[i * 3 + 1] = farbe.g * helligkeit;
    farben[i * 3 + 2] = farbe.b * helligkeit;
  }

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute("position", new THREE.Float32BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));

  const material = new THREE.PointsMaterial({
    size: 0.65,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const staub = new THREE.Points(geometrie, material);
  szene.add(staub);
  return staub;
}

export function aktualisiereDezentenNebel(staub) {
  if (!staub) return;
  staub.rotation.y += 0.00025;
}

export function aktiviereBloomPipeline(renderer, szene, kamera, {
  schwelle = 0.55,
  staerke = 0.72,
  radius = 1.35
} = {}) {
  if (!renderer || !szene || !kamera) return null;

  const groesse = new THREE.Vector2();
  renderer.getDrawingBufferSize(groesse);
  const b = Math.max(1, Math.floor(groesse.x));
  const h = Math.max(1, Math.floor(groesse.y));
  const hb = Math.max(1, Math.floor(b / 2));
  const hh = Math.max(1, Math.floor(h / 2));

  const rtOptionen = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat
  };

  const szeneZiel = new THREE.WebGLRenderTarget(b, h, rtOptionen);
  const bloomZielA = new THREE.WebGLRenderTarget(hb, hh, rtOptionen);
  const bloomZielB = new THREE.WebGLRenderTarget(hb, hh, rtOptionen);

  const quadKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadSzene = new THREE.Scene();
  const quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
  quadMesh.frustumCulled = false;
  quadSzene.add(quadMesh);

  const basisVertex = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const brightMat = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      uSchwelle: { value: schwelle }
    },
    vertexShader: basisVertex,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uSchwelle;
      varying vec2 vUv;
      void main() {
        vec4 col = texture2D(tDiffuse, vUv);
        float luma = dot(col.rgb, vec3(0.2126, 0.7152, 0.0722));
        float beitrag = smoothstep(uSchwelle * 0.65, uSchwelle * 1.45, luma);
        gl_FragColor = vec4(col.rgb * beitrag, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false
  });

  const blurMat = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      uRichtung: { value: new THREE.Vector2(1 / hb, 0) }
    },
    vertexShader: basisVertex,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uRichtung;
      varying vec2 vUv;
      void main() {
        vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
        sum += texture2D(tDiffuse, vUv + uRichtung * 1.0).rgb * 0.1945946;
        sum += texture2D(tDiffuse, vUv - uRichtung * 1.0).rgb * 0.1945946;
        sum += texture2D(tDiffuse, vUv + uRichtung * 2.0).rgb * 0.1216216;
        sum += texture2D(tDiffuse, vUv - uRichtung * 2.0).rgb * 0.1216216;
        sum += texture2D(tDiffuse, vUv + uRichtung * 3.0).rgb * 0.054054;
        sum += texture2D(tDiffuse, vUv - uRichtung * 3.0).rgb * 0.054054;
        sum += texture2D(tDiffuse, vUv + uRichtung * 4.0).rgb * 0.016216;
        sum += texture2D(tDiffuse, vUv - uRichtung * 4.0).rgb * 0.016216;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false
  });

  const compositeMat = new THREE.ShaderMaterial({
    uniforms: {
      tSzene: { value: szeneZiel.texture },
      tBloom: { value: bloomZielA.texture },
      uStaerke: { value: staerke },
      uExposure: { value: renderer.toneMappingExposure || 1.0 }
    },
    vertexShader: basisVertex,
    fragmentShader: `
      uniform sampler2D tSzene;
      uniform sampler2D tBloom;
      uniform float uStaerke;
      uniform float uExposure;
      varying vec2 vUv;
      void main() {
        vec3 szeneCol = texture2D(tSzene, vUv).rgb;
        vec3 bloomCol = texture2D(tBloom, vUv).rgb;
        vec3 farbe = szeneCol + bloomCol * uStaerke;
        farbe *= uExposure;
        farbe = farbe / (1.0 + farbe);
        gl_FragColor = vec4(farbe, 1.0);
        #include <colorspace_fragment>
      }
    `,
    depthTest: false,
    depthWrite: false
  });

  function aktualisiereGroesse() {
    renderer.getDrawingBufferSize(groesse);
    const nb = Math.max(1, Math.floor(groesse.x));
    const nh = Math.max(1, Math.floor(groesse.y));
    szeneZiel.setSize(nb, nh);
    bloomZielA.setSize(Math.max(1, Math.floor(nb / 2)), Math.max(1, Math.floor(nh / 2)));
    bloomZielB.setSize(Math.max(1, Math.floor(nb / 2)), Math.max(1, Math.floor(nh / 2)));
  }
  window.addEventListener("resize", aktualisiereGroesse);

  const basisRender = renderer.render.bind(renderer);
  let inPipeline = false;

  renderer.render = (s, c) => {
    if (inPipeline || s !== szene || c !== kamera || renderer.getRenderTarget() !== null) {
      return basisRender(s, c);
    }
    inPipeline = true;
    try {
      compositeMat.uniforms.uExposure.value = renderer.toneMappingExposure || 1.0;

      renderer.setRenderTarget(szeneZiel);
      renderer.clear();
      basisRender(szene, kamera);

      brightMat.uniforms.tDiffuse.value = szeneZiel.texture;
      quadMesh.material = brightMat;
      renderer.setRenderTarget(bloomZielA);
      renderer.clear();
      basisRender(quadSzene, quadKamera);

      const invW = radius / bloomZielA.width;
      const invH = radius / bloomZielA.height;

      for (let i = 0; i < 2; i++) {
        const schritt = i === 0 ? 1.0 : 1.75;
        blurMat.uniforms.tDiffuse.value = bloomZielA.texture;
        blurMat.uniforms.uRichtung.value.set(invW * schritt, 0);
        quadMesh.material = blurMat;
        renderer.setRenderTarget(bloomZielB);
        renderer.clear();
        basisRender(quadSzene, quadKamera);

        blurMat.uniforms.tDiffuse.value = bloomZielB.texture;
        blurMat.uniforms.uRichtung.value.set(0, invH * schritt);
        renderer.setRenderTarget(bloomZielA);
        renderer.clear();
        basisRender(quadSzene, quadKamera);
      }

      quadMesh.material = compositeMat;
      renderer.setRenderTarget(null);
      basisRender(quadSzene, quadKamera);
    } finally {
      inPipeline = false;
    }
  };

  return {
    aktualisiereGroesse,
    setzeParameter: ({ schwelle: s, staerke: st } = {}) => {
      if (typeof s === "number") brightMat.uniforms.uSchwelle.value = s;
      if (typeof st === "number") compositeMat.uniforms.uStaerke.value = st;
    }
  };
}