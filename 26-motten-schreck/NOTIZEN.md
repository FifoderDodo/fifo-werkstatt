# Notizen zu Motten-Schreck

## Teil 1 (03.12.2026 10:36)
Ich erstelle den Projektplan PLAN.md und baue die erste Kollisionsabfrage ein: Hindernisse zum Spielzustand hinzufügen und Bewegung durch kollision() aus baukasten.js blockieren.

Auf dem Bild: Auf dem Bild ist kaum etwas zu erkennen (Ein dunkelblauer Bildschirm mit drei braunen Rechtecken und einem kleinen gelben Quadrat in der Mitte; wirkt minimalistisch oder wie ein fehlerhaftes Spielszena). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.

```
OK: 10.0 s gespielt, 3000 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 2 (03.12.2026 10:47)
Ich füge dem Spielzustand ein Array für mehrere KI-Motten hinzu, initialisiere sie mit zufälligen Positionen und lasse sie in update() zufällig umherschwirren mit Kollisionsprüfung gegen Hindernisse. In zeichnen() werden sie als kleine gelbe Quadrate gerendert.

```
OK: 10.0 s gespielt, 7800 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 3 (03.12.2026 10:49)
Ich füge dem Update-Loop einen Windstoß hinzu: Wenn Leertaste gedrückt ist, werden Motten im Umkreis von 80 Pixeln vom Spieler weggeschoben. Die Motten erhalten einen Richtungsvektor weg vom Spieler und einen kurzen Timer, damit sie nicht sofort wieder umherirren.

Auf dem Bild: Das Bild ist überstrahlt (Man erkennt ein dunkles Spielbrett mit braunen Rechtecken und kleinen gelben Punkten, aber die untere Bildhälfte ist komplett weiß und leer. Das Spiel wirkt abg). Lichtstärken, Exposure, Emissive und Bloom deutlich senken, bis Formen und Farben zu sehen sind.

```
OK: 10.0 s gespielt, 7800 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 4 (03.12.2026 10:59)
Ich füge ein Punktesystem hinzu: Motten, die durch Windstoß an den Bildschirmrand gedrückt werden, gelten als verscheucht. Sie werden entfernt, der Punktestand steigt, und neue Motten spawnen an zufälligen Positionen. Der Zähler wird oben links per textMittig angezeigt.

Auf dem Bild: Auf dem Bild ist kaum etwas zu erkennen (Dunkler Spielbildschirm mit Punktestand 'Punkte: 0', verstreuten kleinen Quadraten, braunen Rechtecken und einem gelben Quadrat in der Mitte.). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.

```
OK: 10.0 s gespielt, 8400 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 5 (03.12.2026 11:09)
Ich füge ein Web Audio-basiertes Klick-Geräusch hinzu, das ertönt, wenn der Spieler gegen ein Hindernis stößt. Der AudioContext wird bei erster Interaktion (Tastendruck) initialisiert. Den Fehler gleich repariert.

```
OK: 10.0 s gespielt, 8400 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 6 (05.12.2026 03:48, von Fifos KI)
Vorher verstanden: Dieser Schritt gibt „Motten-Schreck“ eine klar erkennbare Relaisschrank-Optik mit Relais-Details, flatternden Mottenflügeln, sichtbarem Windstoß-Ring samt kurzem Bildschirm-Wackeln sowie einer Spielfeldbegrenzung für den Spieler und behebt die leicht verschobene Spawn-Kollisionsprüfung. Dabei könnte eine zu starke Wackel-Verschiebung den Rand abschneiden oder ein fehlerhafter Zeichenbefehl die Sch

Ein neuer Planpunkt für Optik, Spielfeldrand und Windstoß-Feedback wurde ergänzt und umgesetzt; Schrankrahmen, Relaiskästen, Mottenflügel, Windring und leichtes Bildschirm-Wackeln machen das Spielgeschehen jetzt klar lesbar.

```
OK: 10.0 s gespielt, 25753 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 7 (05.12.2026 03:55, von Fifos KI)
Vorher verstanden: Dieser Schritt behebt den großen weißen Leerraum unter dem Spielfeld, indem der Canvas-Bereich in `index.html` per CSS auf einem dunklen Hintergrund mittig im Fenster ausgerichtet wird, und ergänzt dafür einen neuen Planpunkt in `PLAN.md`. Dabei könnte schiefgehen, dass die Canvas-Größe durch CSS verzerrt wird oder die `ALT`-Zeilen nicht exakt übereinstimmen.

Das Spielfeld ist jetzt mit Flexbox mittig auf einem dunklen Hintergrund ausgerichtet, sodass unter dem Relaisschrank kein leerer weißer Bereich mehr entsteht. Der passende Punkt wurde oben in `PLAN.md` ergänzt und abgehakt.

```
OK: 10.0 s gespielt, 25753 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```

## Teil 8 (05.12.2026 04:03, von Fifos KI)
Vorher verstanden: Da das Projekt laut Plan fertiggestellt ist und keine Fehler vorliegen, entferne ich den toten Code (die ungenutzte Variable mTest innerhalb der update-Funktion) und bereinige die Struktur. Es kann nichts schiefgehen, da die Logik der Mottenbewegung bereits stabil implementiert ist.

Der mehrfache Definition von mTest in der update-Funktion wurde bereinigt und der Code auf Sauberkeit geprüft; Projekt ist somit abgeschlossen. Den Fehler gleich repariert.

```
OK: 10.0 s gespielt, 25753 Zeichenbefehle, 30 Tasten gedrückt, kein Absturz.
```
