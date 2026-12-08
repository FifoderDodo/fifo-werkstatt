// Sternbild-Daten: Positionen in Lichtjahren (vereinfacht, relativ zum Zentrum)
// mag = scheinbare Helligkeit (kleiner = heller), farbe = Spektralfarbe
export function getSternbild(name) {
  const daten = {
    orion: {
      name: "Orion",
      sterne: [
        { name: "Betelgeuse", x: -2.3, y: 4.1, z: -1.2, mag: 0.5, farbe: 0xff6644 }, // roter Überriese
        { name: "Rigel", x: 3.1, y: -3.8, z: 0.8, mag: 0.13, farbe: 0x4488ff },     // blauer Überriese
        { name: "Bellatrix", x: -3.5, y: 2.9, z: 1.5, mag: 1.6, farbe: 0x44aaff },
        { name: "Mintaka", x: -1.1, y: -0.2, z: -0.5, mag: 2.2, farbe: 0xaaaaff },
        { name: "Alnilam", x: 0.0, y: -0.8, z: 0.0, mag: 1.7, farbe: 0x88aaff },     // Gürtelmitte
        { name: "Alnitak", x: 1.1, y: -1.4, z: 0.5, mag: 1.8, farbe: 0x88ccff },
        { name: "Saiph", x: 2.5, y: -4.5, z: -1.0, mag: 2.1, farbe: 0x66aaff },
        { name: "Meissa", x: -1.8, y: 5.2, z: 0.5, mag: 3.3, farbe: 0xaaaaff },     // Kopf
      ],
      verbindungen: [
        [0, 3], [3, 4], [4, 5],           // Gürtel
        [0, 1], [1, 6],                   // Beine/Schultern
        [0, 2], [2, 7],                   // Arme/Kopf
        [3, 2], [5, 6],                   // Schultern zu Füßen
      ]
    },
    grosserwagen: {
      name: "Großer Wagen",
      sterne: [
        { name: "Dubhe", x: -1.5, y: 0.5, z: 0.2, mag: 1.8, farbe: 0xffaa88 },
        { name: "Merak", x: -0.8, y: -0.8, z: 0.1, mag: 2.3, farbe: 0xffccaa },
        { name: "Phecda", x: 0.3, y: -1.2, z: -0.2, mag: 2.4, farbe: 0xffddaa },
        { name: "Megrez", x: 1.2, y: -0.3, z: 0.0, mag: 3.3, farbe: 0xffeeaa },
        { name: "Alioth", x: 2.0, y: 0.8, z: 0.3, mag: 1.8, farbe: 0xaaaaff },
        { name: "Mizar", x: 2.8, y: 1.6, z: -0.1, mag: 2.1, farbe: 0x88aaff },
        { name: "Alkaid", x: 3.5, y: 2.5, z: 0.2, mag: 1.9, farbe: 0x88ccff },
      ],
      verbindungen: [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]
      ]
    }
  };
  return daten[name.toLowerCase()] || daten.orion;
}