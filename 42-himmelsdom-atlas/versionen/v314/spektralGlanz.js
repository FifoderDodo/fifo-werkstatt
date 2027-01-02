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

  // Spektralklassen OBAFGKM mit klaren sRGB-Farben (von heiß-blau O bis kühl-rotorange M)
  const spektralFarben = [
    { klasse: 'O', farbe: 0x6b9cff, temp: 35000 },
    { klasse: 'B', farbe: 0x8cb4ff, temp: 20000 },
    { klasse: 'A', farbe: 0xc8dcff, temp: 8500 },
    { klasse: 'F', farbe: 0xffffff, temp: 6500 },
    { klasse: 'G', farbe: 0xffe8b0, temp: 5500 },
    { klasse: 'K', farbe: 0xffa654, temp: 4200 },
    { klasse: 'M', farbe: 0xff6230, temp: 3000 }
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

  const abstand = 4.2;
  const startX = -(anzahl - 1) * abstand / 2;
  const refY = 6.0;
  const refZ = 112.0;

  spektralFarben.forEach((s, i) => {
    positionen[i * 3] = startX + i * abstand;
    positionen[i * 3 + 1] = refY;
    positionen[i * 3 + 2] = refZ;

    const col = new THREE.Color(s.farbe);
    farben[i * 3] = col.r;
    farben[i * 3 + 1] = col.g;
    farben[i * 3 + 2] = col.b;
  });

  geometrie.setAttribute('position', new THREE.BufferAttribute(positionen, 3));
  geometrie.setAttribute('color', new THREE.BufferAttribute(farben, 3));

  const material = new THREE.PointsMaterial({
    size: 11.0,
    map: erzeugeSpektralGlanzTextur(),
    vertexColors: true,
    sizeAttenuation: true,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending
  });

  const punkte = new THREE.Points(geometrie, material);
  punkte.renderOrder = 1000;
  refGroup.add(punkte);

  // Titel-Sprite über der Referenzreihe
  const titelCanvas = document.createElement('canvas');
  titelCanvas.width = 768;
  titelCanvas.height = 64;
  const tCtx = titelCanvas.getContext('2d');
  tCtx.font = 'bold 26px Inter, system-ui, sans-serif';
  tCtx.fillStyle = '#dceaff';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillText('OBAFGKM Spektralklassen · neutrale Glanz-Textur', 384, 32);
  const titelTex = new THREE.CanvasTexture(titelCanvas);
  titelTex.colorSpace = THREE.SRGBColorSpace;
  const titelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: titelTex, transparent: true, depthTest: false })
  );
  titelSprite.position.set(0, refY + 3.2, refZ);
  titelSprite.scale.set(22.0, 1.85, 1);
  titelSprite.renderOrder = 1000;
  refGroup.add(titelSprite);

  // Beschriftung als Sprite-Text pro Spektralklasse
  spektralFarben.forEach((s, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 34px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#' + s.farbe.toString(16).padStart(6, '0');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.klasse, 64, 32);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(startX + i * abstand, refY - 2.6, refZ);
    sprite.scale.set(2.8, 1.4, 1);
    sprite.renderOrder = 1000;
    refGroup.add(sprite);
  });

  szene.add(refGroup);

  // Sanftes Einblenden + Pulsieren für 12s, dann Ausblenden
  const startZeit = performance.now();
  const animiere = (jetzt) => {
    if (!refGroup.parent) return;
    const t = (jetzt - startZeit) / 1000.0;
    refGroup.userData.zeit = t;
    if (t < 0.8) {
      const alpha = Math.min(1, t / 0.8);
      material.opacity = alpha;
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = alpha; });
    } else if (t < 12.0) {
      const puls = 0.92 + Math.sin(t * 3.0) * 0.08;
      material.opacity = puls;
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = 1.0; });
    } else if (t < 14.0) {
      const fade = 1.0 - (t - 12.0) / 2.0;
      material.opacity = Math.max(0, fade);
      refGroup.children.forEach(c => { if (c.isSprite) c.material.opacity = Math.max(0, fade); });
    } else {
      szene.remove(refGroup);
      geometrie.dispose();
      material.dispose();
      refGroup.children.forEach(c => { if (c.isSprite) { c.material.map?.dispose(); c.material.dispose(); } });
      window.removeEventListener('beforeunload', cleanup);
      return;
    }
    requestAnimationFrame(animiere);
  };
  requestAnimationFrame(animiere);

  const cleanup = () => {
    if (refGroup.parent) szene.remove(refGroup);
  };
  window.addEventListener('beforeunload', cleanup);
}

// Demo nach 3 Sekunden starten
setTimeout(_zeigeSpektralReferenzDemo, 3000);

// FRAGE: Exakte CIE-xyY- oder sRGB-Referenzwerte für OBAFGKM-Hauptreihensterne (z. B. aus Pickles 1998 oder Mamajek 2019) für himmel.js OBAFGKM_KLASSEN.farbe prüfen – aktuelle Werte sind Näherungen.