Ziel: Am Ende kann man damit: Schrott-Fragmente in einer 3D-Szene verstreuen, einsammeln und als leuchtendes Sternbild am Nachthimmel aufglimmen lassen.
- [x] Schrott-Fragmente im Raum verteilen – 47 schimmernde Schrottteile schweben über dem Boden
- [ ] Schrott einsammeln – Fragmente verschwinden beim Anklicken
- [ ] Sternbilder am Himmel erzeugen – Eingesammelter Schrott wird als Stern am Nachthimmel platziert
- [ ] Fortschrittszähler – UI zeigt an, wie viele der 47 Fragmente bereits verarbeitet wurden

## Bauplan
schrott.js: erstelleSchrott(szene, anzahl) -> schrottListe, gerufen von index.html
schrott.js: sammleSchrott(schrottListe, index) -> fragment, gerufen von index.html
sternbild.js: erzeugeStern(szene, zielPos) -> sternMesh, gerufen von index.html