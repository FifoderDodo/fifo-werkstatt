import sys
import time
import random

# ANSI-Farben
GRUEN = "\033[92m"
GELB = "\033[93m"
ROT = "\033[91m"
BRAUN = "\033[33m"
RESET = "\033[0m"

# ---------- kleine Helfer ----------
def frage(text, standard):
    """Fragt mit Standardwert, fängt EOFError (Strg+D) ab."""
    try:
        return input(f"{text} (z. B. {standard}): ").strip() or standard
    except EOFError:
        print("\nKeine Eingabe – watschel weiter.")
        sys.exit(0)

def clear_line():
    """Löscht die aktuelle Zeile (für Animation)."""
    print("\r\033[K", end="", flush=True)

# ---------- simulierte Welt ----------
RAEUME = [
    {"name": "Küche", "verstecke": ["Spülmaschine", "Kühlschrankmotor", "Müllschrank", "Ritzen"]},
    {"name": "Bad", "verstecke": ["Waschbeckenrohr", "WC-Hinterbau", "Bodenablauf", "Schrank"]},
    {"name": "Wohnzimmer", "verstecke": ["Sofaritze", "Kabelkanal", "Bodenleiste", "Pflanztopf"]},
    {"name": "Schlafzimmer", "verstecke": ["Kastenfuß", "Steckdose", "Teppichkante", "Nachttisch"]},
    {"name": "Keller", "verstecke": ["Waschmaschine", "Heizungsrohr", "Kartonstapel", "Lüftung"]},
]

FUND_ARTEN = ["Kotspuren", "Häutungen", "lebende Tiere", "Eipakete", "Fraßspuren"]

def generiere_aktivitaet():
    """Erzeugt zufällige Aktivität pro Versteck (0–100)."""
    return {v: random.randint(0, 100) for r in RAEUME for v in r["verstecke"]}

AKTIVITAET = generiere_aktivitaet()

# ---------- Scan-Logik ----------
def scanne_raum(raum_name, verstecke, empfindlichkeit):
    """Scannt einen Raum, gibt Fundliste zurück."""
    print(f"\n🔎 Scanne: {raum_name}")
    funde = []
    for v in verstecke:
        klar = AKTIVITAET[v]
        # Empfindlichkeit hebt den Wert an
        wert = min(100, klar + (empfindlichkeit - 1) * 15)
        # Animierter Balken
        for i in range(1, 11):
            clear_line()
            print(f"  {v:20s} [{'#'*i}{'.'*(10-i)}] {wert}%", end="", flush=True)
            time.sleep(0.04)
        clear_line()
        if wert >= 30:  # Schwelle für jeglichen Befall
            if wert >= 70:
                stufe = "hoch"
                farbe = ROT
            elif wert >= 50:
                stufe = "mittel"
                farbe = GELB
            else:
                stufe = "gering"
                farbe = BRAUN
            fund_art = random.choice(FUND_ARTEN)
            funde.append((v, wert, stufe, fund_art))
            print(f"  {farbe}🪳 {v}: {wert}% – Befall {stufe}! ({fund_art}){RESET}")
        else:
            print(f"  {GRUEN}✅ {v}: {wert}% – sauber{RESET}")
        time.sleep(0.08)
    return funde

def menue():
    """Zeigt Menü, liest Wahl."""
    print("\n=== KAKERLAKEN-DETEKTOR ===")
    print("1 – Scan starten")
    print("2 – Einstellungen (Empfindlichkeit)")
    print("3 – Beenden")
    return frage("Wahl", "1")

def main():
    empfindlichkeit = 1  # 1=normal, 2=erhöht, 3=hoch
    alle_funde = []

    while True:
        wahl = menue()
        if wahl == "1":
            alle_funde.clear()
            print(f"\n🚀 Starte Suchlauf (Empfindlichkeit {empfindlichkeit})...")
            for r in RAEUME:
                funde = scanne_raum(r["name"], r["verstecke"], empfindlichkeit)
                alle_funde.extend((r["name"], *f) for f in funde)
            # Zusammenfassung
            print("\n=== ZUSAMMENFASSUNG ===")
            if not alle_funde:
                print(f"{GRUEN}Kein Befall entdeckt. Die Dodos atmen auf.{RESET}")
            else:
                for raum, versteck, wert, stufe, fund_art in alle_funde:
                    if stufe == "hoch":
                        farbe = ROT
                    elif stufe == "mittel":
                        farbe = GELB
                    else:
                        farbe = BRAUN
                    print(f"  {farbe}{raum:12s} | {versteck:20s} | {wert:3d}% | {stufe:6s} | {fund_art}{RESET}")

            # Optional in Datei speichern
            if alle_funde:
                speichern = frage("Zusammenfassung in Datei speichern? (j/n)", "n")
                if speichern.lower().startswith("j"):
                    dateiname = frage("Dateiname", "kakerlaken_protokoll.txt")
                    try:
                        with open(dateiname, "w", encoding="utf-8") as f:
                            f.write("=== KAKERLAKEN-DETEKTOR PROTOKOLL ===\n")
                            f.write(f"Empfindlichkeit: {empfindlichkeit}\n")
                            f.write(f"Räume gescannt: {len(RAEUME)}\n\n")
                            for raum, versteck, wert, stufe, fund_art in alle_funde:
                                f.write(f"{raum:12s} | {versteck:20s} | {wert:3d}% | {stufe:6s} | {fund_art}\n")
                        print(f"{GRUEN}Gespeichert unter: {dateiname}{RESET}")
                    except OSError as e:
                        print(f"{ROT}Fehler beim Speichern: {e}{RESET}")
        elif wahl == "2":
            neu = frage("Empfindlichkeit (1–3)", str(empfindlichkeit))
            if neu.isdigit() and 1 <= int(neu) <= 3:
                empfindlichkeit = int(neu)
                print(f"Empfindlichkeit auf {empfindlichkeit} gesetzt.")
            else:
                print("Ungültig – bleibt bei", empfindlichkeit)
        elif wahl == "3":
            print("Tschüss – halt die Fühler steif!")
            break
        else:
            print("Unbekannt. 1, 2 oder 3 eingeben.")

if __name__ == "__main__":
    main()