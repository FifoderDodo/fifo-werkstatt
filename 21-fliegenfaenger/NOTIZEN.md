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
