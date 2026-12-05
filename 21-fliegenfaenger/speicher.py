import json
import os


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
        return True
    except Exception as e:
        print(f"  ⚠ Fehler beim Speichern: {e}")
        return False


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