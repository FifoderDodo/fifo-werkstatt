from matrix import erzeuge_matrix, bewege_kakerlaken, darstellung

def test_erzeuge():
    m = erzeuge_matrix(5, 4)
    anzahl = sum(zeile.count('K') for zeile in m)
    assert anzahl == 4, f"Erwartet 4 Kakerlaken, gefunden {anzahl}"
    print("test_erzeuge ok")

def test_bewegung():
    m = erzeuge_matrix(5, 4)
    # Positionen vor Bewegung
    vorher = [(r, c) for r in range(5) for c in range(5) if m[r][c] == 'K']
    m2 = bewege_kakerlaken(m)
    # Positionen nach Bewegung
    nachher = [(r, c) for r in range(5) for c in range(5) if m2[r][c] == 'K']
    # Anzahl bleibt gleich
    assert len(nachher) == 4, f"Anzahl geändert: {len(nachher)}"
    # Mindestens eine Position hat sich geändert (bei 4 Kakerlaken auf 5x5 sehr wahrscheinlich)
    assert vorher != nachher, "Keine Kakerlake hat sich bewegt"
    print("test_bewegung ok")

def test_kollision():
    # Testet Kollisionsprüfung: Kakerlake direkt an Wand/Hindernis bewegt sich nicht über Rand
    m = [['.', '.', '.'],
         ['.', 'K', '.'],
         ['.', '.', '.']]
    # Setze Hindernisse drumherum außer oben
    m[0][1] = 'W'
    m[2][1] = 'W'
    m[1][0] = 'W'
    m[1][2] = 'W'
    m2 = bewege_kakerlaken(m)
    assert m2[1][1] == 'K', "Kakerlake durfte nicht in Wand laufen oder verschwinden"
    print("test_kollision ok")

def test_darstellung():
    # Prüft, dass die Darstellung Wände (Rahmen) enthält
    m = [['.', 'K'], ['K', '.']]
    out = darstellung(m)
    assert '+' in out, "Ecken fehlen"
    assert '|' in out, "Senkrechte Wände fehlen"
    assert '-' in out, "Waagerechte Wände fehlen"
    assert 'K' in out, "Kakerlaken fehlen in Ausgabe"
    print("test_darstellung ok")

if __name__ == "__main__":
    test_erzeuge()
    test_bewegung()
    test_kollision()
    test_darstellung()
    print("tests ok")