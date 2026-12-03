def erzeuge_matrix(groesse, kakerlaken):
    # Erzeugt eine Liste von Listen als Gitter, leere Felder sind '.', Kakerlaken 'K'
    matrix = [['.' for _ in range(groesse)] for _ in range(groesse)]
    for i in range(min(kakerlaken, groesse * groesse)):
        matrix[i // groesse][i % groesse] = 'K'
    return matrix

def darstellung(matrix):
    # Wandelt die Matrix in eine lesbare String-Form um
    return "\n".join([" ".join(zeile) for zeile in matrix])