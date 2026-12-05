# Notizen zu Das Sternenbuch der Vergessenen

## Teil 1 (05.12.2026 10:51)
Vorher verstanden: In diesem ersten Schritt erstelle ich den Entwicklungsplan PLAN.md sowie die Logik zum Generieren und Verteilen der 47 Schrott-Fragmente in der 3D-Szene. Fehlerquelle könnte eine falsche Modul-Verknüpfung oder fehlende Platzhalter für spätere Logikschritte sein.

Ich habe PLAN.md angelegt, die Schrott-Generierung in schrott.js implementiert und Platzhalter für das Einsammeln und Erzeugen von Sternen vorbereitet. index.html wurde angepasst, um die schwebenden Schrottteile in einem nächtlichen Ambiente darzustellen.

```
Auf dem Bild ist kaum etwas zu erkennen (Ein sehr dunkles Bild mit einer großen, matten grünlichen Polygonfläche; es sind keine konkreten Objekte wie ein Sternenbuch oder Sterne erkennbar.). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 2 (05.12.2026 11:53)
Vorher verstanden: In diesem Schritt werden die 47 Schrott-Fragmente im 3D-Raum schwebend verteilt und visuell deutlich sichtbar gemacht. Um das zuvor zu dunkle und unklare Bild zu korrigieren, richten wir die Kamera gezielt aus, verstärken das Licht, nutzen kräftige Farben mit Eigenleuchten und haken den ersten Punkt im Plan ab.

Licht- und Kamerapositionen in index.html verbessert, Schrottmaterialien in schrott.js vergrößert und schimmernd gestaltet sowie PLAN.md aktualisiert.

```
Auf dem Bild ist kaum etwas zu erkennen (Man sieht nur einfache Farbflächen in Blau, Grau-Grün und Schwarz ohne erkennbare Objekte oder Details. Es wirkt wie ein fehlerhafter Render oder leere Platzhal). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 3 (05.12.2026 12:03)
Vorher verstanden: In diesem Schritt werden 47 schimmernde Schrott-Fragmente im 3D-Raum verteilt und schwebend platziert sowie der Darstellungsfehler behoben. Wenn Kamera, Ausleuchtung oder Objektgrößen unpassend gewählt sind, wirken die Fragmente im Render unscheinbar oder verschwinden im Hintergrund.

Lichtintensität und Hintergrundkontrast wurden verstärkt, die Fragmente vergrößert sowie in einem breiteren Radius schwebend über dem Boden angeordnet.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 4 (05.12.2026 12:09)
Vorher verstanden: In diesem Schritt implementieren wir das Einsammeln der Schrott-Fragmente per Raycasting, sodass sie beim Anklicken aus der 3D-Szene entfernt werden. Schiefgehen könnte, dass Mauskoordinaten falsch normiert werden oder Versuche unternommen werden, gelöschte Objekte weiter zu animieren.

`sammleSchrott` in `schrott.js` wurde ausgebaut und entfernt das gewählte Objekt aus Szene und Liste. In `index.html` registriert ein Raycaster Klicks auf die Schrott-Fragmente. Den Fehler gleich repariert.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 5 (05.12.2026 12:16)
Vorher verstanden: In diesem Schritt wird die Funktion `erzeugeStern` ausgebaut, die beim Einsammeln eines Schrott-Fragments einen leuchtenden Stern hoch oben am Nachthimmel platziert. Dabei könnte schiefgehen, dass ohne ein übergebenes Positions-Objekt ein Fehler entsteht oder die Sterne zu tief geraten und im Boden versinken.

Ich habe `erzeugeStern` in `sternbild.js` implementiert, sodass gesammelte Fragmente als leuchtende Oktaeder mit Punktlicht an den Himmel aufsteigen, und den Punkt in `PLAN.md` abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 6 (05.12.2026 13:00)
Vorher verstanden: In diesem Schritt füge ich eine UI-Anzeige hinzu, die den Fortschritt beim Einsammeln der 47 Schrott-Fragmente anzeigt. Schiefgehen könnte, dass das Overlay die Klicks blockiert oder die Aktualisierung des Zählers nach dem Einsammeln verpasst wird.

Ich habe ein HTML-UI-Element zur Anzeige der verarbeiteten Fragmente eingebunden, das bei jedem Einsammeln hochzählt, und den Punkt in PLAN.md abgehakt. Den Fehler gleich repariert.

```
Die Szene läuft und ist gut zu erkennen.
```
