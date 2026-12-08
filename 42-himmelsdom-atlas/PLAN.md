## Vision
In einigen Monaten wird der Himmelsdom-Atlas ein lebendiges, immersives Sternen-Archiv sein, in dem man zwischen den Sternen wandelt. 
Die Nutzer können Sternbilder nicht nur sehen, sondern ihre organische Entstehung beobachten und durch Berührung in ihre mythologischen Geschichten eintauchen. 
Es soll sich wie ein flüsterndes Weltraum-Museum anfühlen, das Ästhetik mit astronomischer Neugier verbindet.

## Meilensteine
- [x] M1: Himmelskuppel-Architektur mit 500 generierten Sternpunkten ist im 3D-Raum sichtbar.
- [x] M2: Datenstruktur für Sternbilder (Verbindungslisten) implementiert und erste Linien gezeichnet.
- [x] M3: Kamera-Fokus-System: Bei Klick auf einen Stern gleitet die Sicht sanft zum Zentrum des jeweiligen Sternbilds.
- [x] M4: Interaktive Info-Karten: Einblendung von Text-Overlays mit Geschichten zu den Sternbildern.
- [x] M5: Visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden im Hintergrund.
- [x] M6: Katalog-Modus: Eine UI-Liste zum schnellen Anspringen von über 50 verschiedenen Sternbildern.
- [x] M7: Hintergrund-Reparatur: Übergroße weiße Nebel-Blobs aus der Atmosphäre gedämpft bzw. durch feinen blauen Sternenstaub ersetzt, damit Sterne und Sternbilder klar sichtbar sind.
- [x] M8: Organische Himmelsregionen & Linien-Wachstum: Alle 54 Sternbilder in mindestens 12 räumliche Himmelssektoren gruppieren und ihre Verbindungslinien beim Fokussieren animiert wachsen lassen.
- [x] M9: Sternen-Reise-Modus (Auto-Tour): Eine umschaltbare geführte Rundreise durch mindestens 5 ausgewählte Sternbilder mit sanften Kamera-Übergängen und Info-Karten.
- [x] M10: Himmels-Kompass & Orientierungs-HUD: Ein leichtes Orientierungs-Overlay mit Himmelsrichtungen, das sich live mit der Kamerablickrichtung mitdreht.
- [x] M11: Entdecker-Archiv: Markierung bereits besuchter Sternbilder im Katalog mit Fortschrittszähler (z. B. 3/54) und Reset-Knopf.
- [x] M12: Sternen-Notizen: Besuchte Sternbilder & persönliche Notizen persistent im localStorage speichern; Notiz-Eingabefeld in der Info-Karte pro Sternbild; Daten bleiben nach Neuladen erhalten.
- [x] Politur: Riesige Nebel-Blobs entfernt, feine Sternenstaub-Partikel genutzt, Tone-Mapping & UI-Overlay optimiert.
- [ ] M13: Zeit-Simulation: Datum & Uhrzeit einstellbar; Sternhimmel dreht sich entsprechend (Jahreszeiten, Sternauf-/untergang); UI-Slider für Zeitreise.
- [ ] M14: Stern-Details auf Hover: Bei Maus über Stern Tooltip mit Name, Helligkeit (mag), Entfernung (ly), Spektralklasse; Daten aus Katalog anreichern.
- [ ] M15: Erweiterte Suche & Filter: Katalog durchsuchbar nach Name, Latein, Hemisphäre, Jahreszeit; Filter-Chips für schnelle Auswahl; Treffer-Highlight in 3D.

## Nächstes Mal
- M12 abgeschlossen: localStorage-Persistenz für `_besucht` (Set) und `_notizen` (Map) in `katalogUI.js` implementiert – Laden beim Start, Speichern bei jeder Änderung, Reset löscht beide Stores. Die Info-Karte in `infokarte.js` hatte bereits die Textarea und nutzt `gibNotiz`/`setzeNotiz`. **M13 (Zeit-Simulation) in Arbeit** – Datum/Uhrzeit einstellbar, Sternhimmel dreht sich entsprechend (Jahreszeiten, Sternauf-/untergang), UI-Slider für Zeitreise.