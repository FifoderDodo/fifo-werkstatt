def frage(text, standard):
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return standard


def basisfrequenz(dauer_ms: int, abtastung_hz: int, basis_hz: int) -> list[int]:
    """Erzeugt konstante Basisfrequenz-Liste für gegebene Dauer."""
    anzahl = max(1, (dauer_ms * abtastung_hz) // 1000)
    return [basis_hz] * anzahl


def modulieren(frequenzen: list[int], art: str) -> list[int]:
    print(f"kommt noch: modulieren({art})")
    return frequenzen


def darstellen(frequenzen: list[int], breite: int = 40) -> str:
    print(f"kommt noch: darstellen({len(frequenzen)} Werte)")
    return ""


def demo() -> None:
    """Demo: zeigt 3 Zyklen moduliertes Ultraschall-Muster."""
    from time import sleep
    from baukasten import balken

    basis_hz = 22000  # Ultraschall, kaum hörbar
    dauer_ms = 200
    abtastung_hz = 50

    for zyklus in range(3):
        roh = basisfrequenz(dauer_ms, abtastung_hz, basis_hz)
        mod = modulieren(roh, "sweep")
        # einfache Visualisierung: Frequenzabweichung als Balken
        mitte = basis_hz
        max_abw = 2000
        linien = []
        for f in mod[::max(1, len(mod) // 10)]:
            abw = min(max_abw, abs(f - mitte))
            linien.append(balken(abw, max_abw, breite=30, zeichen='▓'))
        print(f"\nZyklus {zyklus + 1}/3 – Ultraschall {basis_hz} Hz moduliert:")
        print("\n".join(linien))
        sleep(0.5)
    print("\nDemo fertig – Kakerlaken sollten jetzt weg sein.")


def main():
    name = frage("Wie heißt du?", "Fifo")
    print("Hallo", name)
    print("Starte Kakerlaken-Vertreiber Demo …")
    demo()


if __name__ == "__main__":
    main()