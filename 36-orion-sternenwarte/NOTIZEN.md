# Notizen zu Orion-Sternenwarte

## Teil 1 (05.12.2026 20:05)
Vorher verstanden: Wir setzen das Fundament der Orion-Sternenwarte auf, indem wir PLAN.md definieren und mit dem Kernsternbild Orion die ersten 3D-Sterne am Nachthimmel platzieren. Es könnte schiefgehen, dass der Himmel zu hell für Sterne ist oder Positionen außerhalb des Sichtfelds der Standardkamera liegen.

PLAN.md angelegt, sterne.js mit der Funktion erstelleOrion und Platzhaltern für Linien und Kuppel erstellt und in index.html eingebunden.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 2 (05.12.2026 20:12)
Vorher verstanden: Dieser Schritt baut ein Fundament für die Beobachtung, indem er eine kreisförmige Plattform und eine angedeutete Kuppelstruktur erstellt. Dabei muss die Plattform groß genug sein, damit die Kamera stabil darauf steht, ohne die Sicht auf die Orion-Sterne zu verdecken.

Ich habe die Funktion erstelleKuppel mit einer Zylinder-Plattform, einer Brüstung und einer dezenten Gitterkuppel gefüllt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 3 (05.12.2026 20:17)
Vorher verstanden: Ich werde die Verbindungslinien zwischen den Hauptsternen des Orion zeichnen, um die Figur des Himmelsjägers sichtbar zu machen, wobei ich darauf achten muss, die Linien-Geometrien exakt zwischen den Positionen der Stern-Meshes zu spannen.

Ich habe die Funktion `erstelleLinien` in `sterne.js` implementiert, die nun eine Liste von Sternenpaaren abarbeitet und diese mit feinen, halbtransparenten Linien verbindet.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 4 (05.12.2026 20:23)
Vorher verstanden: Der Fokus-Schritt fügt Interaktivität hinzu, indem er mit einem Raycaster prüft, welcher Stern unter der Maus liegt, und dessen Namen in einem UI-Element anzeigt. Da Sterne im 3D-Raum klein sind, muss die Abfrage präzise sein und auch die Halos berücksichtigen.

Ich habe ein Info-Overlay in `index.html` eingebaut, die Mausbewegung registriert und in `sterne.js` die Funktion `checkeFokus` implementiert, die den Raycaster steuert. Der Platzhalter in `erstelleKuppel` wurde entfernt.

```
Die Szene läuft und ist gut zu erkennen.
```
