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

// Erzeugt ein 3D-Hintergrund-Sternenfeld mit zartem Milchstraßen-Schimmer für räumliche Tiefe
export function erzeugeHintergrundSterne(szene, anzahl = 750) {
  const gruppe = new THREE.Group();
  gruppe.name = "hintergrund-sterne";

  const pos = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const palette = [
    new THREE.Color(0xcad8ff),
    new THREE.Color(0xffffff),
    new THREE.Color(0xffe4c4),
    new THREE.Color(0x9bbcff)
  ];

  for (let i = 0; i < anzahl; i++) {
    const r = 24 + Math.random() * 36;
    const theta = Math.random() * Math.PI * 2;
    // Ein Drittel der Sterne bildet ein sanft geneigtes Milchstraßen-Band
    const istBand = i < anzahl * 0.35;
    const phi = istBand
      ? Math.PI / 2 + (Math.random() - 0.5) * 0.38
      : Math.acos(2 * Math.random() - 1);

    let x = r * Math.sin(phi) * Math.cos(theta);
    let y = r * Math.sin(phi) * Math.sin(theta);
    let z = r * Math.cos(phi);
    if (istBand) {
      const neig = 0.55;
      const ny = y * Math.cos(neig) - z * Math.sin(neig);
      const nz = y * Math.sin(neig) + z * Math.cos(neig);
      y = ny;
      z = nz;
    }

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;

    const c = palette[i % palette.length];
    const hell = istBand ? 0.35 + Math.random() * 0.45 : 0.45 + Math.random() * 0.55;
    farben[i * 3] = c.r * hell;
    farben[i * 3 + 1] = c.g * hell;
    farben[i * 3 + 2] = c.b * hell;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.95,
    map: holeLeuchtTextur(),
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  gruppe.add(new THREE.Points(geo, mat));

  // Zarte kosmische Nebelschwaden im Hintergrund für Tiefe
  const nebelTex = holeLeuchtTextur();
  const nebelFarben = [0x1c2b66, 0x2a1f55, 0x16335c];
  for (let i = 0; i < 10; i++) {
    const spriteMat = new THREE.SpriteMaterial({
      map: nebelTex,
      color: nebelFarben[i % nebelFarben.length],
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const nebel = new THREE.Sprite(spriteMat);
    const winkel = (i / 10) * Math.PI * 2;
    const dist = 32 + (i % 3) * 6;
    nebel.position.set(
      Math.cos(winkel) * dist,
      Math.sin(winkel * 1.7) * 10,
      Math.sin(winkel) * dist
    );
    nebel.scale.setScalar(26 + (i % 4) * 5);
    gruppe.add(nebel);
  }

  szene.add(gruppe);
  return gruppe;
}

// Erzeugt 3D-Sterne aus Daten und fügt sie der Szene hinzu
export function erzeugeSternbild(szene, name = "orion") {
  const daten = getSternbild(name);
  const group = new THREE.Group();
  group.name = "sternbild-" + daten.name.toLowerCase();

  const sternGeometry = new THREE.SphereGeometry(1, 16, 16);
  const glowTex = holeLeuchtTextur();

  daten.sterne.forEach((s, i) => {
    // Feiner, heller Lichtpunkt (hellere Sterne und Hauptsterne etwas größer)
    const groesse = Math.max(0.028, 0.075 - s.mag * 0.011);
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
      opacity: s.nebel ? 0.62 : 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(s.nebel ? 20.0 : 10.5);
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