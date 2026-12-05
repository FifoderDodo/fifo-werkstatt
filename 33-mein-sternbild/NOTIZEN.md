# Notizen zu Mein Sternbild

## Teil 1 (05.12.2026 02:13, Nachtschicht)
Vorher verstanden: In diesem ersten Schritt lege ich den Bauplan in PLAN.md an und baue eine laufende Startszene für „Mein Sternbild“ mit dunklem Nachthimmel, Wiese und einem ersten drehenden Leitstern in der Mitte. Die übrigen Funktionen aus dem Bauplan lege ich als aufgerufene Platzhalter an, damit alles ohne Fehler startet. Dabei könnte schiefgehen, dass der Stern zu dunkel oder außerhalb des Blickfelds liegt ode

Ich habe PLAN.md mit Ziel, Checkliste und Bauplan erstellt, `sternbild.js` mit `baueLeitstern` und drei Platzhaltern angelegt und `index.html` auf die neue Nachtszene umgestellt. Den Fehler gleich repariert.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 2 (05.12.2026 02:19, von Fifos KI)
Vorher verstanden: Dieser Schritt baut in `sternbild.js` die Funktion `baueSternbild(szene)`, die fünf verschieden hohe, leuchtende Sterne als klares 3D-Muster über dem Boden platziert und als Array zurückgibt, und hakt den Punkt in `PLAN.md` ab. Dabei könnten Sterne außerhalb des Kamerablickfelds landen, mit dem Leitstern zusammenstoßen oder bei fehlender Leuchtkraft im dunklen Nachthimmel kaum sichtbar sein.

Ich habe `baueSternbild(szene)` in `sternbild.js` mit fünf leuchtenden 3D-Sternen in unterschiedlichen Höhen umgesetzt und den zweiten Punkt in `PLAN.md` abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 3 (05.12.2026 02:27, von Fifos KI)
Vorher verstanden: Dieser Schritt implementiert `verbindeSterne(szene, sterne)` in `sternbild.js`, damit dünne, leuchtende Stäbe die fünf Sterne nacheinander zu einem erkennbaren Himmels-W verbinden, und hakt den Punkt in `PLAN.md` ab. Schiefgehen könnte, dass die Zylinder-Stäbe falsch ausgerichtet oder verschoben sind, wenn Mittelpunkt oder Quaternion-Drehung zwischen zwei Sternen nicht stimmen, oder dass bei zu we

Ich habe `verbindeSterne(szene, sterne)` in `sternbild.js` umgesetzt, sodass leuchtende blaue Zylinderstäbe je zwei aufeinanderfolgende Sterne verbinden, und den dritten Punkt in `PLAN.md` abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 4 (05.12.2026 02:34, von Fifos KI)
Vorher verstanden: Dieser Schritt setzt `starteFunkeln(sterne)` in `sternbild.js` um, sodass das Sternbild beim Drücken der Leertaste über eine kurze `requestAnimationFrame`-Animation größer pulsiert und heller leuchtet. Dabei könnte schiefgehen, dass mehrfaches schnelles Drücken der Leertaste parallele Animationsschleifen stapelt oder die Grundhelligkeit überschreibt, weshalb laufende Frames abgebrochen und die Aus

Ich habe `starteFunkeln(sterne)` in `sternbild.js` mit einer Leertasten-Steuerung samt Puls- und Leuchtanimation umgesetzt und den vierten Punkt in `PLAN.md` abgehakt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 5 (05.12.2026 02:41, von Fifos KI)
Vorher verstanden: Dieser Schritt behebt den scharfen weißen Streifen am unteren Bildrand, indem das Canvas als Blockelement dargestellt und der Seitenhintergrund dunkelblau-schwarz gesetzt wird, und trägt den behobenen Punkt oben in PLAN.md ein. Dabei darf die Vollbild-Darstellung mit `overflow: hidden` und die laufende Three.js-Szene nicht beeinträchtigt werden.

Ich habe in `index.html` `canvas{display:block}` sowie den dunklen Hintergrund `#020308` für `html,body` ergänzt, damit am unteren Bildrand kein weißer Streifen mehr erscheint, und den behobenen Punkt in `PLAN.md` eingetragen; damit ist das Projekt fertig.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 6 (05.12.2026 02:48, von Fifos KI)
Vorher verstanden: Ich entferne den ungenutzten Import und die leere Funktion `schritt` aus `sternbild.js`, da das Sternbild nun über die `starteFunkeln`-Logik und die `los`-Schleife in `index.html` perfekt gesteuert wird. Da alle Punkte erledigt sind, wird das Projekt hiermit als funktionsfähige Version 1.0 abgeschlossen.

Die unbenutzte Funktion `schritt` in `sternbild.js` wurde entfernt, um den Code sauber zu halten. Das Projekt „Mein Sternbild“ ist somit fertiggestellt und einsatzbereit.

```
Die Szene läuft und ist gut zu erkennen.
```
