import os
from main import filtere_faeden, lade_aufgeraeumt, speichere_aufgeraeumt, zeige_faden_statistik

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

stat_leer = zeige_faden_statistik([])
assert "0 Fäden" in stat_leer and "0 Wörter" in stat_leer and "keiner" in stat_leer

stat_eins = zeige_faden_statistik(["Korken"])
assert "1 Faden" in stat_eins and "1 Wort" in stat_eins and "Korken" in stat_eins

stat_zwei = zeige_faden_statistik(["Blauer Ideenfaden", "Korken"])
assert "2 Fäden" in stat_zwei and "3 Wörter" in stat_zwei and "Blauer Ideenfaden" in stat_zwei

print("tests ok")