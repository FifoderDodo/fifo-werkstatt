Ziel: Optische Hunger-Anzeige (v2.0) mit sauberem Schatten-Rendering, Knurr-Wackeln und Piep-Signal bei leerem Magen vollenden.

- [x] Toten Code entfernen und piep_und_knurr(saettigung, schritt) bauen – unter 20 % Sättigung erscheint ein sichtbares Piep-/Knurr-Banner mit schrittabhängigem Wackel-Versatz.
- [ ] schatten_mischen(magen_lines, shadow_lines) umsetzen – der bisher ungenutzte Schatten-Layer wird sichtbar hinter den Magen gelegt.
- [ ] hunger_trend(verlauf) umsetzen – im Status am Ende wird sichtbar, ob der Dodo im Verlauf satter oder hungriger geworden ist.

## Bauplan
main.py: pause(sekunden: float) -> None, gerufen von main
main.py: satte_pruefung(wert: int) -> bool, gerufen von piep_und_knurr
main.py: clear_screen(schritt: int=None) -> None, gerufen von main
main.py: ease_out_cubic(t: float) -> float, gerufen von draw_feder
main.py: ease_in_out_quad(t: float) -> float, gerufen von draw_feder
main.py: interpolate_color(ratio: float) -> str, gerufen von draw_feder, draw_bar, draw_magen
main.py: draw_feder(saettigung: int, schritt: int) -> str, gerufen von draw_magen
main.py: draw_bar(wert: int, breite: int=24, waerme: int=0) -> str, gerufen von main
main.py: draw_waerme_bar(waerme: int, max_waerme: int=10, breite: int=12) -> str, gerufen von main
main.py: draw_shadow_layer(wert: int, schritt: int, offset_x: int=2, offset_y: int=1) -> list, gerufen von draw_magen
main.py: schatten_mischen(magen_lines: list, shadow_lines: list) -> list, gerufen von draw_magen
main.py: draw_magen(saettigung: int, waerme: int, schritt: int) -> list, gerufen von main
main.py: piep_und_knurr(saettigung: int, schritt: int) -> str, gerufen von main
main.py: hunger_trend(verlauf: list) -> str, gerufen von main
main.py: main() -> None, gerufen von __main__