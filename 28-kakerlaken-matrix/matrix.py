from baukasten import zufall_mit_seed

def erzeuge_matrix(groesse, kakerlaken):
    # Erzeugt eine Liste von Listen als Gitter, Kakerlaken werden zufällig gesetzt
    matrix = [['.' for _ in range(groesse)] for _ in range(groesse)]
    rng = zufall_mit_seed(42)
    gesetzt = 0
    while gesetzt < min(kakerlaken, groesse * groesse):
        r, c = rng.randint(0, groesse-1), rng.randint(0, groesse-1)
        if matrix[r][c] == '.':
            matrix[r][c] = 'K'
            gesetzt += 1
    return matrix

def bewege_kakerlaken(matrix):
    # Bewegt jede Kakerlake zufällig um ein Feld (oben/unten/links/rechts)
    # wenn Zielfeld im Gitter und leer; nutzt deterministischen Zufall für Tests
    groesse = len(matrix)
    rng = zufall_mit_seed(123)
    # Sammle alle Kakerlaken-Positionen
    kakerlaken = [(r, c) for r in range(groesse) for c in range(groesse) if matrix[r][c] == 'K']
    # Neue Matrix als Kopie
    neu = [zeile[:] for zeile in matrix]
    # Zufällige Reihenfolge für Bewegung
    rng.shuffle(kakerlaken)
    for r, c in kakerlaken:
        # Prüfe ob Kakerlake noch da ist (nicht schon bewegt worden)
        if neu[r][c] != 'K':
            continue
        # Mögliche Richtungen: oben, unten, links, rechts
        richtungen = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        rng.shuffle(richtungen)
        bewegt = False
        for dr, dc in richtungen:
            nr, nc = r + dr, c + dc
            # Kollisionsprüfung: Zielfeld muss im Gitter sein und genau '.' sein (keine Wände 'W' oder andere Kakerlaken 'K')
            if 0 <= nr < groesse and 0 <= nc < groesse and neu[nr][nc] == '.':
                neu[r][c] = '.'
                neu[nr][nc] = 'K'
                bewegt = True
                break
        # Wenn nicht bewegt möglich, bleibt sie stehen und kollidiert nicht
    return neu

def darstellung(matrix):
    # Wandelt die Matrix in eine lesbare String-Form mit Wand-Rand um
    groesse = len(matrix)
    # Obere Wand
    oben = "+" + "---+" * groesse
    zeilen = [oben]
    for r in range(groesse):
        zellen = "|"
        for c in range(groesse):
            zellen += f" {matrix[r][c]} |"
        zeilen.append(zellen)
        # Horizontale Trennlinie nach jeder Zeile
        zeilen.append("+" + "---+" * groesse)
    return "\n".join(zeilen)