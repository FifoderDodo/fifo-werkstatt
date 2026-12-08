import math

# Beispiel-Himmelskarte fuer den Himmelsdom-Atlas
STERNBILDER = [
    {
        "name": "Orion",
        "sterne": [(2.0, 3.0), (2.8, 3.5), (3.2, 2.5)],
        "beschreibung": "Der Himmelsjaeger mit dem markanten Guertel.",
    },
    {
        "name": "Kassiopeia",
        "sterne": [(-4.0, 5.0), (-3.2, 5.6), (-2.5, 4.8)],
        "beschreibung": "Das leuchtende Himmels-W im Norden.",
    },
    {
        "name": "Grosser Wagen",
        "sterne": [(6.0, -2.0), (7.0, -1.8), (7.5, -2.6)],
        "beschreibung": "Ein bekannter Wegweiser zum Polarstern.",
    },
]


def finde_sternbild_per_klick(klick_x, klick_y, himmel, radius=1.5):
    """Findet per Raycasting-Abstand das naechste Sternbild zum Klickpunkt."""
    treffer = None
    bester_abstand = radius

    for sternbild in himmel:
        for stern_x, stern_y in sternbild["sterne"]:
            abstand = math.hypot(stern_x - klick_x, stern_y - klick_y)
            if abstand <= bester_abstand:
                bester_abstand = abstand
                treffer = sternbild

    return treffer


def berechne_zentrum(sternbild):
    """Berechnet den Mittelpunkt (x, y) aller Sterne eines Sternbilds."""
    sterne = sternbild.get("sterne", []) if sternbild else []
    if not sterne:
        return (0.0, 0.0)

    summe_x = sum(x for x, _ in sterne)
    summe_y = sum(y for _, y in sterne)
    anzahl = len(sterne)
    return (summe_x / anzahl, summe_y / anzahl)


def animiere_schwenk(start, ziel, schritte=5):
    """Berechnet weiche Kamerapositionen mit quadratischem Ease-Out."""
    if schritte <= 0:
        return []

    start_x, start_y = start
    ziel_x, ziel_y = ziel
    pfad = []

    for i in range(1, schritte + 1):
        t = i / schritte
        ease = 1.0 - (1.0 - t) ** 2
        x = start_x + (ziel_x - start_x) * ease
        y = start_y + (ziel_y - start_y) * ease
        pfad.append((x, y))

    return pfad


def baue_info_karte(sternbild, zentrum):
    """Formatiert eine sauber eingerahmte Info-Karte fuer ein Sternbild."""
    if not sternbild:
        return "+------------------+\n| Kein Sternbild   |\n+------------------+"

    name = sternbild.get("name", "Unbekannt")
    sterne = sternbild.get("sterne", [])
    beschreibung = sternbild.get("beschreibung", "")
    zx, zy = zentrum if zentrum else (0.0, 0.0)

    sterne_text = ", ".join(f"({x:.1f}, {y:.1f})" for x, y in sterne) or "keine"
    zeilen = [
        f"Sternbild: {name}",
        f"Zentrum:   ({zx:.2f}, {zy:.2f})",
        f"Sterne ({len(sterne)}): {sterne_text}",
        f"Info:      {beschreibung}",
    ]
    breite = max(len(z) for z in zeilen)
    rahmen = "+" + "-" * (breite + 2) + "+"
    innen = [f"| {z.ljust(breite)} |" for z in zeilen]
    return "\n".join([rahmen, *innen, rahmen])


def main():
    """Startet die komplette Vorschau ohne Eingabe und zeigt alle Info-Karten."""
    print("=== Himmelsdom-Atlas: Raycasting-Vorschau ===")
    klicks = [(2.1, 3.1), (-3.0, 5.2), (6.9, -1.9), (0.0, 0.0)]
    kamera = (0.0, 0.0)
    gezeigte_karten = []

    for klick_x, klick_y in klicks:
        sternbild = finde_sternbild_per_klick(klick_x, klick_y, STERNBILDER)
        if sternbild:
            print(f"Klick ({klick_x}, {klick_y}) -> Treffer: {sternbild['name']}")
            zentrum = berechne_zentrum(sternbild)
            print(f"  Zentrum: ({zentrum[0]:.2f}, {zentrum[1]:.2f})")
            schwenk = animiere_schwenk(kamera, zentrum)
            schwenk_text = " -> ".join(f"({x:.2f}, {y:.2f})" for x, y in schwenk)
            print(f"  Schwenk: {schwenk_text}")
            print(baue_info_karte(sternbild, zentrum))
            kamera = zentrum
            gezeigte_karten.append(sternbild["name"])
        else:
            print(f"Klick ({klick_x}, {klick_y}) -> Kein Sternbild in Reichweite.")

    treffer_anzahl = len(gezeigte_karten)
    karten_text = ", ".join(gezeigte_karten) if gezeigte_karten else "keine"
    print("\n=== Abschlussbericht ===")
    print(f"Demo-Klicks: {len(klicks)} | Treffer: {treffer_anzahl} | Ohne Treffer: {len(klicks) - treffer_anzahl}")
    print(f"Gezeigte Info-Karten: {karten_text}")


if __name__ == "__main__":
    main()