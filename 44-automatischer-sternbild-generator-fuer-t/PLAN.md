# Plan: Automatischer Sternbild-Generator für Three.js

**Ziel:** Am Ende kann man damit: Ein Sternbild (z. B. Orion) als 3D-Punkte im Weltraum ansehen, mit der Maus drehen/zoomen und die Sternnamen per Tooltip sehen.

- [x] Sternbild-Datenmodul (sterne.js) mit Positionen, Namen, Helligkeit für ein Beispiel-Sternbild
- [x] 3D-Renderer (sternbild.js): Punkte aus Daten erzeugen, zur Szene hinzufügen, Tooltips vorbereiten
- [x] Interaktion: Maus-Hover zeigt Sternnamen (Tooltip/Label)
- [x] Mehrere Sternbilder auswählbar (Dropdown oder Tasten)
- [ ] Verbindungslinien zwischen den Hauptsternen eines Sternbilds
- [ ] Animiertes „Einblenden“ der Sterne beim Laden

## Bauplan
sterne.js: getSternbild(name) -> { name, sterne: [{ name, x, y, z, mag, farbe }] }, gerufen von sternbild.js
sternbild.js: erzeugeSternbild(szene, daten) -> Group, gerufen von index.html
sternbild.js: zeigeTooltip(stern, position) -> void, gerufen von Event-Handler (index.html)
sternbild.js: verbindeSterne(group, verbindungen) -> void, gerufen von index.html (kommt noch)
sternbild.js: animiereEinblenden(group) -> void, gerufen von index.html (kommt noch)
index.html: Einstieg, lädt buehne, steuerung, sterne, sternbild, startet Szene