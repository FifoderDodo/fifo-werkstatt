// Sternbild-Daten: Positionen in Lichtjahren (vereinfacht, relativ zum Zentrum)
// mag = scheinbare Helligkeit (kleiner = heller), farbe = Spektralfarbe
export function getSternbild(name) {
  const daten = {
    orion: {
      name: "Orion",
      sterne: [
        { name: "Betelgeuse", x: -2.1, y: 2.7, z: -0.9, mag: 0.5, farbe: 0xff7744 }, // linke Schulter (roter Überriese)
        { name: "Rigel", x: 2.3, y: -3.2, z: 0.7, mag: 0.13, farbe: 0x77b5ff },     // rechter Fuß (blauer Überriese)
        { name: "Bellatrix", x: 1.9, y: 2.3, z: 1.1, mag: 1.6, farbe: 0x88c4ff },   // rechte Schulter
        { name: "Mintaka", x: 0.9, y: 0.35, z: -0.4, mag: 2.2, farbe: 0xaaccff },   // Gürtel rechts
        { name: "Alnilam", x: 0.0, y: -0.05, z: 0.0, mag: 1.7, farbe: 0x99bbff },   // Gürtel Mitte
        { name: "Alnitak", x: -0.85, y: -0.45, z: 0.4, mag: 1.8, farbe: 0x99ccff }, // Gürtel links
        { name: "Saiph", x: -1.7, y: -3.4, z: -0.8, mag: 2.1, farbe: 0x88bbff },    // linker Fuß
        { name: "Meissa", x: -0.15, y: 4.1, z: 0.3, mag: 3.3, farbe: 0xbbd4ff },    // Kopf
      ],
      verbindungen: [
        [5, 4], [4, 3],                   // Gürtel (Alnitak - Alnilam - Mintaka)
        [0, 5], [2, 3], [0, 2],           // Schultern & Oberkörper
        [7, 0], [7, 2],                   // Kopf zu Schultern
        [5, 6], [3, 1], [6, 1],           // Beine & Füße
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
        [0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]
      ]
    }
  };
  return daten[name.toLowerCase()] || daten.orion;
}