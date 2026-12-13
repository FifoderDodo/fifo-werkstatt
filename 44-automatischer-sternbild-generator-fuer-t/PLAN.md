# Plan: Automatischer Sternbild-Generator für Three.js

**Ziel:** Am Ende kann man damit: Ein Sternbild (z. B. Orion) als 3D-Punkte im Weltraum ansehen, mit der Maus drehen/zoomen und die Sternnamen per Tooltip sehen.

- [x] Fehlendes Modul sternbild.js wiederherstellen, Sternbild-Darstellung reparieren und toten Code (stateMachine.js) entfernen
- [x] Sternbild-Datenmodul (sterne.js) mit Positionen, Namen, Helligkeit für ein Beispiel-Sternbild
- [x] 3D-Renderer (sternbild.js): Punkte aus Daten erzeugen, zur Szene hinzufügen, Tooltips vorbereiten
- [x] Interaktion: Maus-Hover zeigt Sternnamen (Tooltip/Label)
- [x] Mehrere Sternbilder auswählbar (Dropdown oder Tasten)
- [x] Verbindungslinien zwischen den Hauptsternen eines Sternbilds
- [x] Animiertes „Einblenden“ der Sterne beim Laden
- [x] Benutzeroberfläche mit Titel und Bedienhinweis verfeinern (Polishing)
- [x] Sterne mit weichem Leuchten, 3D-Hintergrund-Sternenfeld und sauberer Kamerarahmung veredeln
- [x] Astronomisch korrekte Anordnung und Linienführung von Orion sowie feinere, natürliche Lichtpunkte für die Sterne
- [x] Orion mit Schwert (inkl. Orionnebel), Bogen und Keule vervollständigen sowie Sternen-Atmosphäre und Hintergrundtiefe verfeinern

**Das Projekt ist fertig! Alle 11 Schritte wurden erfolgreich umgesetzt und alle Sterne funkeln wie geplant.**

## Bauplan
sterne.js: getSternbild(name) -> { name, sterne: [{ name, x, y, z, mag, farbe }] }, gerufen von sternbild.js
sternbild.js: erzeugeSternbild(szene, daten) -> Group, gerufen von index.html
sternbild.js: zeigeTooltip(stern, position) -> void, gerufen von Event-Handler (index.html)
sternbild.js: verbindeSterne(group, verbindungen) -> void, gerufen von sternbild.js
sternbild.js: animiereEinblenden(group) -> void, gerufen von sternbild.js
index.html: Einstieg, lädt buehne, steuerung, sterne, sternbild, startet Szene