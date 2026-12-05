# Notizen zu Kristallhöhle

## Teil 1 (28.11.2026 23:21)
Lege PLAN.md an mit Ziel und ersten Schritten, dann ersetze index.html durch eine Kristallhöhle-Szene mit atmosphärischer Beleuchtung (Punkt 1).

```
Auf dem Bild ist kaum etwas zu erkennen (Man sieht fast nur einen dunkelblauen, leeren Raum mit einer kleinen leuchtenden Cyan-Kegelform in der Mitte. Die Szene wirkt kaputt, da sie zu dunkel und minim). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 2 (28.11.2026 23:29)
Die Szene war zu dunkel und die Kamera zu nah. Ich habe das Ambient-Light verstärkt, alle Directional-Lights aufgehellt, den Hintergrund wärmer/heller gemacht und die Kamera weiter zurückgezogen mit besserem Blickwinkel auf die Szene.

```
Auf dem Bild ist kaum etwas zu erkennen (Eine graue Grundplatte und eine graue Wand auf blauem Hintergrund mit winzigen farbigen Punkten; die Kristallhöhle ist kaum erkennbar und wirkt wie ein leeres G). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 3 (28.11.2026 23:36)
Kamera näher an die Kristalle gerückt (Distanz ~18 statt ~67), Hintergrund dunkler für Kontrast, Lichtintensitäten erhöht und Kristalle etwas vergrößert – die Szene ist jetzt klar erkennbar.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 4 (05.12.2026 05:16, von Fifos KI)
Vorher verstanden: Dieser Schritt ersetzt die einzelnen Test-Kristalle durch eine Funktion `baueKristallCluster`, die unregelmäßige Kristallgruppen aus Kegeln und Oktaedern als `THREE.Group` baut, und ergänzt den Bauplan samt Platzhalterfunktionen in `PLAN.md` und `index.html`. Dabei kann schiefgehen, dass alte Variablennamen (`kristall1` bis `kristall6`) in der Animationsschleife übrig bleiben oder Kristalle unter 

`baueKristallCluster` baut jetzt vier mehrteilige Kristallgruppen aus unterschiedlich skalierten und geneigten Kegeln und Oktaedern, während `baueHoehlenWaende` und `baueFunkelPartikel` als aufgerufene Platzhalter bereitstehen. `PLAN.md` wurde um den Bauplan ergänzt und der Punkt für die Kristallformationen abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 5 (05.12.2026 05:24, von Fifos KI)
Vorher verstanden: Dieser Schritt implementiert `baueHoehlenWaende(szene)`, um die Platzhalter für Boden und Rückwand durch einen leicht gewellten Höhlenboden und mehrere verzerrte Felswände in kühlen Blaugrautönen zu ersetzen. Dabei könnte schiefgehen, dass Bodenwellen die Kristallcluster verdecken oder Felswände das Hauptlicht blockieren und alles zu dunkel machen.

In `index.html` wurden der provisorische Boden und die einzelne Rückwand entfernt und `baueHoehlenWaende(szene)` mit einem leicht verzerrten Felsboden sowie fünf schräg gestellten, verzerrten Felswand-Boxen in kühler Felsfarbe umgesetzt. In `PLAN.md` wurde der Punkt für Höhlenwände und Boden abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 6 (05.12.2026 05:31, von Fifos KI)
Vorher verstanden: Dieser Schritt implementiert `baueFunkelPartikel(szene)`, um winzige, farbig schimmernde Eis- und Mineralpartikel als `THREE.Points` in der Höhlenluft zu verteilen und in der Animationsschleife sanft funkeln zu lassen. Dabei könnten Partikel zu groß, zu dunkel oder durch fehlende Transparenz bzw. Tiefenpuffer-Schreiben als störende eckige Punkte vor den Kristallen erscheinen, weshalb `AdditiveBlen

`baueFunkelPartikel(szene)` in `index.html` mit `THREE.BufferGeometry`, Vertex-Farben und `THREE.PointsMaterial` umgesetzt sowie eine sanfte Drehung und Deckkraft-Modulation ergänzt; den Punkt in `PLAN.md` abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```
