import os
from main import entfernung, pruefe_fänge
from speicher import speichern, laden

# Tests für entfernung
assert entfernung(0, 0, 3, 4) == 7
assert entfernung(5, 5, 5, 5) == 0
assert entfernung(-2, 3, 1, -1) == 7

# Tests für pruefe_fänge
test_welt = {
    "breite": 10,
    "hoehe": 10,
    "kaefler": [
        {"x": 5, "y": 5, "gefangen": False},
        {"x": 9, "y": 9, "gefangen": False},
    ],
    "koeder": {"x": 5, "y": 6, "aktiv": True, "ladungen": 1, "kapazitaet": 2},
    "koeder_reichweite": 2,
    "max_runden": 5,
    "runde": 1,
    "gefangen_gesamt": 0,
    "koeder_nachfuellungen": 0,
    "schild": {"aktiv": True, "unsichtbar": True, "energie": 10, "max_energie": 10, "effektivitaet": 80},
}
assert pruefe_fänge(test_welt) == 1
assert test_welt["gefangen_gesamt"] == 1
assert test_welt["koeder"]["aktiv"] is False

# Mehrere Kakerlaken in Reichweite bei nur 1 Ladung dürfen den Köder nicht ins Minus ziehen
test_welt_voll = {
    "breite": 10,
    "hoehe": 10,
    "kaefler": [
        {"x": 5, "y": 5, "gefangen": False},
        {"x": 5, "y": 6, "gefangen": False},
    ],
    "koeder": {"x": 5, "y": 6, "aktiv": True, "ladungen": 1, "kapazitaet": 2},
    "koeder_reichweite": 2,
    "max_runden": 5,
    "runde": 1,
    "gefangen_gesamt": 0,
    "koeder_nachfuellungen": 0,
    "schild": {"aktiv": True, "unsichtbar": True, "energie": 10, "max_energie": 10, "effektivitaet": 80},
}
assert pruefe_fänge(test_welt_voll) == 1
assert test_welt_voll["koeder"]["ladungen"] == 0
assert test_welt_voll["kaefler"][1]["gefangen"] is False

# Tests für speichern und laden
test_datei = "_test_spielstand.json"
try:
    assert speichern(test_welt, test_datei) is True
    geladen = laden(test_datei)
    assert geladen is not None
    assert geladen["breite"] == 10
    assert geladen["gefangen_gesamt"] == 1
    assert laden("_gibts_nicht.json") is None
finally:
    if os.path.exists(test_datei):
        os.remove(test_datei)

print("tests ok")