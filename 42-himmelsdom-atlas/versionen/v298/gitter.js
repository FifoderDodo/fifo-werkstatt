export function erzeugeHimmelsGitternetz(szene) {
  if (!szene || szene.getObjectByName("HimmelsdomGitter")) return;
  const g = new THREE.Group();
  g.name = "HimmelsdomGitter";
  g.visible = false;
  const r = 93.0;
  g.rotation.x = -0.409;
  
  const mat = new THREE.LineBasicMaterial({ 
    color: 0x70a0ff, 
    transparent: true, 
    opacity: 0.13, 
    depthWrite: false, 
    blending: THREE.AdditiveBlending 
  });
  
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
    g.add(new THREE.LineLoop(geom, mat));
  }
  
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

  // M271: Interaktives Orientierungs-Geflecht mit Zenit-, Nadir- und Horizont-Referenz
  const orientMat = new THREE.LineBasicMaterial({ 
    color: 0xffaa44, 
    transparent: true, 
    opacity: 0.42, 
    depthWrite: false, 
    blending: THREE.AdditiveBlending 
  });
  
  const horizPts = [];
  for(let i=0; i<=128; i++) {
    const a = (i/128) * Math.PI * 2;
    horizPts.push(new THREE.Vector3(r * Math.cos(a), 0, r * Math.sin(a)));
  }
  const hGeom = new THREE.BufferGeometry().setFromPoints(horizPts);
  const horizRing = new THREE.LineLoop(hGeom, orientMat);
  horizRing.name = "HorizontReferenz";
  g.add(horizRing);
  
  const axisPts = [new THREE.Vector3(0, -r, 0), new THREE.Vector3(0, r, 0)];
  const aGeom = new THREE.BufferGeometry().setFromPoints(axisPts);
  const znAchse = new THREE.Line(aGeom, orientMat);
  znAchse.name = "ZenitNadirAchse";
  g.add(znAchse);
  
  szene.add(g);
}