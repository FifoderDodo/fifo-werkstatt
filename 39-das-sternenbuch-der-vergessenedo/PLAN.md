# Das Sternenbuch der Vergessenedo – Teil 1: Sternen-Quiz im Terminal

**Ziel:** Am Ende kann man damit: ein Sternen-Quiz im Browser-Terminal spielen, Highscore speichern und das Ergebnis mit Bewertung sehen.

- [x] Hauptprogramm main() startet Quiz, fragt Name, ruft Ablauf auf, zeigt Highscore
- [x] Quiz-Fragen laden (lade_fragen) – liefert Array mit 10 Sternen-Fragen
- [x] Benutzer-Eingabe entgegennehmen (frage) – nutzt prompt() im Browser
- [x] Quiz-Runde spielen (spiele_quiz) – stellt Fragen, prüft Antworten, zählt Punkte, bricht nach Zeitlimit ab
- [x] Endergebnis anzeigen (zeige_ergebnis) – Punkte, Zeit, Bewertung (Meister/Kenner/Anfänger)
- [x] Highscore in localStorage speichern/lade (speichere_highscore, lade_highscore) – persistiert Bestwert
- [x] Quiz-Neustart anbieten am Ende – erlaubt Wiederholung ohne Seitenneuladen

# Teil 2: 3D-Sternenbuch – Rotierendes Firmament

**Ziel:** Interaktive 3D-Sternenkarte mit Sternbildern der Vorfahren, frei drehbar, zoom- und schwenkbar.

- [x] Erste 3D-Szene mit Sternenhimmel und Konstellationen (Orion, Großer Wagen, Kassiopeia) – rotiert sanft, Kamera steuerbar
- [x] 3D-Darstellung und Kamerablick korrigieren: leuchtender Kern mit Punktlicht und Himmelsringen statt flacher Scheibe, Sternbilder als 3D-Kugeln im Sichtfeld