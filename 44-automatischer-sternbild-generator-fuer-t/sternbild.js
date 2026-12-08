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
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.8
    });
    const stern = new THREE.Mesh(sternGeometry, material);
    stern.scale.setScalar(groesse);
    stern.position.set(s.x, s.y, s.z);
    // Daten für spätere Tooltips am Stern-Mesh ablegen
    stern.userData = { name: s.name, mag: s.mag, farbe: s.farbe, index: i };
    group.add(stern);
  });

  group.userData = { name: daten.name, verbindungen: daten.verbindungen };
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

// Platzhalter: Verbindungslinien zwischen Hauptsternen
export function verbindeSterne(group, verbindungen) {
  console.log("kommt noch: verbindeSterne mit", verbindungen?.length, "Verbindungen");
}

// Platzhalter: Animiertes Einblenden
export function animiereEinblenden(group) {
  console.log("kommt noch: animiereEinblenden für", group.name);
}