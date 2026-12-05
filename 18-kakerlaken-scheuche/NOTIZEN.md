# Notizen zu Kakerlaken-Scheuche

## Teil 1 (29.11.2026 11:02)
Ich lege den Projektplan an und baue die Grundstruktur der Hauptschleife in main.py auf – ein kleiner Menü-Rahmen, der später die Simulationsschritte aufruft. Den Fehler gleich repariert.

```
he ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 2 (29.11.2026 11:09)
Ich füge am Anfang von main() eine Abfrage der Barriere-Parameter mit Standardwerten ein, damit der Nutzer beim Start direkt Frequenz, Reichweite und Intervall setzen kann (oder per Enter die Defaults behält).

```
he ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 3 (29.11.2026 12:35)
Die Funktion `simuliere_runde` wird von einem Platzhalter zu einer echten Simulation erweitert: Kakerlake nähert sich zufällig, Barriere pulsiert im Intervall, Wirkung hängt von Frequenz, Reichweite und Distanz ab. Ergebnis wird mit Distanz und Erfolg/Fehlschlag zurückgegeben.

```
he ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 4 (29.11.2026 12:40)
Die Statistik-Funktionalität ist bereits vollständig implementiert: Hauptschleife ermöglicht mehrere Durchläufe, aktualisiert Statistik (gesamt, Erfolge, Fehlschläge, Distanzsumme) und zeigt diese über Menüpunkt 3 an. Ich verbessere die Durchschnittsdistanz so, dass nur erfolgreiche Runden zählen (sinnvoller für „Abschreckdistanz“), und hake den Planpunkt ab.

```
he ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 5 (29.11.2026 13:12)
Ich füge eine einfache ASCII-Visualisierung in die Simulationsrunde ein, die Barriere-Position, Kakerlaken-Distanz und Puls-Status anzeigt. Der Planpunkt wird als erledigt markiert.

```
he ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 6 (29.11.2026 13:18)
Ich ergänze die Hauptschleife so, dass beim Beenden (Option 4 oder EOFError) eine Zusammenfassung der Statistik ausgegeben wird. Zudem fange ich EOFError direkt in der main-Schleife ab, falls input() dort doch mal ungefiltert aufgerufen wird.

```
=======
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
=== Zusammenfassung ===

=== Statistik ===
Runden gesamt: 1
Erfolge:       1
Fehlschläge:   0
Ø Distanz (Erfolge): 2.83 m
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 7 (02.12.2026 16:25)
Alle 6 Plan-Punkte sind erledigt und das Programm läuft fehlerfrei. Einziger toter Code war das auskommentierte `time.sleep(0.05)` in der Simulationsschleife – entfernt. Kein neuer Plan-Punkt nötig, das Projekt ist fertig.

```
=======
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
=== Zusammenfassung ===

=== Statistik ===
Runden gesamt: 1
Erfolge:       1
Fehlschläge:   0
Ø Distanz (Erfolge): 2.76 m
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 8 (05.12.2026 04:10, von Fifos KI)
Vorher verstanden: Alle sechs Planpunkte sind bereits erledigt und das Programm läuft fehlerfrei, weshalb in diesem Schritt nur noch der ungenutzte `import time` aus `simuliere_runde` in `main.py` als toter Code entfernt wird. Dabei könnte höchstens ein versehentlicher Syntax- oder Einrückungsfehler entstehen, falls die Zeilen nicht exakt ersetzt werden.

Der ungenutzte `import time` in `simuliere_runde` wurde als letzter toter Code aus `main.py` entfernt. Alle Planpunkte sind umgesetzt und das Projekt „Kakerlaken-Scheuche“ ist fertig.

```
=======
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
=== Zusammenfassung ===

=== Statistik ===
Runden gesamt: 1
Erfolge:       1
Fehlschläge:   0
Ø Distanz (Erfolge): 2.79 m
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 9 (05.12.2026 04:17, von Fifos KI)
Vorher verstanden: Alle sechs Planpunkte in PLAN.md sind bereits erledigt, daher prüft dieser Schritt main.py auf verbliebenen toten oder doppelten Code und entfernt ihn sauber. Dabei darf die bestehende EOFError-Behandlung in frage() nicht beeinträchtigt werden, damit das Programm weiterhin absturzfrei beendet wird.

Die überflüssige Variable start_distanz in simuliere_runde sowie das doppelte try/except EOFError in main() wurden als toter Code entfernt. Das Projekt „Kakerlaken-Scheuche“ ist fertig.

```
=======
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
=== Zusammenfassung ===

=== Statistik ===
Runden gesamt: 1
Erfolge:       1
Fehlschläge:   0
Ø Distanz (Erfolge): 2.98 m
Tschüss! Barriere wird deaktiviert. 👋
```

## Teil 10 (05.12.2026 04:24, von Fifos KI)
Vorher verstanden: Alle 6 Plan-Punkte sind erledigt, das Programm lief fehlerfrei. Ich prüfe nur noch, ob toter Code entfernt werden kann, ansonsten ist das Projekt abgeschlossen.

Projekt „Kakerlaken-Scheuche“ ist vollständig – alle Funktionen implementiert, getestet und lauffähig. Kein toter Code mehr vorhanden. Den Fehler gleich repariert.

```
=======
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): Unbekannte Option – bitte 1 bis 4 wählen.

=== Kakerlaken-Scheuche ===
1) Simulationsrunde starten
2) Barriere-Einstellungen ändern
3) Statistik anzeigen
4) Beenden
============================
Wähle Option (z. B. 1): 
=== Zusammenfassung ===

=== Statistik ===
Runden gesamt: 1
Erfolge:       1
Fehlschläge:   0
Ø Distanz (Erfolge): 2.60 m
Tschüss! Barriere wird deaktiviert. 👋
tests.py: alle asserts bestanden.
```
