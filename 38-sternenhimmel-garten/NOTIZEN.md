# Notizen zu Sternenhimmel-Garten

## Teil 1 (06.12.2026 16:35)
Vorher verstanden: Wir wollen das Projekt Sternenhimmel-Garten mit einem klaren Plan starten und als Erstes die frostige Nachtbeleuchtung samt Nebel einrichten. Dabei kann schiefgehen, dass der Nebel zu dicht ist oder die Beleuchtung fehlt, wodurch die Szene völlig schwarz und unsichtbar bliebe.

PLAN.md mit Projektziel und Bauplan angelegt, richteHimmel in garten.js implementiert und Platzhalter für die nächsten Schritte vorbereitet.

```
Auf dem Bild ist kaum etwas zu erkennen (Das Bild zeigt keine erkennbaren Inhalte einer 3D-Szene. Es ist lediglich ein minimalistisches Design aus einer dunkelblauen Fläche im oberen Bereich und einer ). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 2 (06.12.2026 16:45)
Vorher verstanden: In diesem Schritt passe ich richteHimmel an, damit Kamera, Mondlicht und Frostnebel eine klare räumliche Nachtstimmung erzeugen und nicht wie eine zweigeteilte Farbfläche wirken; schiefgehen könnte, dass zu dichter Nebel die Geometrie wieder verschluckt oder die Kamera am Boden vorbeischaut.

Kamera-Blickwinkel zentriert, weiches Mondlicht verstärkt und linearen Frostnebel eingerichtet.

```
Auf dem Bild ist kaum etwas zu erkennen (Das Bild zeigt einen großflächigen, dunklen Gradienten von Nachtblau zu einem etwas helleren Blau am unteren Rand. Es sind keine Details, Objekte oder Strukture). Mach es sichtbar: Kamera weiter weg und auf die Mitte gerichtet, mehr Licht, hellerer Hintergrund, kräftige Farben.
```

## Teil 3 (06.12.2026 16:55)
Vorher verstanden: Ich richte das frostige Ambiente ein und behebe das Sichtbarkeitsproblem, indem ich die Nebelreichweite erhöhe, da die Kamera bisher außerhalb des sichtbaren Bereichs stand. Dabei achte ich auf hellere, kräftigere Farben und eine größere Distanz für den Überblick.

Nebelreichweite (Fog) deutlich erhöht, Lichtintensität verstärkt und Kamera-Position für bessere Übersicht angepasst.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 4 (06.12.2026 19:09)
Vorher verstanden: In diesem Schritt erstelle ich eine dicke, schimmernde Eisplatte statt einer dünnen Fläche, damit der Boden Substanz hat und das „schwebende Raute“-Problem gelöst wird. Dabei muss das Material so eingestellt werden, dass es das Mondlicht reflektiert und frostig glänzt.

Ich habe die flache Plane durch eine Zylinder-Geometrie mit Tiefe ersetzt und das Material mit Metallkraft und Glanz für den Eisschimmer verfeinert.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 5 (06.12.2026 19:19)
Vorher verstanden: Ich werde schwebende, facettierte Kristalle erzeugen und im Raum verteilen, wobei ich ein leuchtendes Material nutze, damit sie wie glitzernde Sterne im Garten wirken; eine Herausforderung ist die Speicherung für die spätere Animation.

Ich habe die Funktion `streueKristalle` implementiert, die Oktaeder-Formen aus Kugeln erzeugt und in einer Liste für die spätere Animation speichert, sowie den Eisschimmer des Bodens verstärkt.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 6 (06.12.2026 19:29)
Vorher verstanden: Ich hauche den Eiskristallen Leben ein, indem ich ihre Leuchtkraft und Skalierung über eine Sinuskurve animiere, wobei individuelle Startphasen für ein natürliches Funkeln sorgen.

Die Animation nutzt nun die in `userData` hinterlegten Werte, um jeden Kristall rhythmisch pulsieren zu lassen, während der Plan finalisiert wurde.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 7 (06.12.2026 19:36)
Vorher verstanden: Der Szene fehlt ein optischer Mittelpunkt, um das Thema „Sternenhimmel-Garten“ abzurunden; ein zentraler Polar-Kristall sorgt für Orientierung und wertet die Ästhetik auf. Da dies der letzte Schritt ist, wird die Szene damit finalisiert und poliert.

Ein leuchtender Polar-Kristall wurde als zentrales Element hinzugefügt, der Plan wurde aktualisiert und das Projekt ist nun fertig.

```
Die Szene läuft und ist gut zu erkennen.
```
