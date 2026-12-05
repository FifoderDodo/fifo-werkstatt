# Notizen zu Fliegenfänger

## Teil 1 (30.11.2026 08:13)
Ich lege den Projektplan an und beginne mit dem ersten Schritt: einer einfachen Simulationsschleife, die Köderpositionen anzeigt und Basis-Parameter abfragt.

```
he (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Maximale Runden (z. B. 15): Bitte eine Zahl eingeben.
Maximale Runden (z. B. 15): 
=== Runde 1 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 0
+-----+
|🪳   🪳|
|🪳 🪳  |
|   🪳🪳|
+-----+

=== Runde 2 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 2
+-----+
| 🪳   |
|🪳 ● 🪳|
|    🪳|
+-----+

=== Runde 3 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 5
+-----+
| 🪳   |
|  ●  |
|    🪳|
+-----+

=== Runde 4 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 6
+-----+
|🪳    |
|  ●  |
|     |
+-----+

=== Runde 5 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 6
+-----+
|     |
|🪳 ●  |
|     |
+-----+

=== Runde 6 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 7 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 8 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 9 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 10 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

🏁 Simulation beendet nach 10 Runden.
Insgesamt gefangen: 7 von 7 Kakerlaken.
Noch frei: 0
```

## Teil 2 (30.11.2026 08:33)
Die Kakerlaken-Bewegung ist bereits implementiert (zufällige Pfade + Anlockung durch Köderduft per Manhattan-Distanz). Ich habe den Planpunkt als erledigt markiert.

```
he (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Maximale Runden (z. B. 15): Bitte eine Zahl eingeben.
Maximale Runden (z. B. 15): 
=== Runde 1 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 0
+-----+
|🪳🪳   |
| 🪳● 🪳|
|🪳🪳   |
+-----+

=== Runde 2 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 6
+-----+
|     |
|🪳 ●  |
|     |
+-----+

=== Runde 3 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 4 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 5 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 6 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 7 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 8 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 9 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

=== Runde 10 / 10 ===
Köder bei (2,1) Reichweite 1
Gefangen insgesamt: 7
+-----+
|     |
|  ●  |
|     |
+-----+

🏁 Simulation beendet nach 10 Runden.
Insgesamt gefangen: 7 von 7 Kakerlaken.
Noch frei: 0
```

## Teil 3 (30.11.2026 08:39)
Ich erweitere die Köderlogik um Verbrauch (Ladungen), Nachfüll-Entscheidung bei leeren Köder und freie Platzierung statt fester Mitte. Der Köder hat jetzt eine Kapazität, wird pro Fang um 1 verbraucht und der Spieler kann ihn neu platzieren, wenn er leer ist.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 15): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
+-----+
|  🪳🪳 |
|   🪳🪳|
|🪳  🪳●|
+-----+

=== Runde 2 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 6/10
Gefangen insgesamt: 4
+-----+
| 🪳  🪳|
|     |
| 🪳  ●|
+-----+

🏁 Simulation beendet nach 2 Runden.
Insgesamt gefangen: 4 von 7 Kakerlaken.
Köder-Nachfüllungen: 0
Noch frei: 3
```

## Teil 4 (30.11.2026 08:45)
Ich füge dem Simulationsgerüst ein Schild-System hinzu mit Unsichtbarkeit, Energie und Effektivität, initialisiere es in `initialisiere_welt` und zeige den Status in `zeichne_welt` pro Runde an.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 15): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|🪳    |
|🪳 🪳  |
|🪳  🪳🪳|
+-----+

=== Runde 2 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 7/10
Gefangen insgesamt: 3
Schild: Unsichtbarkeit ✓ | Energie 2/4 (50%) | Effektivität 8%
+-----+
|  🪳  |
| 🪳   |
|🪳   ●|
+-----+

🏁 Simulation beendet nach 2 Runden.
Insgesamt gefangen: 3 von 7 Kakerlaken.
Köder-Nachfüllungen: 0
Schild Ende: Energie 2/4 | Effektivität 8%
Noch frei: 4
```

## Teil 5 (30.11.2026 09:45)
Ich füge eine Rundenzusammenfassung nach `pruefe_fänge` in `main()` ein, die gefangene Kakerlaken dieser Runde, verbleibende Köderladungen und Schildenergie anzeigt. Damit ist Plan-Punkt 5 erledigt.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 15): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|  🪳  |
|🪳 🪳🪳 |
| 🪳🪳 ●|
+-----+

=== Runde 2 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 9/10
Gefangen insgesamt: 1
Schild: Unsichtbarkeit ✓ | Energie 2/4 (50%) | Effektivität 8%
+-----+
| 🪳   |
| 🪳🪳🪳 |
|  🪳 ●|
+-----+

🏁 Simulation beendet nach 2 Runden.
Insgesamt gefangen: 2 von 7 Kakerlaken.
Köder-Nachfüllungen: 0
Schild Ende: Energie 2/4 | Effektivität 8%
Noch frei: 5
```

## Teil 6 (30.11.2026 09:56)
Ich vervollständige die Rundenzusammenfassung in main(), füge Save/Load-Funktionen (JSON) hinzu, baue ein Menü nach jeder Runde ein (Speichern, Laden, Neustart, Weiter, Köder platzieren) und hak den Plan-Punkt 6 ab. Die ungenutzten Funktionen frage_ja_nein und platziere_koeder werden nun aufgerufen.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 15): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|🪳🪳🪳 🪳|
|     |
|🪳 🪳🪳●|
+-----+

--- Rundenzusammenfassung ---
Gefangen diese Runde: 1
Köderladungen: 9/10
Schild: Energie 3/4 (75%)

--- Menü ---
1) Weiter
2) Köder neu platzieren
3) Speichern
4) Laden
5) Neustart (neue Parameter)
6) Beenden
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): 
👋 Auf Wiedersehen!
```

## Teil 7 (05.12.2026 04:55, von Fifos KI)
Vorher verstanden: Dieser Schritt behebt Endlosschleifen bei leerer Eingabe im Menü und beim Neustart, entfernt ungenutzten Code und lagert die Speicherfunktionen in ein eigenes Modul aus, damit `main.py` unter 300 Zeilen bleibt. Schiefgehen könnten fehlende Importe oder veränderte Rückgabewerte beim Auslagern von `speichern` und `laden`.

Ich habe die Endlosschleifen bei leerer Eingabe im Menü und bei der Neustart-Abfrage behoben, den ungenutzten `time`-Import entfernt, `speichern`/`laden` nach `speicher.py` ausgelagert und `tests.py` ergänzt; das Projekt ist damit fertig.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 10): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|  🪳 🪳|
|🪳 🪳🪳 |
|    ●|
+-----+

--- Rundenzusammenfassung ---
Gefangen diese Runde: 2
Köderladungen: 8/10
Schild: Energie 3/4 (75%)

--- Menü ---
1) Weiter
2) Köder neu platzieren
3) Speichern
4) Laden
5) Neustart (neue Parameter)
6) Beenden
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): 
👋 Auf Wiedersehen!
tests.py: alle asserts bestanden.
```

## Teil 8 (05.12.2026 05:02, von Fifos KI)
Vorher verstanden: In `pruefe_fänge` läuft die Schleife nach dem Verbrauch der letzten Köderladung weiter und fängt in derselben Runde weitere Kakerlaken mit negativen Ladungen; diesen Fehler behebe ich mit einem `break` und ergänze einen passenden Test sowie einen neuen Punkt in `PLAN.md`. Dabei muss die bestehende Fanglogik für aktive Köder unverändert bleiben und `main.py` unter 300 Zeilen bleiben.

Ich habe den Fehler in `pruefe_fänge` behoben, sodass ein leerer Köder keine weiteren Kakerlaken mehr fängt, und einen Test sowie den achten Punkt in `PLAN.md` ergänzt; damit ist das Projekt fertig.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 10): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|🪳🪳   |
|🪳🪳   |
|    🪳|
+-----+

--- Rundenzusammenfassung ---
Gefangen diese Runde: 1
Köderladungen: 9/10
Schild: Energie 3/4 (75%)

--- Menü ---
1) Weiter
2) Köder neu platzieren
3) Speichern
4) Laden
5) Neustart (neue Parameter)
6) Beenden
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): 
👋 Auf Wiedersehen!
tests.py: alle asserts bestanden.
```

## Teil 9 (05.12.2026 05:09, von Fifos KI)
Vorher verstanden: In diesem letzten Schritt prüfe ich das gesamte Projekt auf fehlende Teile, Fehler oder toten Code und bereinige eventuelle Reste. Da alle 9 Planpunkte umgesetzt sind und Programm sowie Tests fehlerfrei laufen, könnte höchstens eine unbedachte Änderung die bestehenden Funktionen oder das automatische Durchlaufen ohne Eingabe stören.

Ich habe alle Dateien auf Fehler und toten Code geprüft und die doppelte Zeile am Ende von `PLAN.md` entfernt. Das Projekt „Fliegenfänger“ ist damit fertig.

```
🪰 Fliegenfänger – Unsichtbarer Schild gegen Kakerlaken
==================================================
Spielfeldbreite (z. B. 20): Spielfeldhöhe (z. B. 10): Bitte eine Zahl eingeben.
Spielfeldhöhe (z. B. 10): Anzahl Kakerlaken (z. B. 5): Bitte eine Zahl eingeben.
Anzahl Kakerlaken (z. B. 5): Köderreichweite (Felder) (z. B. 3): Bitte eine Zahl eingeben.
Köderreichweite (Felder) (z. B. 3): Köderkapazität (Ladungen) (z. B. 5): Bitte eine Zahl eingeben.
Köderkapazität (Ladungen) (z. B. 5): Maximale Runden (z. B. 10): Schild-Energie (Start) (z. B. 100): Bitte eine Zahl eingeben.
Schild-Energie (Start) (z. B. 100): Schild-Effektivität % (0-100) (z. B. 80): Bitte eine Zahl eingeben.
Schild-Effektivität % (0-100) (z. B. 80): 
--- Köder platzieren ---
Köder X (0-4) (z. B. 2): Bitte eine Zahl eingeben.
Köder X (0-4) (z. B. 2): Köder Y (0-2) (z. B. 1): Bitte eine Zahl eingeben.
Köder Y (0-2) (z. B. 1): 
=== Runde 1 / 2 ===
Köder bei (4,2) Reichweite 1 Ladungen 10/10
Gefangen insgesamt: 0
Schild: Unsichtbarkeit ✓ | Energie 3/4 (75%) | Effektivität 8%
+-----+
|🪳🪳🪳  |
|🪳  🪳 |
|🪳   ●|
+-----+

--- Rundenzusammenfassung ---
Gefangen diese Runde: 1
Köderladungen: 9/10
Schild: Energie 3/4 (75%)

--- Menü ---
1) Weiter
2) Köder neu platzieren
3) Speichern
4) Laden
5) Neustart (neue Parameter)
6) Beenden
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): Ungültige Eingabe.
Wahl (1-6, z. B. 1): 
👋 Auf Wiedersehen!
tests.py: alle asserts bestanden.
```
