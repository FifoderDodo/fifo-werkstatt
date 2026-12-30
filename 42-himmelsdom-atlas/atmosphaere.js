let _renderPipeline = null;

export function initialisiereAtmosphaereUniforms(pipeline) {
  if (!pipeline) return;
  _renderPipeline = pipeline;
  pipeline.holeUniform("uZeit", 0);
  pipeline.holeUniform("uFokusPos", new THREE.Vector3());
  pipeline.holeUniform("uFokusRadius", 20.0);
  pipeline.holeUniform("uFokusAktiv", 0.0);
}

export function justiereSternbildLichtstreuung(params) { /* Shader-Proxy aktiv */ }
export function aktiviereSpektralFarben(params) { /* Platzhalter für Shader-Registry */ }
export function aktiviereSternFunkeln(params) { /* Platzhalter für Shader-Registry */ }

export function getPipe() {
  return _renderPipeline || (typeof window !== "undefined" ? window.APP_PIPELINE : null) || null;
}

export function aktualisiereAtmosphaere(kamera, dt) {
  if (!kamera.userData.dofStatus) kamera.userData.dofStatus = { fokusDistanz: 150, schaerfeBereich: 80, aktiv: true };
  if (kamera.userData.zielFokus) {
    const dist = kamera.position.distanceTo(kamera.userData.zielFokus);
    // Sanfte Interpolation für den Tiefen-Fokus
    kamera.userData.dofStatus.fokusDistanz += (dist - kamera.userData.dofStatus.fokusDistanz) * (1.0 - Math.exp(-dt * 3.0));
  }
}