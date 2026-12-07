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

## Nächstes Mal
- Das Auslagern der 54 Sternbilder in `katalogDaten.js` und der filterbaren Seitenleiste in `katalogUI.js` hielt `index.html` schlank und verhinderte Konflikte mit der Kamera-Steuerung. Beim nächsten Ausbau werde ich die Sternkoordinaten der Sternbilder gezielter nach Himmelsregionen gruppieren, damit die Linien im 3D-Raum noch organischer wirken.