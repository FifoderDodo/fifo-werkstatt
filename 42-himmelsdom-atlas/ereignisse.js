/**
 * ereignisse.js: Prozedurale Sky-Events & M301: Organische Gesten-Resonanz
 */
export class HimmelsEreignisse {
  constructor(szene, kamera, renderer) {
    this.szene = szene;
    this.kamera = kamera;
    this.renderer = renderer;
    this.gruppe = new THREE.Group();
    this.gruppe.name = "SkyEvents";
    this.szene.add(this.gruppe);
    
    this.meteore = [];
    this.kometen = [];
    this.planeten = [];
    
    // M301: Gesten-Tracking
    this.maus = new THREE.Vector2(-1, -1);
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points.threshold = 0.45;
    this.letzterSternIndex = -1;
    this._initGestenPfad();
    this._bindeEreignisse();

    this._auraTextur = this._erzeugeAuraTextur();
    this._erzeugePlaneten();
    this._erzeugeKomet();
  }

  _initGestenPfad() {
    const maxPunkte = 100;
    this.pfadGeom = new THREE.BufferGeometry();
    this.pfadPos = new Float32Array(maxPunkte * 3);
    this.pfadAlpha = new Float32Array(maxPunkte);
    this.pfadGeom.setAttribute('position', new THREE.BufferAttribute(this.pfadPos, 3));
    this.pfadGeom.setAttribute('alpha', new THREE.BufferAttribute(this.pfadAlpha, 1));
    
    this.pfadMat = new THREE.ShaderMaterial({
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      uniforms: { uFarbe: { value: new THREE.Color(0x91cdff) } },
      vertexShader: `attribute float alpha; varying float vAlpha; void main() { vAlpha = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 uFarbe; varying float vAlpha; void main() { gl_FragColor = vec4(uFarbe, vAlpha * 0.8); }`
    });
    this.pfadLinie = new THREE.Line(this.pfadGeom, this.pfadMat);
    this.pfadLinie.frustumCulled = false;
    this.szene.add(this.pfadLinie);
    this.pfadPunkte = [];
  }

  _bindeEreignisse() {
    const track = (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.maus.x = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left) / rect.width * 2 - 1;
      this.maus.y = -((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top) / rect.height * 2 + 1;
    };
    window.addEventListener("mousemove", track);
    window.addEventListener("touchstart", track);
    window.addEventListener("touchmove", track);
  }

  _aktualisiereGesten(dt) {
    this.raycaster.setFromCamera(this.maus, this.kamera);
    import("./himmel.js").then(h => {
      const mesh = h.gibSternMeshRef();
      if (!mesh) return;
      const hits = this.raycaster.intersectObject(mesh);
      if (hits.length > 0) {
        const idx = hits[0].index;
        if (idx !== this.letzterSternIndex) {
          const pos = new THREE.Vector3();
          pos.fromBufferAttribute(mesh.geometry.attributes.position, idx);
          this.pfadPunkte.unshift({ pos, life: 1.0 });
          this.letzterSternIndex = idx;
          if (window.spieleSternBeruehrungKlang) window.spieleSternBeruehrungKlang("Geste", idx);
        }
      }
    });

    // Pfad-Animation & Zerfall
    const positions = this.pfadGeom.attributes.position.array;
    const alphas = this.pfadGeom.attributes.alpha.array;
    for (let i = 0; i < 100; i++) {
      const p = this.pfadPunkte[i];
      if (p) {
        p.life -= dt * 1.5;
        positions[i*3] = p.pos.x; positions[i*3+1] = p.pos.y; positions[i*3+2] = p.pos.z;
        alphas[i] = Math.max(0, p.life);
        if (p.life <= 0) this.pfadPunkte.splice(i, 1);
      } else {
        alphas[i] = 0;
      }
    }
    this.pfadGeom.attributes.position.needsUpdate = true;
    this.pfadGeom.attributes.alpha.needsUpdate = true;
  }

  _erzeugeAuraTextur() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.22, "rgba(255, 255, 255, 0.52)");
    g.addColorStop(0.55, "rgba(255, 255, 255, 0.12)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  _erzeugePlaneten() {
    const daten = [
      { name: "Mars (Opposition)", farbe: 0xff6644, glowFarbe: 0xff4422, pos: [-26, 16, -28], radius: 0.34 },
      { name: "Jupiter (Opposition)", farbe: 0xffe6bb, glowFarbe: 0xffaa44, pos: [24, -18, -32], radius: 0.44 },
      { name: "Saturn (Opposition)", farbe: 0xeeddaa, glowFarbe: 0xccaa66, pos: [-8, 26, -34], radius: 0.38 }
    ];

    daten.forEach(d => {
      const pGruppe = new THREE.Group();
      pGruppe.position.set(...d.pos);

      const g = new THREE.SphereGeometry(d.radius, 14, 14);
      const m = new THREE.MeshBasicMaterial({ color: d.farbe });
      pGruppe.add(new THREE.Mesh(g, m));

      const basisHalo = d.radius * 5.8;
      const haloMat = new THREE.SpriteMaterial({
        map: this._auraTextur,
        color: d.glowFarbe,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const haloSprite = new THREE.Sprite(haloMat);
      haloSprite.scale.set(basisHalo, basisHalo, 1);
      pGruppe.add(haloSprite);

      pGruppe.userData = { name: d.name, phase: Math.random() * Math.PI, halo: haloSprite, basisHalo };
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

    // Kern & weiche radiale Koma
    const kern = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    komet.add(kern);

    const komaInnen = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._auraTextur,
      color: 0x99f0ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    komaInnen.scale.set(3.4, 3.4, 1);
    komet.add(komaInnen);

    const komaAussen = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._auraTextur,
      color: 0x44aaff,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    komaAussen.scale.set(7.2, 7.2, 1);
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

  aktualisiere(dt) {
    this._aktualisiereGesten(dt);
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
      const s = 1.0 + Math.sin(p.userData.phase) * 0.14;
      if (p.userData.halo) {
        const hs = (p.userData.basisHalo || 1) * s;
        p.userData.halo.scale.set(hs, hs, 1);
        p.userData.halo.material.opacity = 0.44 + Math.sin(p.userData.phase) * 0.1;
      }
    });
  }
}