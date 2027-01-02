import { getSternbild } from "./sterne.js";

let leuchtTextur = null;
let sternTextur = null;
let linienTextur = null;
let tooltipEl = null;

// Weiche radiale Leucht-Textur für Spektral-Halos und Hintergrundsterne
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
  grad.addColorStop(0.08, "rgba(255, 255, 255, 0.78)");
  grad.addColorStop(0.24, "rgba(215, 232, 255, 0.28)");
  grad.addColorStop(0.52, "rgba(140, 185, 255, 0.06)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  leuchtTextur = new THREE.CanvasTexture(canvas);
  return leuchtTextur;
}

// Feine Stern-Textur mit hellem Kern und zarten Beugungsspikes für Hauptsterne
function holeSternTextur() {
  if (sternTextur) return sternTextur;
  const groesse = 256;
  const canvas = document.createElement("canvas");
  canvas.width = groesse;
  canvas.height = groesse;
  const ctx = canvas.getContext("2d");
  const m = groesse / 2;

  const grad = ctx.createRadialGradient(m, m, 0, m, m, m * 0.85);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.04, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.11, "rgba(210, 230, 255, 0.34)");
  grad.addColorStop(0.28, "rgba(130, 180, 255, 0.07)");
  grad.addColorStop(0.65, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, groesse, groesse);

  // Zarte, nadelfeine Beugungsspikes
  for (const winkel of [0, Math.PI / 2]) {
    ctx.save();
    ctx.translate(m, m);
    ctx.rotate(winkel);
    const spike = ctx.createLinearGradient(-m * 0.92, 0, m * 0.92, 0);
    spike.addColorStop(0.0, "rgba(255,255,255,0)");
    spike.addColorStop(0.32, "rgba(200,230,255,0.22)");
    spike.addColorStop(0.5, "rgba(255,255,255,0.95)");
    spike.addColorStop(0.68, "rgba(200,230,255,0.22)");
    spike.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = spike;
    ctx.fillRect(-m * 0.92, -0.9, m * 1.84, 1.8);
    ctx.restore();
  }

  sternTextur = new THREE.CanvasTexture(canvas);
  return sternTextur;
}

// Sanfte Verlaufstextur für Sternbild-Linien (läuft an den Stern-Enden weich aus)
function holeLinienTextur() {
  if (linienTextur) return linienTextur;
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 0.0)");
  grad.addColorStop(0.08, "rgba(255, 255, 255, 0.45)");
  grad.addColorStop(0.22, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.5, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.78, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.92, "rgba(255, 255, 255, 0.45)");
  grad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 128);
  linienTextur = new THREE.CanvasTexture(canvas);
  return linienTextur;
}

export function erzeugeHintergrundSterne(szene, anzahl = 3000) {
  // 3D-Hintergrund-Sternenfeld mit Tiefenstaffelung und zartem Kosmos-Schimmer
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
    const helligkeit = 0.45 + Math.random() * 0.55;
    farben[i * 3] = c.r * helligkeit;
    farben[i * 3 + 1] = c.g * helligkeit;
    farben[i * 3 + 2] = c.b * helligkeit;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positionen, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 1.05,
    map: holeLeuchtTextur(),
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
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
      opacity: 0.14,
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

// Sanfter mathematischer Farbverlauf entlang einer Zylinder-Linie zwischen zwei Sternfarben
function setzeLinienFarbverlauf(geo, farbeA, farbeB) {
  const pos = geo.attributes.position;
  const farben = new Float32Array(pos.count * 3);
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const h = maxY - minY || 1;
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - minY) / h;
    c.copy(farbeA).lerp(farbeB, t);
    farben[i * 3] = c.r;
    farben[i * 3 + 1] = c.g;
    farben[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
}

// Verbindungslinien zwischen den Hauptsternen als leuchtende, an den Enden auslaufende Lichtlinien
export function verbindeSterne(group, daten) {
  if (!daten.verbindungen || !daten.verbindungen.length) return;
  const linienGruppe = new THREE.Group();
  linienGruppe.name = "sternbild-linien";
  const hoch = new THREE.Vector3(0, 1, 0);
  const richtung = new THREE.Vector3();
  const linienAlpha = holeLinienTextur();
  const basisBlau = new THREE.Color(0x9ac6ff);
  const scheinBlau = new THREE.Color(0x4b82f0);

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

    const maxMag = Math.max(sA.mag ?? 2, sB.mag ?? 2);
    const istNebenlinie = maxMag > 2.6;
    const radius = istNebenlinie ? 0.014 : 0.022;
    const zielDeckkraft = istNebenlinie ? 0.42 : 0.62;

    const kernFarbeA = new THREE.Color(sA.farbe ?? 0x9ac6ff).lerp(basisBlau, 0.52);
    const kernFarbeB = new THREE.Color(sB.farbe ?? 0x9ac6ff).lerp(basisBlau, 0.52);

    const kernGeo = new THREE.CylinderGeometry(radius, radius, laenge, 8, 1, true);
    setzeLinienFarbverlauf(kernGeo, kernFarbeA, kernFarbeB);
    const kernMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: linienAlpha,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    kernMat.userData.zielOpacity = zielDeckkraft;
    const kernLinie = new THREE.Mesh(kernGeo, kernMat);
    kernLinie.position.copy(mitte);
    kernLinie.quaternion.setFromUnitVectors(hoch, richtung);
    linienGruppe.add(kernLinie);

    // Weicher äußerer Lichtschein für leuchtende Sternbild-Linien
    const scheinRadius = istNebenlinie ? 0.042 : 0.068;
    const scheinFarbeA = new THREE.Color(sA.farbe ?? 0x4b82f0).lerp(scheinBlau, 0.65);
    const scheinFarbeB = new THREE.Color(sB.farbe ?? 0x4b82f0).lerp(scheinBlau, 0.65);
    const scheinGeo = new THREE.CylinderGeometry(scheinRadius, scheinRadius, laenge, 6, 1, true);
    setzeLinienFarbverlauf(scheinGeo, scheinFarbeA, scheinFarbeB);
    const scheinMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: linienAlpha,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scheinMat.userData.zielOpacity = istNebenlinie ? 0.11 : 0.18;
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

// Sternbild-Gruppe aus Sternen, Leucht-Halos und Linien erzeugen
export function erzeugeSternbild(szene, name = "orion") {
  const daten = typeof name === "string" ? getSternbild(name) : name;
  const group = new THREE.Group();
  group.name = "sternbild-" + (daten.name || "unbekannt").toLowerCase();

  const kernGeo = new THREE.SphereGeometry(1, 20, 20);

  daten.sterne.forEach((s) => {
    const groesse = Math.max(0.022, 0.088 - s.mag * 0.014);
    const kernFarbe = new THREE.Color(s.farbe).lerp(new THREE.Color(0xffffff), 0.25);

    const kernMat = new THREE.MeshBasicMaterial({
      color: kernFarbe,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    kernMat.userData.zielOpacity = s.nebel ? 0.0 : 1.0;

    const stern = new THREE.Mesh(kernGeo, kernMat);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);
    stern.renderOrder = 2;
    stern.userData = { name: s.name, mag: s.mag, farbe: s.farbe, nebel: Boolean(s.nebel) };

    // Spektral-Halo für echte Helligkeits- und Farbdifferenzierung
    const haloMat = new THREE.SpriteMaterial({
      map: holeLeuchtTextur(),
      color: s.farbe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    haloMat.userData.zielOpacity = s.nebel ? 0.36 : Math.max(0.16, 0.64 - s.mag * 0.10);

    const haloWelt = s.nebel ? 2.1 : Math.max(0.20, 1.05 - s.mag * 0.18);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(haloWelt / groesse);
    halo.renderOrder = 1;
    stern.add(halo);

    // Scharfer Sternenglanz mit feinen Beugungsspikes für helle Hauptsterne
    if (!s.nebel && s.mag < 2.6) {
      const glanzMat = new THREE.SpriteMaterial({
        map: holeSternTextur(),
        color: kernFarbe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      glanzMat.userData.zielOpacity = Math.max(0.32, 0.95 - s.mag * 0.22);
      const glanzWelt = Math.max(0.45, 1.65 - s.mag * 0.32);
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

// Sternschnuppen-System: seltene, flüchtige Lichtspuren im Hintergrund
let _schnuppen = null;

export function erzeugeSternschnuppen(szene) {
  const gruppe = new THREE.Group();
  gruppe.name = "sternschnuppen";
  _schnuppen = [];

  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0)
    ]);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const linie = new THREE.Line(geo, mat);
    linie.visible = false;
    gruppe.add(linie);
    _schnuppen.push({
      linie,
      start: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      t: 0,
      warte: 5 + Math.random() * 15,
      aktiv: false
    });
  }

  szene.add(gruppe);
  return gruppe;
}

export function aktualisiereSternschnuppen(dt) {
  if (!_schnuppen) return;
  for (const s of _schnuppen) {
    if (!s.aktiv) {
      if ((s.warte -= dt) <= 0) {
        s.aktiv = true;
        s.t = 0;
        // Startpunkt hoch am Himmelsrand, leicht zufällig verteilt
        const theta = Math.random() * Math.PI * 2;
        const radius = 60 + Math.random() * 20;
        s.start.set(
          Math.cos(theta) * radius,
          20 + Math.random() * 25,
          Math.sin(theta) * radius
        );
        // Richtung: schräg nach unten, leicht seitlich
        s.dir.set(
          (Math.random() - 0.5) * 30,
          -25 - Math.random() * 15,
          (Math.random() - 0.5) * 30
        );
        s.linie.visible = true;
      }
      continue;
    }
    if ((s.t += dt * 1.8) >= 1) {
      s.aktiv = false;
      s.linie.visible = false;
      s.warte = 8 + Math.random() * 12;
      continue;
    }
    const kopf = s.start.clone().addScaledVector(s.dir, s.t);
    const schwanz = s.start.clone().addScaledVector(s.dir, Math.max(0, s.t - 0.15));
    const attr = s.linie.geometry.attributes.position;
    attr.setXYZ(0, kopf.x, kopf.y, kopf.z);
    attr.setXYZ(1, schwanz.x, schwanz.y, schwanz.z);
    attr.needsUpdate = true;
    // Helligkeit verblasst zum Schweif hin
    const alpha = 1 - s.t;
    s.linie.material.opacity = alpha * 0.85;
  }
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
  tooltipEl.innerHTML = `${info.name}${magText}`;
  tooltipEl.style.opacity = "1";

  const x = Math.max(12, Math.min(window.innerWidth - tooltipEl.offsetWidth - 12, position.x + 14));
  const y = Math.max(12, Math.min(window.innerHeight - tooltipEl.offsetHeight - 12, position.y - 38));
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}