Ziel: Terminal-Kakerlaken-Detektor – Räume scannen, Verstecke prüfen, Befall melden.
- [x] Menü und Scan-Grundgerüst: Start, Scan, Beenden; liest Eingabe mit Standardwerten, bricht bei EOFError sauber ab
- [x] Simulierte Sensor-Daten: 4–6 Räume mit zufälligen Verstecken (Ritzen, Rohre, Schränke) und Aktivitätswerten
- [x] Scan-Animation: Fortschrittsbalken pro Raum, zufällige Fundmeldungen (Kotspuren, Häutungen, lebende Tiere)
- [x] Befallserkennung: Schwellenwert-Logik (gering/mittel/hoch), farbige Terminal-Ausgabe via ANSI
- [x] Protokoll: Funde in Liste sammeln, am Ende Zusammenfassung drucken, optional in Datei speichern
- [x] Einstellungen: Empfindlichkeit (1–3), Scan-Modus (schnell/tief), Speichern der letzten Config
- [x] Optimierung: Abfrage-Schleife weiter verfeinert für flüssigeren Ablauf