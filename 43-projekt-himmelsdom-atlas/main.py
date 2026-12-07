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
    print("kommt noch: berechne_zentrum")


def animiere_schwenk(start, ziel, schritte=5):
    print("kommt noch: animiere_schwenk")


def baue_info_karte(sternbild, zentrum):
    print("kommt noch: baue_info_karte")


def main():
    print("=== Himmelsdom-Atlas: Raycasting-Vorschau ===")
    klicks = [(2.1, 3.1), (-3.0, 5.2), (0.0, 0.0)]

    for klick_x, klick_y in klicks:
        sternbild = finde_sternbild_per_klick(klick_x, klick_y, STERNBILDER)
        if sternbild:
            print(f"Klick ({klick_x}, {klick_y}) -> Treffer: {sternbild['name']}")
            berechne_zentrum(sternbild)
            animiere_schwenk((0.0, 0.0), (klick_x, klick_y))
            baue_info_karte(sternbild, (klick_x, klick_y))
        else:
            print(f"Klick ({klick_x}, {klick_y}) -> Kein Sternbild in Reichweite.")


if __name__ == "__main__":
    main()