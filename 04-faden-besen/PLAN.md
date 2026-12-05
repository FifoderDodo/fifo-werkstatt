Ziel: Ordnung im Kopf – Version 2 von Faden-Besen mit Stichwort-Filter, Laden gespeicherter Fäden und kleiner Statistik.

- [x] Stichwort-Filter `filtere_faeden` bauen – klappt, wenn `filtere_faeden` passende Fäden unabhängig von Groß-/Kleinschreibung findet und bei leerem Suchwort alle zurückgibt.
- [ ] Gespeicherte Fäden beim Start laden (`lade_aufgeraeumt`) – klappt, wenn `aufgeraeumt.txt` eingelesen wird oder bei fehlender Datei sauber eine leere Liste zurückkommt.
- [ ] Kleine Faden-Statistik (`zeige_faden_statistik`) ergänzen – klappt, wenn Anzahl der Fäden, Wörter und der längste Faden übersichtlich ausgegeben werden.

## Bauplan
main.py: _zaehle_versuch() -> bool, gerufen von _sichere_eingabe
main.py: _sichere_eingabe(prompt: str, gueltige_antworten: tuple = None) -> str | None, gerufen von sammle_eigene_gedanken, frage_wahl, frage_weiter
main.py: entferne_doppelte(eintraege: list) -> tuple[list, int, list], gerufen von _bereinige_runde
main.py: filtere_faeden(faeden: list, suchwort: str) -> list, gerufen von _bereinige_runde, tests.py
main.py: lade_aufgeraeumt(dateiname: str = "aufgeraeumt.txt") -> list, gerufen von main
main.py: zeige_faden_statistik(faeden: list) -> str, gerufen von _bereinige_runde
main.py: lade_demo_gedanken() -> list, gerufen von _sammle_faeden_fuer_wahl
main.py: sammle_eigene_gedanken() -> list, gerufen von _sammle_faeden_fuer_wahl
main.py: frage_wahl(letzte_wahl: str | None = None) -> str, gerufen von main
main.py: frage_weiter() -> bool, gerufen von main
main.py: speichere_aufgeraeumt(faeden: list, dateiname: str = "aufgeraeumt.txt") -> None, gerufen von _bereinige_runde
main.py: _bereinige_runde(faeden: list, runden_name: str) -> None, gerufen von main
main.py: _sammle_faeden_fuer_wahl(wahl: str) -> list, gerufen von main
main.py: main() -> None, gerufen von __main__