# Fifo bastelt am Simulationsgitter für ätherische Öle

def erstelle_gitter(breite, hoehe):
    """Erstellt ein leeres Gitter für die Öl-Abwehr-Simulation."""
    return [[0.0 for _ in range(breite)] for _ in range(hoehe)]

def setze_quelle(gitter, x, y, wert):
    print("kommt noch: setze_quelle")
    return gitter

def berechne_fluss(gitter):
    print("kommt noch: berechne_fluss")
    return gitter

if __name__ == "__main__":
    g = erstelle_gitter(10, 10)
    print("Gitter erfolgreich erstellt mit", len(g), "Zeilen.")