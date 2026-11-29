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


class Spieler:
    def __init__(self, name):
        self.name = name
        self.inventar = []
        self.muenzen = 0
        self.ausdauer = 5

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


def main():
    name = frage("Wie heißt du?", "Fifo")
    spieler = Spieler(name)
    print(f"Hallo {name}! Dein Abenteuer gegen das Krabbeln beginnt.")

    # Erster Schritt: virtueller Besen entsteht
    besen = Besen("Holzbesen")
    spieler.besen_aufheben(besen)
    spieler.inventar_zeigen()

    print("\nDrücke Enter, um fortzufahren...")
    try:
        input()
    except EOFError:
        pass

    print("Bis zum nächsten Schritt, tapferer Feger!")


if __name__ == "__main__":
    main()