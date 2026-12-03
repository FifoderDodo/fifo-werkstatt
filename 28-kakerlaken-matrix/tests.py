from matrix import erzeuge_matrix

def test_erzeuge():
    m = erzeuge_matrix(5, 4)
    anzahl = sum(zeile.count('K') for zeile in m)
    assert anzahl == 4, f"Erwartet 4 Kakerlaken, gefunden {anzahl}"
    print("tests ok")

if __name__ == "__main__":
    test_erzeuge()