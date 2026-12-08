# Notizen zu 5: Ein interaktives 3D-Modell des Nachthimmels für den Browser

## Teil 1 (09.12.2026 00:19, von Fifos KI)
Vorher verstanden: Ich lege zuerst PLAN.md für das Nachthimmel-Projekt an und baue als ersten Schritt die Funktion baueNachthimmel in himmel.js samt Einstieg in index.html, während spätere Funktionen als Platzhalter laufen. Dabei kann schiefgehen, dass Sterne hinter dem Horizont verschwinden oder Platzhalter in der Schleife die Konsole fluten.

PLAN.md mit 4-Schritte-Bauplan angelegt, baueNachthimmel mit 500 verteilten Sternen und Mond in himmel.js umgesetzt und über index.html mit buehne.js verbunden.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 2 (09.12.2026 00:41, von Fifos KI)
Vorher verstanden: Implementiere die Funktion `baueSternbild` in himmel.js, um das Sternbild "Der große Dodo" aus leuchtenden Sternpunkten und Verbindungslinien zu zeichnen, sodass die Figur eines Dodos am Nachthimmel erkennbar wird. Dabei muss die Funktion eine THREE.Group zurückgeben, die in die Szene eingefügt wird, und die Platzhalter-Funktion in index.html soll weiterhin funktionieren.

Die Funktion `baueSternbild` in himmel.js wurde durch eine echte Implementierung ersetzt, die 9 Sterne in Form eines Dodos platziert und diese mit leuchtenden Linien verbindet. Die Funktion gibt die Sternbild-Gruppe zurück, damit sie später beim Wechseln entfernt werden kann.

```
Die Szene läuft und ist gut zu erkennen.
```
