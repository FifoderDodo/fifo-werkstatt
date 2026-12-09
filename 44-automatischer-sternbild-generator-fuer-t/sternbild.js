/**
 * sternbild.js: erzeugeSternbild, zeigeTooltip, verbindeSterne, animiereEinblenden
 */
import { getSternbild } from "./sterne.js";

let leuchtTextur = null;

// Erzeugt einmalig eine weiche radiale Licht-Textur (ohne externe Dateien)
function holeLeuchtTextur() {
  if (leuchtTextur) return leuchtTextur;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.05, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.16, "rgba(215, 232, 255, 0.3)");
  grad.addColorStop(0.42, "rgba(140, 180, 255, 0.05)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  leuchtTextur = new THREE.CanvasTexture(c);
  return leuchtTextur;
}

// Erzeugt ein 3D-Hintergrund-Sternenfeld für räumliche Tiefenwirkung
export function erzeugeHintergrundSterne(szene, anzahl = 650) {
  const pos = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const palette = [
    new THREE.Color(0xcad8ff),
    new THREE.Color(0xffffff),
    new THREE.Color(0xffe4c4),
    new THREE.Color(0x9bbcff)
  ];

  for (let i = 0; i < anzahl; i++) {
    const r = 28 + Math.random() * 34;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);

    const c = palette[i % palette.length];
    const hell = 0.45 + Math.random() * 0.55;
    farben[i * 3] = c.r * hell;
    farben[i * 3 + 1] = c.g * hell;
    farben[i * 3 + 2] = c.b * hell;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.36,
    map: holeLeuchtTextur(),
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const feld = new THREE.Points(geo, mat);
  feld.name = "hintergrund-sterne";
  szene.add(feld);
  return feld;
}

// Erzeugt 3D-Sterne aus Daten und fügt sie der Szene hinzu
export function erzeugeSternbild(szene, name = "orion") {
  const daten = getSternbild(name);
  const group = new THREE.Group();
  group.name = "sternbild-" + daten.name.toLowerCase();

  const sternGeometry = new THREE.SphereGeometry(1, 16, 16);
  const glowTex = holeLeuchtTextur();

  daten.sterne.forEach((s, i) => {
    // Sehr feiner, heller Lichtpunkt statt überdimensionierter Kugel (heller = etwas größer)
    const groesse = Math.max(0.024, 0.068 - s.mag * 0.013);
    const kernFarbe = new THREE.Color(s.farbe).lerp(new THREE.Color(0xffffff), 0.68);
    const material = new THREE.MeshBasicMaterial({
      color: kernFarbe,
      transparent: true,
      opacity: 0.98
    });
    const stern = new THREE.Mesh(sternGeometry, material);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);

    // Zarter, natürlicher Lichtschein (Halo) als Kind-Sprite in Sternfarbe
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: s.farbe,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(7.0);
    stern.add(halo);

    // Daten für spätere Tooltips am Stern-Mesh ablegen
    stern.userData = { name: s.name, mag: s.mag, farbe: s.farbe, index: i };
    group.add(stern);
  });

  group.userData = { name: daten.name, verbindungen: daten.verbindungen };
  
  // Linien und Animationen triggern
  verbindeSterne(group, daten.verbindungen);
  animiereEinblenden(group);
  
  szene.add(group);
  return group;
}

let tooltipEl = null;

// Tooltip bei Maus-Hover anzeigen oder ausblenden
export function zeigeTooltip(stern, position) {
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.style.position = "fixed";
    tooltipEl.style.pointerEvents = "none";
    tooltipEl.style.padding = "4px 8px";
    tooltipEl.style.borderRadius = "4px";
    tooltipEl.style.background = "rgba(10, 14, 35, 0.88)";
    tooltipEl.style.border = "1px solid rgba(150, 180, 255, 0.45)";
    tooltipEl.style.color = "#eef4ff";
    tooltipEl.style.fontFamily = "sans-serif";
    tooltipEl.style.fontSize = "13px";
    tooltipEl.style.whiteSpace = "nowrap";
    tooltipEl.style.zIndex = "10";
    tooltipEl.style.display = "none";
    document.body.appendChild(tooltipEl);
  }

  if (!stern || !stern.userData?.name) {
    tooltipEl.style.display = "none";
    document.body.style.cursor = "";
    return;
  }

  const magText = stern.userData.mag !== undefined ? ` (mag ${stern.userData.mag})` : "";
  tooltipEl.textContent = `${stern.userData.name}${magText}`;
  tooltipEl.style.left = `${(position?.x ?? 0) + 12}px`;
  tooltipEl.style.top = `${(position?.y ?? 0) + 12}px`;
  tooltipEl.style.display = "block";
  document.body.style.cursor = "pointer";
}

// Erzeugt Liniensegmente zwischen den Sternen basierend auf den Verbindungsdaten
export function verbindeSterne(group, verbindungen) {
  if (!verbindungen || verbindungen.length === 0) return;

  // Wir nehmen nur die Meshes (Sterne), um die korrekten Indizes zu erwischen
  const sterne = group.children.filter((c) => c.isMesh);
  const punkte = [];

  verbindungen.forEach(([i, j]) => {
    if (sterne[i] && sterne[j]) {
      punkte.push(sterne[i].position.clone());
      punkte.push(sterne[j].position.clone());
    }
  });

  const geometrie = new THREE.BufferGeometry().setFromPoints(punkte);
  const material = new THREE.LineBasicMaterial({
    color: 0x88aaff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
  });

  const linien = new THREE.LineSegments(geometrie, material);
  linien.name = "konstellation-linien";
  group.add(linien);
}

// Animiert die Sterne und Linien von 0 auf volle Sichtbarkeit
export function animiereEinblenden(group) {
  const dauer = 1500;
  const startZeit = performance.now();

  // Alle Kinder der Gruppe vorbereiten (Sterne, Halos und Linien)
  group.children.forEach((kind) => {
    kind.userData.zielSkalierung = kind.scale.x;
    kind.userData.zielOpacity = kind.material ? kind.material.opacity : 1;

    if (kind.isMesh) kind.scale.setScalar(0);
    if (kind.material) {
      kind.material.opacity = 0;
      kind.material.needsUpdate = true;
    }
    kind.children.forEach((unter) => {
      if (unter.material) {
        unter.userData.zielOpacity = unter.material.opacity;
        unter.material.opacity = 0;
      }
    });
  });

  function schritt(jetzt) {
    const elapsed = jetzt - startZeit;
    const fortschritt = Math.min(1, elapsed / dauer);
    const ease = 1 - Math.pow(1 - fortschritt, 3); // Cubic Ease Out

    group.children.forEach((kind) => {
      if (kind.isMesh) {
        kind.scale.setScalar(kind.userData.zielSkalierung * ease);
      }
      if (kind.material) {
        kind.material.opacity = kind.userData.zielOpacity * ease;
      }
      kind.children.forEach((unter) => {
        if (unter.material) {
          unter.material.opacity = unter.userData.zielOpacity * ease;
        }
      });
    });

    if (fortschritt < 1) {
      requestAnimationFrame(schritt);
    }
  }

  requestAnimationFrame(schritt);
}