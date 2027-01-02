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
      { name: "Mars (Opposition)", farbe: 0xff6644, glowFarbe: 0xff3311, pos: [-26, 16, -28], radius: 0.42 },
      { name: "Jupiter (Opposition)", farbe: 0xffe6bb, glowFarbe: 0xffaa44, pos: [24, -18, -32], radius: 0.55 },
      { name: "Saturn (Opposition)", farbe: 0xeeddaa, glowFarbe: 0xccaa66, pos: [-8, 26, -34], radius: 0.48 }
    ];

    daten.forEach(d => {
      const pGruppe = new THREE.Group();
      pGruppe.position.set(...d.pos);

      const g = new THREE.SphereGeometry(d.radius, 14, 14);
      const m = new THREE.MeshBasicMaterial({ color: d.farbe });
      pGruppe.add(new THREE.Mesh(g, m));

      const haloGeom = new THREE.SphereGeometry(d.radius * 2.6, 14, 14);
      const haloMat = new THREE.MeshBasicMaterial({
        color: d.glowFarbe,
        transparent: true,
        opacity: 0.32,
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

  _erzeugeSchweifShader(farbeA, farbeB, dichte, streifenFreq) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uZeit: { value: 0 },
        uFarbeA: { value: new THREE.Color(farbeA) },
        uFarbeB: { value: new THREE.Color(farbeB) },
        uDichte: { value: dichte },
        uStreifenFreq: { value: streifenFreq }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uZeit;
        uniform vec3 uFarbeA;
        uniform vec3 uFarbeB;
        uniform float uDichte;
        uniform float uStreifenFreq;
        varying vec2 vUv;
        void main() {
          float laengs = clamp(vUv.y, 0.0, 1.0);
          float abfall = pow(1.0 - laengs, 1.85) * smoothstep(0.0, 0.06, laengs);
          float streifen = 0.72 + 0.28 * sin(vUv.x * uStreifenFreq + uZeit * 2.4 - laengs * 10.0);
          float welle = 0.85 + 0.15 * sin(laengs * 14.0 - uZeit * 3.2);
          vec3 farbe = mix(uFarbeA, uFarbeB, laengs);
          float alpha = abfall * streifen * welle * uDichte;
          gl_FragColor = vec4(farbe, clamp(alpha, 0.0, 0.85));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }

  _erzeugeKomet() {
    this.sonnenPos = new THREE.Vector3(-120, -45, -60);
    const komet = new THREE.Group();
    komet.name = "Komet";

    // Kern & mehrschichtige Koma
    const kern = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    komet.add(kern);

    const komaInnen = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0x99f0ff,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    komet.add(komaInnen);

    const komaAussen = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0x44aaff,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    komet.add(komaAussen);

    // 1. Ionenschweif (Type I): geradlinig entlang des Sonnenwind-Vektors
    const ionenGeo = new THREE.CylinderGeometry(2.2, 0.22, 28, 18, 10, true);
    ionenGeo.translate(0, 14, 0);
    ionenGeo.rotateX(Math.PI / 2);
    const ionenMat = this._erzeugeSchweifShader(0xb8f6ff, 0x3388ff, 0.52, 25.13);
    const ionenSchweif = new THREE.Mesh(ionenGeo, ionenMat);
    komet.add(ionenSchweif);

    // 2. Staubschweif (Type II): breiter, leicht gegen die Bahnbewegung zurückbleibend
    const staubGeo = new THREE.CylinderGeometry(3.6, 0.35, 21, 18, 10, true);
    staubGeo.translate(0, 10.5, 0);
    staubGeo.rotateX(Math.PI / 2);
    const staubMat = this._erzeugeSchweifShader(0xfff0d0, 0xd49b54, 0.34, 12.56);
    const staubSchweif = new THREE.Mesh(staubGeo, staubMat);
    komet.add(staubSchweif);

    komet.position.set(28, 28, 22);
    komet.userData = {
      vel: new THREE.Vector3(-0.95, -0.32, -0.18),
      ionenSchweif,
      staubSchweif,
      ionenMat,
      staubMat,
      komaInnen
    };
    this._aktualisiereKometenSchweif(komet);
    this.gruppe.add(komet);
    this.kometen.push(komet);
  }

  _aktualisiereKometenSchweif(komet) {
    const zAchse = new THREE.Vector3(0, 0, 1);
    const sonnenwind = komet.position.clone().sub(this.sonnenPos).normalize();
    const velDir = komet.userData.vel.clone().normalize();
    const staubDir = sonnenwind.clone().multiplyScalar(0.72).addScaledVector(velDir, -0.28).normalize();

    komet.userData.ionenSchweif.quaternion.setFromUnitVectors(zAchse, sonnenwind);
    komet.userData.staubSchweif.quaternion.setFromUnitVectors(zAchse, staubDir);
  }

  triggerMeteor() {
    const start = new THREE.Vector3(
      (Math.random() - 0.5) * 70,
      18 + Math.random() * 18,
      -15 + (Math.random() - 0.5) * 30
    );
    const dir = new THREE.Vector3(-0.8 - Math.random() * 0.4, -0.6 - Math.random() * 0.3, -0.2).normalize();
    const laenge = 7 + Math.random() * 10;
    const ziel = start.clone().addScaledVector(dir, laenge);

    const geom = new THREE.BufferGeometry().setFromPoints([start, ziel]);
    const mat = new THREE.LineBasicMaterial({
      color: 0xdcf4ff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const m = new THREE.Line(geom, mat);

    this.gruppe.add(m);
    this.meteore.push({
      mesh: m,
      life: 1.0,
      speed: 1.2 + Math.random() * 1.4,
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

    if (Math.random() < 0.025 && this.meteore.length < 2) {
      this.triggerMeteor();
    }

    // Kometenbewegung & dynamische Sonnenwind-Ausrichtung
    this.kometen.forEach(k => {
      k.position.addScaledVector(k.userData.vel, dt * 1.8);
      if (k.position.x < -55 || k.position.y < -25) {
        k.position.set(42, 34, 24);
      }
      if (k.userData.ionenMat) k.userData.ionenMat.uniforms.uZeit.value += dt;
      if (k.userData.staubMat) k.userData.staubMat.uniforms.uZeit.value += dt;
      this._aktualisiereKometenSchweif(k);
    });

    // Planeten-Pulsieren
    this.planeten.forEach(p => {
      p.userData.phase += dt * 2.5;
      const s = 1.0 + Math.sin(p.userData.phase) * 0.2;
      if (p.userData.halo) {
        p.userData.halo.scale.set(s, s, s);
        p.userData.halo.material.opacity = 0.25 + Math.sin(p.userData.phase) * 0.1;
      }
    });
  }
}