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

## Teil 3 (01.01.2027 23:54)
Vorher verstanden: Dieser Schritt soll die Sternbild-Sterne als leuchtende Punkte mit Glow-Effekt zeichnen und bei Hover die Verbindungslinien des jeweiligen Sternbilds anzeigen. Dabei muss die Hover-Erkennung auf Canvas-Koordinaten mit Offset-Umrechnung funktionieren und die Sterngröße aus der Magnitude (mag) abgeleitet werden.

sternbilderZeichnen() vollständig implementiert: Sterne als leuchtende Punkte mit radialem Gradient-Glow, Hover-Erkennung per Distanzprüfung, Verbindungslinien nur beim aktiven Sternbild bei Hover. handleKlick bleibt Platzhalter.

```
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
kommt noch: handleKlick 200 200
OK: 10.0 s gespielt, 656400 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 4 (02.01.2027 00:35, von Fifos KI)
Vorher verstanden: Der Schritt soll die Klick-Interaktion implementieren: Beim Klick auf einen Stern wird dessen Name angezeigt (die Pfeiltasten-Verschiebung funktioniert bereits). Risiko: Die Klick-Erkennung muss den aktuellen Offset berücksichtigen und robust gegen Fehlklicks sein.

handleKlick implementiert mit Distanzprüfung aller Sterne aller Sternbilder unter Berücksichtigung von Z.offsetX/Y; getroffener Stern zeigt Namen im Info-Div für 3 Sekunden.

```
OK: 10.0 s gespielt, 656989 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 5 (02.01.2027 01:03, von Fifos KI)
Vorher verstanden: Dieser Schritt passt die Canvas-Größe dynamisch an das gesamte Browserfenster an, ergänzt einen stimmungsvollen Dämmerungs-Farbverlauf mit Horizontschimmer sowie eine übersichtliche Sternbild-Legende und verfeinert die Sterne zu scharfen Lichtpunkten mit dezenten Beugungsspikes. Dabei muss die Skalierung der Sternkoordinaten bei Hover, Klick und Zeichnen exakt übereinstimmen, damit Treffererkennun

Responsive Canvas-Größe (`groesseAnpassen` und `kartenSkala`), mehrstufiger Dämmerungs-Farbverlauf mit Horizontschimmer, feinere Stern-Darstellung mit weißem Kern und Beugungsspikes sowie die Legende oben rechts in `index.html` umgesetzt und den Punkt in `PLAN.md` abgehakt. Den Fehler gleich repariert.

```
OK: 10.0 s gespielt, 656989 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 6 (02.01.2027 01:51, von Fifos KI)
Vorher verstanden: Der letzte Plan-Punkt "Feinschliff: Dämmerungs-Farbverlauf, Legende, responsive Canvas-Größe" muss umgesetzt werden. Der aktuelle Code hat feste 400x400 Canvas-Größe, einfachen 3-Stop-Gradienten, keine Legende und die Sterne wirken unscharf (Note 4/10). Ich muss responsive Resize mit Device-Pixel-Ratio, mehrstufigen Dämmerungsverlauf mit Horizontschimmer, Legende oben rechts und schärfere Sterne m

Responsive Canvas-Größe mit groesseAnpassen(), Device-Pixel-Ratio, Neuverteilung der Hintergrundsterne bei Resize; mehrstufiger Dämmerungs-Hintergrundverlauf mit Horizontglühen; Legende oben rechts mit Sternbild-Namen und Farben; Sterne mit weißem Kern, radialem Glow und 4 Beugungsspikes statt unscharfer Klumpen; PLAN.md abgehakt.

```
OK: 10.0 s gespielt, 1580400 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 7 (02.01.2027 02:23, von Fifos KI)
Vorher verstanden: Die Sternenkarte läuft stabil, aber die Sterne wirken zu groß und klumpig (Note 6/10), die Legende verdeckt Sichtfeld, und baukasten.js-Funktionen (wackelnUpdate, mitWackeln) werden nicht genutzt. Ziel: Sterne feinpunktiger und realistischer rendern, Legende unaufdringlicher gestalten, dezente Atmosphäre hinzufügen – ohne Helligkeit nur zu erhöhen.

Sternradien halbiert, Glow-Radius reduziert, Twinkling-Frequenz erhöht für feineres Flimmern; Legende halbtransparent mit Blur-Hintergrund, kleiner, weiter rechts; Vignette-Randabdunklung für Tiefe; toter Code (wackeln-Imports) nicht vorhanden, baukasten.js unberührt.

```
OK: 10.0 s gespielt, 2286600 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```
