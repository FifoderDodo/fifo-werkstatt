# Das Sternenbuch der Vergessenedo – Teil 1: Sternen-Quiz im Terminal

**Ziel:** Am Ende kann man damit: ein Sternen-Quiz im Browser-Terminal spielen, Highscore speichern und das Ergebnis mit Bewertung sehen.

- [x] Hauptprogramm main() startet Quiz, fragt Name, ruft Ablauf auf, zeigt Highscore
- [x] Quiz-Fragen laden (lade_fragen) – liefert Array mit 10 Sternen-Fragen
- [x] Benutzer-Eingabe entgegennehmen (frage) – nutzt prompt() im Browser
- [x] Quiz-Runde spielen (spiele_quiz) – stellt Fragen, prüft Antworten, zählt Punkte, bricht nach Zeitlimit ab
- [x] Endergebnis anzeigen (zeige_ergebnis) – Punkte, Zeit, Bewertung (Meister/Kenner/Anfänger)
- [x] Highscore in localStorage speichern/lade (speichere_highscore, lade_highscore) – persistiert Bestwert

## Bauplan
quiz.js:
- main() -> void, gerufen von index.html
- lade_fragen() -> Array<{frage:string, antwort:string, optionen?:string[]}>, gerufen von main
- frage(text: string, standard: string) -> Promise<string>, gerufen von main
- spiele_quiz(fragen, start_zeit, zeit_limit) -> number (punkte), gerufen von main
- zeige_ergebnis(punkte, gesamt, dauer, zeit_abgelaufen) -> void, gerufen von main
- speichere_highscore(wert: number) -> void, gerufen von main
- lade_highscore() -> number, gerufen von main