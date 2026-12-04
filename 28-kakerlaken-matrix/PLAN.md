Ziel: Kakerlaken sollen sich auf dem Spielfeld verteilen können (Projekt vollständig abgeschlossen).
- [x] Matrix mit zufälliger Verteilung der Kakerlaken initialisieren – Test zeigt die korrekte Anzahl K.
- [x] Bewegung der Kakerlaken um ein Feld – Test zeigt Positionsänderung.
- [x] Kollisionsprüfung bei Bewegung – Test zeigt Stopp an Hindernissen.
- [x] Darstellung des Spielfelds mit Wänden – Test zeigt grafische Ausgabe.
- [x] Ungenutzten Code bereinigt – Test und Programm laufen sauber und fehlerfrei.

## Bauplan
matrix: erzeuge_matrix(groesse, kakerlaken) -> matrix, gerufen von main
matrix: bewege_kakerlaken(matrix) -> neue_matrix, gerufen von main
matrix: darstellung(matrix) -> string, gerufen von main

## Status
✅ Alle Tests bestanden, Demo läuft, Projekt komplett. Keine morsen-Funktionen mehr im Scope.