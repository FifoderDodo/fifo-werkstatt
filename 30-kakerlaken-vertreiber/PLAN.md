Ziel: Am Ende kann man damit: Ein moduliertes Ultraschall-Frequenzmuster als Text-Grafik live sehen (Demo ohne Eingabe).

- [x] Basisfrequenz erzeugen – gibt Liste von Frequenzwerten (Hz) für eine Zeitdauer zurück
- [ ] Frequenz modulieren (Sweep/Jitter) – nimmt Basis, gibt modulierte Liste zurück
- [ ] Muster als Text-Balkengrafik darstellen – nimmt Frequenzliste, gibt mehrzeiligen String zurück
- [ ] Demo-Schleife: alle 0,5 s neues Muster zeigen – läuft 3 Zyklen und endet

## Bauplan
main.py: main() -> None, Einstieg, ruft demo()
main.py: demo() -> None, läuft Demo mit Beispieldaten, ruft basisfrequenz(), modulieren(), darstellen()
main.py: basisfrequenz(dauer_ms: int, abtastung_hz: int, basis_hz: int) -> list[int], gibt Frequenzliste zurück
main.py: modulieren(frequenzen: list[int], art: str) -> list[int], gibt modulierte Liste zurück
main.py: darstellen(frequenzen: list[int], breite: int) -> str, gibt Balkengrafik-String zurück
baukasten.py: (fertig, wird importiert)
meine.py: (fertig, wird importiert)
tests.py: test_basisfrequenz(), test_modulieren(), test_darstellen() -> None, je 2–3 asserts