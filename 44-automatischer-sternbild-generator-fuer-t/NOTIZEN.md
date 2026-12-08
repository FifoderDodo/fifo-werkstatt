# Notizen zu Automatischer Sternbild-Generator für Three.js, der Eingabekonstellationen in 3D

## Teil 1 (08.12.2026 06:42, von Fifos KI)
Vorher verstanden: Ich erstelle zuerst PLAN.md mit Ziel und 3-6 kleinen Schritten plus Bauplan, dann setze ich den ersten Schritt um: ein Modul mit Sternbild-Daten (z. B. Orion) und eine einfache Anzeige als leuchtende Punkte in der 3D-Szene. Risiko: Inkonsistente Variablennamen oder falsche Import-Pfade brechen das Modul-System.

PLAN.md angelegt, sterne.js (Datensatz) und sternbild.js (Renderer mit Platzhaltern) erstellt, index.html auf das neue Modul umgestellt, erster Punkt abgehakt. Den Fehler gleich repariert.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 2 (08.12.2026 07:04, von Fifos KI)
Vorher verstanden: Zuerst behebe ich den weißen Bereich am unteren Bildrand in index.html, indem html, body und canvas sauber auf Vollbild mit dunklem Hintergrund gesetzt werden, und ergänze in sternbild.js die Tooltip-Vorbereitung an den Stern-Meshes und der Gruppe, bevor der zweite Planpunkt in PLAN.md abgehakt wird. Dabei könnte schiefgehen, dass die CSS-Änderung den Canvas nicht bündig streckt oder ein Tippfehle

In index.html habe ich html/body und canvas auf Vollbild mit Nachthimmel-Hintergrund gesetzt, um den weißen Rand unten zu entfernen, und in sternbild.js die Tooltip-Metadaten (farbe, verbindungen) in userData ergänzt sowie Punkt 2 in PLAN.md abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```
