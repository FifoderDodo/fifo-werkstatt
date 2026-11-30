import random
import time


def frage(text, standard):
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return standard


def frage_int(text, standard):
    while True:
        val = frage(text, str(standard))
        try:
            return int(val)
        except ValueError:
            print("Bitte eine Zahl eingeben.")


def initialisiere_welt():
    """Erzeugt Startwerte für die Simulation."""
    breite = frage_int("Spielfeldbreite", 20)
    hoehe = frage_int("Spielfeldhöhe", 10)
    anzahl_kaefer = frage_int("Anzahl Kakerlaken", 5)
    koeder_reichweite = frage_int("Köderreichweite (Felder)", 3)
    max_runden = frage_int("Maximale Runden", 15)

    # Kakerlaken zufällig platzieren
    kaefler = []
    for _ in range(anzahl_kaefer):
        x = random.randint(0, breite - 1)
        y = random.randint(0, hoehe - 1)
        kaefler.append({"x": x, "y": y, "gefangen": False})

    # Ein Köder in der Mitte
    koeder = {"x": breite // 2, "y": hoehe // 2, "aktiv": True}

    return {
        "breite": breite,
        "hoehe": hoehe,
        "kaefler": kaefler,
        "koeder": koeder,
        "koeder_reichweite": koeder_reichweite,
        "max_runden": max_runden,
        "runde": 0,
        "gefangen_gesamt": 0,
    }


def zeichne_welt(welt):
    """Zeichnet das Spielfeld als Text."""
    b, h = welt["breite"], welt["hoehe"]
    koeder = welt["koeder"]
    print(f"\n=== Runde {welt['runde']} / {welt['max_runden']} ===")
    print(f"Köder bei ({koeder['x']},{koeder['y']}) Reichweite {welt['koeder_reichweite']}")
    print(f"Gefangen insgesamt: {welt['gefangen_gesamt']}")
    print("+" + "-" * b + "+")
    for y in range(h):
        zeile = "|"
        for x in range(b):
            # Prüfen was hier steht
            char = " "
            # Köder
            if koeder["aktiv"] and koeder["x"] == x and koeder["y"] == y:
                char = "●"
            # Kakerlaken
            for k in welt["kaefler"]:
                if not k["gefangen"] and k["x"] == x and k["y"] == y:
                    char = "🪳"
                    break
            zeile += char
        zeile += "|"
        print(zeile)
    print("+" + "-" * b + "+")


def entfernung(x1, y1, x2, y2):
    return abs(x1 - x2) + abs(y1 - y2)  # Manhattan-Distanz


def bewege_kaefler(welt):
    """Kakerlaken wandern zufällig, werden aber vom Köder angezogen."""
    koeder = welt["koeder"]
    for k in welt["kaefler"]:
        if k["gefangen"]:
            continue
        # Richtung zum Köder berechnen
        dx = 0
        dy = 0
        if koeder["aktiv"]:
            if k["x"] < koeder["x"]:
                dx = 1
            elif k["x"] > koeder["x"]:
                dx = -1
            if k["y"] < koeder["y"]:
                dy = 1
            elif k["y"] > koeder["y"]:
                dy = -1
        # Zufallskomponente (50% zufällig, 50% zum Köder)
        if random.random() < 0.5:
            dx = random.choice([-1, 0, 1])
            dy = random.choice([-1, 0, 1])
        # Begrenzen
        k["x"] = max(0, min(welt["breite"] - 1, k["x"] + dx))
        k["y"] = max(0, min(welt["hoehe"] - 1, k["y"] + dy))


def pruefe_fänge(welt):
    """Prüft ob Kakerlaken in Köderreichweite sind."""
    koeder = welt["koeder"]
    if not koeder["aktiv"]:
        return
    for k in welt["kaefler"]:
        if k["gefangen"]:
            continue
        if entfernung(k["x"], k["y"], koeder["x"], koeder["y"]) <= welt["koeder_reichweite"]:
            k["gefangen"] = True
            welt["gefangen_gesamt"] += 1


def main():
    print("🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken")
    print("=" * 50)
    welt = initialisiere_welt()

    while welt["runde"] < welt["max_runden"]:
        welt["runde"] += 1
        zeichne_welt(welt)
        bewege_kaefler(welt)
        pruefe_fänge(welt)
        time.sleep(0.6)  # kurze Pause für Lesbarkeit

    # Ende
    print(f"\n🏁 Simulation beendet nach {welt['runde']} Runden.")
    print(f"Insgesamt gefangen: {welt['gefangen_gesamt']} von {len(welt['kaefler'])} Kakerlaken.")
    uebrig = sum(1 for k in welt["kaefler"] if not k["gefangen"])
    print(f"Noch frei: {uebrig}")


if __name__ == "__main__":
    main()