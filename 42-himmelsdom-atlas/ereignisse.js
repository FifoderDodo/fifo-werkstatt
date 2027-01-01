/**
 * ereignisse.js: Prozedurale Sky-Events (Meteore, Kometen, Planetenoppositionen)
 */
export class HimmelsEreignisse {
  constructor(szene) {
    this.szene = szene;
    this.gruppe = new THREE.Group();
    this.gruppe.name = "SkyEvents";
    this.szene.add(this.gruppe);
    
    this.meteore = [];
    this.kometen = [];
    this.planeten = [];
    
    this._erzeugePlaneten();
    this._erzeugeKomet();
  }

  _erzeugePlaneten() {
    const daten = [
      { name: "Mars (Opposition)", farbe: 0xff4422, glowFarbe: 0xff2200, pos: [-14, 12, -22], radius: 0.9 },
      { name: "Jupiter (Opposition)", farbe: 0xffe0aa, glowFarbe: 0xffaa44, pos: [15, 16, -28], radius: 1.2 },
      { name: "Saturn (Opposition)", farbe: 0xeeddaa, glowFarbe: 0xccaa66, pos: [-2, 20, -25], radius: 1.0 }
    ];
    
    daten.forEach(d => {
      const pGruppe = new THREE.Group();
      pGruppe.position.set(...d.pos);

      // Planet-Körper
      const g = new THREE.SphereGeometry(d.radius, 16, 16);
      const m = new THREE.MeshBasicMaterial({ color: d.farbe });
      const pMesh = new THREE.Mesh(g, m);
      pGruppe.add(pMesh);

      // Leuchtende Aura / Corona für Opposition
      const haloGeom = new THREE.SphereGeometry(d.radius * 2.8, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: d.glowFarbe,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const haloMesh = new THREE.Mesh(haloGeom, haloMat);
      pGruppe.add(haloMesh);

      pGruppe.userData = { name: d.name, phase: Math.random() * Math.PI, halo: haloMesh };
      this.gruppe.add(pGruppe);
      this.planeten.push(pGruppe);
    });
  }

  _erzeugeKomet() {
    const komet = new THREE.Group();
    
    // Kern
    const kernGeom = new THREE.SphereGeometry(0.7, 12, 12);
    const kernMat = new THREE.MeshBasicMaterial({ color: 0xeeffff });
    const kern = new THREE.Mesh(kernGeom, kernMat);
    komet.add(kern);

    // Kern Glow
    const glowGeom = new THREE.SphereGeometry(1.8, 12, 12);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x66ffff,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    komet.add(new THREE.Mesh(glowGeom, glowMat));
    
    // Fächer-Schweif
    const schweifGruppe = new THREE.Group();
    const stränge = 9;
    for (let i = 0; i < stränge; i++) {
      const t = (i / (stränge - 1)) - 0.5;
      const ziel = new THREE.Vector3(-18 + t * 6, 12 + (Math.random() - 0.5) * 3, 25 + Math.random() * 5);
      const geom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        ziel
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x88ffff : 0x44aaff,
        transparent: true,
        opacity: 0.6 - Math.abs(t) * 0.4,
        blending: THREE.AdditiveBlending
      });
      schweifGruppe.add(new THREE.Line(geom, mat));
    }
    komet.add(schweifGruppe);
    
    komet.position.set(-18, 18, -18);
    komet.userData = { vel: new THREE.Vector3(0.08, -0.03, -0.02) };
    this.gruppe.add(komet);
    this.kometen.push(komet);
  }

  triggerMeteor() {
    const start = new THREE.Vector3(
      (Math.random() - 0.3) * 40,
      15 + Math.random() * 15,
      -10 + (Math.random() - 0.5) * 20
    );
    const dir = new THREE.Vector3(-0.8 - Math.random() * 0.4, -0.6 - Math.random() * 0.3, -0.2).normalize();
    const laenge = 8 + Math.random() * 12;
    const ziel = start.clone().addScaledVector(dir, laenge);

    const geom = new THREE.BufferGeometry().setFromPoints([start, ziel]);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending
    });
    const m = new THREE.Line(geom, mat);

    this.gruppe.add(m);
    this.meteore.push({
      mesh: m,
      life: 1.0,
      speed: 1.2 + Math.random() * 1.5,
      dir: dir,
      mat: mat
    });
  }

  update(dt) {
    // Meteore verblassen und bewegen
    for (let i = this.meteore.length - 1; i >= 0; i--) {
      const m = this.meteore[i];
      m.life -= dt * 1.2;
      m.mesh.position.addScaledVector(m.dir, m.speed * 20 * dt);
      m.mat.opacity = Math.max(0, m.life);
      if (m.life <= 0) {
        this.gruppe.remove(m.mesh);
        m.mesh.geometry.dispose();
        m.mat.dispose();
        this.meteore.splice(i, 1);
      }
    }

    // Meteoritenschauer
    if (Math.random() < 0.15 || this.meteore.length < 2) {
      this.triggerMeteor();
    }

    // Kometenbewegung
    this.kometen.forEach(k => {
      k.position.addScaledVector(k.userData.vel, dt * 20);
      if (k.position.x > 35 || k.position.y < -10) {
        k.position.set(-25, 20 + Math.random() * 5, -18);
      }
    });

    // Planeten-Pulsieren
    this.planeten.forEach(p => {
      p.userData.phase += dt * 2.5;
      const s = 1.0 + Math.sin(p.userData.phase) * 0.25;
      if (p.userData.halo) {
        p.userData.halo.scale.set(s, s, s);
        p.userData.halo.material.opacity = 0.35 + Math.sin(p.userData.phase) * 0.15;
      }
    });
  }
}