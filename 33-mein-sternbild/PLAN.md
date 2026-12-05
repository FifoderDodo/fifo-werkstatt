Am Ende kann man damit: ein schwebendes 3D-Sternbild aus leuchtenden Sternen und Linien am Nachthimmel umkreisen und per Leertaste funkeln lassen.
- [x] Weißen Streifen am unteren Bildrand behoben – Canvas als Blockelement auf dunklem Seitenhintergrund verhindert die weiße Kante.
- [x] Nachthimmel, Wiese und erster leuchtender Leitstern stehen – im Browser sieht man eine dunkle Nachtszene mit Boden und einem goldenen Stern in der Mitte.
- [x] Sternbild-Gruppe aus mehreren Sternen in 3D – man sieht 5 verschieden hohe Sterne, die ein klares Muster bilden.
- [x] Leuchtende Linien zwischen den Sternen – dünne Stäbe verbinden die Sterne zu einem erkennbaren Sternbild.
- [x] Funkeln per Leertaste – beim Drücken der Leertaste pulsiert das Sternbild kurz und leuchtet heller.
- [x] Projekt "Mein Sternbild" v1.0 ist fertiggestellt.

## Bauplan
sternbild.js: baueLeitstern(szene) -> THREE.Group, gerufen von index.html
sternbild.js: baueSternbild(szene) -> Array, gerufen von index.html
sternbild.js: verbindeSterne(szene, sterne) -> Array, gerufen von index.html
sternbild.js: starteFunkeln(sterne) -> void, gerufen von index.html