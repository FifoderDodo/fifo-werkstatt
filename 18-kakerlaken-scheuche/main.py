def frage(text, standard):
    """Fragt mit Standardwert ab, fängt EOFError freundlich ab und beendet das Programm."""
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        return "4"


def menü_zeigen():
    """Zeigt das Hauptmenü an."""
    print("\n=== Kakerlaken-Scheuche ===")
    print("1) Simulationsrunde starten")
    print("2) Barriere-Einstellungen ändern")
    print("3) Statistik anzeigen")
    print("4) Beenden")
    print("============================")


def menü_auswahl():
    """Liest Menüwahl ein, Standard ist 1."""
    return frage("Wähle Option", "1")


def simuliere_runde(barriere_freq, barriere_reichweite, barriere_intervall):
    """Platzhalter für eine Simulationsrunde – gibt Dummy-Ergebnis zurück."""
    print(f"\n[Simulation] Frequenz={barriere_freq} Hz, Reichweite={barriere_reichweite} m, Intervall={barriere_intervall} s")
    print("Kakerlake nähert sich... 🪳")
    print("Barriere aktiv! 🔊")
    print("→ Kakerlake abgeschreckt (Demo-Ergebnis)")
    return {"erfolg": True, "distanz": 0.5}


def statistik_zeigen(stats):
    """Zeigt gesammelte Statistik an."""
    if stats["gesamt"] == 0:
        print("\nNoch keine Daten – starte erst eine Runde.")
        return
    print(f"\n=== Statistik ===")
    print(f"Runden gesamt: {stats['gesamt']}")
    print(f"Erfolge:       {stats['erfolge']}")
    print(f"Fehlschläge:   {stats['fehlschläge']}")
    if stats["gesamt"] > 0:
        print(f"Ø Distanz:     {stats['distanz_summe'] / stats['gesamt']:.2f} m")


def einstellungen_ändern(aktuell):
    """Ermöglicht Änderung der Barriere-Parameter."""
    print(f"\nAktuell: Frequenz={aktuell['freq']} Hz, Reichweite={aktuell['reich']} m, Intervall={aktuell['intervall']} s")
    neu_freq = frage("Neue Frequenz (Hz)", str(aktuell['freq']))
    neu_reich = frage("Neue Reichweite (m)", str(aktuell['reich']))
    neu_intervall = frage("Neues Intervall (s)", str(aktuell['intervall']))
    try:
        return {
            "freq": int(neu_freq),
            "reich": float(neu_reich),
            "intervall": float(neu_intervall)
        }
    except ValueError:
        print("Ungültige Eingabe – behalte alte Werte.")
        return aktuell


def main():
    # Standard-Einstellungen
    einstellungen = {"freq": 25000, "reich": 3.0, "intervall": 0.5}
    stats = {"gesamt": 0, "erfolge": 0, "fehlschläge": 0, "distanz_summe": 0.0}

    print("Willkommen bei der Kakerlaken-Scheuche! 🪳🚫")

    # Barriere-Parameter beim Start einlesen (Defaults gelten bei leerer Eingabe)
    print("\n--- Barriere-Parameter ---")
    neu_freq = frage("Frequenz (Hz)", str(einstellungen["freq"]))
    neu_reich = frage("Reichweite (m)", str(einstellungen["reich"]))
    neu_intervall = frage("Intervall (s)", str(einstellungen["intervall"]))
    try:
        einstellungen = {
            "freq": int(neu_freq),
            "reich": float(neu_reich),
            "intervall": float(neu_intervall)
        }
    except ValueError:
        print("Ungültige Eingabe – nutze Standardwerte.")

    while True:
        menü_zeigen()
        wahl = menü_auswahl()

        if wahl == "1":
            ergebnis = simuliere_runde(einstellungen["freq"], einstellungen["reich"], einstellungen["intervall"])
            stats["gesamt"] += 1
            stats["distanz_summe"] += ergebnis["distanz"]
            if ergebnis["erfolg"]:
                stats["erfolge"] += 1
            else:
                stats["fehlschläge"] += 1

        elif wahl == "2":
            einstellungen = einstellungen_ändern(einstellungen)

        elif wahl == "3":
            statistik_zeigen(stats)

        elif wahl == "4":
            print("\nTschüss! Barriere wird deaktiviert. 👋")
            break

        else:
            print("Unbekannte Option – bitte 1 bis 4 wählen.")


if __name__ == "__main__":
    main()