# Fifo bastelt am Simulationsgitter für ätherische Öle

def erstelle_gitter(breite, hoehe):
    """Erstellt ein leeres Gitter für die Öl-Abwehr-Simulation."""
    return [[0.0 for _ in range(breite)] for _ in range(hoehe)]

def setze_quelle(gitter, x, y, wert):
    """Setzt eine Öl-Quelle an Position (x, y) mit dem gegebenen Konzentrationswert."""
    hoehe = len(gitter)
    breite = len(gitter[0]) if hoehe > 0 else 0
    if 0 <= y < hoehe and 0 <= x < breite:
        gitter[y][x] = wert
    return gitter

def berechne_fluss(gitter):
    print("kommt noch: berechne_fluss")
    return gitter

if __name__ == "__main__":
    g = erstelle_gitter(10, 10)
    print("Gitter erfolgreich erstellt mit", len(g), "Zeilen.")
    g = setze_quelle(g, 5, 5, 1.0)
    print("Quelle gesetzt bei (5,5): Wert =", g[5][5])
    print("Nachbar (4,5):", g[5][4], "| Nachbar (6,5):", g[5][6])