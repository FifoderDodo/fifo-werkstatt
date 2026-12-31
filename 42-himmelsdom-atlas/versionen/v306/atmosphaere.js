let _renderPipeline = null;
let _daemmerungsMesh = null;

export function initialisiereAtmosphaereUniforms(pipeline) {
  if (!pipeline) return;
  _renderPipeline = pipeline;
  pipeline.holeUniform("uZeit", 0);
  pipeline.holeUniform("uFokusPos", new THREE.Vector3());
  pipeline.holeUniform("uFokusRadius", 20.0);
  pipeline.holeUniform("uFokusAktiv", 0.0);
  // Dämmerungshorizont-Shader registrieren
  _erzeugeDaemmerungsHorizont(pipeline);
}

function _erzeugeDaemmerungsHorizont(pipeline) {
  if (_daemmerungsMesh) return;
  const geo = new THREE.SphereGeometry(500, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52); // oberer Halbkreis + Horizontband
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: { value: 0 },
      uKameraPos: { value: new THREE.Vector3() },
      uHorizontFarbe: { value: new THREE.Color(0xff8844) },
      uZenitFarbe: { value: new THREE.Color(0x1a2a4a) },
      uDaemmerungsIntensitaet: { value: 0.35 },
      uSternenstaubDichte: { value: 0.15 }
    },
    vertexShader: `
      varying float vHoehe;
      varying vec3 vWeltPos;
      void main() {
        vWeltPos = (modelMatrix * vec4(position, 1.0)).xyz;
        vHoehe = normalize(vWeltPos).y; // 1.0 = Zenit, 0.0 = Horizont
        gl_Position = projectionMatrix * viewMatrix * vec4(vWeltPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uZeit;
      uniform float uDaemmerungsIntensitaet;
      uniform float uSternenstaubDichte;
      uniform vec3 uHorizontFarbe;
      uniform vec3 uZenitFarbe;
      varying float vHoehe;
      varying vec3 vWeltPos;
      void main() {
        // Weicher Horizont-Verlauf mit subtiler Pulsation
        float horGlaettung = smoothstep(-0.02, 0.18, vHoehe);
        float puls = 1.0 + 0.03 * sin(uZeit * 0.7 + vWeltPos.x * 0.01);
        vec3 farbe = mix(uZenitFarbe, uHorizontFarbe, horGlaettung) * puls;
        // Sternenstaub-Glimmer im Volumen
        float staub = uSternenstaubDichte * (0.5 + 0.5 * sin(uZeit * 1.3 + vWeltPos.y * 0.02 + vWeltPos.z * 0.015)) * (1.0 - horGlaettung);
        float alpha = uDaemmerungsIntensitaet * (0.12 + 0.35 * horGlaettung) * (1.0 + staub);
        gl_FragColor = vec4(farbe, clamp(alpha, 0.0, 0.25));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
  });
  _daemmerungsMesh = new THREE.Mesh(geo, mat);
  _daemmerungsMesh.name = "DaemmerungsHorizont";
  _daemmerungsMesh.renderOrder = -10; // ganz hinter dem Sternenfeld
  pipeline.registriereShader?.("DaemmerungsHorizont", mat, { typ: "Mesh", modul: "atmosphaere" });
}

export function getDaemmerungsMesh() {
  return _daemmerungsMesh;
}

export function justiereSternbildLichtstreuung(params) { /* Shader-Proxy aktiv */ }

export function getPipe() {
  return _renderPipeline || (typeof window !== "undefined" ? window.APP_PIPELINE : null) || null;
}

export function aktualisiereAtmosphaere(kamera, dt) {
  if (!kamera.userData.dofStatus) kamera.userData.dofStatus = { fokusDistanz: 150, schaerfeBereich: 80, aktiv: true };
  if (kamera.userData.zielFokus) {
    const dist = kamera.position.distanceTo(kamera.userData.zielFokus);
    kamera.userData.dofStatus.fokusDistanz += (dist - kamera.userData.dofStatus.fokusDistanz) * (1.0 - Math.exp(-dt * 3.0));
  }
  // Dämmerungs-Horizont mit Kamera mitbewegen & Uniforms updaten
  if (_daemmerungsMesh && _daemmerungsMesh.material?.uniforms) {
    const u = _daemmerungsMesh.material.uniforms;
    if (u.uKameraPos) u.uKameraPos.value.copy(kamera.position);
    if (u.uZeit) u.uZeit.value += dt;
  }
}