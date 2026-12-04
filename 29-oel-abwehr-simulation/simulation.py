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
    """Verteilt die Öl-Konzentrationen simpel auf die Nachbarn."""
    h = len(gitter)
    w = len(gitter[0])
    neues_gitter = [[0.0 for _ in range(w)] for _ in range(h)]
    for y in range(h):
        for x in range(w):
            wert = gitter[y][x]
            if wert > 0:
                neues_gitter[y][x] += wert * 0.5
                for dy, dx in [(-1,0), (1,0), (0,-1), (0,1)]:
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w:
                        neues_gitter[ny][nx] += wert * 0.125
    return neues_gitter

def aktualisiere_insekten(gitter, insekten):
    """Bewegt Insekten weg von hohen Öl-Konzentrationen.
    insekten: Liste von Dicts mit Keys 'x', 'y' (Gitterkoordinaten).
    Gibt neue Liste mit aktualisierten Positionen zurück.
    """
    h = len(gitter)
    w = len(gitter[0]) if h > 0 else 0
    neue_insekten = []
    for ins in insekten:
        x, y = ins['x'], ins['y']
        # Prüfe 4 Nachbarn + aktuelle Position auf geringsten Öl-Wert
        best_x, best_y = x, y
        best_wert = gitter[y][x] if 0 <= y < h and 0 <= x < w else float('inf')
        for dy, dx in [(0,0), (-1,0), (1,0), (0,-1), (0,1)]:
            nx, ny = x + dx, y + dy
            if 0 <= ny < h and 0 <= nx < w:
                wert = gitter[ny][nx]
                if wert < best_wert:
                    best_wert = wert
                    best_x, best_y = nx, ny
        neue_insekten.append({'x': best_x, 'y': best_y})
    return neue_insekten

if __name__ == "__main__":
    g = erstelle_gitter(10, 10)
    print("Gitter erfolgreich erstellt mit", len(g), "Zeilen.")
    g = setze_quelle(g, 5, 5, 1.0)
    print("Quelle gesetzt bei (5,5): Wert =", g[5][5])
    g = berechne_fluss(g)
    print("Nach Fluss-Schritt (5,5):", g[5][5], "| Nachbar (4,5):", g[5][4], "| Nachbar (6,5):", g[5][6])
    # Test Insekten-Verhalten
    insekten = [{'x': 5, 'y': 4}, {'x': 6, 'y': 5}, {'x': 0, 'y': 0}]
    print("Insekten vor Update:", insekten)
    insekten = aktualisiere_insekten(g, insekten)
    print("Insekten nach Update:", insekten)