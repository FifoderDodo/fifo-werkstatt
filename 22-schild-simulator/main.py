import random
import time
import sys

# Kakerlaken-Symbole – verschiedene „Störzeichen“
KAKERLAKEN = ["§", "¶", "Þ", "ß", "¤", "ð", "ø", "þ"]

# Einfacher Filter: ersetzt alle Kakerlaken-Symbole durch Leerzeichen
def filter_kaekelaken(text: str) -> str:
    for k in KAKERLAKEN:
        text = text.replace(k, " ")
    return text

# Erzeugt ein „verkaekeltes“ Feld als String
def erzeuge_feld(breite: int = 40, hoehe: int = 10, dichte: float = 0.15) -> str:
    zeilen = []
    for _ in range(hoehe):
        zeile = []
        for _ in range(breite):
            if random.random() < dichte:
                zeile.append(random.choice(KAKERLAKEN))
            else:
                zeile.append("·")  # Hintergrund
        zeilen.append("".join(zeile))
    return "\n".join(zeilen)

# Zeichnet das Feld mit Rahmen
def zeichne_feld(feld: str, runde: int, energie: int) -> None:
    # Terminal löschen (ANSI) – funktioniert in den meisten Terminals
    print("\033[2J\033[H", end="")
    print("╔" + "═" * 42 + "╗")
    print(f"║  Schild-Simulator  •  Runde {runde:3d}  •  Energie {energie:3d}  ║")
    print("╠" + "═" * 42 + "╣")
    for zeile in feld.split("\n"):
        print(f"║ {zeile} ║")
    print("╚" + "═" * 42 + "╝")
    print("Drücke Enter zum Filtern (Strg+C / Strg+D zum Beenden)")

def frage(text: str, standard: str) -> str:
    try:
        print(f"{text} (z. B. {standard}): ", end="", flush=True)
        return input().strip() or standard
    except EOFError:
        print("\nTschüss! Der Zaun bleibt stehen.")
        sys.exit(0)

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

    print(f"\nHallo {name}! Der Schild wird aktiviert...")
    time.sleep(0.5)

    runde = 0
    energie = 100
    feld = erzeuge_feld(breite, hoehe, dichte)

    while True:
        zeichne_feld(feld, runde, energie)
        try:
            eingabe = input()
        except EOFError:
            print("\nTschüss! Der Zaun bleibt stehen.")
            break

        # Filter anwenden
        feld = filter_kaekelaken(feld)
        runde += 1
        energie = max(0, energie - 5)  # Filter kostet Energie

        # Wenn alles sauber: neues Feld spawnen
        if all(c in " ·" for c in feld):
            print("\nAlle Kakerlaken verjagt! Neues Feld entsteht...")
            time.sleep(0.8)
            feld = erzeuge_feld(breite, hoehe, dichte)
            energie = min(100, energie + 20)  # Erholung

        if energie <= 0:
            print("\nEnergie leer! Der Schild fällt zusammen.")
            print(f"Du hast {runde} Runden durchgehalten.")
            break

if __name__ == "__main__":
    main()