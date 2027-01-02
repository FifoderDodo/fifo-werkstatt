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

// FRAGE: Exakte CIE-xyY- oder sRGB-Referenzwerte für OBAFGKM-Hauptreihensterne (z. B. aus Pickles 1998 oder Mamajek 2019) für himmel.js OBAFGKM_KLASSEN.farbe prüfen – aktuelle Werte sind Näherungen.