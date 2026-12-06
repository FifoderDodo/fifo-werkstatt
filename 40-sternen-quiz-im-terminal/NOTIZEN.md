# Notizen zu "Sternen-Quiz im Terminal

## Teil 1 (06.12.2026 21:32)
Vorher verstanden: Ich erstelle zuerst PLAN.md mit Ziel und ersten Schritten, dann baue die erste Funktion für die ersten drei Quiz-Fragen mit Eingabelogik in main.py ein, samt Platzhaltern für noch fehlende Funktionen und tests.py.

PLAN.md angelegt, main.py um Quiz-Struktur erweitert mit drei ersten Fragen zu Orion, Großer Hund und Stier, plus Platzhalter-Funktionen für Timer, Highscore, weitere Fragen.

```
ifo): Hallo 5! Willkommen beim Sternen-Quiz (Dezember-Himmel).
10 Fragen, 3 Minuten – viel Spaß!

--- Frage 1/10 ---
Welches Sternbild dominiert den Dezemberhimmel mit seinem markanten Gürtel aus drei Sternen?
  1) Orion
  2) Großer Bär
  3) Kassiopeia
  4) Skorpion
Deine Wahl (1-4): ✗ Falsch. Richtig: Orion. Orion ist das auffälligste Wintersternbild – sein Gürtel aus Alnitak, Alnilam und Mintaka leuchtet hell im Süden.

--- Frage 2/10 ---
Wie heißt der hellste Stern am Nachthimmel, der im Großen Hund (Canis Major) leuchtet?
  1) Sirius
  2) Beteigeuze
  3) Rigel
  4) Prokyon
Deine Wahl (1-4): ✗ Falsch. Richtig: Sirius. Sirius (Alpha Canis Majoris) ist mit -1,46 mag der hellste Fixstern – im Dezember funkelt er tief im Südosten.

--- Frage 3/10 ---
Welches Sternbild trägt ein rotes Auge (Aldebaran) und einen V-förmigen Kopf?
  1) Stier (Taurus)
  2) Zwillinge (Gemini)
  3) Widder (Aries)
  4) Fuhrmann (Auriga)
Deine Wahl (1-4): ✗ Falsch. Richtig: Stier (Taurus). Der Stier zeigt den roten Riesen Aldebaran als Auge und die Hyaden als V-förmigen Kopf – neben ihm die Plejaden.

--- Frage 4/10 ---
kommt noch: weitere Fragen

--- Frage 5/10 ---
kommt noch: weitere Fragen

--- Frage 6/10 ---
kommt noch: weitere Fragen

--- Frage 7/10 ---
kommt noch: weitere Fragen

--- Frage 8/10 ---
kommt noch: weitere Fragen

--- Frage 9/10 ---
kommt noch: weitere Fragen

--- Frage 10/10 ---
kommt noch: weitere Fragen

=== ERGEBNIS ===
Punkte: 0/10
Zeit: 0 Sekunden
Sternen-Anfänger – weiter so! 🌌
tests.py: alle asserts bestanden.
```

## Teil 2 (06.12.2026 21:39)
Vorher verstanden: Der 3-Minuten-Timer muss das Quiz nach 180 Sekunden beenden, nicht nur die Dauer messen. Die `spiele_quiz`-Funktion muss vor jeder Frage prüfen, ob die Zeit abgelaufen ist, und abbrechen. Punktezählung funktioniert bereits, aber der Timer-Abbruch fehlt.

`spiele_quiz` bekommt Startzeit und Zeitlimit übergeben, prüft vor jeder Frage die verstrichene Zeit und bricht ab bei Überschreitung. `zeige_ergebnis` zeigt an, ob Zeit abgelaufen. Tests für Timer-Logik ergänzt. Den Fehler gleich repariert.

```
ifo): Hallo 5! Willkommen beim Sternen-Quiz (Dezember-Himmel).
10 Fragen, 3 Minuten – viel Spaß!

--- Frage 1/10 ---
Welches Sternbild dominiert den Dezemberhimmel mit seinem markanten Gürtel aus drei Sternen?
  1) Orion
  2) Großer Bär
  3) Kassiopeia
  4) Skorpion
Deine Wahl (1-4): ✗ Falsch. Richtig: Orion. Orion ist das auffälligste Wintersternbild – sein Gürtel aus Alnitak, Alnilam und Mintaka leuchtet hell im Süden.

--- Frage 2/10 ---
Wie heißt der hellste Stern am Nachthimmel, der im Großen Hund (Canis Major) leuchtet?
  1) Sirius
  2) Beteigeuze
  3) Rigel
  4) Prokyon
Deine Wahl (1-4): ✗ Falsch. Richtig: Sirius. Sirius (Alpha Canis Majoris) ist mit -1,46 mag der hellste Fixstern – im Dezember funkelt er tief im Südosten.

--- Frage 3/10 ---
Welches Sternbild trägt ein rotes Auge (Aldebaran) und einen V-förmigen Kopf?
  1) Stier (Taurus)
  2) Zwillinge (Gemini)
  3) Widder (Aries)
  4) Fuhrmann (Auriga)
Deine Wahl (1-4): ✗ Falsch. Richtig: Stier (Taurus). Der Stier zeigt den roten Riesen Aldebaran als Auge und die Hyaden als V-förmigen Kopf – neben ihm die Plejaden.

--- Frage 4/10 ---
kommt noch: weitere Fragen

--- Frage 5/10 ---
kommt noch: weitere Fragen

--- Frage 6/10 ---
kommt noch: weitere Fragen

--- Frage 7/10 ---
kommt noch: weitere Fragen

--- Frage 8/10 ---
kommt noch: weitere Fragen

--- Frage 9/10 ---
kommt noch: weitere Fragen

--- Frage 10/10 ---
kommt noch: weitere Fragen

=== ERGEBNIS ===
Punkte: 0/10
Zeit: 0 Sekunden
Sternen-Anfänger – weiter so! 🌌
tests.py: alle asserts bestanden.
```
