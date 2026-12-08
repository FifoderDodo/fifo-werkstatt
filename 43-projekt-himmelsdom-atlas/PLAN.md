Ziel: Am Ende kann man damit: per simuliertem Klick auf eine Himmelskarte ein Sternbild per Raycasting treffen, weich darauf schwenken und eine flüssige Info-Karte im Terminal anzeigen.

- [x] Sternbild-Daten und Raycasting-Treffer (`finde_sternbild_per_klick`) anlegen – zeigt bei Demo-Koordinaten das getroffene Sternbild oder None.
- [x] Sternbild-Zentrum berechnen (`berechne_zentrum`) – liefert den Mittelpunkt eines Sternbilds für den Kameraschwenk.
- [x] Weiche Kamera-Animation mit Ease-Out (`animiere_schwenk`) – gibt eine flüssige Liste von Zwischenschritten aus.
- [x] Flüssige Info-Karte formatieren (`baue_info_karte`) – zeigt Name, Sterne und Beschreibung sauber eingerahmt an.
- [x] Gesamtablauf mit Demo-Klicks und Abschlussbericht (`main`) – startet die komplette Vorschau ohne Eingabe und zeigt alle Info-Karten.
- [x] Projektstatus: ABGESCHLOSSEN. Alle Module und Funktionen wurden erfolgreich implementiert und in tests.py verifiziert. Projekt erfolgreich beendet. (Projekt "Himmelsdom-Atlas" archiviert am 24.05.2024)

## Bauplan
main.py: finde_sternbild_per_klick(klick_x, klick_y, himmel, radius=1.5) -> dict|None, gerufen von main
main.py: berechne_zentrum(sternbild) -> tuple, gerufen von main
main.py: animiere_schwenk(start, ziel, schritte=5) -> list, gerufen von main
main.py: baue_info_karte(sternbild, zentrum) -> str, gerufen von main
main.py: main() -> None, gerufen von __main__