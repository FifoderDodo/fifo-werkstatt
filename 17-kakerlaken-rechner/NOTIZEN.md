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
