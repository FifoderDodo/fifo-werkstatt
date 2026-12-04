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
    """Moduliert die Frequenzen mit Sweep oder Jitter."""
    if not frequenzen:
        return []
    modulierte = []
    n = len(frequenzen)
    for i, f in enumerate(frequenzen):
        if art == "sweep":
            # Sanfter Sweep nach oben und unten
            import math
            faktor = math.sin((i / max(1, n - 1)) * 2 * math.pi)
            modulierte.append(int(f + faktor * 2000))
        elif art == "jitter":
            # Zufälliges Springen
            import random
            modulierte.append(int(f + random.randint(-800, 800)))
        else:
            modulierte.append(f)
    return modulierte


def darstellen(frequenzen: list[int], breite: int = 40) -> str:
    from baukasten import balken
    max_val = max(frequenzen) if frequenzen else 1
    min_val = min(frequenzen) if frequenzen else 0
    bereich = max(1, max_val - min_val)
    zeilen = []
    for f in frequenzen:
        rel = int(((f - min_val) / bereich) * breite)
        zeilen.append(balken(rel, breite, breite=breite, zeichen='█'))
    return "\n".join(zeilen)


def demo() -> None:
    """Demo: zeigt 3 Zyklen moduliertes Ultraschall-Muster."""
    from time import sleep

    basis_hz = 22000  # Ultraschall, kaum hörbar
    dauer_ms = 200
    abtastung_hz = 50
    arten = ["sweep", "jitter", "sweep"]

    for zyklus, art in enumerate(arten):
        roh = basisfrequenz(dauer_ms, abtastung_hz, basis_hz)
        mod = modulieren(roh, art)
        print(f"\nZyklus {zyklus + 1}/3 – Ultraschall {basis_hz} Hz ({art}):")
        print(darstellen(mod, breite=30))
        sleep(0.5)
    print("\nDemo fertig – Kakerlaken sollten jetzt weg sein.")


def main():
    name = frage("Wie heißt du?", "Fifo")
    print("Hallo", name)
    print("Starte Kakerlaken-Vertreiber Demo …")
    demo()


if __name__ == "__main__":
    main()