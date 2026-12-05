from main import frage, _zeichne_ascii, simuliere_runde, statistik_zeigen, einstellungen_ändern

# Test frage mit Standardwert (simuliert leere Eingabe)
import builtins
original_input = builtins.input
builtins.input = lambda _: ""
assert frage("Test", "default") == "default"
builtins.input = original_input

# Test _zeichne_ascii liefert String richtiger Länge
line = _zeichne_ascii(3.0, 5.0, True)
assert isinstance(line, str)
assert len(line) == 60
assert "█" in line or "░" in line
assert "🪳" in line or "💥" in line

# Test simuliere_runde mit festem Seed für Reproduzierbarkeit
import random
random.seed(42)
result = simuliere_runde(25000, 3.0, 0.5)
assert "erfolg" in result
assert "distanz" in result
assert isinstance(result["erfolg"], bool)
assert isinstance(result["distanz"], float)

# Test statistik_zeigen ohne Fehler (nur Aufruf)
statistik_zeigen({"gesamt": 0, "erfolge": 0, "fehlschläge": 0, "distanz_summe": 0.0})
statistik_zeigen({"gesamt": 5, "erfolge": 3, "fehlschläge": 2, "distanz_summe": 6.5})

# Test einstellungen_ändern mit ungültiger Eingabe
original_input = builtins.input
builtins.input = lambda _: "abc"
einst = {"freq": 25000, "reich": 3.0, "intervall": 0.5}
result = einstellungen_ändern(einst)
assert result == einst  # alte Werte bleiben bei ValueError
builtins.input = original_input

print("tests ok")