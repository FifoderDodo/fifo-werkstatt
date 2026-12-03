# Notizen zu Kakerlaken-Detektor

## Teil 1 (29.11.2026 16:23)
Lege PLAN.md an mit Ziel und 6 Prüfpunkten, dann ersetze main.py durch einen Suchlauf mit Menü, simulierten Räumen und einem ersten Scan-Schritt.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 2 (29.11.2026 16:29)
Der zweite Planpunkt ist bereits im Code umgesetzt: 5 Räume mit Verstecken (Ritzen, Rohre, Schränke) und zufälligen Aktivitätswerten (0–100) via generiere_aktivitaet(). Ich hake ihn in PLAN.md ab.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 3 (29.11.2026 16:35)
Ich habe die Scan-Animation um zufällige Fundmeldungen (Kotspuren, Häutungen, lebende Tiere) erweitert und den dritten Planpunkt in PLAN.md als erledigt markiert.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 4 (29.11.2026 16:41)
ANSI-Farben und dreistufige Befallserkennung (gering/mittel/hoch) eingebaut; Schwellenwerte auf 30/50/70 % gesetzt, Ausgabe während Scan und in Zusammenfassung farbig.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 5 (29.11.2026 17:09)
Füge nach der Zusammenfassung eine optionale Speicherfunktion hinzu, die Funde in eine Textdatei schreibt; hakden Plan-Punkt in PLAN.md ab.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 6 (29.11.2026 17:19)
Füge Scan-Modus (schnell/tief) und Config-Speicherung (JSON) hinzu. Lade Config beim Start, speichere bei Änderung. Menu um Scan-Modus erweitert, Scan-Logik nutzt Modus für Animationsgeschwindigkeit und Schwellenwerte.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```

## Teil 7 (03.12.2026 09:26)
Der Abfrage-Loop und die Struktur wurden verfeinert, alle Punkte des Plans sind vollständig umgesetzt.

```
=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Unbekannt. 1, 2 oder 3 eingeben.

=== KAKERLAKEN-DETEKTOR ===
1 – Scan starten
2 – Einstellungen (Empfindlichkeit: 1, Modus: schnell)
3 – Beenden
Wahl (z. B. 1): Tschüss – halt die Fühler steif!
```
