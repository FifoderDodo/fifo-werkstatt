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

// M294: Dynamische Astrolabium-Rasterung (Rektaszension/Deklination) mit sanftem Zoom-Fading
let _astroGruppe = null;
let _astroPrimMat = null;
let _astroSekMat = null;
let _astroAeqMat = null;
let _astroEkliptikMat = null;
let _astroAktiv = true;
let _astroFadeFaktor = 1.0;

function _smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function _fuegeKreisLinienHinzu(punkte, radius, y, segmente = 96) {
  for (let i = 0; i < segmente; i++) {
    const a0 = (i / segmente) * Math.PI * 2;
    const a1 = ((i + 1) / segmente) * Math.PI * 2;
    punkte.push(
      Math.cos(a0) * radius, y, Math.sin(a0) * radius,
      Math.cos(a1) * radius, y, Math.sin(a1) * radius
    );
  }
}

function _fuegeMeridianHinzu(punkte, radius, raWinkel, segmente = 72) {
  const cosR = Math.cos(raWinkel);
  const sinR = Math.sin(raWinkel);
  for (let i = 0; i < segmente; i++) {
    const d0 = -Math.PI * 0.5 + (i / segmente) * Math.PI;
    const d1 = -Math.PI * 0.5 + ((i + 1) / segmente) * Math.PI;
    const r0 = Math.cos(d0) * radius, y0 = Math.sin(d0) * radius;
    const r1 = Math.cos(d1) * radius, y1 = Math.sin(d1) * radius;
    punkte.push(r0 * cosR, y0, r0 * sinR, r1 * cosR, y1, r1 * sinR);
  }
}

export function erzeugeAstrolabiumRaster(szene) {
  if (!szene || _astroGruppe) return _astroGruppe;

  const R = 92.0;
  _astroGruppe = new THREE.Group();
  _astroGruppe.name = "AstrolabiumRaster";

  // 1. Primäres Gitter: RA alle 30° (2h) & Dec ±30°, ±60°
  const primPunkte = [];
  for (let h = 0; h < 12; h++) {
    _fuegeMeridianHinzu(primPunkte, R, (h / 12) * Math.PI * 2, 72);
  }
  for (const decGrad of [-60, -30, 30, 60]) {
    const rad = (decGrad * Math.PI) / 180;
    _fuegeKreisLinienHinzu(primPunkte, Math.cos(rad) * R, Math.sin(rad) * R, 96);
  }
  // Pol-Rosetten bei ±82°
  for (const decGrad of [-82, 82]) {
    const rad = (decGrad * Math.PI) / 180;
    _fuegeKreisLinienHinzu(primPunkte, Math.cos(rad) * R, Math.sin(rad) * R, 48);
  }

  const primGeo = new THREE.BufferGeometry();
  primGeo.setAttribute("position", new THREE.Float32BufferAttribute(primPunkte, 3));
  _astroPrimMat = new THREE.LineBasicMaterial({
    color: 0x5ca8ee,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _astroGruppe.add(new THREE.LineSegments(primGeo, _astroPrimMat));

  // 2. Sekundäres Feingitter (blendet beim Hineinzoomen sanft ein): RA alle 15° (ungerade Stunden), Dec ±15°, ±45°, ±75° & Grad-Ticks
  const sekPunkte = [];
  for (let h = 0; h < 24; h++) {
    if (h % 2 !== 0) _fuegeMeridianHinzu(sekPunkte, R, (h / 24) * Math.PI * 2, 64);
  }
  for (const decGrad of [-75, -45, -15, 15, 45, 75]) {
    const rad = (decGrad * Math.PI) / 180;
    _fuegeKreisLinienHinzu(sekPunkte, Math.cos(rad) * R, Math.sin(rad) * R, 96);
  }
  // Feine Grad-Markierungen (Ticks alle 5°) entlang des Himmelsäquators
  for (let deg = 0; deg < 360; deg += 5) {
    const a = (deg * Math.PI) / 180;
    const tickH = deg % 15 === 0 ? 2.2 : 1.0;
    sekPunkte.push(
      Math.cos(a) * R, -tickH, Math.sin(a) * R,
      Math.cos(a) * R, tickH, Math.sin(a) * R
    );
  }

  const sekGeo = new THREE.BufferGeometry();
  sekGeo.setAttribute("position", new THREE.Float32BufferAttribute(sekPunkte, 3));
  _astroSekMat = new THREE.LineBasicMaterial({
    color: 0x86c8ff,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _astroGruppe.add(new THREE.LineSegments(sekGeo, _astroSekMat));

  // 3. Himmelsäquator (Dec = 0°) in warmem Astrolabium-Gold
  const aeqPunkte = [];
  _fuegeKreisLinienHinzu(aeqPunkte, R, 0, 144);
  const aeqGeo = new THREE.BufferGeometry();
  aeqGeo.setAttribute("position", new THREE.Float32BufferAttribute(aeqPunkte, 3));
  _astroAeqMat = new THREE.LineBasicMaterial({
    color: 0xe8cfa0,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  _astroGruppe.add(new THREE.LineSegments(aeqGeo, _astroAeqMat));

  // 4. Ekliptik (23.44° Neigung zum Äquator) in zartem Bernstein-Gold
  const eklPunkte = [];
  _fuegeKreisLinienHinzu(eklPunkte, R * 0.998, 0, 128);
  const eklGeo = new THREE.BufferGeometry();
  eklGeo.setAttribute("position", new THREE.Float32BufferAttribute(eklPunkte, 3));
  _astroEkliptikMat = new THREE.LineBasicMaterial({
    color: 0xd49b54,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const eklLinien = new THREE.LineSegments(eklGeo, _astroEkliptikMat);
  eklLinien.rotation.z = (23.44 * Math.PI) / 180;
  _astroGruppe.add(eklLinien);

  szene.add(_astroGruppe);

  // Optionaler HUD-Schalter (#atlasGridToggle) anbinden
  if (typeof document !== "undefined") {
    const knopf = document.getElementById("atlasGridToggle");
    if (knopf && !knopf.dataset.astroBound) {
      knopf.dataset.astroBound = "1";
      knopf.classList.add("aktiv");
      knopf.addEventListener("click", () => {
        _astroAktiv = !_astroAktiv;
        knopf.classList.toggle("aktiv", _astroAktiv);
      });
    }
  }

  return _astroGruppe;
}

export function aktualisiereAstrolabiumRaster(kamera, dt = 0.016) {
  if (!_astroGruppe || !kamera) return;

  // Sanftes Ein-/Ausblenden bei Toggle
  const zielFaktor = _astroAktiv ? 1.0 : 0.0;
  _astroFadeFaktor += (zielFaktor - _astroFadeFaktor) * (1.0 - Math.exp(-dt * 6.0));
  _astroGruppe.visible = _astroFadeFaktor > 0.005;
  if (!_astroGruppe.visible) return;

  // Sanfte Siderische Rotation synchron zum Sternenfeld
  _astroGruppe.rotation.y += dt * 0.0008;

  // Zoom-Fading basierend auf Kameraabstand zum Zentrum
  const camDist = kamera.position.length();
  const fernFade = 1.0 - _smoothstep(240, 380, camDist);
  const nahFade = _smoothstep(15, 45, camDist);
  const hauptSicht = fernFade * nahFade * _astroFadeFaktor;

  // Feingitter blendet beim Hineinzoomen (camDist < 155 -> 75) sanft ein
  const feinZoom = _smoothstep(160, 75, camDist);

  if (_astroPrimMat) _astroPrimMat.opacity = 0.24 * hauptSicht;
  if (_astroSekMat) _astroSekMat.opacity = (0.04 + 0.22 * feinZoom) * hauptSicht;
  if (_astroAeqMat) _astroAeqMat.opacity = 0.42 * hauptSicht;
  if (_astroEkliptikMat) _astroEkliptikMat.opacity = 0.28 * hauptSicht;
}