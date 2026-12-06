import time
import os

HIGHSCORE_DATEI = "highscore.txt"

def lade_highscore() -> int:
    """Lädt den Highscore aus der Datei, gibt 0 zurück bei Fehler."""
    try:
        with open(HIGHSCORE_DATEI, "r", encoding="utf-8") as f:
            inhalt = f.read().strip()
            return int(inhalt) if inhalt else 0
    except Exception:
        return 0


def speichere_highscore(wert: int) -> None:
    """Speichert den Highscore in die Datei."""
    try:
        with open(HIGHSCORE_DATEI, "w", encoding="utf-8") as f:
            f.write(str(wert))
    except Exception:
        pass  # Still fehlschlagen, Spiel läuft weiter


def frage(text, standard):
    """Fragt eine Eingabe mit Standardwert ab, fängt EOFError ab."""
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return standard


def lade_fragen():
    """Gibt die Liste der Quiz-Fragen zurück (10 Fragen zu Dezember-Sternbildern)."""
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
        {
            "frage": "Welches Sternbild bilden die beiden hellen Sterne Castor und Pollux als 'Brüderpaar'?",
            "optionen": ["Zwillinge (Gemini)", "Fuhrmann (Auriga)", "Krebs (Cancer)", "Löwe (Leo)"],
            "antwort": "Zwillinge (Gemini)",
            "erklaerung": "Castor (Alpha Geminorum) und Pollux (Beta Geminorum) markieren die Häupter der Zwillinge – im Dezember hoch im Osten."
        },
        {
            "frage": "Welcher gelblich leuchtende Stern ist der Hauptstern des Fuhrmanns (Auriga) und der sechsthellste am Nachthimmel?",
            "optionen": ["Capella", "Aldebaran", "Prokyon", "Rigel"],
            "antwort": "Capella",
            "erklaerung": "Capella (Alpha Aurigae) ist ein gelber Riese, 42 Lichtjahre entfernt – im Dezember steht er fast im Zenit."
        },
        {
            "frage": "Wie heißt der helle Stern im Kleinen Hund (Canis Minor), der mit Sirius und Beteigeuze das Winter-Dreieck bildet?",
            "optionen": ["Prokyon", "Rigel", "Capella", "Aldebaran"],
            "antwort": "Prokyon",
            "erklaerung": "Prokyon (Alpha Canis Minoris) ist mit 0,34 mag der achthellste Stern – zusammen mit Sirius und Beteigeuze spannt er das Winter-Dreieck."
        },
        {
            "frage": "Wie nennt man den offenen Sternhaufen im Stier, der als 'Siebenstern' oder 'Plejaden' bekannt ist?",
            "optionen": ["Plejaden", "Hyaden", "Praesepe", "h und Chi Persei"],
            "antwort": "Plejaden",
            "erklaerung": "Die Plejaden (M45) sind ein junger Sternhaufen, 440 Lj entfernt – im Dezember gut mit bloßem Auge als kleines 'Wägelchen' sichtbar."
        },
        {
            "frage": "Welches Sternbild zeigt ein markantes 'W' (bzw. 'M') aus fünf hellen Sternen und ist im Dezember hoch im Norden zu sehen?",
            "optionen": ["Kassiopeia", "Cepheus", "Andromeda", "Perseus"],
            "antwort": "Kassiopeia",
            "erklaerung": "Kassiopeia mit ihren fünf Hauptsternen (Schedar, Caph, Gamma, Ruchbah, Segin) bildet ein breites W – zirkumpolär, also das ganze Jahr sichtbar."
        },
        {
            "frage": "Welcher Stern im Perseus ändert alle 2,87 Tage seine Helligkeit und heißt 'Dämonenstern'?",
            "optionen": ["Algol", "Mirfak", "Algenib", "Almach"],
            "antwort": "Algol",
            "erklaerung": "Algol (Beta Persei) ist ein bedeckungsveränderlicher Stern – alle 2,87 Tage sinkt seine Helligkeit von 2,1 auf 3,4 mag für wenige Stunden."
        },
        {
            "frage": "Welches Sternbild beherbergt die Andromedagalaxie (M31), die mit bloßem Auge als nebliger Fleck sichtbar ist?",
            "optionen": ["Andromeda", "Pegasus", "Dreieck (Triangulum)", "Kassiopeia"],
            "antwort": "Andromeda",
            "erklaerung": "Die Andromedagalaxie (M31) liegt 2,5 Mio. Lj entfernt im Sternbild Andromeda – im Dezember abends hoch im Südwesten zu finden."
        },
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


def frage_neustart() -> bool:
    """Fragt ab, ob das Spiel per Enter neu gestartet werden soll."""
    try:
        antwort = input("\nNochmal spielen? (Enter für Neustart, 'n' zum Beenden): ").strip().lower()
        return antwort not in ("n", "nein", "q", "quit", "exit")
    except EOFError:
        return False


def main():
    name = frage("Wie heißt du?", "Fifo")
    print(f"Hallo {name}! Willkommen beim Sternen-Quiz (Dezember-Himmel).")
    runden = 0
    max_runden = 5
    while runden < max_runden:
        runden += 1
        print("\n10 Fragen, 3 Minuten – viel Spaß!")
        fragen = lade_fragen()
        start = time.time()
        zeit_limit = 180
        punkte = spiele_quiz(fragen, start, zeit_limit)
        ende = time.time()
        zeit_abgelaufen = (ende - start) >= zeit_limit
        zeige_ergebnis(punkte, len(fragen), ende - start, zeit_abgelaufen)

        # Highscore laden, vergleichen, speichern, anzeigen
        highscore = lade_highscore()
        if punkte > highscore:
            speichere_highscore(punkte)
            print(f"\n🎉 NEUER HIGHSCORE: {punkte} Punkte!")
        else:
            print(f"\nHighscore: {highscore} Punkte")

        if not frage_neustart():
            print(f"\nDanke fürs Spielen, {name}! Bis zum nächsten Sternenhimmel! ✨")
            break


if __name__ == "__main__":
    main()