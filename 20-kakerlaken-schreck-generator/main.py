import json
import random
from pathlib import Path
from baukasten import frage_zahl

DATEI = Path("sprueche.json")

KATEGORIEN = ["Motivation", "Sarkasmus", "Trost"]

DEFAULT_SPRUECHE = [
    {"text": "Bugs sind nur Features, die noch niemand dokumentiert hat.", "kategorie": "Sarkasmus"},
    {"text": "Wer keinen Frust kennt, kennt auch keinen Fortschritt.", "kategorie": "Motivation"},
    {"text": "Kompilieren ist das neue Meditieren – nur lauter.", "kategorie": "Trost"},
    {"text": "Ein Semikolon fehlt immer genau dort, wo du nicht hinschaust.", "kategorie": "Sarkasmus"},
    {"text": "Runtime-Error? Nur das Universum, das dich testet.", "kategorie": "Trost"},
    {"text": "Copy-Paste-Programmieren: Die Kunst, fremde Bugs zu adoptieren.", "kategorie": "Sarkasmus"},
    {"text": "Es funktioniert auf meinem Rechner – der klassische Zauberspruch.", "kategorie": "Sarkasmus"},
    {"text": "Technische Schuld wird nie beglichen, nur umgeschichtet.", "kategorie": "Trost"},
    {"text": "Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.", "kategorie": "Motivation"},
    {"text": "Der Code läuft? Dann hast du den Test vergessen.", "kategorie": "Sarkasmus"},
]


def lade_sprueche() -> list[dict]:
    if DATEI.exists():
        try:
            with DATEI.open("r", encoding="utf-8") as f:
                daten = json.load(f)
                if isinstance(daten, list) and daten:
                    erg = []
                    for eintrag in daten:
                        if isinstance(eintrag, str):
                            erg.append({"text": eintrag, "kategorie": "Motivation", "count": 0})
                        elif isinstance(eintrag, dict) and "text" in eintrag:
                            kat = eintrag.get("kategorie", "Motivation")
                            if kat not in KATEGORIEN:
                                kat = "Motivation"
                            count = eintrag.get("count", 0)
                            if not isinstance(count, int):
                                count = 0
                            erg.append({"text": str(eintrag["text"]), "kategorie": kat, "count": count})
                    return erg
        except (json.JSONDecodeError, OSError):
            pass
    # Default-Sprüche mit count=0
    return [{"text": s["text"], "kategorie": s["kategorie"], "count": 0} for s in DEFAULT_SPRUECHE]


def speichere_sprueche(sprueche: list[dict]) -> None:
    try:
        with DATEI.open("w", encoding="utf-8") as f:
            json.dump(sprueche, f, ensure_ascii=False, indent=2)
    except OSError:
        pass  # still fehlschlagen, Programm läuft weiter


def zeige_statistik(sprueche: list[dict]) -> None:
    if not sprueche:
        return
    gesamt = sum(s.get("count", 0) for s in sprueche)
    if gesamt == 0:
        return
    meist = max(sprueche, key=lambda s: s.get("count", 0))
    print("\n📊 Statistik:")
    print(f"   Gesamtaufrufe: {gesamt}")
    print(f"   Meistgenutzt: [{meist['kategorie']}] {meist['text']} ({meist.get('count', 0)}×)")
    print()


def zeige_menu():
    print("\n🪳 Kakerlaken-Schreck-Generator 🪳")
    print("(N)ächster Spruch  |  (H)inzufügen  |  (L)isten  |  (F)requenz  |  (B)eenden")
    print("Deine Wahl: ", end="")


def main():
    sprueche = lade_sprueche()
    print("🪳 Kakerlaken-Schreck-Generator 🪳")
    print("Steuerung per Buchstabe: N/H/L/F/B\n")
    while True:
        zeige_menu()
        try:
            eingabe = input().strip().lower()
        except EOFError:
            print("\nTschüss, Fifo – bleib stark gegen die Plage!")
            break

        if eingabe == "n":
            if sprueche:
                eintrag = random.choice(sprueche)
                eintrag["count"] = eintrag.get("count", 0) + 1
                speichere_sprueche(sprueche)
                print(f"\n💬 [{eintrag['kategorie']}] {eintrag['text']}\n")
            else:
                print("\n📭 Noch keine Sprüche da.\n")
        elif eingabe == "h":
            print("Neuer Spruch (leer = abbrechen): ", end="")
            try:
                neuer = input().strip()
            except EOFError:
                print("\nTschüss, Fifo – bleib stark gegen die Plage!")
                break
            if not neuer:
                print("↩️  Abgebrochen.\n")
                continue
            print(f"Kategorie {KATEGORIEN} (Enter = Motivation): ", end="")
            try:
                kat = input().strip()
            except EOFError:
                print("\nTschüss, Fifo – bleib stark gegen die Plage!")
                break
            if kat not in KATEGORIEN:
                kat = "Motivation"
            sprueche.append({"text": neuer, "kategorie": kat})
            speichere_sprueche(sprueche)
            print(f"✅ Hinzugefügt: [{kat}] „{neuer}“\n")
        elif eingabe == "l":
            if sprueche:
                print("\n📋 Alle Sprüche:")
                for i, e in enumerate(sprueche, 1):
                    print(f"  {i}. [{e['kategorie']}] {e['text']}")
                print()
            else:
                print("\n📭 Noch keine Sprüche da.\n")
        elif eingabe == "f":
            freq = frage_zahl("Wähle Kakerlaken-Frequenz in Hz (z. B. 432)", 432, 1, 20000)
            print(f"📡 Frequenz auf {freq} Hz eingestellt. Die Kakerlaken packen ihre Koffer!\n")
        elif eingabe == "b":
            zeige_statistik(sprueche)
            print("Tschüss, Fifo – bleib stark gegen die Plage!")
            break
        else:
            print("❓ Unbekannt. Bitte N, H, L, F oder B drücken.\n")


if __name__ == "__main__":
    main()