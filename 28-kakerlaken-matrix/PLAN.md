Ziel: Kakerlaken sollen sich auf dem Spielfeld verteilen können.
- [x] Matrix mit zufälliger Verteilung der Kakerlaken initialisieren – Test zeigt die korrekte Anzahl K.
- [x] Bewegung der Kakerlaken um ein Feld – Test zeigt Positionsänderung.
- [x] Kollisionsprüfung bei Bewegung – Test zeigt Stopp an Hindernissen.
- [ ] Darstellung des Spielfelds mit Wänden – Test zeigt grafische Ausgabe.

## Bauplan
matrix: erzeuge_matrix(groesse, kakerlaken) -> matrix, gerufen von main
matrix: bewege_kakerlaken(matrix) -> neue_matrix, gerufen von main
matrix: darstellung(matrix) -> string, gerufen von main