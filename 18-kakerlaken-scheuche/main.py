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


def _zeichne_ascii(barriere_reichweite, distanz, barriere_aktiv):
    """Erzeugt eine einfache ASCII-Darstellung: Barriere bei Reichweite, Kakerlake bei Distanz."""
    # Skalierung: 1 Meter = 4 Zeichen, max 60 Zeichen Breite
    skala = 4
    max_breite = 60
    barriere_pos = int(barriere_reichweite * skala)
    kakerlake_pos = int(max(0, distanz) * skala)
    # Begrenzen auf Anzeigebereich
    barriere_pos = min(barriere_pos, max_breite - 1)
    kakerlake_pos = min(kakerlake_pos, max_breite - 1)

    linie = [" "] * max_breite
    # Barriere markieren
    if barriere_aktiv:
        linie[barriere_pos] = "█"  # aktiv: voller Block
    else:
        linie[barriere_pos] = "░"  # inaktiv: halber Block
    # Kakerlake markieren
    if kakerlake_pos != barriere_pos:
        linie[kakerlake_pos] = "🪳"
    else:
        linie[kakerlake_pos] = "💥"  # Kollision

    # Distanz-Marker alle 5 m
    for m in range(0, int(max_breite / skala) + 1, 5):
        pos = m * skala
        if pos < max_breite and linie[pos] == " ":
            linie[pos] = "·"

    return "".join(linie)


def simuliere_runde(barriere_freq, barriere_reichweite, barriere_intervall):
    """Simuliert eine Runde: Kakerlake nähert sich, Barriere pulsiert, Ergebnis wird ermittelt."""
    import random
    import time

    # Startdistanz zufällig außerhalb der Reichweite (4-10 m)
    start_distanz = random.uniform(barriere_reichweite + 1.0, 10.0)
    distanz = start_distanz
    geschwindigkeit = 0.5  # m/s Annäherung
    zeit_schritt = 0.1     # Simulationsschritt in Sekunden
    barriere_aktiv = False
    zeit_seit_puls = 0.0

    print(f"\n[Simulation] Frequenz={barriere_freq} Hz, Reichweite={barriere_reichweite} m, Intervall={barriere_intervall} s")
    print(f"Kakerlake startet bei {distanz:.1f} m Entfernung. 🪳")
    print(f"Legende: █ Barriere aktiv, ░ Barriere inaktiv, 🪳 Kakerlake, 💥 Kollision, · 5m-Marker")
    print(_zeichne_ascii(barriere_reichweite, distanz, barriere_aktiv))

    while distanz > 0:
        # Zeit fortschreiten
        zeit_seit_puls += zeit_schritt

        # Barriere pulsiert im Intervall
        if zeit_seit_puls >= barriere_intervall:
            barriere_aktiv = True
            zeit_seit_puls = 0.0
            print(f"  Barriere pulsiert! 🔊 (Distanz: {distanz:.1f} m)")
        else:
            barriere_aktiv = False

        # Kakerlake nähert sich
        distanz -= geschwindigkeit * zeit_schritt
        if distanz < 0:
            distanz = 0

        # ASCII-Visualisierung jedes Schritt (kann bei Bedarf gedrosselt werden)
        print(_zeichne_ascii(barriere_reichweite, distanz, barriere_aktiv))

        # Prüfen ob Barriere wirkt (nur wenn aktiv und in Reichweite)
        if barriere_aktiv and distanz <= barriere_reichweite:
            # Wirkungswahrscheinlichkeit: höher bei höherer Frequenz, niedrigerer Distanz
            basis_wahrscheinlichkeit = 0.3
            freq_bonus = min(barriere_freq / 50000, 0.4)  # max +40% bei 50k Hz
            distanz_faktor = 1.0 - (distanz / barriere_reichweite)  # 0 bis 1
            wahrscheinlichkeit = basis_wahrscheinlichkeit + freq_bonus + distanz_faktor * 0.3
            wahrscheinlichkeit = min(wahrscheinlichkeit, 0.95)

            if random.random() < wahrscheinlichkeit:
                print(f"→ Kakerlake abgeschreckt bei {distanz:.2f} m! ✅")
                return {"erfolg": True, "distanz": round(distanz, 2)}

        # Kurze Pause für Lesbarkeit (nur in Demo, nicht im Test)
        # time.sleep(0.05)  # Auskommentiert für schnelle Tests

    print(f"→ Kakerlake durchgebrochen bei 0.00 m! ❌")
    return {"erfolg": False, "distanz": 0.0}


def statistik_zeigen(stats):
    """Zeigt gesammelte Statistik an."""
    if stats["gesamt"] == 0:
        print("\nNoch keine Daten – starte erst eine Runde.")
        return
    print(f"\n=== Statistik ===")
    print(f"Runden gesamt: {stats['gesamt']}")
    print(f"Erfolge:       {stats['erfolge']}")
    print(f"Fehlschläge:   {stats['fehlschläge']}")
    if stats["erfolge"] > 0:
        print(f"Ø Distanz (Erfolge): {stats['distanz_summe'] / stats['erfolge']:.2f} m")
    else:
        print("Ø Distanz (Erfolge): – (keine Erfolge)")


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
        try:
            menü_zeigen()
            wahl = menü_auswahl()
        except EOFError:
            wahl = "4"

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
            print("\n=== Zusammenfassung ===")
            statistik_zeigen(stats)
            print("Tschüss! Barriere wird deaktiviert. 👋")
            break

        else:
            print("Unbekannte Option – bitte 1 bis 4 wählen.")


if __name__ == "__main__":
    main()