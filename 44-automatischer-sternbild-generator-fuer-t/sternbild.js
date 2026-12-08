/**
 * sternbild.js: erzeugeSternbild, zeigeTooltip, verbindeSterne, animiereEinblenden
 */
import { getSternbild } from "./sterne.js";

// Erzeugt 3D-Sterne aus Daten und fügt sie der Szene hinzu
export function erzeugeSternbild(szene, name = "orion") {
  const daten = getSternbild(name);
  const group = new THREE.Group();
  group.name = "sternbild-" + daten.name.toLowerCase();

  const sternGeometry = new THREE.SphereGeometry(1, 16, 16);

  daten.sterne.forEach((s, i) => {
    // Größe basierend auf Helligkeit (heller = größer)
    const groesse = Math.max(0.05, 0.25 - s.mag * 0.05);
    const material = new THREE.MeshStandardMaterial({
      color: s.farbe,
      emissive: s.farbe,
      emissiveIntensity: 0.2,
      roughness: 0.1,
      metalness: 0.5,
      transparent: true,
      opacity: 0.9
    });
    const stern = new THREE.Mesh(sternGeometry, material);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);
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

  // Alle Kinder der Gruppe vorbereiten (Sterne und Linien)
  group.children.forEach((kind) => {
    kind.userData.zielSkalierung = kind.scale.x;
    kind.userData.zielOpacity = kind.material ? kind.material.opacity : 1;
    
    if (kind.isMesh) kind.scale.setScalar(0);
    if (kind.material) {
      kind.material.opacity = 0;
      kind.material.needsUpdate = true;
    }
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
        // Sanftes Pulsieren des Leuchtens während des Einblendens
        if (kind.material.emissiveIntensity !== undefined) {
          kind.material.emissiveIntensity = ease * 1.2;
        }
      }
    });

    if (fortschritt < 1) {
      requestAnimationFrame(schritt);
    }
  }

  requestAnimationFrame(schritt);
}