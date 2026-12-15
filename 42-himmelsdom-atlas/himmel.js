export function erzeugeSternenfeld(szene, anzahl) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3);
  for (let i = 0; i < anzahl * 3; i++) {
    pos[i] = (Math.random() - 0.5) * 400;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.5,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  });
  
  const sterne = new THREE.Points(geo, mat);
  sterne.name = "Sternenfeld";
  szene.add(sterne);
}