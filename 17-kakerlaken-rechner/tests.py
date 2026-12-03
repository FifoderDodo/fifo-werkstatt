from main import lade_highscore, speichere_highscore, frage, Besen, Kakerlake, Spieler, kakerlake_begegnen
import os

# Test-Highscore-Datei separat halten
TEST_HIGHSCORE = "test_highscore.txt"

def setup_test_highscore():
    if os.path.exists(TEST_HIGHSCORE):
        os.remove(TEST_HIGHSCORE)

def teardown_test_highscore():
    if os.path.exists(TEST_HIGHSCORE):
        os.remove(TEST_HIGHSCORE)

# --- lade_highscore / speichere_highscore ---
setup_test_highscore()
# Temporär HIGHSCORE_DATEI patchen
import main
original_datei = main.HIGHSCORE_DATEI
main.HIGHSCORE_DATEI = TEST_HIGHSCORE

# Leere Datei -> None, None
assert lade_highscore() == (None, None)

# Schreiben und lesen
speichere_highscore(5, "Fifo")
assert lade_highscore() == (5, "Fifo")

# Überschreiben mit besserem Wert
speichere_highscore(3, "Dodo")
assert lade_highscore() == (3, "Dodo")

main.HIGHSCORE_DATEI = original_datei
teardown_test_highscore()

# --- frage (mit EOFError) ---
# Simuliere leere Eingabe -> Standardwert
class MockInput:
    def __init__(self, value=""):
        self.value = value
    def __call__(self, prompt):
        raise EOFError

import builtins
original_input = builtins.input
builtins.input = MockInput()
assert frage("Test", "default") == "default"
builtins.input = original_input

# --- Besen ---
besen = Besen("Testbesen")
assert besen.name == "Testbesen"
assert besen.haltbarkeit == 10
assert str(besen) == "Testbesen (Haltbarkeit: 10)"
assert besen.fegen() == True
assert besen.haltbarkeit == 9
# Haltbarkeit auf 0 setzen
besen.haltbarkeit = 0
assert besen.fegen() == False

# --- Kakerlake ---
kak = Kakerlake("Testkak")
assert kak.name == "Testkak"
assert kak.vertrieben == False
assert str(kak) == "Testkak"

# --- Spieler ---
spieler = Spieler("Tester")
assert spieler.name == "Tester"
assert spieler.muenzen == 0
assert spieler.ausdauer == 5
assert spieler.kakerlaken_vertrieben == 0
assert spieler.feger_zaehler == 0
assert spieler.hat_besen() is None

b = Besen("Besen1")
spieler.besen_aufheben(b)
assert spieler.hat_besen() is b
assert len(spieler.inventar) == 1

# --- kakerlake_begegnen (ohne Input, mit Mock) ---
# Spieler mit Besen und Ausdauer
spieler2 = Spieler("Tester2")
besen2 = Besen("Stabil")
spieler2.besen_aufheben(besen2)
spieler2.ausdauer = 3

# Mock input für "fegen"
builtins.input = lambda prompt: "fegen"
vertrieben = kakerlake_begegnen(spieler2)
assert vertrieben == True
assert spieler2.feger_zaehler == 1
assert spieler2.ausdauer == 2
assert besen2.haltbarkeit == 9

# Mock input für "fliehen"
spieler3 = Spieler("Tester3")
besen3 = Besen("Stabil")
spieler3.besen_aufheben(besen3)
spieler3.ausdauer = 3
builtins.input = lambda prompt: "fliehen"
vertrieben = kakerlake_begegnen(spieler3)
assert vertrieben == False
assert spieler3.kakerlaken_vertrieben == 0

builtins.input = original_input

print("tests ok")