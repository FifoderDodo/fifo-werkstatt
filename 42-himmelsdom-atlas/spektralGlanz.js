// Fifos spektrales Glanz-Profil für Himmelsdom-Atlas
// Erzeugt nadelspitze Sternkerne mit weicher Kern-Halo-Überblendung und nativer Lichtaddition
// M292: Spektrale Neutralisierung – Textur ist reines Grau (Luminanz), damit Vertex-Farben (OBAFGKM) farbecht bleiben

let _sternTexturCache = null;

export function erzeugeSpektralGlanzTextur() {
  if (_sternTexturCache) return _sternTexturCache;

  const dim = 256;
  const canvas = document.createElement("canvas");
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext("2d");

  const center = dim / 2;
  const imgData = ctx.createImageData(dim, dim);
  const data = imgData.data;

  for (let y = 0; y < dim; y++) {
    for (let x = 0; x < dim; x++) {
      const idx = (y * dim + x) * 4;
      const dx = (x - center) / center;
      const dy = (y - center) / center;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist >= 1.0) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      // 1. Nadelspitzes Airy-Zentrum – höherer Exponent für knackigeren Kern
      const core = Math.exp(-dist * 48.0) * 2.6;

      // 2. Seidenweicher Halo mit progressiverem Abfall für organischen Schimmer
      const halo = Math.pow(Math.max(0.0, 1.0 - dist), 7.2) * 0.42;

      // 3. Verfeinerte Vierfach-Beugungsspikes: schmaler, länger, natürlicheres Falloff
      const cdx = Math.abs(dx);
      const cdy = Math.abs(dy);
      const spikeX = Math.exp(-cdx * 40.0) * Math.exp(-cdy * 3.2);
      const spikeY = Math.exp(-cdy * 40.0) * Math.exp(-cdx * 3.2);
      const spikes = (spikeX + spikeY) * 0.32;

      // Harmonische Gesamthelligkeit – reinweiße Luminanzbasis (M292)
      const summe = Math.min(1.0, core + halo + spikes);

      // Gamma-korrigierte Helligkeit für linearen Farbraum (LinearSRGBColorSpace)
      const linear = Math.pow(summe, 1.0 / 2.2);
      const helligkeit = Math.min(255, Math.floor(linear * 255));
      const alpha = helligkeit;

      data[idx] = helligkeit;
      data[idx + 1] = helligkeit;
      data[idx + 2] = helligkeit;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.LinearSRGBColorSpace; // Spektrale Neutralität: keine sRGB-Konvertierung, reine Luminanz
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4; // Subtile Schärfung bei schrägen Blickwinkeln
  texture.needsUpdate = true;

  _sternTexturCache = texture;
  return _sternTexturCache;
}

export function veredleSternMaterial(mat) {
  if (!mat) return;

  // Additives Blending eliminiert störende Dunkelfelder und Ringe
  mat.blending = THREE.AdditiveBlending;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.depthTest = true;

  const glanzTex = erzeugeSpektralGlanzTextur();

  if (mat.isPointsMaterial) {
    mat.map = glanzTex;
    // Feinere Skalierung für nadelscharfe Kerne; Vertex-Farben aktivieren
    mat.size = 1.95;
    mat.vertexColors = true;
    mat.sizeAttenuation = true;
    mat.needsUpdate = true;
  } else if (mat.isShaderMaterial) {
    if (mat.uniforms) {
      if (mat.uniforms.pointTexture) {
        mat.uniforms.pointTexture.value = glanzTex;
      }
      if (mat.uniforms.uSternGlanz) {
        mat.uniforms.uSternGlanz.value = 1.0;
      }
    }
    // Falls Fragment-Shader vorhanden, erweitern wir das Glanz-Profil
    if (mat.fragmentShader && !mat.fragmentShader.includes("SPEKTRAL_GLANZ_PROFIL")) {
      mat.fragmentShader = "#define SPEKTRAL_GLANZ_PROFIL\n" + mat.fragmentShader;
      mat.needsUpdate = true;
    }
  }
}

export function optimiereSzeneSterne(szene) {
  if (!szene) return;

  szene.traverse((obj) => {
    if (obj.isPoints && obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach(veredleSternMaterial);
      } else {
        veredleSternMaterial(obj.material);
      }
    }
  });
}

// Automatische Initialisierung und Hooking in den Render-Ablauf
export function starteSpektralGlanzBeobachter() {
  const pruefeUndAktualisiere = () => {
    if (window.__himmelsSzene) {
      optimiereSzeneSterne(window.__himmelsSzene);
    }
  };

  // Sofortige Prüfung
  pruefeUndAktualisiere();

  // Wiederholte Prüfung zur Erfassung nachgeladener Sternenfelder
  let durchlaeufe = 0;
  const intervall = setInterval(() => {
    if (window.__himmelsSzene) {
      pruefeUndAktualisiere();
      durchlaeufe++;
    }
    if (durchlaeufe > 20) clearInterval(intervall);
  }, 500);
}

// Selbstanlauf beim Laden
if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", starteSpektralGlanzBeobachter);
  } else {
    starteSpektralGlanzBeobachter();
  }
}

// M292-Demo: Nach 3s automatisch eine Referenz-Reihe der Spektralklassen OBAFGKM einblenden,
// damit die farbechte Wiedergabe (kein Blaustich durch neutrale Glanz-Textur) auf Foto sichtbar ist.
function _zeigeSpektralReferenzDemo() {
  if (window.__M292_demo_gezeigt) return;
  window.__M292_demo_gezeigt = true;

  // Grobe CIE-nahe sRGB-Farben für Hauptreihensterne (OBAFGKM) – Näherungswerte
  const spektralFarben = [
    { klasse: 'O', farbe: 0x9bb0ff, temp: 35000 },  // blau-weiß
    { klasse: 'B', farbe: 0xaabfff, temp: 20000 },  // blau
    { klasse: 'A', farbe: 0xcad7ff, temp: 8500 },   // weiß-blau
    { klasse: 'F', farbe: 0xf8f7ff, temp: 6500 },   // weiß
    { klasse: 'G', farbe: 0xfff4ea, temp: 5500 },   // gelb-weiß (Sonne)
    { klasse: 'K', farbe: 0xffd2a0, temp: 4500 },   // orange
    { klasse: 'M', farbe: 0xffcc6f, temp: 3000 }    // rot-orange
  ];

  const szene = window.__himmelsSzene;
  if (!szene) return;

  const refGroup = new THREE.Group();
  refGroup.name = 'M292_SpektralReferenz';
  refGroup.userData = { istDemo: true, zeit: 0 };

  const geometrie = new THREE.BufferGeometry();
  const anzahl = spektralFarben.length;
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const groessen = new Float32Array(anzahl);

  const abstand = 2.5;
  const startX = -(anzahl - 1) * abstand / 2;

  spektralFarben.forEach((s, i) => {
    const x = startX + i * abstand;
    const y = 12; // oberer Rand, gut sichtbar
    const z = -8; // vor der Kamera
    positionen[i * 3] = x;
    positionen[i * 3 + 1] = y;
    positionen[i * 3 + 2] = z;

    const col = new THREE.Color(s.farbe);
    farben[i * 3] = col.r;
    farben[i * 3 + 1] = col.g;
    farben[i * 3 + 2] = col.b;

    groessen[i] = 3.2; // deutlich größer als Hintergrundsterne
  });

  geometrie.setAttribute('position', new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute('color', new THREE.BufferAttribute(farben, 3));
  geometrie.setAttribute('size', new THREE.BufferAttribute(groessen, 1));

  const material = new THREE.PointsMaterial({
    size: 1,
    vertexColors: true,
    sizeAttenuation: true,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending
  });

  const punkte = new THREE.Points(geometrie, material);
  refGroup.add(punkte);

  // Beschriftung als Sprite-Text (einfache Canvas-Textur pro Klasse)
  const loader = new THREE.TextureLoader();
  spektralFarben.forEach((s, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.klasse, 64, 24);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(startX + i * abstand, y - 1.2, z);
    sprite.scale.set(1.8, 0.7, 1);
    refGroup.add(sprite);
  });

  szene.add(refGroup);

  // Sanftes Einblenden + Pulsieren für 10s, dann Ausblenden
  let phase = 0;
  const animiere = (dt) => {
    if (!refGroup.parent) return;
    refGroup.userData.zeit += dt;
    const t = refGroup.userData.zeit;
    if (t < 1.0) {
      material.opacity = Math.min(1, t * 2);
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = material.opacity; });
    } else if (t < 10.0) {
      const puls = 0.85 + Math.sin(t * 3) * 0.15;
      material.opacity = puls;
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = puls; });
    } else if (t < 12.0) {
      const fade = 1 - (t - 10) / 2;
      material.opacity = Math.max(0, fade);
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = fade; });
    } else {
      szene.remove(refGroup);
      geometrie.dispose();
      material.dispose();
      refGroup.children.forEach(c => { if (c.isSprite) { c.material.map?.dispose(); c.material.dispose(); } });
      window.removeEventListener('beforeunload', cleanup);
      return;
    }
    requestAnimationFrame(animieren);
  };
  requestAnimationFrame(animieren);

  const cleanup = () => {
    if (refGroup.parent) szene.remove(refGroup);
  };
  window.addEventListener('beforeunload', cleanup);
}

// Demo nach 3 Sekunden starten
setTimeout(_zeigeSpektralReferenzDemo, 3000);

// FRAGE: Exakte CIE-xyY- oder sRGB-Referenzwerte für OBAFGKM-Hauptreihensterne (z. B. aus Pickles 1998 oder Mamajek 2019) für himmel.js OBAFGKM_KLASSEN.farbe prüfen – aktuelle Werte sind Näherungen.