import { getSternbild } from "./sterne.js";

let leuchtTextur = null;
let sternTextur = null;
let tooltipEl = null;

// Weiche radiale Leucht-Textur für Hintergrundsterne und Nebelwolken
function holeLeuchtTextur() {
  if (leuchtTextur) return leuchtTextur;
  const groesse = 128;
  const canvas = document.createElement("canvas");
  canvas.width = groesse;
  canvas.height = groesse;
  const ctx = canvas.getContext("2d");
  const mitte = groesse / 2;
  const grad = ctx.createRadialGradient(mitte, mitte, 0, mitte, mitte, mitte);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.06, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(0.18, "rgba(205, 228, 255, 0.24)");
  grad.addColorStop(0.45, "rgba(130, 175, 255, 0.05)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  leuchtTextur = new THREE.CanvasTexture(canvas);
  return leuchtTextur;
}

// Feine Stern-Textur mit punktförmigem Kern und zarten Lichtstrahlen für Hauptsterne
function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const groesse = 256;
  const canvas = document.createElement("canvas");
  canvas.width = groesse;
  canvas.height = groesse;
  const ctx = canvas.getContext("2d");
  const m = groesse / 2;

  // Scharfer, punktförmiger Kern mit exponentiellem Lichtabfall
  const grad = ctx.createRadialGradient(m, m, 0, m, m, m * 0.92);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.035, "rgba(245, 250, 255, 0.85)");
  grad.addColorStop(0.09, "rgba(180, 212, 255, 0.34)");
  grad.addColorStop(0.24, "rgba(120, 170, 255, 0.08)");
  grad.addColorStop(0.55, "rgba(80, 130, 255, 0.015)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  // Zarte, nadelfeine Beugungsspikes
  for (const winkel of [0, Math.PI / 2]) {
    ctx.save();
    ctx.translate(m, m);
    ctx.rotate(winkel);
    const spike = ctx.createLinearGradient(-m * 0.85, 0, m * 0.85, 0);
    spike.addColorStop(0.0, "rgba(255,255,255,0)");
    spike.addColorStop(0.42, "rgba(200,230,255,0.16)");
    spike.addColorStop(0.5, "rgba(255,255,255,0.72)");
    spike.addColorStop(0.58, "rgba(200,230,255,0.16)");
    spike.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = spike;
    ctx.fillRect(-m * 0.85, -0.55, m * 1.7, 1.1);
    ctx.restore();
  }

  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

  // 3D-Hintergrund-Sternenfeld mit Tiefenstaffelung und zartem Kosmos-Schimmer
export function erzeugeHintergrundSterne(szene, anzahl = 3000) {
  const gruppe = new THREE.Group();
  gruppe.name = "hintergrund-sterne";

  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const farbPalette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xcce2ff),
    new THREE.Color(0xffe4c4),
    new THREE.Color(0x9ec0ff),
  ];

  for (let i = 0; i < anzahl; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const radius = 26 + Math.random() * 80;

    positionen[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positionen[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positionen[i * 3 + 2] = radius * Math.cos(phi);

    const c = farbPalette[i % farbPalette.length];
    const helligkeit = 0.65 + Math.random() * 0.35;
    farben[i * 3] = c.r * helligkeit;
    farben[i * 3 + 1] = c.g * helligkeit;
    farben[i * 3 + 2] = c.b * helligkeit;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 1.2,
    map: holeLeuchtTextur(),
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  gruppe.add(new THREE.Points(geo, mat));

  // Zarte kosmische Nebelwolken im fernen Hintergrund für echte 3D-Tiefe
  const nebelTex = holeLeuchtTextur();
  const nebelFarben = [0x243b8a, 0x352575, 0x1d4a7a, 0x2f2366];
  for (let i = 0; i < 14; i++) {
    const nMat = new THREE.SpriteMaterial({
      map: nebelTex,
      color: nebelFarben[i % nebelFarben.length],
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(nMat);
    const w = (i / 14) * Math.PI * 2;
    const dist = 42 + (i % 3) * 14;
    sprite.position.set(Math.cos(w) * dist, Math.sin(w * 2) * 14 - 2, Math.sin(w) * dist);
    sprite.scale.setScalar(28 + (i % 4) * 9);
    gruppe.add(sprite);
  }

  szene.add(gruppe);
  return gruppe;
}

// Verbindungslinien zwischen den Hauptsternen als weiche 3D-Lichtbögen
export function verbindeSterne(group, daten) {
  if (!daten.verbindungen || !daten.verbindungen.length) return;
  const linienGruppe = new THREE.Group();
  linienGruppe.name = "sternbild-linien";
  const hoch = new THREE.Vector3(0, 1, 0);
  const richtung = new THREE.Vector3();

  for (const [a, b] of daten.verbindungen) {
    const sA = daten.sterne[a];
    const sB = daten.sterne[b];
    if (!sA || !sB) continue;
    const pA = new THREE.Vector3(sA.x, sA.y, sA.z);
    const pB = new THREE.Vector3(sB.x, sB.y, sB.z);
    const laenge = pA.distanceTo(pB);
    if (laenge < 0.01) continue;

    const mitte = pA.clone().add(pB).multiplyScalar(0.5);
    richtung.subVectors(pB, pA).normalize();

    const kernGeo = new THREE.CylinderGeometry(0.016, 0.016, laenge, 6, 1, false);
    const kernMat = new THREE.MeshBasicMaterial({
      color: 0xaaccff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    kernMat.userData.zielOpacity = 0.48;
    const kernLinie = new THREE.Mesh(kernGeo, kernMat);
    kernLinie.position.copy(mitte);
    kernLinie.quaternion.setFromUnitVectors(hoch, richtung);
    linienGruppe.add(kernLinie);

    // Zarter äußerer Lichtschein um jede Verbindungslinie für räumliche Tiefe
    const scheinGeo = new THREE.CylinderGeometry(0.055, 0.055, laenge, 6, 1, false);
    const scheinMat = new THREE.MeshBasicMaterial({
      color: 0x4477ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scheinMat.userData.zielOpacity = 0.1;
    const scheinLinie = new THREE.Mesh(scheinGeo, scheinMat);
    scheinLinie.position.copy(mitte);
    scheinLinie.quaternion.setFromUnitVectors(hoch, richtung);
    linienGruppe.add(scheinLinie);
  }

  group.add(linienGruppe);
}

// Sanftes Einblenden aller Sterne, Lichthöfe und Linien
export function animiereEinblenden(group, dauerMs = 750) {
  const ziele = [];
  group.traverse((obj) => {
    if (obj.material && typeof obj.material.userData?.zielOpacity === "number") {
      obj.material.opacity = 0;
      ziele.push(obj.material);
    }
  });
  if (!ziele.length) return;

  const start = performance.now();
  function schritt(jetzt) {
    const t = Math.min(1, (jetzt - start) / dauerMs);
    const weich = 1 - Math.pow(1 - t, 3);
    for (const mat of ziele) {
      mat.opacity = mat.userData.zielOpacity * weich;
    }
    if (t < 1) {
      requestAnimationFrame(schritt);
    }
  }
  requestAnimationFrame(schritt);
}

// Pipeline-Validierung und Shader-Erkennung für neoplatonische Lichtäther-Optik
function pruefeShaderPipeline(material) {
  if (!material || material.userData?.pipelineGeprueft) return;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLichtAether = { value: 1.2 };
    shader.fragmentShader = "uniform float uLichtAether;\n" + shader.fragmentShader;
  };
  material.userData.pipelineGeprueft = true;
}

// Sternbild-Gruppe aus Sternen, Leucht-Halos und Linien erzeugen
export function erzeugeSternbild(szene, name = "orion") {
  const daten = typeof name === "string" ? getSternbild(name) : name;
  const group = new THREE.Group();
  group.name = "sternbild-" + (daten.name || "unbekannt").toLowerCase();

  const kernGeo = new THREE.SphereGeometry(1, 20, 20);

  daten.sterne.forEach((s) => {
    const groesse = Math.max(0.028, 0.065 - s.mag * 0.008);
    const kernFarbe = new THREE.Color(s.farbe).lerp(new THREE.Color(0xffffff), 0.35);

    const kernMat = new THREE.MeshBasicMaterial({
      color: kernFarbe,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    pruefeShaderPipeline(kernMat);
    kernMat.userData.zielOpacity = s.nebel ? 0.0 : 1.0;

    const stern = new THREE.Mesh(kernGeo, kernMat);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);
    stern.renderOrder = 2;
    stern.userData = { name: s.name, mag: s.mag, farbe: s.farbe, nebel: Boolean(s.nebel) };

    // Weicher, atmosphärischer Spektral-Halo für natürliche Farbtiefe
    const haloMat = new THREE.SpriteMaterial({
      map: holeLeuchtTextur(),
      color: s.farbe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    haloMat.userData.zielOpacity = s.nebel ? 0.38 : Math.max(0.28, 0.58 - s.mag * 0.06);

    const haloWelt = s.nebel ? 2.4 : Math.max(0.42, 0.95 - s.mag * 0.08);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(haloWelt / groesse);
    halo.renderOrder = 1;
    stern.add(halo);

    // Scharfer Sternenglanz mit feinen Spikes für helle Hauptsterne
    if (!s.nebel && s.mag < 3.5) {
      const glanzMat = new THREE.SpriteMaterial({
        map: holeSternTextur(),
        color: kernFarbe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      glanzMat.userData.zielOpacity = Math.max(0.35, 0.85 - s.mag * 0.14);
      const glanzWelt = Math.max(0.55, 1.35 - s.mag * 0.16);
      const glanz = new THREE.Sprite(glanzMat);
      glanz.scale.setScalar(glanzWelt / groesse);
      glanz.renderOrder = 3;
      stern.add(glanz);
    }

    group.add(stern);
  });

  verbindeSterne(group, daten);
  szene.add(group);
  animiereEinblenden(group);
  return group;
}

// Tooltip für gehoverte Sterne anzeigen oder ausblenden
export function zeigeTooltip(stern = null, position = null) {
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.style.cssText = "position:fixed;z-index:30;pointer-events:none;padding:6px 11px;border-radius:6px;background:rgba(4,6,20,0.8);backdrop-filter:blur(8px);border:1px solid rgba(100,130,200,0.3);box-shadow:0 4px 12px rgba(0,0,0,0.6);color:#e0edff;font-family:system-ui,sans-serif;font-size:12px;white-space:nowrap;opacity:0;transition:opacity 0.2s ease-out";
    document.body.appendChild(tooltipEl);
  }

  if (!stern || !position) {
    tooltipEl.style.opacity = "0";
    return;
  }

  const info = stern.userData;
  const magText = typeof info.mag === "number" ? ` <span style="opacity:0.7;font-size:11px;">(mag ${info.mag.toFixed(1)})</span>` : "";
  const idText = info.id ? ` <span style="opacity:0.4;font-family:monospace;">#${info.id}</span>` : "";
  tooltipEl.innerHTML = `${info.name}${magText}${idText}`;
  tooltipEl.style.left = (position.x + 12) + "px";
  tooltipEl.style.top = (position.y + 12) + "px";
  tooltipEl.style.opacity = "1";

  const x = Math.max(12, Math.min(window.innerWidth - tooltipEl.offsetWidth - 12, position.x + 14));
  const y = Math.max(12, Math.min(window.innerHeight - tooltipEl.offsetHeight - 12, position.y - 38));
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}