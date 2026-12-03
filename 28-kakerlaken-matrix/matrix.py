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

def darstellung(matrix):
    # Wandelt die Matrix in eine lesbare String-Form um
    return "\n".join([" ".join(zeile) for zeile in matrix])