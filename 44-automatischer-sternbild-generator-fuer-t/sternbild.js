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
  grad.addColorStop(0.16, "rgba(255, 255, 255, 0.82)");
  grad.addColorStop(0.38, "rgba(205, 228, 255, 0.34)");
  grad.addColorStop(0.68, "rgba(130, 175, 255, 0.08)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  leuchtTextur = new THREE.CanvasTexture(canvas);
  return leuchtTextur;
}

// Feine Stern-Textur mit zarten Lichtstrahlen für Hauptsterne
function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const groesse = 128;
  const canvas = document.createElement("canvas");
  canvas.width = groesse;
  canvas.height = groesse;
  const ctx = canvas.getContext("2d");
  const m = groesse / 2;

  // Weicher Kern-Halo
  const grad = ctx.createRadialGradient(m, m, 0, m, m, m * 0.85);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.12, "rgba(255, 255, 255, 0.78)");
  grad.addColorStop(0.32, "rgba(200, 225, 255, 0.24)");
  grad.addColorStop(0.65, "rgba(130, 175, 255, 0.05)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  // Zarte 4-fach Lichtstrahlen (Beugungsspikes)
  for (const winkel of [0, Math.PI / 2]) {
    ctx.save();
    ctx.translate(m, m);
    ctx.rotate(winkel);
    const spike = ctx.createLinearGradient(-m * 0.92, 0, m * 0.92, 0);
    spike.addColorStop(0.0, "rgba(255,255,255,0)");
    spike.addColorStop(0.42, "rgba(220,238,255,0.22)");
    spike.addColorStop(0.5, "rgba(255,255,255,0.7)");
    spike.addColorStop(0.58, "rgba(220,238,255,0.22)");
    spike.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = spike;
    ctx.fillRect(-m * 0.92, -1.3, m * 1.84, 2.6);
    ctx.restore();
  }

  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

// 3D-Hintergrund-Sternenfeld mit Tiefenstaffelung und zartem Kosmos-Schimmer
export function erzeugeHintergrundSterne(szene, anzahl = 1600) {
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
    const helligkeit = 0.5 + Math.random() * 0.5;
    farben[i * 3] = c.r * helligkeit;
    farben[i * 3 + 1] = c.g * helligkeit;
    farben[i * 3 + 2] = c.b * helligkeit;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.78,
    map: holeLeuchtTextur(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  gruppe.add(new THREE.Points(geo, mat));

  // Zarte kosmische Nebelwolken im fernen Hintergrund für echte 3D-Tiefe
  const nebelTex = holeLeuchtTextur();
  const nebelFarben = [0x1c2f6e, 0x2a1f5c, 0x16385e, 0x261d4f];
  for (let i = 0; i < 14; i++) {
    const nMat = new THREE.SpriteMaterial({
      map: nebelTex,
      color: nebelFarben[i % nebelFarben.length],
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(nMat);
    const w = (i / 14) * Math.PI * 2;
    const dist = 42 + (i % 3) * 14;
    sprite.position.set(
      Math.cos(w) * dist,
      Math.sin(w * 2) * 14 - 2,
      Math.sin(w) * dist
    );
    sprite.scale.setScalar(26 + (i % 4) * 8);
    gruppe.add(sprite);
  }

  szene.add(gruppe);
  return gruppe;
}

// Verbindungslinien zwischen den Hauptsternen mit weichem Verlauf an den Enden
export function verbindeSterne(group, daten) {
  if (!daten.verbindungen || !daten.verbindungen.length) return;
  const punkte = [];
  const farben = [];
  const ende = new THREE.Color(0x000000);
  const mitte = new THREE.Color(0x639bff);

  for (const [a, b] of daten.verbindungen) {
    const sA = daten.sterne[a];
    const sB = daten.sterne[b];
    if (!sA || !sB) continue;
    const pA = new THREE.Vector3(sA.x, sA.y, sA.z);
    const pB = new THREE.Vector3(sB.x, sB.y, sB.z);
    const p1 = pA.clone().lerp(pB, 0.14);
    const p2 = pA.clone().lerp(pB, 0.86);

    // Segment 1: weicher Anstieg vom Stern A weg
    punkte.push(pA, p1);
    farben.push(ende.r, ende.g, ende.b, mitte.r, mitte.g, mitte.b);
    // Segment 2: Hauptlinie
    punkte.push(p1, p2);
    farben.push(mitte.r, mitte.g, mitte.b, mitte.r, mitte.g, mitte.b);
    // Segment 3: weiches Auslaufen zu Stern B
    punkte.push(p2, pB);
    farben.push(mitte.r, mitte.g, mitte.b, ende.r, ende.g, ende.b);
  }
  if (!punkte.length) return;

  const linienGeo = new THREE.BufferGeometry().setFromPoints(punkte);
  linienGeo.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));
  const linienMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  linienMat.userData.zielOpacity = 0.52;

  const linien = new THREE.LineSegments(linienGeo, linienMat);
  linien.name = "sternbild-linien";
  group.add(linien);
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

// Sternbild-Gruppe aus Sternen, Leucht-Halos und Linien erzeugen
export function erzeugeSternbild(szene, name = "orion") {
  const daten = typeof name === "string" ? getSternbild(name) : name;
  const group = new THREE.Group();
  group.name = "sternbild-" + (daten.name || "unbekannt").toLowerCase();

  const kernGeo = new THREE.SphereGeometry(1, 16, 16);
  const glowTex = holeLeuchtTextur();
  const glanzTex = holeSternTextur();

  daten.sterne.forEach((s) => {
    const groesse = Math.max(0.032, 0.082 - s.mag * 0.011);
    const kernFarbe = new THREE.Color(s.farbe).lerp(new THREE.Color(0xffffff), 0.68);

    const kernMat = new THREE.MeshBasicMaterial({
      color: kernFarbe,
      transparent: true,
      opacity: 0,
    });
    kernMat.userData.zielOpacity = 0.98;

    const stern = new THREE.Mesh(kernGeo, kernMat);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);
    stern.userData = {
      name: s.name,
      mag: s.mag,
      farbe: s.farbe,
      nebel: Boolean(s.nebel),
    };

    // Strahlender Stern-Glanz (bei Nebeln weiche Wolke statt Strahlen)
    const haloMat = new THREE.SpriteMaterial({
      map: s.nebel ? glowTex : glanzTex,
      color: s.farbe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    haloMat.userData.zielOpacity = s.nebel ? 0.78 : 0.82;

    const halo = new THREE.Sprite(haloMat);
    const haloFaktor = s.nebel ? 16.5 : 8.5;
    halo.scale.setScalar(haloFaktor);
    stern.add(halo);

    group.add(stern);
  });

  verbindeSterne(group, daten);
  szene.add(group);
  animiereEinblenden(group);
  return group;
}

// Tooltip für gehoverte Sterne anzeigen oder ausblenden
export function zeigeTooltip(stern, position) {
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.style.cssText = [
      "position:fixed", "z-index:30", "pointer-events:none",
      "padding:6px 11px", "border-radius:8px",
      "background:rgba(10, 16, 38, 0.86)",
      "backdrop-filter:blur(6px)",
      "border:1px solid rgba(140, 175, 255, 0.4)",
      "box-shadow:0 4px 14px rgba(0, 0, 0, 0.45)",
      "color:#f0f6ff", "font-family:system-ui, -apple-system, sans-serif",
      "font-size:13px", "white-space:nowrap", "display:none"
    ].join(";");
    document.body.appendChild(tooltipEl);
  }

  if (!stern || !position) {
    tooltipEl.style.display = "none";
    return;
  }

  const info = stern.userData;
  const magText = typeof info.mag === "number" ? ` <span style="opacity:0.7;font-size:11px;">(mag ${info.mag.toFixed(1)})</span>` : "";
  tooltipEl.innerHTML = `${info.name}${magText}`;
  tooltipEl.style.display = "block";

  const x = Math.min(window.innerWidth - tooltipEl.offsetWidth - 12, position.x + 14);
  const y = Math.max(12, position.y - 34);
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}