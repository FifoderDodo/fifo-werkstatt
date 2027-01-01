# Notizen zu Sternen-Wandkarte

## Teil 1 (01.01.2027 20:55)
Vorher verstanden: Ich erstelle die Grundstruktur für die Sternen-Wandkarte: PLAN.md mit Ziel und Checklisten, dann index.html mit Canvas-Setup, Sternen-Hintergrund und grundlegender Spielschleife (Zustand, update, zeichnen). Risiko: Zu viele Details auf einmal – ich halte mich strikt an Schritt 1 (nur Grundgerüst, noch keine Sternbilder).

PLAN.md angelegt mit Ziel und 5 Schritten; index.html komplett ersetzt durch Canvas-Grundgerüst mit Sternenhimmel-Hintergrund, Zustandsobjekt, update/zeichnen-Trennung und requestAnimationFrame-Schleife. Erster Punkt abgehakt.

```
kommt noch: sternbilderLaden
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
OK: 10.0 s gespielt, 541800 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 2 (01.01.2027 23:10)
Vorher verstanden: Dieser Schritt ersetzt den Platzhalter in init() durch echte Wintersternbild-Daten (Orion, Großer Wagen, Kassiopeia, Stier, Zwillinge) als Arrays mit Sternen (Name, x, y, Helligkeit mag, Farbe) und Verbindungslinien. Dabei muss ich die Koordinaten so wählen, dass sie im 400x400 Canvas gut sichtbar sind und das Offset-System (Verschiebung per Pfeiltasten) korrekt damit funktioniert.

Sternbild-Daten in init() eingefügt: 5 Wintersternbilder mit Sternen (Name, x, y, mag, Farbe) und Linien-Indizes. Platzhalter-Log entfernt. Daten sind relativ zum Canvas-Zentrum (200,200) angelegt, damit sie bei Offset 0 sichtbar sind.

```
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
OK: 10.0 s gespielt, 541800 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```
