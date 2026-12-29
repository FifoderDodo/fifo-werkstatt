export function erzeugeHimmelsGitternetz(szene) {
  if (!szene || szene.getObjectByName("HimmelsdomGitter")) return;
  const g = new THREE.Group();
  g.name = "HimmelsdomGitter";
  g.visible = true; // M268: Standardmäßig sichtbar für sofortige Orientierung
  const r = 93.0;
  // M267: Polausrichtung dynamisch an Ekliptik anpassen
  g.rotation.x = -0.409;
  
  const mat = new THREE.LineBasicMaterial({ 
    color: 0x70a0ff, 
    transparent: true, 
    opacity: 0.22, // Sichtbarkeit erhöht für garantierte Stabilisierung
    depthWrite: false, 
    blending: THREE.AdditiveBlending 
  });
  
  // Breitenkreise (Deklination)
  for (let i = -5; i <= 5; i++) {
    const lat = (i / 6) * (Math.PI / 2);
    const ri = r * Math.cos(lat);
    const yi = r * Math.sin(lat);
    const pts = [];
    for (let j = 0; j <= 128; j++) {
      const a = (j / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(ri * Math.cos(a), yi, ri * Math.sin(a)));
    }
    const geom = new THREE.BufferGeometry().setFromPoints(pts);
    const loop = new THREE.LineLoop(geom, mat);
    g.add(loop);
  }
  
  // Längenkreise (Rektaszension)
  for (let i = 0; i < 24; i++) {
    const lon = (i / 24) * Math.PI * 2;
    const pts = [];
    for (let j = 0; j <= 64; j++) {
      const lat = (j / 64) * Math.PI - Math.PI / 2;
      pts.push(new THREE.Vector3(
        r * Math.cos(lat) * Math.cos(lon), 
        r * Math.sin(lat), 
        r * Math.cos(lat) * Math.sin(lon)
      ));
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  
  szene.add(g);
}