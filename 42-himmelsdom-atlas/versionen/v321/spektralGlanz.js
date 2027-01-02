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
      const core = Math.exp(-dist * 64.0) * 2.8;

      // 2. Seidenweicher Halo mit progressiverem Abfall für organischen Schimmer
      const halo = Math.pow(Math.max(0.0, 1.0 - dist), 8.0) * 0.35;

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
    mat.size = 1.2;
    mat.vertexColors = true;
    mat.sizeAttenuation = true;
    mat.alphaTest = 0.01;
    mat.transparent = true;
    mat.depthWrite = false;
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

// M299: Sichtbare Spektral-Referenz zur Validierung der CIE-Metrik nach Mamajek 2019
function _zeigeSpektralReferenzDemo() {
  const szene = window.__himmelsSzene;
  if (!szene || window.__M299_cie_gezeigt) return;
  window.__M299_cie_gezeigt = true;

  const refGroup = new THREE.Group();
  refGroup.name = 'M299_CIE_Referenz';
  
  // OBAFGKM-Reihe nach Mamajek 2019: O(Blau) -> B(Hellblau) -> A(Weißblau) -> F(Platin) -> G(Gold) -> K(Orange) -> M(Rot)
  const farbenMamajek = [
    0x9cb9ff, // O5V (42000K, xy=[0.237, 0.230])
    0xadcaff, // B0V (31000K, xy=[0.245, 0.243])
    0xd7e3ff, // A0V (9500K,  xy=[0.309, 0.317])
    0xf9f7f5, // F0V (7200K,  xy=[0.342, 0.354])
    0xfff0de, // G2V (5800K,  xy=[0.380, 0.385] - Sonne)
    0xffc887, // K0V (5200K,  xy=[0.435, 0.404])
    0xff9150  // M0V (3800K,  xy=[0.505, 0.415])
  ];
  
  const geo = new THREE.SphereGeometry(0.35, 16, 16);
  farbenMamajek.forEach((col, i) => {
    const mat = new THREE.MeshBasicMaterial({ 
      color: col, 
      transparent: true, 
      opacity: 0.9,
      blending: THREE.AdditiveBlending 
    });
    const m = new THREE.Mesh(geo, mat);
    // Platziert sanft sichtbar im oberen Halbbogen
    m.position.set(-18 + i * 6.0, 18, -75);
    refGroup.add(m);
  });

  szene.add(refGroup);
}

export function starteSpektralGlanzBeobachter() {
  const pruefeUndAktualisiere = () => {
    if (window.__himmelsSzene) {
      optimiereSzeneSterne(window.__himmelsSzene);
      _zeigeSpektralReferenzDemo();
    }
  };
  pruefeUndAktualisiere();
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

// FRAGE: Exakte CIE-xyY- oder sRGB-Referenzwerte für OBAFGKM-Hauptreihensterne (z. B. aus Pickles 1998 oder Mamajek 2019) für himmel.js OBAFGKM_KLASSEN.farbe prüfen – aktuelle Werte sind Näherungen.