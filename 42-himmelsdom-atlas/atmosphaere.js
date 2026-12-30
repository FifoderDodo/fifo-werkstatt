export function initialisiereAtmosphaereUniforms(params) { /* Platzhalter für Shader-Registry */ }
export function justiereSternbildLichtstreuung(params) { /* Shader-Proxy aktiv */ }
export function aktiviereSpektralFarben(params) { /* Platzhalter für Shader-Registry */ }
export function aktiviereSternFunkeln(params) { /* Platzhalter für Shader-Registry */ }

export function getPipe() {
  return null;
}

export function aktualisiereAtmosphaere(kamera, dt) {
  if (!kamera.userData.dofStatus) kamera.userData.dofStatus = { fokusDistanz: 150, schaerfeBereich: 80, aktiv: true };
  if (kamera.userData.zielFokus) {
    const dist = kamera.position.distanceTo(kamera.userData.zielFokus);
    // Sanfte Interpolation für den Tiefen-Fokus
    kamera.userData.dofStatus.fokusDistanz += (dist - kamera.userData.dofStatus.fokusDistanz) * (1.0 - Math.exp(-dt * 3.0));
  }
}