Ziel: Am Ende kann man damit: ein 10-Fragen-Sternenquiz im Terminal spielen (3 Min, Dezember-Sternbilder, mit Feedback und Punkteanzeige)

- [x] Erste 3 Fragen zu markanten Wintersternbildern entwerfen und Eingabelogik programmieren
- [x] Timer (3 Minuten) und Punktezählung einbauen
- [x] Restliche 7 Fragen zu Dezember-Sternbildern hinzufügen
- [x] Feedback pro Antwort (Richtig/Falsch mit Kurzerklärung) ausgeben
- [x] Highscore speichern und am Ende anzeigen
- [x] Spiel per Enter neu startbar machen
- [x] Abschluss: Projekt läuft fehlerfrei und erfüllt alle Anforderungen.

## Bauplan
main.py: frage(text, standard) -> str, gefragt von main
main.py: frage_neustart() -> bool, gefragt von main
main.py: lade_fragen() -> list[dict], gefragt von main
main.py: stelle_frage(frage_dict, nummer, gesamt) -> bool, gefragt von main
main.py: spiele_quiz(fragen, start_zeit, zeit_limit) -> int (punkte), gefragt von main
main.py: zeige_ergebnis(punkte, gesamt, dauer, zeit_abgelaufen) -> None, gefragt von main
main.py: main() -> None, Einstieg
tests.py: test_frage_logik() -> None, assert-Tests für Eingabe-Funktionen
tests.py: test_fragen_inhalt() -> None, assert-Tests für Fragen-Daten
tests.py: test_timer_abbruch() -> None, assert-Test für Timer-Abbruch