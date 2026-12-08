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

// Platzhalter: Tooltip bei Hover
export function zeigeTooltip(stern, position) {
  console.log("kommt noch: zeigeTooltip für", stern.userData?.name);
}

// Platzhalter: Verbindungslinien zwischen Hauptsternen
export function verbindeSterne(group, verbindungen) {
  console.log("kommt noch: verbindeSterne mit", verbindungen?.length, "Verbindungen");
}

// Platzhalter: Animiertes Einblenden
export function animiereEinblenden(group) {
  console.log("kommt noch: animiereEinblenden für", group.name);
}