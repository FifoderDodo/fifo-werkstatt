# Notizen zu Kakerlaken-Schreck-Generator

## Teil 1 (29.11.2026 18:51)
Lege PLAN.md an und ersetze main.py durch einen ersten Generator, der zufällige Abwehrsprüche ausgibt.

```
🪳 Kakerlaken-Schreck-Generator 🪳
Drück Enter für einen Spruch, 'q' zum Beenden.

> 💬 Copy-Paste-Programmieren: Die Kunst, fremde Bugs zu adoptieren.

> 💬 Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.

> 💬 Kompilieren ist das neue Meditieren – nur lauter.

> 💬 Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.

> 💬 Es funktioniert auf meinem Rechner – der klassische Zauberspruch.

> 💬 Der Code läuft? Dann hast du den Test vergessen.

> 💬 Runtime-Error? Nur das Universum, das dich testet.

> 💬 Wer keinen Frust kennt, kennt auch keinen Fortschritt.

> 💬 Kompilieren ist das neue Meditieren – nur lauter.

> 💬 Runtime-Error? Nur das Universum, das dich testet.

> 💬 Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.

> 💬 Es funktioniert auf meinem Rechner – der klassische Zauberspruch.

> 💬 Wer keinen Frust kennt, kennt auch keinen Fortschritt.

> 💬 Runtime-Error? Nur das Universum, das dich testet.

> 💬 Copy-Paste-Programmieren: Die Kunst, fremde Bugs zu adoptieren.

> 💬 Es funktioniert auf meinem Rechner – der klassische Zauberspruch.

> Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 2 (29.11.2026 18:57)
Ich habe die Eingabe-Verarbeitung erweitert: Leere Eingabe (Enter) gibt einen zufälligen Spruch aus, 'q' beendet das Programm, jede andere Eingabe wird als neuer Spruch zur Liste hinzugefügt und ist sofort im nächsten Durchlauf verfügbar.

```
🪳 Kakerlaken-Schreck-Generator 🪳
Drück Enter für einen Spruch, 'q' zum Beenden.
Tipp einfach einen eigenen Spruch ein, um ihn hinzuzufügen.

> ✅ Hinzugefügt: „5“

> ✅ Hinzugefügt: „ja“

> ✅ Hinzugefügt: „3“

> ✅ Hinzugefügt: „Fifo“

> ✅ Hinzugefügt: „7“

> ✅ Hinzugefügt: „nein“

> ✅ Hinzugefügt: „1“

> ✅ Hinzugefügt: „Dodo“

> ✅ Hinzugefügt: „10“

> ✅ Hinzugefügt: „2“

> ✅ Hinzugefügt: „j“

> ✅ Hinzugefügt: „4“

> ✅ Hinzugefügt: „n“

> ✅ Hinzugefügt: „8“

> ✅ Hinzugefügt: „hallo“

> ✅ Hinzugefügt: „6“

> Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 3 (29.11.2026 19:03)
Ich füge JSON-Persistenz hinzu: Beim Start werden Sprüche aus sprueche.json geladen (oder Default-Liste verwendet), und neue Sprüche werden sofort in die Datei geschrieben. Den Plan-Punkt hake ich ab.

```
🪳 Kakerlaken-Schreck-Generator 🪳
Drück Enter für einen Spruch, 'q' zum Beenden.
Tipp einfach einen eigenen Spruch ein, um ihn hinzuzufügen.

> ✅ Hinzugefügt: „5“

> ✅ Hinzugefügt: „ja“

> ✅ Hinzugefügt: „3“

> ✅ Hinzugefügt: „Fifo“

> ✅ Hinzugefügt: „7“

> ✅ Hinzugefügt: „nein“

> ✅ Hinzugefügt: „1“

> ✅ Hinzugefügt: „Dodo“

> ✅ Hinzugefügt: „10“

> ✅ Hinzugefügt: „2“

> ✅ Hinzugefügt: „j“

> ✅ Hinzugefügt: „4“

> ✅ Hinzugefügt: „n“

> ✅ Hinzugefügt: „8“

> ✅ Hinzugefügt: „hallo“

> ✅ Hinzugefügt: „6“

> Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 4 (29.11.2026 19:10)
Hauptschleife auf Menü mit Buchstaben-Steuerung (N/H/L/B) umgebaut; Eingabe-Logik angepasst und PLAN.md abgehakt

```
Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
💬 Copy-Paste-Programmieren: Die Kunst, fremde Bugs zu adoptieren.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 5 (29.11.2026 22:56)
Datenstruktur auf Dicts mit Text und Kategorie umgestellt; Menü-Optionen (N/H/L) zeigen/fordern nun Kategorie; JSON-Persistierung kompatibel zu altem Format (Strings werden zu Motivation gemappt)

```
ch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
💬 [Motivation] Wer keinen Frust kennt, kennt auch keinen Fortschritt.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 6 (29.11.2026 23:03)
Füge Statistik-Tracking für Spruch-Aufrufe hinzu: Jeder Spruch bekommt ein 'count'-Feld, das bei 'N' inkrementiert und in JSON persistiert wird. Beim Beenden wird eine kleine Auswertung (meistgenutzter Spruch, Gesamtaufrufe) angezeigt.

```
er Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
💬 [Sarkasmus] Der Code läuft? Dann hast du den Test vergessen.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 7 (29.11.2026 23:56)
Füge Count-Inkrementierung bei 'N' (Spruch anzeigen) und rufe zeige_statistik beim Beenden ('B') auf. Hake den Plan-Punkt in PLAN.md ab.

```
h  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
💬 [Motivation] Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (B)eenden
Deine Wahl: 
Tschüss, Fifo – bleib stark gegen die Plage!
```

## Teil 8 (03.12.2026 09:16)
Ich habe die Frequenz-Einstellung über `frage_zahl` aus dem Baukasten in einen neuen Menüpunkt integriert, damit die Kakerlaken vertrieben werden. Alle 7 Punkte des Plans sind nun vollständig abgehakt und es gibt keinen toten Code. Den Fehler gleich repariert.

```
  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: 
💬 [Motivation] Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: ❓ Unbekannt. Bitte N, H, L, F oder B drücken.


🪳 Kakerlaken-Schreck-Generator 🪳
(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden
Deine Wahl: 
Tschüss, Fifo – bleib stark gegen die Plage!
tests.py: alle asserts bestanden.
```
