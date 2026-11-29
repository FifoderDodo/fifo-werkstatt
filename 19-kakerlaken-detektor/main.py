import sys
import time
import random
import json
import os

# ANSI-Farben
GRUEN = "\033[92m"
GELB = "\033[93m"
ROT = "\033[91m"
BRAUN = "\033[33m"
RESET = "\033[0m"

CONFIG_DATEI = "detektor_config.json"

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

def lade_config():
    """Lädt Config aus JSON, gibt Defaults zurück falls fehlgeschlagen."""
    default = {"empfindlichkeit": 1, "scan_modus": "schnell"}
    if not os.path.exists(CONFIG_DATEI):
        return default
    try:
        with open(CONFIG_DATEI, "r", encoding="utf-8") as f:
            data = json.load(f)
        # Validierung
        emp = data.get("empfindlichkeit", 1)
        mod = data.get("scan_modus", "schnell")
        if not (isinstance(emp, int) and 1 <= emp <= 3):
            emp = 1
        if mod not in ("schnell", "tief"):
            mod = "schnell"
        return {"empfindlichkeit": emp, "scan_modus": mod}
    except (json.JSONDecodeError, OSError):
        return default

def speichere_config(empfindlichkeit, scan_modus):
    """Speichert Config als JSON."""
    try:
        with open(CONFIG_DATEI, "w", encoding="utf-8") as f:
            json.dump({"empfindlichkeit": empfindlichkeit, "scan_modus": scan_modus}, f)
    except OSError as e:
        print(f"{ROT}Config speichern fehlgeschlagen: {e}{RESET}")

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
def scanne_raum(raum_name, verstecke, empfindlichkeit, scan_modus):
    """Scannt einen Raum, gibt Fundliste zurück. Modus beeinflusst Animation & Schwellen."""
    print(f"\n🔎 Scanne: {raum_name}")
    funde = []
    # Modus-Parameter
    if scan_modus == "tief":
        schritte = 20
        schlaf = 0.03
        schwelle_basis = 25  # tiefer scannt empfindlicher
    else:  # schnell
        schritte = 10
        schlaf = 0.04
        schwelle_basis = 30

    for v in verstecke:
        klar = AKTIVITAET[v]
        wert = min(100, klar + (empfindlichkeit - 1) * 15)
        # Animierter Balken
        for i in range(1, schritte + 1):
            clear_line()
            balken = '#' * i + '.' * (schritte - i)
            print(f"  {v:20s} [{balken}] {wert}%", end="", flush=True)
            time.sleep(schlaf)
        clear_line()
        if wert >= schwelle_basis:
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

def menue(empfindlichkeit, scan_modus):
    """Zeigt Menü mit aktuellen Einstellungen, liest Wahl."""
    print("\n=== KAKERLAKEN-DETEKTOR ===")
    print(f"1 – Scan starten")
    print(f"2 – Einstellungen (Empfindlichkeit: {empfindlichkeit}, Modus: {scan_modus})")
    print(f"3 – Beenden")
    return frage("Wahl", "1")

def einstellungen_menue(empfindlichkeit, scan_modus):
    """Untermenü für Einstellungen."""
    print("\n--- EINSTELLUNGEN ---")
    print(f"1 – Empfindlichkeit (aktuell: {empfindlichkeit})")
    print(f"2 – Scan-Modus (aktuell: {scan_modus})")
    print("3 – Zurück")
    wahl = frage("Wahl", "3")
    if wahl == "1":
        neu = frage("Empfindlichkeit (1–3)", str(empfindlichkeit))
        if neu.isdigit() and 1 <= int(neu) <= 3:
            empfindlichkeit = int(neu)
            print(f"Empfindlichkeit auf {empfindlichkeit} gesetzt.")
        else:
            print("Ungültig – bleibt bei", empfindlichkeit)
    elif wahl == "2":
        neu = frage("Scan-Modus (schnell/tief)", scan_modus).lower()
        if neu in ("schnell", "tief"):
            scan_modus = neu
            print(f"Scan-Modus auf {scan_modus} gesetzt.")
        else:
            print("Ungültig – bleibt bei", scan_modus)
    elif wahl == "3":
        pass
    else:
        print("Unbekannt.")
    return empfindlichkeit, scan_modus

def main():
    config = lade_config()
    empfindlichkeit = config["empfindlichkeit"]
    scan_modus = config["scan_modus"]
    alle_funde = []

    while True:
        wahl = menue(empfindlichkeit, scan_modus)
        if wahl == "1":
            alle_funde.clear()
            print(f"\n🚀 Starte Suchlauf (Empfindlichkeit {empfindlichkeit}, Modus: {scan_modus})...")
            for r in RAEUME:
                funde = scanne_raum(r["name"], r["verstecke"], empfindlichkeit, scan_modus)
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
                            f.write(f"Scan-Modus: {scan_modus}\n")
                            f.write(f"Räume gescannt: {len(RAEUME)}\n\n")
                            for raum, versteck, wert, stufe, fund_art in alle_funde:
                                f.write(f"{raum:12s} | {versteck:20s} | {wert:3d}% | {stufe:6s} | {fund_art}\n")
                        print(f"{GRUEN}Gespeichert unter: {dateiname}{RESET}")
                    except OSError as e:
                        print(f"{ROT}Fehler beim Speichern: {e}{RESET}")
        elif wahl == "2":
            empfindlichkeit, scan_modus = einstellungen_menue(empfindlichkeit, scan_modus)
            speichere_config(empfindlichkeit, scan_modus)
        elif wahl == "3":
            print("Tschüss – halt die Fühler steif!")
            break
        else:
            print("Unbekannt. 1, 2 oder 3 eingeben.")

if __name__ == "__main__":
    main()