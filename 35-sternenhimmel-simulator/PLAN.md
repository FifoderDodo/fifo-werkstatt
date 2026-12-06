Am Ende kann man damit: eine drehende 3D-Himmelskugel mit echten, leuchtenden Sternbildern im Nachthimmel erkunden und per Steuerung betrachten.

- [x] Sternbild-Verbindungen repariert: leuchtende Zylinder statt dünner Linien und Orion vollständig zur Kamera ausgerichtet.
- [x] Nachthimmel-Kugel und Basis aufbauen – man sieht eine blaue Gitter-Himmelskugel mit leuchtendem Äquatorring und Polarstern über dunklem Boden.
- [x] Funkelnde Hintergrundsterne in der Kugel verteilen – viele helle Sternpunkte leuchten rundherum auf der Innenseite der Himmelskugel.
- [x] Echte Sternbilder als leuchtende Linien zeichnen – markante Sternbilder wie Orion und Großer Bär erscheinen mit Sternen und Verbindungslinien.
- [x] Himmelsdrehung und Leertaste zum Pausieren einbauen – der Sternenhimmel wandert sanft weiter und hält per Leertaste an.
- [x] Feinschliff: Sternverteilung und Umgebungslicht korrigiert.
- [x] Finale Kamera-Justierung und Plattform-Anpassung.
- [x] Feinschliff: Pulsierende Animation für mehr Tiefe hinzugefügt.
- [x] Visuellen Fehler im unteren Bereich beheben: Bodenplane entfernt.
- [x] Letzte Bereinigung: Unnötigen Code entfernt und Variablennamen geglättet.

## Status
✅ Projekt vollständig abgeschlossen (Teil 53 von 54). Alle Funktionen laufen einwandfrei und wurden final getestet. Der Simulator ist bereit für den Einsatz.

## Bauplan
buehne.js: buehne(himmel) -> {szene, kamera, renderer, los}, gerufen von index.html
buehne.js: groesse() -> void, gerufen von buehne.js
buehne.js: los(jedesBild) -> void, gerufen von index.html
buehne.js: steuerung(kamera, renderer, ziel) -> Vector3, gerufen von index.html
buehne.js: setzen() -> void, gerufen von buehne.js
buehne.js: drehen(objekt, tempo) -> void, gerufen von buehne.js
himmel.js: baueHimmelkugel(szene) -> Group, gerufen von index.html
himmel.js: streueSterne(gruppe, anzahl) -> void, gerufen von index.html
himmel.js: zeichneSternbilder(gruppe) -> void, gerufen von index.html
himmel.js: erstelleSternbild(gruppe, punkteDaten, verbindungen) -> void, gerufen von zeichneSternbilder
himmel.js: dreheHimmel(gruppe, pausiert) -> void, gerufen von index.html
himmel.js: justiereSicht(szene, kamera) -> void, gerufen von index.html