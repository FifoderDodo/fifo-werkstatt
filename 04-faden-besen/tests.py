import os
from main import filtere_faeden, lade_aufgeraeumt, speichere_aufgeraeumt

assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "faden") == ["Blauer Ideenfaden"]
assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "KORKEN") == ["Korken"]
assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "") == ["Blauer Ideenfaden", "Korken"]

assert lade_aufgeraeumt("gibts_nicht_12345.txt") == []
test_datei = "_test_aufgeraeumt.txt"
try:
    speichere_aufgeraeumt(["Blauer Ideenfaden", "Korken"], test_datei)
    assert lade_aufgeraeumt(test_datei) == ["Blauer Ideenfaden", "Korken"]
    with open(test_datei, "w", encoding="utf-8") as f:
        f.write("\n  \n")
    assert lade_aufgeraeumt(test_datei) == []
finally:
    if os.path.exists(test_datei):
        os.remove(test_datei)

print("tests ok")