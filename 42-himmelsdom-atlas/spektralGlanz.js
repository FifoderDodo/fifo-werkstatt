// Fifos spektrales Glanz-Profil für Himmelsdom-Atlas
// Erzeugt nadelspitze Sternkerne mit weicher Kern-Halo-Überblendung und nativer Lichtaddition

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

      // 1. Nadelspitzer, reinweißer Gauß-Kern mit sehr steilem Falloff gegen klumpige Scheiben
      const core = Math.exp(-dist * 38.0) * 2.6;

      // 2. Weicher spektraler Halo mit steiler Transparenz-Kurve für brillante Punkte
      const halo = Math.pow(Math.max(0.0, 1.0 - dist), 7.0) * 0.18;

      // 3. Subtile Beugungs-Spikes (4-fach Kreuz) für brillante Hauptsterne
      const cdx = Math.abs(dx);
      const cdy = Math.abs(dy);
      const spikeX = Math.exp(-cdx * 60.0) * Math.exp(-cdy * 5.0);
      const spikeY = Math.exp(-cdy * 60.0) * Math.exp(-cdx * 5.0);
      const spikes = (spikeX + spikeY) * 0.18;

      const summe = Math.min(1.0, core + halo + spikes);

      // Farbüberblendung: Kern reinweiß, Halo zart bläulich-weiß
      const rot = Math.min(255, Math.floor((core * 1.0 + halo * 0.82 + spikes * 0.9) * 255));
      const gruen = Math.min(255, Math.floor((core * 1.0 + halo * 0.88 + spikes * 0.94) * 255));
      const blau = Math.min(255, Math.floor((core * 1.0 + halo * 1.0 + spikes * 1.0) * 255));
      const alpha = Math.min(255, Math.floor(summe * 255));

      data[idx] = rot;
      data[idx + 1] = gruen;
      data[idx + 2] = blau;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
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
    // Harmonische Skalierung: Nadelscharfe Punkte statt grober Scheiben
    if (mat.size > 8.0) mat.size = 5.5;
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