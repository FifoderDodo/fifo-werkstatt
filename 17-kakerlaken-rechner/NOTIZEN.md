# Notizen zu Kakerlaken_Rechner

## Teil 1 (29.11.2026 09:33)
Lege PLAN.md mit Ziel und ersten Schritten an, dann erweitere main.py um einen virtuellen Besen als erstes Item im Inventar.

```
Wie heißt du? (z. B. Fifo): Hallo 5! Dein Abenteuer gegen das Krabbeln beginnt.
5 hebt einen Holzbesen auf!
Inventar:
  1. Holzbesen (Haltbarkeit: 10)

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 2 (29.11.2026 09:39)
Ich füge eine zufällige Kakerlaken-Begegnung hinzu, bei der der Spieler mit dem Besen fegen kann. Die Begegnung nutzt die bestehende fegen()-Methode des Besens und kostet Ausdauer. Den Fehler gleich repariert.

```
Wie heißt du? (z. B. Fifo): Hallo 5! Dein Abenteuer gegen das Krabbeln beginnt.
5 hebt einen Holzbesen auf!
Inventar:
  1. Holzbesen (Haltbarkeit: 10)

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 3 (29.11.2026 09:45)
Ich füge eine Schleife für mehrere Kakerlaken-Begegnungen in main() ein und einen Zähler für vertriebene Kakerlaken beim Spieler. Die Funktion kakerlake_begegnen gibt nun zurück, ob die Kakerlake vertrieben wurde, damit die Schleife den Zähler erhöhen kann.

```
 Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 9), Ausdauer: 4
Kakerlaken vertrieben: 1/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 4
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 8), Ausdauer: 3
Kakerlaken vertrieben: 2/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 3
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 7), Ausdauer: 2
Kakerlaken vertrieben: 3/3

🎉 Du hast 3 Kakerlaken vertrieben! Nächster Schritt: Münzen sammeln.

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 4 (29.11.2026 09:51)
Ich füge die Münz-Sammlung hinzu: bei jeder vertriebenen Kakerlake erhöht sich der Münz-Zähler, und die Gewinnmeldung zeigt die 3 Münzen an. PLAN.md wird entsprechend aktualisiert.

```
zbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 9), Ausdauer: 4
Kakerlaken vertrieben: 1/3 | Münzen: 1/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 4
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 8), Ausdauer: 3
Kakerlaken vertrieben: 2/3 | Münzen: 2/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 3
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 7), Ausdauer: 2
Kakerlaken vertrieben: 3/3 | Münzen: 3/3

🎉 Du hast 3 Kakerlaken vertrieben und 3 Münzen gesammelt! Ziel erreicht.

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 5 (29.11.2026 10:49)
Die Spielende-Logik ist in main.py bereits implementiert (Gewinn bei 3 vertriebenen Kakerlaken/Münzen, Game Over bei 0 Ausdauer). Ich hakte den Punkt in PLAN.md als erledigt ab.

```
zbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 9), Ausdauer: 4
Kakerlaken vertrieben: 1/3 | Münzen: 1/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 4
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 8), Ausdauer: 3
Kakerlaken vertrieben: 2/3 | Münzen: 2/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 3
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 7), Ausdauer: 2
Kakerlaken vertrieben: 3/3 | Münzen: 3/3

🎉 Du hast 3 Kakerlaken vertrieben und 3 Münzen gesammelt! Ziel erreicht.

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 6 (29.11.2026 10:55)
Ich implementiere die Highscore-Speicherung für den besten Durchlauf (wenigste Feger). Dazu füge ich Funktionen zum Laden und Speichern des Highscores aus/in einer Datei hinzu, tracke die Anzahl der Feger während des Spiels und vergleiche beim Gewinn mit dem bestehenden Highscore.

```
e entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 9), Ausdauer: 4
Kakerlaken vertrieben: 1/3 | Münzen: 1/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 4
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 8), Ausdauer: 3
Kakerlaken vertrieben: 2/3 | Münzen: 2/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 3
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 7), Ausdauer: 2
Kakerlaken vertrieben: 3/3 | Münzen: 3/3

🏆 Noch kein Highscore vorhanden.

🎉 Du hast 3 Kakerlaken vertrieben und 3 Münzen gesammelt! Ziel erreicht.
Du hast dafür 3 Feger gebraucht.
🎊 Neuer Highscore! 3 Feger (bisher: keiner)

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
```

## Teil 7 (03.12.2026 22:29)
Vorher verstanden: Alle 6 Plan-Punkte sind erledigt und das Programm läuft fehlerfrei. Jetzt Tests für alle Funktionen in tests.py schreiben, damit der Schritt als abgeschlossen gilt.

Erstelle tests.py mit Assert-Tests für Highscore-Funktionen, Besen, Kakerlake, Spieler und Begegnungslogik. Kein neuer Plan-Punkt nötig.

```
e entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Unentschlossenheit... Die Kakerlake entkommt...

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 5
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 9), Ausdauer: 4
Kakerlaken vertrieben: 1/3 | Münzen: 1/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 4
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 8), Ausdauer: 3
Kakerlaken vertrieben: 2/3 | Münzen: 2/3

🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!
Eine Kakerlake.
Dein Holzbesen liegt bereit. Ausdauer: 3
Was tust du? (fegen/fliehen) (z. B. fegen): Schwupp! Du fegst die Kakerlake weg. Besen: Holzbesen (Haltbarkeit: 7), Ausdauer: 2
Kakerlaken vertrieben: 3/3 | Münzen: 3/3

🏆 Noch kein Highscore vorhanden.

🎉 Du hast 3 Kakerlaken vertrieben und 3 Münzen gesammelt! Ziel erreicht.
Du hast dafür 3 Feger gebraucht.
🎊 Neuer Highscore! 3 Feger (bisher: keiner)

Drücke Enter, um fortzufahren...
Bis zum nächsten Schritt, tapferer Feger!
tests.py: alle asserts bestanden.
```
