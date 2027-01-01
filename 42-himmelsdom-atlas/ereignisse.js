/**
 * ereignisse.js: Prozedurale Sky-Events (Meteore, Kometen, Planeten)
 */
export class HimmelsEreignisse {
  constructor(szene) {
    this.szene = szene;
    this.gruppe = new THREE.Group();
    this.gruppe.name = "SkyEvents";
    this.szene.add(this.gruppe);
    
    this.meteore = [];
    this.kometen = [];
    this.planeten = []; // Oppositionen (Mars, Jupiter, Saturn)
    
    this._erzeugePlaneten();
    this._erzeugeKomet();
  }

  _erzeugePlaneten() {
    const daten = [
      { name: "Mars", farbe: 0xff4422, pos: [80, 20, -60] },
      { name: "Jupiter", farbe: 0xffeebb, pos: [-70, -10, 80] },
      { name: "Saturn", farbe: 0xeeddaa, pos: [40, 40, 90] }
    ];
    daten.forEach(d => {
      const g = new THREE.SphereGeometry(0.8, 8, 8);
      const m = new THREE.MeshBasicMaterial({ color: d.farbe });
      const p = new THREE.Mesh(g, m);
      p.position.set(...d.pos);
      p.userData = { name: d.name, phase: Math.random() * Math.PI };
      this.gruppe.add(p);
      this.planeten.push(p);
    });
  }

  _erzeugeKomet() {
    const komet = new THREE.Group();
    const kern = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 6), new THREE.MeshBasicMaterial({ color: 0xccffff }));
    komet.add(kern);
    
    // Einfacher Schweif
    const schweifGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,20)]);
    const schweifMat = new THREE.LineBasicMaterial({ color: 0x88ffff, transparent: true, opacity: 0.3 });
    const schweif = new THREE.Line(schweifGeom, schweifMat);
    komet.add(schweif);
    
    komet.position.set(-100, 50, -50);
    komet.userData = { vel: new THREE.Vector3(0.05, -0.02, 0.03) };
    this.gruppe.add(komet);
    this.kometen.push(komet);
  }

  triggerMeteor() {
    const start = new THREE.Vector3().setFromSphericalCoords(110, Math.random() * Math.PI, Math.random() * Math.PI * 2);
    const ziel = start.clone().multiplyScalar(0.2).add(new THREE.Vector3((Math.random()-0.5)*50, (Math.random()-0.5)*50, (Math.random()-0.5)*50));
    
    const geom = new THREE.BufferGeometry().setFromPoints([start, start.clone().lerp(ziel, 0.1)]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
    const m = new THREE.Line(geom, mat);
    
    this.gruppe.add(m);
    this.meteore.push({ mesh: m, life: 1.0, speed: 0.05 + Math.random() * 0.1, dir: ziel.clone().sub(start).normalize() });
  }

  update(dt) {
    // Meteore bewegen und faden
    for (let i = this.meteore.length - 1; i >= 0; i--) {
      const m = this.meteore[i];
      m.life -= dt * 1.5;
      m.mesh.position.addScaledVector(m.dir, m.speed * 100 * dt);
      m.mesh.material.opacity = m.life;
      if (m.life <= 0) {
        this.gruppe.remove(m.mesh);
        this.meteore.splice(i, 1);
      }
    }
    
    // Zufällige Meteore (Schauer-Simulation)
    if (Math.random() < 0.02) this.triggerMeteor();
    
    // Kometenbewegung
    this.kometen.forEach(k => {
      k.position.add(k.userData.vel);
      if (k.position.length() > 200) k.position.multiplyScalar(-1);
      k.lookAt(k.position.clone().add(k.userData.vel));
    });
    
    // Planeten-Pulsieren (Opposition-Glanz)
    this.planeten.forEach(p => {
      p.userData.phase += dt;
      const s = 1.0 + Math.sin(p.userData.phase * 2) * 0.2;
      p.scale.set(s, s, s);
    });
  }
}