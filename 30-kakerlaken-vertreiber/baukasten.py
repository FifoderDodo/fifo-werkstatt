"""Fifos Baukasten: kleine, getestete Helfer. Benutzen mit: from baukasten import frage_zahl, balken
Nicht ändern, nur benutzen (das Programm legt die Datei bei jedem Schritt frisch hin)."""
import random


def frage_zahl(text, standard, mini=None, maxi=None):
    """Fragt nach einer ganzen Zahl; leer, Quatsch oder kein Eingabe-Kanal: Standardwert. Hält sie zwischen mini und maxi."""
    try:
        roh = input(f"{text} (z. B. {standard}): ").strip()
    except EOFError:                       # im Browser oder im Test gibt's manchmal gar keine Eingabe
        roh = ""
    try:
        zahl = int(roh) if roh else standard
    except ValueError:
        zahl = standard                    # „fünf“ versteh ich nicht, dann eben der Standard
    if mini is not None:
        zahl = max(mini, zahl)
    if maxi is not None:
        zahl = min(maxi, zahl)
    return zahl


def frage_wahl(text, optionen, standard=0):
    """Lässt aus einer Liste wählen (Nummer oder Name); gibt den gewählten Eintrag zurück."""
    print(text)
    for i, o in enumerate(optionen, 1):
        print(f"  {i}) {o}")
    try:
        roh = input(f"Deine Wahl (z. B. {standard + 1}): ").strip().lower()
    except EOFError:
        roh = ""
    if roh.isdigit() and 1 <= int(roh) <= len(optionen):
        return optionen[int(roh) - 1]
    treffer = [o for o in optionen if str(o).lower() == roh]
    return treffer[0] if treffer else optionen[standard]


def balken(wert, maxi, breite=20, zeichen="█"):
    """Ein Balken aus Klötzchen, z. B. balken(3, 10) -> '██████··············'."""
    voll = 0 if maxi <= 0 else round(max(0, min(wert, maxi)) / maxi * breite)
    return zeichen * voll + "·" * (breite - voll)


def tabelle(zeilen, kopf=None):
    """Hübsche Text-Tabelle aus einer Liste von Listen; gibt einen Text zurück (selber print-en)."""
    alle = ([list(map(str, kopf))] if kopf else []) + [list(map(str, z)) for z in zeilen]
    if not alle:
        return ""
    breiten = [max(len(z[i]) if i < len(z) else 0 for z in alle) for i in range(max(map(len, alle)))]
    text = [" | ".join(z[i].ljust(breiten[i]) if i < len(z) else " " * breiten[i] for i in range(len(breiten))).rstrip() for z in alle]
    if kopf:
        text.insert(1, "-+-".join("-" * b for b in breiten))
    return "\n".join(text)


def zufall_mit_seed(seed=42):
    """Eigener Zufall, der jedes Mal gleich ausgeht (gut für Tests): r = zufall_mit_seed(7); r.randint(1, 6)."""
    return random.Random(seed)


def wuerfel(seiten=6, anzahl=1, rng=None):
    """Würfelt anzahl Würfel und gibt die Liste der Augen zurück."""
    r = rng or random
    return [r.randint(1, seiten) for _ in range(anzahl)]


def ki_lesen(rat, erlaubte):
    """Liest erlaubte Wörter aus einer KI-Antwort in Sätzen, egal welches Format: [(wort, text danach)], in Reihenfolge, ohne Doppelte."""
    import re
    t = str(rat or "")
    treffer = sorted((m.start(), m.end(), w) for w in dict.fromkeys(erlaubte)
                     for m in [re.search(r"(?<!\w)" + re.escape(w) + r"(?!\w)", t, re.I)] if m)
    return [(w, t[e:treffer[i + 1][0] if i + 1 < len(treffer) else len(t)].strip(" :-|,.;!?\n")[:120]) for i, (_, e, w) in enumerate(treffer)]


if __name__ == "__main__":                 # Selbsttest: python baukasten.py
    import builtins
    eingaben = iter(["7", "", "zwölf", "99", "2", "birne"])
    builtins.input = lambda _="": next(eingaben)
    assert frage_zahl("Wie viele?", 3) == 7 and frage_zahl("Wie viele?", 3) == 3 and frage_zahl("x", 4) == 4
    assert frage_zahl("x", 5, maxi=10) == 10
    assert frage_wahl("Obst?", ["apfel", "birne"]) == "birne" and frage_wahl("Obst?", ["apfel", "birne"]) == "birne"
    builtins.input = lambda _="": (_ for _ in ()).throw(EOFError)
    assert frage_zahl("x", 9) == 9 and frage_wahl("x", ["a", "b"], 1) == "b"
    assert balken(3, 10, 10) == "███·······" and balken(99, 10, 4) == "████" and balken(1, 0, 3) == "···"
    t = tabelle([["Dodo", 3], ["Krähe", 12]], ["Tier", "Zahl"])
    assert t.splitlines()[0] == "Tier  | Zahl" and t.splitlines()[1] == "------+-----" and tabelle([]) == "", t
    assert wuerfel(6, 3, zufall_mit_seed(1)) == wuerfel(6, 3, zufall_mit_seed(1)) and all(1 <= w <= 6 for w in wuerfel(6, 50))
    ak = ["essen", "schlafen", "malen"]
    assert ki_lesen("Heute würde ich erst Malen, danach essen. Malen ist gut.", ak) == [("malen", "danach"), ("essen", "Malen ist gut")]
    assert ki_lesen("essen: Beeren holen | schlafen: früh", ak) == [("essen", "Beeren holen"), ("schlafen", "früh")]
    assert ki_lesen("", ak) == [] and ki_lesen(None, ak) == [] and ki_lesen("Vergessen? Schlafende Dodos.", ak) == []
    print("baukasten.py Selbsttest ok")


# Übersetzt Text in Morsecode. (aus „Zischende Maschinen und blinkende Signale“)
MORSE = {'a': '.-', 'b': '-...', 'c': '-.-.', 'd': '-..', 'e': '.', 'f': '..-.', 'g': '--.', 'h': '....', 'i': '..',
         'j': '.---', 'k': '-.-', 'l': '.-..', 'm': '--', 'n': '-.', 'o': '---', 'p': '.--.', 'q': '--.-', 'r': '.-.',
         's': '...', 't': '-', 'u': '..-', 'v': '...-', 'w': '.--', 'x': '-..-', 'y': '-.--', 'z': '--..'}

def morsen(text):
    # Buchstaben mit Leerzeichen trennen, Wörter mit ' / '
    return ' / '.join(' '.join(MORSE[b] for b in wort if b in MORSE) for wort in text.lower().split())
