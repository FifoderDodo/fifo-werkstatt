import time

def frage(text, standard):
    """Fragt eine Eingabe mit Standardwert ab, fängt EOFError ab."""
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return standard


def lade_fragen():
    """Gibt die Liste der Quiz-Fragen zurück (hier erst 3, Rest Platzhalter)."""
    return [
        {
            "frage": "Welches Sternbild dominiert den Dezemberhimmel mit seinem markanten Gürtel aus drei Sternen?",
            "optionen": ["Orion", "Großer Bär", "Kassiopeia", "Skorpion"],
            "antwort": "Orion",
            "erklaerung": "Orion ist das auffälligste Wintersternbild – sein Gürtel aus Alnitak, Alnilam und Mintaka leuchtet hell im Süden."
        },
        {
            "frage": "Wie heißt der hellste Stern am Nachthimmel, der im Großen Hund (Canis Major) leuchtet?",
            "optionen": ["Sirius", "Beteigeuze", "Rigel", "Prokyon"],
            "antwort": "Sirius",
            "erklaerung": "Sirius (Alpha Canis Majoris) ist mit -1,46 mag der hellste Fixstern – im Dezember funkelt er tief im Südosten."
        },
        {
            "frage": "Welches Sternbild trägt ein rotes Auge (Aldebaran) und einen V-förmigen Kopf?",
            "optionen": ["Stier (Taurus)", "Zwillinge (Gemini)", "Widder (Aries)", "Fuhrmann (Auriga)"],
            "antwort": "Stier (Taurus)",
            "erklaerung": "Der Stier zeigt den roten Riesen Aldebaran als Auge und die Hyaden als V-förmigen Kopf – neben ihm die Plejaden."
        },
        # Platzhalter für weitere 7 Fragen
        {"frage": "kommt noch: Frage 4", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 5", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 6", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 7", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 8", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 9", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
        {"frage": "kommt noch: Frage 10", "optionen": [], "antwort": "", "erklaerung": "kommt noch"},
    ]


def stelle_frage(frage_dict, nummer, gesamt):
    """Stellt eine einzelne Frage, liest Antwort ein, gibt True bei Richtig zurück."""
    print(f"\n--- Frage {nummer}/{gesamt} ---")
    print(frage_dict["frage"])
    for i, opt in enumerate(frage_dict["optionen"], 1):
        print(f"  {i}) {opt}")
    try:
        eingabe = input("Deine Wahl (1-4): ").strip()
    except EOFError:
        eingabe = ""
    # Erlaube Zahl oder Text
    if eingabe.isdigit():
        idx = int(eingabe) - 1
        if 0 <= idx < len(frage_dict["optionen"]):
            gewaehlt = frage_dict["optionen"][idx]
        else:
            gewaehlt = ""
    else:
        gewaehlt = eingabe
    richtig = (gewaehlt.lower() == frage_dict["antwort"].lower())
    if richtig:
        print("✓ Richtig!", frage_dict["erklaerung"])
    else:
        print(f"✗ Falsch. Richtig: {frage_dict['antwort']}. {frage_dict['erklaerung']}")
    return richtig


def spiele_quiz(fragen, start_zeit, zeit_limit=180):
    """Spielt das Quiz durch, bricht nach zeit_limit Sekunden ab, gibt Punkte zurück."""
    punkte = 0
    for i, f in enumerate(fragen, 1):
        if time.time() - start_zeit >= zeit_limit:
            print(f"\n⏰ Zeit abgelaufen! ({zeit_limit // 60} Minuten)")
            break
        if f["antwort"] == "":
            print(f"\n--- Frage {i}/{len(fragen)} ---")
            print("kommt noch: weitere Fragen")
            continue
        if stelle_frage(f, i, len(fragen)):
            punkte += 1
    return punkte


def zeige_ergebnis(punkte, gesamt, dauer, zeit_abgelaufen=False):
    """Zeigt Endergebnis mit Punkten, Zeit und Hinweis bei Zeitablauf an."""
    print(f"\n=== ERGEBNIS ===")
    print(f"Punkte: {punkte}/{gesamt}")
    print(f"Zeit: {dauer:.0f} Sekunden")
    if zeit_abgelaufen:
        print("⏰ Zeit war abgelaufen!")
    if punkte == gesamt:
        print("Sternen-Meister! 🌟")
    elif punkte >= gesamt * 0.7:
        print("Sternen-Kenner! ✨")
    else:
        print("Sternen-Anfänger – weiter so! 🌌")


def main():
    name = frage("Wie heißt du?", "Fifo")
    print(f"Hallo {name}! Willkommen beim Sternen-Quiz (Dezember-Himmel).")
    print("10 Fragen, 3 Minuten – viel Spaß!")
    fragen = lade_fragen()
    start = time.time()
    zeit_limit = 180
    punkte = spiele_quiz(fragen, start, zeit_limit)
    ende = time.time()
    zeit_abgelaufen = (ende - start) >= zeit_limit
    zeige_ergebnis(punkte, len(fragen), ende - start, zeit_abgelaufen)


if __name__ == "__main__":
    main()