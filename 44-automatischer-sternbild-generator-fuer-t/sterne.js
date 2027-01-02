export function getSternbild(name) {
  const daten = {
    orion: {
      name: "Orion",
      sterne: [
        { name: "Betelgeuse", x: -2.1, y: 2.7, z: -0.9, mag: 0.5, farbe: 0xff7744 },
        { name: "Rigel", x: 2.3, y: -3.2, z: 0.7, mag: 0.13, farbe: 0x77b5ff },
        { name: "Bellatrix", x: 1.9, y: 2.3, z: 1.1, mag: 1.6, farbe: 0x88c4ff },
        { name: "Mintaka", x: 0.9, y: 0.35, z: -0.4, mag: 2.2, farbe: 0xaaccff },
        { name: "Alnilam", x: 0.0, y: -0.05, z: 0.0, mag: 1.7, farbe: 0x99bbff },
        { name: "Alnitak", x: -0.85, y: -0.45, z: 0.4, mag: 1.8, farbe: 0x99ccff },
        { name: "Saiph", x: -1.7, y: -3.4, z: -0.8, mag: 2.1, farbe: 0x88bbff },
        { name: "Meissa", x: -0.15, y: 4.1, z: 0.3, mag: 3.3, farbe: 0xbbd4ff },
        { name: "Orionnebel (M42)", x: 0.05, y: -1.05, z: 0.2, mag: 3.8, farbe: 0xe899ff, nebel: true },
        { name: "Hatysa", x: 0.12, y: -1.8, z: 0.3, mag: 2.8, farbe: 0x99ccff },
        { name: "π¹ Orionis", x: 3.25, y: 2.65, z: 0.45, mag: 4.6, farbe: 0xc8dcff },
        { name: "Tabit (π³ Ori)", x: 3.6, y: 1.55, z: 0.15, mag: 3.2, farbe: 0xfff0cc },
        { name: "π⁴ Orionis", x: 3.5, y: 0.45, z: -0.15, mag: 3.7, farbe: 0xaaccff },
        { name: "π⁵ Orionis", x: 3.05, y: -0.6, z: -0.35, mag: 3.7, farbe: 0x99bbff },
        { name: "χ¹ Orionis", x: -2.35, y: 4.65, z: -0.45, mag: 4.4, farbe: 0xffe4b5 },
        { name: "ξ Orionis", x: -1.85, y: 3.65, z: -0.7, mag: 4.2, farbe: 0xaaccff },
      ],
      verbindungen: [
        [5, 4], [4, 3], [0, 5], [2, 3], [0, 2], [7, 0], [7, 2], [5, 6], [3, 1], [6, 1], [4, 8], [8, 9], [2, 11], [10, 11], [11, 12], [12, 13], [0, 15], [15, 14]
      ]
    },
    dodo: {
      name: "Dodo",
      sterne: [
        { name: "Schnabel", x: -2.2, y: 1.9, z: 0.3, mag: 2.2, farbe: 0xffddaa },
        { name: "Kopf", x: -1.3, y: 2.1, z: 0.1, mag: 2.0, farbe: 0xffddaa },
        { name: "Hals", x: -0.8, y: 1.0, z: -0.2, mag: 2.5, farbe: 0xffddaa },
        { name: "Rücken", x: 0.4, y: 1.2, z: 0.2, mag: 2.3, farbe: 0xffddaa },
        { name: "Schwanz", x: 1.8, y: 1.6, z: -0.3, mag: 2.6, farbe: 0xffddaa },
        { name: "Bauch", x: 0.1, y: -0.2, z: 0.1, mag: 2.1, farbe: 0xffddaa },
        { name: "Fuß 1", x: -0.5, y: -1.3, z: 0.3, mag: 2.8, farbe: 0xffddaa },
        { name: "Fuß 2", x: 0.7, y: -1.3, z: -0.2, mag: 2.8, farbe: 0xffddaa },
      ],
      verbindungen: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2], [5, 6], [5, 7]]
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
      verbindungen: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]
    },
    eisige_winternacht: {
      name: "Die eisige Winternacht",
      sterne: [
        { name: "Capella", x: -0.2, y: 3.6, z: -0.5, mag: 0.1, farbe: 0xffe8aa },
        { name: "Aldebaran", x: 2.4, y: 1.8, z: 0.6, mag: 0.9, farbe: 0xff9966 },
        { name: "Rigel", x: 2.1, y: -2.4, z: -0.4, mag: 0.13, farbe: 0x88c4ff },
        { name: "Sirius", x: -0.4, y: -3.3, z: 0.8, mag: 0.0, farbe: 0xb8dcff },
        { name: "Prokyon", x: -2.7, y: -1.0, z: -0.6, mag: 0.4, farbe: 0xfff2dd },
        { name: "Pollux", x: -2.5, y: 2.1, z: 0.4, mag: 1.1, farbe: 0xffcc88 },
        { name: "Castor", x: -1.8, y: 2.9, z: 0.2, mag: 1.6, farbe: 0xddeeff },
        { name: "Beteigeuze", x: 0.5, y: 0.2, z: 0.1, mag: 0.5, farbe: 0xff7744 },
        { name: "Alhena", x: -1.1, y: 0.5, z: -0.7, mag: 1.9, farbe: 0xcce6ff }
      ],
      verbindungen: [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0],
        [7, 1], [7, 2], [7, 3], [7, 8], [8, 4], [8, 5], [8, 0]
      ]
    },
    fliegender_federnfisch: {
      name: "Der Fliegende Federnfisch",
      sterne: [
        { name: "Kopfstern", x: -2.4, y: 0.4, z: 0.2, mag: 1.4, farbe: 0x99ddff },
        { name: "Schnabelspitze", x: -3.2, y: 0.1, z: 0.35, mag: 2.4, farbe: 0xbbeeff },
        { name: "Kiemenstern", x: -1.3, y: 0.2, z: -0.1, mag: 1.9, farbe: 0x88ccff },
        { name: "Rückenflosse", x: -0.2, y: 0.9, z: 0.15, mag: 1.6, farbe: 0xffeedd },
        { name: "Bauchflosse", x: -0.4, y: -0.7, z: 0.25, mag: 2.1, farbe: 0xaaddff },
        { name: "Schwanzansatz", x: 1.3, y: 0.0, z: -0.2, mag: 1.8, farbe: 0x99ccff },
        { name: "Obere Schwanzspitze", x: 2.7, y: 1.0, z: -0.45, mag: 1.5, farbe: 0xffe4aa },
        { name: "Untere Schwanzspitze", x: 2.5, y: -1.1, z: -0.35, mag: 2.2, farbe: 0x99bbff },
        { name: "Linke Federschwinge", x: -0.7, y: 2.3, z: -0.55, mag: 1.1, farbe: 0x77ccff },
        { name: "Federspitze Nord", x: 0.6, y: 2.5, z: -0.4, mag: 2.0, farbe: 0xcceeff },
        { name: "Rechte Federschwinge", x: 0.5, y: 1.8, z: 0.65, mag: 1.3, farbe: 0xffcc99 },
        { name: "Bauchfeder", x: -1.1, y: -1.6, z: 0.5, mag: 2.5, farbe: 0xb8d8ff }
      ],
      verbindungen: [
        [1, 0], [0, 2], [2, 3], [3, 5], [5, 4], [4, 2],
        [5, 6], [5, 7], [6, 7],
        [2, 8], [8, 9], [9, 3], [3, 10], [10, 9],
        [4, 11], [11, 2]
      ]
    },
    stier: {
      name: "Stier",
      sterne: [
        { name: "Aldebaran", x: 2.0, y: 1.2, z: 0.6, mag: 0.85, farbe: 0xff9966 },
        { name: "Elnath", x: -1.5, y: 4.2, z: -0.4, mag: 1.65, farbe: 0xaaccff },
        { name: "Zeta Tauri", x: -0.8, y: 2.2, z: 0.1, mag: 3.0, farbe: 0x99ccff },
        { name: "Hyadum I (γ Tau)", x: 2.6, y: 0.6, z: 0.8, mag: 3.6, farbe: 0xffeecc },
        { name: "Ain (ε Tau)", x: 1.4, y: 2.0, z: 0.3, mag: 3.5, farbe: 0xffeecc },
        { name: "θ¹ Tauri", x: 1.8, y: 0.8, z: 0.5, mag: 3.8, farbe: 0xffeeaa }
      ],
      verbindungen: [[0, 3], [3, 5], [5, 0], [4, 0], [4, 1], [0, 2]]
    },
    zwillinge: {
      name: "Zwillinge",
      sterne: [
        { name: "Castor", x: -1.2, y: 3.6, z: 0.3, mag: 1.6, farbe: 0xddeeff },
        { name: "Pollux", x: -1.8, y: 2.8, z: 0.5, mag: 1.1, farbe: 0xffcc88 },
        { name: "Alhena", x: 2.2, y: -1.2, z: -0.4, mag: 1.9, farbe: 0xcce6ff },
        { name: "Mebsuta", x: 0.2, y: 1.5, z: -0.1, mag: 3.1, farbe: 0xffeeaa },
        { name: "Tejat Posterior", x: 1.1, y: 0.5, z: -0.2, mag: 2.9, farbe: 0xffe4b5 },
        { name: "Wasat", x: -0.6, y: 1.2, z: 0.1, mag: 3.5, farbe: 0xffeeaa },
        { name: "Mekbuda", x: 0.8, y: -0.2, z: -0.3, mag: 3.9, farbe: 0xffeecc }
      ],
      verbindungen: [[0, 3], [3, 4], [4, 2], [1, 5], [5, 6], [6, 2], [0, 1]]
    }
  };
  return daten[name.toLowerCase()] || daten.orion;
}