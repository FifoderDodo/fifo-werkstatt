import random
import time
import sys
import select

from baukasten import balken

HIGHSCORE_DATEI = "highscore.txt"

def lade_highscore() -> int:
    """Lädt den Highscore aus der Datei, 0 falls nicht vorhanden/fehlerhaft."""
    try:
        with open(HIGHSCORE_DATEI, "r", encoding="utf-8") as f:
            inhalt = f.read().strip()
            if inhalt.isdigit():
                return int(inhalt)
    except Exception:
        pass
    return 0

def speichere_highscore(wert: int) -> None:
    """Speichert den Highscore in die Datei."""
    try:
        with open(HIGHSCORE_DATEI, "w", encoding="utf-8") as f:
            f.write(str(wert))
    except Exception:
        pass  # Still fehlschlagen, Spiel läuft weiter

# Kakerlaken-Typen: Symbol -> Härte (wie oft treffen bis weg)
KAKERLAKEN_TYPEN = {
    "§": 1,  # weich
    "¶": 1,
    "Þ": 2,  # mittel
    "ß": 2,
    "¤": 3,  # hart
    "ð": 3,
    "ø": 4,  # sehr hart
    "þ": 4,
}

# Erzeugt ein Grid: Liste von Listen mit (symbol, remaining_hits) oder None für Hintergrund
def erzeuge_feld(breite: int = 40, hoehe: int = 10, dichte: float = 0.15) -> list:
    grid = []
    for _ in range(hoehe):
        zeile = []
        for _ in range(breite):
            if random.random() < dichte:
                symbol = random.choice(list(KAKERLAKEN_TYPEN.keys()))
                zeile.append([symbol, KAKERLAKEN_TYPEN[symbol]])
            else:
                zeile.append(None)  # Hintergrund
        grid.append(zeile)
    return grid

# Filter: reduziert Trefferpunkte aller Kakerlaken um 1, entfernt bei 0
def filter_kaekelaken(grid: list) -> None:
    for zeile in grid:
        for zelle in zeile:
            if zelle is not None:
                zelle[1] -= 1
                if zelle[1] <= 0:
                    zelle[0] = " "
                    zelle[1] = 0

# Spawnt neue Kakerlaken an zufälligen leeren Positionen
def spawn_kaekelaken(grid: list, anzahl: int = 3) -> None:
    hoehe = len(grid)
    breite = len(grid[0]) if hoehe > 0 else 0
    leer = [(y, x) for y in range(hoehe) for x in range(breite) if grid[y][x] is None]
    random.shuffle(leer)
    for y, x in leer[:anzahl]:
        symbol = random.choice(list(KAKERLAKEN_TYPEN.keys()))
        grid[y][x] = [symbol, KAKERLAKEN_TYPEN[symbol]]

# Zählt verbleibende Kakerlaken pro Typ
def zaehle_typen(grid: list) -> dict:
    counts = {sym: 0 for sym in KAKERLAKEN_TYPEN}
    for zeile in grid:
        for zelle in zeile:
            if zelle is not None and zelle[1] > 0:
                counts[zelle[0]] += 1
    return counts

# Prüft ob Feld sauber (nur Leerzeichen/Hintergrund)
def ist_sauber(grid: list) -> bool:
    for zeile in grid:
        for zelle in zeile:
            if zelle is not None and zelle[1] > 0:
                return False
    return True

# Grid in Anzeige-Strings umwandeln
def grid_zu_strings(grid: list, breite: int) -> list:
    lines = []
    for zeile in grid:
        s = ""
        for zelle in zeile:
            if zelle is None:
                s += "·"
            else:
                s += zelle[0] if zelle[1] > 0 else " "
        lines.append(s[:breite].ljust(breite, "·"))
    return lines

# Formatiert Typ-Zähler in Zeilen passend zur Rahmenbreite
def formatiere_zaehler(counts: dict, max_breite: int) -> list:
    max_breite = max(1, max_breite)
    eintraege = [f"{sym}:{cnt:2d}" for sym, cnt in counts.items() if cnt > 0]
    if not eintraege:
        return ["Feld sauber!"[:max_breite]]
    zeilen = []
    aktuell = ""
    for eintrag in eintraege:
        kandidat = eintrag if not aktuell else f"{aktuell}  {eintrag}"
        if len(kandidat) <= max_breite:
            aktuell = kandidat
        else:
            if aktuell:
                zeilen.append(aktuell[:max_breite])
            aktuell = eintrag[:max_breite]
    if aktuell:
        zeilen.append(aktuell[:max_breite])
    return zeilen

# Zeichnet das Feld mit Rahmen und Zählern
def zeichne_feld(grid: list, runde: int, energie: int, breite: int, highscore: int) -> None:
    print("\033[2J\033[H", end="")
    # Innere Breite = Grid-Breite + 2 (für die Leerzeichen links/rechts in ║ {line} ║)
    inner_breite = breite + 2
    rahmen_oben = "╔" + "═" * inner_breite + "╗"
    rahmen_mitte = "╠" + "═" * inner_breite + "╣"
    rahmen_unten = "╚" + "═" * inner_breite + "╝"
    print(rahmen_oben)
    # Titelzeile mit Energie-Balken, passend auf inner_breite gekürzt
    energie_balken = balken(energie, 100, breite=8)
    titel = f" Schild • R {runde:3d} • E {energie:3d} {energie_balken}"[:inner_breite]
    print(f"║{titel:<{inner_breite}}║")
    highscore_zeile = f" Highscore: {highscore:3d} Runden"[:inner_breite]
    print(f"║{highscore_zeile:<{inner_breite}}║")
    print(rahmen_mitte)
    for line in grid_zu_strings(grid, breite):
        print(f"║ {line} ║")
    print(rahmen_mitte)
    # Zähler pro Typ umgebrochen anzeigen, damit der rechte Rahmen bündig bleibt
    counts = zaehle_typen(grid)
    platz = max(1, inner_breite - 4)
    for z_zeile in formatiere_zaehler(counts, platz):
        print(f"║  {z_zeile:<{platz}}  ║")
    print(rahmen_unten)
    print("Drücke Enter zum Filtern (Strg+C / Strg+D zum Beenden)")

def frage(text: str, standard: str) -> str:
    try:
        print(f"{text} (z. B. {standard}): ", end="", flush=True)
        return input().strip() or standard
    except EOFError:
        print(standard)
        return standard

def main() -> None:
    # Start-Parameter abfragen (mit Defaults)
    name = frage("Wie heißt du?", "Fifo")
    try:
        breite = int(frage("Feldbreite", "40"))
    except ValueError:
        breite = 40
    try:
        hoehe = int(frage("Feldhöhe", "10"))
    except ValueError:
        hoehe = 10
    try:
        dichte = float(frage("Kakerlaken-Dichte (0.0–1.0)", "0.15"))
    except ValueError:
        dichte = 0.15

    highscore = lade_highscore()
    print(f"\nHallo {name}! Der Schild wird aktiviert... (Highscore: {highscore} Runden)")
    time.sleep(0.5)

    breite = max(10, breite)
    hoehe = max(3, hoehe)
    runde = 0
    energie = 100
    grid = erzeuge_feld(breite, hoehe, dichte)
    letzter_spawn = time.time()
    spawn_intervall = 3.0  # Sekunden
    demo_schritte = 0

    while True:
        zeichne_feld(grid, runde, energie, breite, highscore)
        
        # Auf Eingabe warten mit Timeout (1 Sekunde) für automatischen Spawn
        ready, _, _ = select.select([sys.stdin], [], [], 1.0)
        
        # Passive Energie-Regeneration: 1 Punkt pro Sekunde Warten
        energie = min(100, energie + 1)
        
        jetzt = time.time()
        # Automatischer Spawn im Zeitintervall
        if jetzt - letzter_spawn >= spawn_intervall:
            spawn_kaekelaken(grid, anzahl=random.randint(2, 4))
            letzter_spawn = jetzt
            # Neu zeichnen nach Spawn
            zeichne_feld(grid, runde, energie, breite, highscore)
            # Kurz warten damit man den Spawn sieht
            time.sleep(0.3)
            if not ready:
                continue  # Erneut auf Eingabe warten

        if ready:
            eingabe = sys.stdin.readline()
            if not eingabe:  # EOF ohne Terminal -> kurze Demo ausführen
                if demo_schritte >= 3:
                    print("\nDemo beendet. Der Zaun bleibt stehen.")
                    break
                demo_schritte += 1
                time.sleep(0.25)

            # Filter anwenden
            filter_kaekelaken(grid)
            runde += 1
            energie = max(0, energie - 5)  # Filter kostet Energie

            # Wenn alles sauber: neues Feld spawnen
            if ist_sauber(grid):
                print("\nAlle Kakerlaken verjagt! Neues Feld entsteht...")
                time.sleep(0.8)
                grid = erzeuge_feld(breite, hoehe, dichte)
                energie = min(100, energie + 20)  # Erholung
                letzter_spawn = time.time()

            if energie <= 0:
                print("\nEnergie leer! Der Schild fällt zusammen.")
                print(f"Du hast {runde} Runden durchgehalten.")
                if runde > highscore:
                    highscore = runde
                    speichere_highscore(highscore)
                    print(f"🎉 NEUER HIGHSCORE: {highscore} Runden!")
                else:
                    print(f"Highscore: {highscore} Runden")
                break

if __name__ == "__main__":
    main()