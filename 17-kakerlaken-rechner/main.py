import os


HIGHSCORE_DATEI = "highscore.txt"


def lade_highscore():
    """Lädt den Highscore aus der Datei. Gibt (min_feger, name) oder (None, None) zurück."""
    if not os.path.exists(HIGHSCORE_DATEI):
        return None, None
    try:
        with open(HIGHSCORE_DATEI, "r", encoding="utf-8") as f:
            inhalt = f.read().strip()
        if not inhalt:
            return None, None
        teile = inhalt.split("|")
        if len(teile) == 2:
            return int(teile[0]), teile[1]
    except (ValueError, OSError):
        pass
    return None, None


def speichere_highscore(feger, name):
    """Speichert den neuen Highscore in die Datei."""
    try:
        with open(HIGHSCORE_DATEI, "w", encoding="utf-8") as f:
            f.write(f"{feger}|{name}")
    except OSError:
        print("⚠️ Highscore konnte nicht gespeichert werden.")


def frage(text, standard):
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return standard


class Besen:
    """Ein virtueller Besen zum Kakerlaken-Fegen."""
    def __init__(self, name="Holzbesen"):
        self.name = name
        self.haltbarkeit = 10

    def __str__(self):
        return f"{self.name} (Haltbarkeit: {self.haltbarkeit})"

    def fegen(self):
        if self.haltbarkeit > 0:
            self.haltbarkeit -= 1
            return True
        return False


class Kakerlake:
    """Eine virtuelle Kakerlake, die gefegt werden kann."""
    def __init__(self, name="Kakerlake"):
        self.name = name
        self.vertrieben = False

    def __str__(self):
        return f"{self.name}"


class Spieler:
    def __init__(self, name):
        self.name = name
        self.inventar = []
        self.muenzen = 0
        self.ausdauer = 5
        self.kakerlaken_vertrieben = 0
        self.feger_zaehler = 0

    def besen_aufheben(self, besen):
        self.inventar.append(besen)
        print(f"{self.name} hebt einen {besen.name} auf!")

    def inventar_zeigen(self):
        if not self.inventar:
            print("Inventar ist leer.")
        else:
            print("Inventar:")
            for i, gegenstand in enumerate(self.inventar, 1):
                print(f"  {i}. {gegenstand}")

    def hat_besen(self):
        for gegenstand in self.inventar:
            if isinstance(gegenstand, Besen):
                return gegenstand
        return None


def kakerlake_begegnen(spieler):
    """Zufällige Begegnung mit einer Kakerlake. Gibt True zurück, wenn vertrieben."""
    print("\n🪳 *Krabbel, krabbel* – Eine Kakerlake erscheint!")
    kakerlake = Kakerlake()
    print(f"Eine {kakerlake}.")

    if spieler.ausdauer <= 0:
        print("Du bist zu erschöpft, um zu handeln. Die Kakerlake entkommt...")
        return False

    besen = spieler.hat_besen()
    if not besen:
        print("Du hast keinen Besen! Die Kakerlake entkommt...")
        return False

    print(f"Dein {besen.name} liegt bereit. Ausdauer: {spieler.ausdauer}")
    aktion = frage("Was tust du? (fegen/fliehen)", "fegen").lower()

    if aktion == "fegen":
        if besen.fegen():
            spieler.ausdauer -= 1
            spieler.feger_zaehler += 1
            kakerlake.vertrieben = True
            print(f"Schwupp! Du fegst die {kakerlake.name} weg. Besen: {besen}, Ausdauer: {spieler.ausdauer}")
            return True
        else:
            print("Dein Besen ist kaputt! Die Kakerlake entkommt...")
            return False
    elif aktion == "fliehen":
        print("Du rennst weg. Die Kakerlake entkommt...")
        return False
    else:
        print("Unentschlossenheit... Die Kakerlake entkommt...")
        return False


def main():
    name = frage("Wie heißt du?", "Fifo")
    spieler = Spieler(name)
    print(f"Hallo {name}! Dein Abenteuer gegen das Krabbeln beginnt.")

    # Erster Schritt: virtueller Besen entsteht
    besen = Besen("Holzbesen")
    spieler.besen_aufheben(besen)
    spieler.inventar_zeigen()

    # Schleife: Kakerlaken erscheinen, bis 3 vertrieben oder Ausdauer 0
    while spieler.kakerlaken_vertrieben < 3 and spieler.ausdauer > 0:
        vertrieben = kakerlake_begegnen(spieler)
        if vertrieben:
            spieler.kakerlaken_vertrieben += 1
            spieler.muenzen += 1
            print(f"Kakerlaken vertrieben: {spieler.kakerlaken_vertrieben}/3 | Münzen: {spieler.muenzen}/3")

    # Highscore laden und anzeigen
    highscore_feger, highscore_name = lade_highscore()
    if highscore_feger is not None:
        print(f"\n🏆 Aktueller Highscore: {highscore_feger} Feger von {highscore_name}")
    else:
        print("\n🏆 Noch kein Highscore vorhanden.")

    if spieler.kakerlaken_vertrieben >= 3:
        print(f"\n🎉 Du hast 3 Kakerlaken vertrieben und {spieler.muenzen} Münzen gesammelt! Ziel erreicht.")
        print(f"Du hast dafür {spieler.feger_zaehler} Feger gebraucht.")

        # Highscore prüfen und speichern
        if highscore_feger is None or spieler.feger_zaehler < highscore_feger:
            print(f"🎊 Neuer Highscore! {spieler.feger_zaehler} Feger (bisher: {highscore_feger if highscore_feger else 'keiner'})")
            speichere_highscore(spieler.feger_zaehler, spieler.name)
        elif spieler.feger_zaehler == highscore_feger:
            print(f"🤝 Gleichstand mit dem Highscore ({highscore_feger} Feger).")
        else:
            print(f"Highscore nicht geschlagen (Bestwert: {highscore_feger} Feger).")
    else:
        print("\n💤 Ausdauer aufgebraucht. Game Over.")

    print("\nDrücke Enter, um fortzufahren...")
    try:
        input()
    except EOFError:
        pass

    print("Bis zum nächsten Schritt, tapferer Feger!")


if __name__ == "__main__":
    main()