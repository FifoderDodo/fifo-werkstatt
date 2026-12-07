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
- [ ] M9: Sternen-Reise-Modus (Auto-Tour): Eine umschaltbare geführte Rundreise durch mindestens 5 ausgewählte Sternbilder mit sanften Kamera-Übergängen und Info-Karten.
- [ ] M10: Himmels-Kompass & Orientierungs-HUD: Ein leichtes Orientierungs-Overlay mit Himmelsrichtungen, das sich live mit der Kamerablickrichtung mitdreht.
- [ ] M11: Entdecker-Archiv: Markierung bereits besuchter Sternbilder im Katalog mit Fortschrittszähler (z. B. 3/54) und Reset-Knopf.

## Nächstes Mal
- Die Gruppierung der 54 Sternbilder in 12 Himmelssektoren und das animierte Linien-Wachstum beim Fokussieren über `regionenWachstum.js` haben ohne Eingriff in bestehende Module geklappt. Beim nächsten Meilenstein (M9: Sternen-Reise-Modus) achte ich darauf, die Auto-Tour sauber mit der bestehenden Kamera-Animation und den Info-Karten zu verknüpfen.