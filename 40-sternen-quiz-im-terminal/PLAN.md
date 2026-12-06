Ziel: Am Ende kann man damit: ein 10-Fragen-Sternenquiz im Terminal spielen (3 Min, Dezember-Sternbilder, mit Feedback und Punkteanzeige)

- [x] Erste 3 Fragen zu markanten Wintersternbildern entwerfen und Eingabelogik programmieren
- [ ] Timer (3 Minuten) und Punktezählung einbauen
- [ ] Restliche 7 Fragen zu Dezember-Sternbildern hinzufügen
- [ ] Feedback pro Antwort (Richtig/Falsch mit Kurzerklärung) ausgeben
- [ ] Highscore speichern und am Ende anzeigen
- [ ] Spiel per Enter neu startbar machen

## Bauplan
main.py: frage(text, standard) -> str, gefragt von main
main.py: lade_fragen() -> list[dict], gefragt von main
main.py: stelle_frage(frage_dict, nummer, gesamt) -> bool, gefragt von main
main.py: spiele_quiz(fragen) -> int (punkte), gefragt von main
main.py: zeige_ergebnis(punkte, gesamt, dauer) -> None, gefragt von main
main.py: main() -> None, Einstieg
tests.py: test_frage_logik() -> None, assert-Tests für Eingabe-Funktionen
tests.py: test_fragen_inhalt() -> None, assert-Tests für Fragen-Daten