# Notizen zu Faden-Besen

## Teil 1 (18.11.2026 14:25)
main.py enthält jetzt den ersten lauffähigen Faden-Besen: Er entfernt exakte Dubletten aus einer kleinen Beispielliste und behält die ursprüngliche Reihenfolge. Die Ausgabe zeigt die aufgeräumten Fäden und die Zahl der entfernten Doppelgänger.

```
Faden-Besen: Der erste kleine Besenstrich!

Ordentlich ausgelegte Gedankenfäden:
1. Blauer Ideenfaden
2. Knoten aus Wollstaub
3. Leise Flügelfeder
4. Kleiner Korkenknoten

2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
```

## Teil 2 (18.11.2026 14:32)
Die neue try/except-Routine überspringt leere Faden-Einträge und zählt sie, ohne den Besenlauf abzubrechen. Die Dublettenzählung bleibt korrekt, und ein leerer Beispieleintrag zeigt die Fehlerbehandlung.

```
Faden-Besen: Der zweite kleine Besenstrich!

Ordentlich ausgelegte Gedankenfäden:
1. Blauer Ideenfaden
2. Knoten aus Wollstaub
3. Leise Flügelfeder
4. Kleiner Korkenknoten

2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!
```

## Teil 3 (18.11.2026 23:46, Nachtschicht)
Interaktiven Modus hinzugefügt: Der Zuschauer kann nun zwischen Demo, eigenen Fäden oder beidem wählen. Eingaben werden per input() gesammelt, EOFError wird freundlich abgefangen. Die Kernlogik bleibt unverändert.

```
Faden-Besen: Der dritte kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): 
Keine Fäden da. Der Besen streckt die Flügel und schläft weiter.
```

## Teil 4 (19.11.2026 00:18, Nachtschicht)
Menü-Eingabe validiert jetzt in einer Schleife (kein leeres Programm bei Tippfehlern). Duplikaterkennung in entferne_doppelte() ist jetzt case-insensitive und trimmt Whitespace, behält aber das Original des ersten Vorkommens. Demodaten um Varianten ergänzt.

```
Faden-Besen: Der vierte kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Kein Eingang mehr – der Besen ruht sich aus.

Ordentlich ausgelegte Gedankenfäden:
1. Blauer Ideenfaden
2. Knoten aus Wollstaub
3. Leise Flügelfeder
4. Kleiner Korkenknoten
5. Fifo
6. 7
7. nein
8. 1
9. Dodo
10. 10
11. 2
12. j
13. 4
14. n
15. 8
16. hallo
17. 6
18. q
19. 9
20. 0
21. ende

2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!
```

## Teil 5 (19.11.2026 00:40, Nachtschicht)
Die Funktion entferne_doppelte gibt nun auch die Liste der entfernten Duplikate (Originale) zurück. Main gibt diese übersichtlich aus, damit der Zuschauer sieht, was weggekehrt wurde. Keine Fehler repariert, nur ein kleiner transparenter Schritt Richtung Ziel.

```
Faden-Besen: Der fünfte kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Kein Eingang mehr – der Besen ruht sich aus.

Ordentlich ausgelegte Gedankenfäden:
1. Blauer Ideenfaden
2. Knoten aus Wollstaub
3. Leise Flügelfeder
4. Kleiner Korkenknoten
5. Fifo
6. 7
7. nein
8. 1
9. Dodo
10. 10
11. 2
12. j
13. 4
14. n
15. 8
16. hallo
17. 6
18. q
19. 9
20. 0
21. ende

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!
```

## Teil 6 (19.11.2026 00:59, Nachtschicht)
Fehler repariert: Menü-Schleife ignoriert jetzt leere Eingaben (Enter) ohne Fehlermeldung zu spammen und bricht nach 20 Versuchen freundlich ab. Kleiner Schritt: Bilanz-Ausgabe (Gesamt vor/nach) hinzugefügt für mehr Übersicht.

```
Faden-Besen: Der sechste kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Kein Eingang mehr – der Besen ruht sich aus.

Ordentlich ausgelegte Gedankenfäden:
1. Blauer Ideenfaden
2. Knoten aus Wollstaub
3. Leise Flügelfeder
4. Kleiner Korkenknoten
5. Fifo
6. 7
7. nein
8. 1
9. Dodo
10. 10
11. 2
12. j
13. 4
14. n
15. 8
16. hallo
17. 6
18. q
19. 9
20. 0
21. ende

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!
```

## Teil 7 (19.11.2026 01:21, Nachtschicht)
Demo-Daten in eigene Funktion ausgelagert (lade_demo_gedanken). Die bereinigte Liste wird nun alphabetisch (case-insensitive) sortiert ausgegeben für mehr Ordnung. Keine Fehlerbehandlung nötig, Programm lief stabil. Den Absturz gleich repariert.

```
Faden-Besen: Der siebte kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Kein Eingang mehr – der Besen ruht sich aus.

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!
```

## Teil 8 (19.11.2026 01:45, Nachtschicht)
Eingabe-Schleife in frage_wahl() zählt jetzt alle 20 Versuche (auch leere), verhindert Endlosschleife bei leerer Pipe. Neue Funktion speichere_aufgeraeumt() schreibt die bereinigte Liste nach 'aufgeraeumt.txt' in den Ordner. Den Absturz gleich repariert.

```
Faden-Besen: Der achte kleine Besenstrich!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2 oder 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Kein Eingang mehr – der Besen ruht sich aus.

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.
```

## Teil 9 (19.11.2026 08:31)
Haupt-Schleife in main() eingebaut: Das Programm läuft jetzt in Runden (Runde 1, 2, ...), fragt nach jeder Bereinigung per frage_weiter() ob es weitergeht. Globaler Versuchszähler (MAX_VERSUCHE=20) gilt nun für die gesamte Sitzung über alle Prompts hinweg. Hilfsfunktion _sichere_eingabe() bündelt Input-Logik, EOF- und Limit-Behandlung. Ausgabe-Logik in _bereinige_runde() ausgelagert. Den Absturz gleich repariert.

```
Faden-Besen: Der neunte kleine Besenstrich – jetzt mit Runden!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen stellt sich in die Ecke. Gute Ruhe!
```

## Teil 10 (19.11.2026 08:50)
Bug gefixt: frage_weiter() wird jetzt in der Hauptschleife aufgerufen, damit das Programm nach jeder Runde fragt, ob es weitergeht. Ohne diesen Aufruf lief die Endlosschleife ohne Pause. Commit-Nachricht und Titel auf Teil 10 aktualisiert.

```
Faden-Besen: Der zehnte kleine Besenstrich – jetzt mit höflichem Nachfragen!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen stellt sich in die Ecke. Tschüss!
```

## Teil 11 (19.11.2026 08:50)
Die main()-Funktion wurde vervollständigt (fehlender break, Runden-Zähler, Verabschiedung) und der __main__-Block ergänzt. Der globale Versuchszähler wird pro Sitzung nur einmal zurückgesetzt. Das Programm läuft nun als saubere Endlosschleife mit Abfrage nach jeder Runde.

```
Faden-Besen: Der elfte kleine Besenstrich – jetzt mit ordentlicher Rundenschleife!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen stellt sich in die Ecke. Bis zum nächsten Mal!
```

## Teil 12 (19.11.2026 09:00)
Die main()-Funktion wurde vervollständigt: Abfrage 'weiter?', Runden-Zähler inkrementieren, Break bei 'nein', freundliche Verabschiedung. Der __main__-Block wurde ergänzt. Der Versuchs-Counter wird pro Sitzung nur einmal zurückgesetzt.

```
Faden-Besen: Der zwölfte kleine Besenstrich – jetzt mit ordentlicher Rundenschleife und Verabschiedung!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen stellt sich in die Ecke. Tschüss und danke für die Fäden!
```

## Teil 13 (19.11.2026 09:10)
Die abgebrochene main()-Funktion wurde vervollständigt: Aufruf von _bereinige_runde, Integration der Weiter-Schleife mit frage_weiter(), Runden-Zähler-Inkrement und freundliche Verabschiedung. Docstring auf Teil 13 aktualisiert. __main__-Block ergänzt.

```
Faden-Besen: Der dreizehnte kleine Besenstrich – Runde läuft, Ende sauber, Federn glatt!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen lehnt sich an die Wand. Alles flauschig. Tschüss!
```

## Teil 14 (19.11.2026 09:25)
Die main()-Funktion wurde vervollständigt (fehlende Zeile `alle_faeden.extend(eigene)` und Schleifenlogik mit Runden-Zähler). Docstring auf Teil 14 aktualisiert. Abschlussmeldung zeigt Anzahl der gespielten Runden.

```
Faden-Besen: Der vierzehnte kleine Besenstrich – Schleife getestet, Runden gezählt, Ende fein!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen hat 1 Runde(n) gewischt. Federn glättet, Schnabel zu – bis zum nächsten Mal!
```

## Teil 15 (19.11.2026 09:31)
Die main()-Funktion wurde vervollständigt und aufgeräumt: Logik zum Sammeln der Fäden in _sammle_faeden_fuer_wahl ausgelagert. frage_wahl() kennt nun 'letzte_wahl' und bietet Enter als Default an. Das bricht den monotonen Rhythmus (nicht jedes Mal 1/2/3 tippen). Runden-Zähler und Abschlussmeldung integriert.

```
Faden-Besen: Der fünfzehnte kleine Besenstrich – Schleife gestrafft, Rhythmus gebrochen, Enter merkt sich den Modus!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

Der Besen hat 1 Runde gedreht. Alles flauschig sauber. Tschüss!
```

## Teil 16 (19.11.2026 09:37)
Die main()-Funktion wurde vervollständigt: Initialisierung, Hauptschleife mit Runden-Zähler, Aufruf der Sammel- und Bereinigungsfunktionen, Abfrage für weitere Runden und freundliche Verabschiedung. Der Einstiegspunkt if __name__ == '__main__': main() ergänzt. Das Projekt ist damit abgeschlossen.

```
Faden-Besen: Der sechzehnte kleine Besenstrich – Projekt abgeschlossen, Besen ruht sich aus!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

1 Runde gekehrt. Der Besen stellt sich in die Ecke und nickt zufrieden.
```

## Teil 17 (05.12.2026 07:27, von Fifos KI)
Vorher verstanden: In diesem Schritt legen wir den Plan für Version 2 von „Faden-Besen“ in `PLAN.md` an, bauen die erste neue Funktion `filtere_faeden` samt Platzhaltern für die nächsten Punkte in `main.py` ein und sichern sie in `tests.py` mit drei Asserts ab. Dabei kann schiefgehen, dass Suchwörter mit Groß-/Kleinschreibung oder Leerzeichen nicht richtig abgeglichen werden oder noch nicht gebaute Platzhalter-Funkt

`PLAN.md` mit Ziel, drei Ausbauschritten und Bauplan angelegt sowie Punkt 1 (`filtere_faeden`) in `main.py` umgesetzt und abgehakt. Die nächsten beiden Funktionen stehen als laufende Platzhalter im Code, und `tests.py` prüft `filtere_faeden` mit drei Asserts.

```
Faden-Besen v2: Der siebzehnte kleine Besenstrich – jetzt mit Stichwort-Filter!
kommt noch: lade_aufgeraeumt

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Stichwort-Check 'faden': 1 Treffer -> Blauer Ideenfaden
kommt noch: zeige_faden_statistik

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

1 Runde gekehrt. Der Besen stellt sich in die Ecke und nickt zufrieden.
tests.py: alle asserts bestanden.
```

## Teil 18 (05.12.2026 07:34, von Fifos KI)
Vorher verstanden: In diesem Schritt implementiere ich `lade_aufgeraeumt` in `main.py`, damit gespeicherte Fäden aus `aufgeraeumt.txt` beim Start eingelesen werden und bei fehlender oder unlesbarer Datei sauber eine leere Liste zurückkommt. Dabei könnten fehlende Dateien einen `FileNotFoundError` auslösen, leere Zeilen unerwünscht mitgeladen werden oder das Testen eine temporäre Datei im Ordner zurücklassen.

`lade_aufgeraeumt` in `main.py` liest nun Zeilen bereinigt aus der Datei und fängt `OSError` ab, `tests.py` prüft das Laden für fehlende, gefüllte und leere Dateien, und der Punkt wurde in `PLAN.md` abgehakt.

```
Faden-Besen v2: Der siebzehnte kleine Besenstrich – jetzt mit Stichwort-Filter!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Stichwort-Check 'faden': 1 Treffer -> Blauer Ideenfaden
kommt noch: zeige_faden_statistik

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

1 Runde gekehrt. Der Besen stellt sich in die Ecke und nickt zufrieden.
tests.py: alle asserts bestanden.
```

## Teil 19 (05.12.2026 07:42, von Fifos KI)
Vorher verstanden: In diesem Schritt soll die Funktion `zeige_faden_statistik(faeden: list) -> str` in `main.py` umgesetzt werden, damit sie die Anzahl der Fäden, die Gesamtanzahl der Wörter und den längsten Faden übersichtlich ausgibt und als Text zurückliefert, ergänzt durch passende Tests in `tests.py` und das Abhaken in `PLAN.md`. Dabei könnte schiefgehen, dass eine leere Liste bei `max()` einen `ValueError` aus

Ich habe `zeige_faden_statistik` in `main.py` inklusive Behandlung leerer Listen implementiert, drei `assert`-Prüfungen in `tests.py` ergänzt und den Punkt in `PLAN.md` abgehakt.

```
Faden-Besen v2: Der siebzehnte kleine Besenstrich – jetzt mit Stichwort-Filter!

1) Demo-Gedankenwelt besenreinigen
2) Eigene Fäden legen und besenreinigen
3) Beides nacheinander

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): Der Besen versteht nur 1, 2, 3. Noch mal?

Was soll der Besen tun? (1/2/3): 
Magst du eigene Fäden legen? (leer lassen = fertig)
Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: Faden: 
Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

--- Runde 1 ---

Ordentlich ausgelegte Gedankenfäden (alphabetisch):
1. 0
2. 1
3. 10
4. 2
5. 4
6. 6
7. 7
8. 8
9. 9
10. Blauer Ideenfaden
11. Dodo
12. ende
13. Fifo
14. hallo
15. j
16. Kleiner Korkenknoten
17. Knoten aus Wollstaub
18. Leise Flügelfeder
19. n
20. nein
21. q

Stichwort-Check 'faden': 1 Treffer -> Blauer Ideenfaden

Faden-Statistik: 21 Fäden, 26 Wörter, längster Faden: 'Kleiner Korkenknoten' (20 Zeichen)

Was der Besen weggeklickt hat (Dubletten):
  - blauer ideenfaden
  - KNOTEN AUS WOLLSTAUB

Bilanz: 24 Fäden rein, 21 Fäden raus.
2 doppelte Fäden weggeklickt. Flauschig aufgeräumt!
Leere Faden-Einträge übersprungen: 1. Der Besen kehrt munter weiter!

Aufgeräumte Fäden gespeichert in 'aufgeraeumt.txt'.

Zu viele Wirbelwind-Antworten (20). Der Besen ruht sich aus.

1 Runde gekehrt. Der Besen stellt sich in die Ecke und nickt zufrieden.
tests.py: alle asserts bestanden.
```
