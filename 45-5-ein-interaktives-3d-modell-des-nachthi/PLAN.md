Am Ende kann man damit: im 3D-Nachthimmel per Auswahl zwischen Sternbildern wechseln, sie mit der Maus drehen und die Dodo-Mythen dazu lesen.

- [x] Nachthimmel mit funkelndem Sternenfeld aufbauen – man sieht einen dunklen Himmel mit vielen Sternen in 3D
- [x] Erstes Sternbild („Der große Dodo“) aus leuchtenden Sternen und Linien zeichnen – man erkennt die Sternbild-Figur am Himmel
- [x] Auswahlmenü für mehrere Dodo-Sternbilder einbauen – beim Umschalten wechselt das Sternbild in der 3D-Szene
- [x] Mythen-Tafel mit Dodo-Geschichte und Stern-Klick-Info anzeigen – man liest den Mythos zum gewählten Sternbild

## Bauplan
himmel.js: baueNachthimmel(szene) -> gruppe, gerufen von index.html
himmel.js: baueSternbild(szene, schluessel) -> gruppe, gerufen von index.html
himmel.js: aktualisiereHimmel(gruppe, zeit) -> void, gerufen von index.html
index.html: waehleSternbild(schluessel) -> void, gerufen von Auswahlmenü und Start
index.html: zeigeMythos(schluessel) -> void, gerufen von waehleSternbild