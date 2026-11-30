import random
import time
import json
import os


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
    koeder_kapazitaet = frage_int("Köderkapazität (Ladungen)", 5)
    max_runden = frage_int("Maximale Runden", 15)

    # Schild-Parameter
    schild_energie = frage_int("Schild-Energie (Start)", 100)
    schild_effektivitaet = frage_int("Schild-Effektivität % (0-100)", 80)

    # Kakerlaken zufällig platzieren
    kaefler = []
    for _ in range(anzahl_kaefer):
        x = random.randint(0, breite - 1)
        y = random.randint(0, hoehe - 1)
        kaefler.append({"x": x, "y": y, "gefangen": False})

    # Köder frei platzieren
    print("\n--- Köder platzieren ---")
    koeder_x = frage_int(f"Köder X (0-{breite-1})", breite // 2)
    koeder_y = frage_int(f"Köder Y (0-{hoehe-1})", hoehe // 2)
    koeder_x = max(0, min(breite - 1, koeder_x))
    koeder_y = max(0, min(hoehe - 1, koeder_y))

    koeder = {
        "x": koeder_x,
        "y": koeder_y,
        "aktiv": True,
        "ladungen": koeder_kapazitaet,
        "kapazitaet": koeder_kapazitaet,
    }

    schild = {
        "aktiv": True,
        "unsichtbar": True,
        "energie": schild_energie,
        "max_energie": schild_energie,
        "effektivitaet": max(0, min(100, schild_effektivitaet)),
    }

    return {
        "breite": breite,
        "hoehe": hoehe,
        "kaefler": kaefler,
        "koeder": koeder,
        "koeder_reichweite": koeder_reichweite,
        "max_runden": max_runden,
        "runde": 0,
        "gefangen_gesamt": 0,
        "koeder_nachfuellungen": 0,
        "schild": schild,
    }


def zeichne_welt(welt):
    """Zeichnet das Spielfeld als Text."""
    b, h = welt["breite"], welt["hoehe"]
    koeder = welt["koeder"]
    schild = welt["schild"]
    print(f"\n=== Runde {welt['runde']} / {welt['max_runden']} ===")
    if koeder["aktiv"]:
        print(f"Köder bei ({koeder['x']},{koeder['y']}) Reichweite {welt['koeder_reichweite']} Ladungen {koeder['ladungen']}/{koeder['kapazitaet']}")
    else:
        print(f"Köder: LEER (Nachfüllungen: {welt['koeder_nachfuellungen']})")
    print(f"Gefangen insgesamt: {welt['gefangen_gesamt']}")
    # Schild-Status
    unsichtbar = "✓" if schild["unsichtbar"] else "✗"
    energie_pct = int(schild["energie"] / schild["max_energie"] * 100) if schild["max_energie"] > 0 else 0
    print(f"Schild: Unsichtbarkeit {unsichtbar} | Energie {schild['energie']}/{schild['max_energie']} ({energie_pct}%) | Effektivität {schild['effektivitaet']}%")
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
    """Prüft ob Kakerlaken in Köderreichweite sind und verbraucht Ladungen."""
    koeder = welt["koeder"]
    if not koeder["aktiv"]:
        return 0
    gefangen = 0
    for k in welt["kaefler"]:
        if k["gefangen"]:
            continue
        if entfernung(k["x"], k["y"], koeder["x"], koeder["y"]) <= welt["koeder_reichweite"]:
            k["gefangen"] = True
            welt["gefangen_gesamt"] += 1
            gefangen += 1
            # Köderladung verbrauchen
            koeder["ladungen"] -= 1
            if koeder["ladungen"] <= 0:
                koeder["aktiv"] = False
                print(f"  ⚠ Köder leer! ({koeder['x']},{koeder['y']})")
    return gefangen


def frage_ja_nein(text, standard=True):
    """Fragt ja/nein mit Standardwert."""
    while True:
        val = frage(text, "j" if standard else "n").lower()
        if val in ("j", "ja", "y", "yes"):
            return True
        if val in ("n", "nein", "no"):
            return False
        print("Bitte 'j' oder 'n' eingeben.")


def platziere_koeder(welt):
    """Fragt neue Köderposition und setzt Ladungen zurück."""
    b, h = welt["breite"], welt["hoehe"]
    print("\n--- Neuen Köder platzieren ---")
    x = frage_int(f"Köder X (0-{b-1})", welt["koeder"]["x"])
    y = frage_int(f"Köder Y (0-{h-1})", welt["koeder"]["y"])
    x = max(0, min(b - 1, x))
    y = max(0, min(h - 1, y))
    welt["koeder"]["x"] = x
    welt["koeder"]["y"] = y
    welt["koeder"]["ladungen"] = welt["koeder"]["kapazitaet"]
    welt["koeder"]["aktiv"] = True
    welt["koeder_nachfuellungen"] += 1
    print(f"  ✓ Neuer Köder bei ({x},{y}) mit {welt['koeder']['kapazitaet']} Ladungen")


def speichern(welt, dateiname="spielstand.json"):
    """Speichert den Spielstand als JSON."""
    daten = {
        "breite": welt["breite"],
        "hoehe": welt["hoehe"],
        "kaefler": welt["kaefler"],
        "koeder": welt["koeder"],
        "koeder_reichweite": welt["koeder_reichweite"],
        "max_runden": welt["max_runden"],
        "runde": welt["runde"],
        "gefangen_gesamt": welt["gefangen_gesamt"],
        "koeder_nachfuellungen": welt["koeder_nachfuellungen"],
        "schild": welt["schild"],
    }
    try:
        with open(dateiname, "w", encoding="utf-8") as f:
            json.dump(daten, f, ensure_ascii=False, indent=2)
        print(f"  ✓ Spielstand gespeichert: {dateiname}")
    except Exception as e:
        print(f"  ⚠ Fehler beim Speichern: {e}")


def laden(dateiname="spielstand.json"):
    """Lädt den Spielstand aus JSON. Gibt None bei Fehler."""
    if not os.path.exists(dateiname):
        print(f"  ⚠ Datei nicht gefunden: {dateiname}")
        return None
    try:
        with open(dateiname, "r", encoding="utf-8") as f:
            daten = json.load(f)
        print(f"  ✓ Spielstand geladen: {dateiname}")
        return daten
    except Exception as e:
        print(f"  ⚠ Fehler beim Laden: {e}")
        return None


def menue(welt):
    """Zeigt Menü nach jeder Runde und behandelt Auswahl."""
    print("\n--- Menü ---")
    print("1) Weiter")
    print("2) Köder neu platzieren")
    print("3) Speichern")
    print("4) Laden")
    print("5) Neustart (neue Parameter)")
    print("6) Beenden")
    while True:
        try:
            wahl = input("Wahl (1-6, z. B. 1): ").strip()
        except EOFError:
            return "beenden"
        if wahl == "1":
            return "weiter"
        elif wahl == "2":
            platziere_koeder(welt)
            return "weiter"
        elif wahl == "3":
            name = frage("Dateiname", "spielstand.json")
            speichern(welt, name)
        elif wahl == "4":
            name = frage("Dateiname", "spielstand.json")
            geladen = laden(name)
            if geladen:
                return ("laden", geladen)
        elif wahl == "5":
            return "neustart"
        elif wahl == "6":
            return "beenden"
        else:
            print("Ungültige Eingabe.")


def main():
    print("🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken")
    print("=" * 50)

    while True:  # äußere Schleife für Neustart
        welt = initialisiere_welt()

        while welt["runde"] < welt["max_runden"]:
            welt["runde"] += 1
            # Schild-Energie pro Runde verbrauchen
            if welt["schild"]["aktiv"]:
                welt["schild"]["energie"] = max(0, welt["schild"]["energie"] - 1)
                if welt["schild"]["energie"] == 0:
                    welt["schild"]["aktiv"] = False
                    welt["schild"]["unsichtbar"] = False
                    print("  ⚠ Schild-Energie erschöpft! Schild deaktiviert.")

            zeichne_welt(welt)
            bewege_kaefler(welt)
            gefangen_diese_runde = pruefe_fänge(welt)

            # Rundenzusammenfassung
            print(f"\n--- Rundenzusammenfassung ---")
            print(f"Gefangen diese Runde: {gefangen_diese_runde}")
            koeder = welt["koeder"]
            if koeder["aktiv"]:
                print(f"Köderladungen: {koeder['ladungen']}/{koeder['kapazitaet']}")
            else:
                print(f"Köder: LEER")
            schild = welt["schild"]
            energie_pct = int(schild["energie"] / schild["max_energie"] * 100) if schild["max_energie"] > 0 else 0
            print(f"Schild: Energie {schild['energie']}/{schild['max_energie']} ({energie_pct}%)")

            # Menü
            ergebnis = menue(welt)
            if ergebnis == "beenden":
                print("\n👋 Auf Wiedersehen!")
                return
            elif ergebnis == "neustart":
                break  # bricht innere Schleife ab, äußere startet neu
            elif isinstance(ergebnis, tuple) and ergebnis[0] == "laden":
                welt = ergebnis[1]
                # Sicherstellen, dass alle Keys existieren
                if "runde" not in welt:
                    welt["runde"] = 0
                if "gefangen_gesamt" not in welt:
                    welt["gefangen_gesamt"] = 0
                if "koeder_nachfuellungen" not in welt:
                    welt["koeder_nachfuellungen"] = 0
                continue  # springt an den Anfang der while-Schleife mit geladener Welt
            # "weiter" -> einfach weitermachen

        else:
            # Nur wenn max_runden erreicht (kein break durch Neustart)
            print(f"\n🏁 Simulation beendet nach {welt['runde']} Runden.")
            print(f"Insgesamt gefangen: {welt['gefangen_gesamt']} von {len(welt['kaefler'])} Kakerlaken.")
            print(f"Köder-Nachfüllungen: {welt['koeder_nachfuellungen']}")
            schild = welt["schild"]
            print(f"Schild Ende: Energie {schild['energie']}/{schild['max_energie']} | Effektivität {schild['effektivitaet']}%")
            uebrig = sum(1 for k in welt["kaefler"] if not k["gefangen"])
            print(f"Noch frei: {uebrig}")

            if not frage_ja_nein("\nNeue Simulation starten?", True):
                print("\n👋 Auf Wiedersehen!")
                return
            # sonst: äußere Schleife läuft weiter -> Neustart


if __name__ == "__main__":
    main()