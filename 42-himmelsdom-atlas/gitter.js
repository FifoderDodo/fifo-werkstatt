export function erzeugeHimmelsGitternetz(szene) {
  if (szene.getObjectByName("HimmelsdomGitter")) return;
  const g = new THREE.Group();
  g.name = "HimmelsdomGitter";
  g.visible = false;
  const r = 93.0;
  const mat = new THREE.LineBasicMaterial({ color: 0x4070ff, transparent: true, opacity: 0.15, depthWrite: false, blending: THREE.AdditiveBlending });
  
  // Breitenkreise (Deklination)
  for (let i = -5; i <= 5; i++) {
    const lat = (i / 6) * Math.PI / 2;
    const ri = r * Math.cos(lat);
    const yi = r * Math.sin(lat);
    const pts = [];
    for (let j = 0; j <= 96; j++) {
      const a = (j / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(ri * Math.cos(a), yi, ri * Math.sin(a)));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    g.add(new THREE.LineLoop(geo, mat));
  }
  
  // Längenkreise (Rektaszension)
  for (let i = 0; i < 12; i++) {
    const lon = (i / 12) * Math.PI * 2;
    const pts = [];
    for (let j = 0; j <= 64; j++) {
      const lat = (j / 64) * Math.PI - Math.PI / 2;
      pts.push(new THREE.Vector3(r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(lon)));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    g.add(new THREE.Line(geo, mat));
  }
  
  g.rotation.x = -0.409; 
  szene.add(g);
}