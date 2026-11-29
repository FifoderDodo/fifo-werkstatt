import json
import random
from pathlib import Path

DATEI = Path("sprueche.json")

DEFAULT_SPRUECHE = [
    "Bugs sind nur Features, die noch niemand dokumentiert hat.",
    "Wer keinen Frust kennt, kennt auch keinen Fortschritt.",
    "Kompilieren ist das neue Meditieren – nur lauter.",
    "Ein Semikolon fehlt immer genau dort, wo du nicht hinschaust.",
    "Runtime-Error? Nur das Universum, das dich testet.",
    "Copy-Paste-Programmieren: Die Kunst, fremde Bugs zu adoptieren.",
    "Es funktioniert auf meinem Rechner – der klassische Zauberspruch.",
    "Technische Schuld wird nie beglichen, nur umgeschichtet.",
    "Deploy am Freitag: Mutprobe für Helden und Wahnsinnige.",
    "Der Code läuft? Dann hast du den Test vergessen.",
]


def lade_sprueche() -> list[str]:
    if DATEI.exists():
        try:
            with DATEI.open("r", encoding="utf-8") as f:
                daten = json.load(f)
                if isinstance(daten, list) and daten:
                    return [str(s) for s in daten]
        except (json.JSONDecodeError, OSError):
            pass
    return DEFAULT_SPRUECHE.copy()


def speichere_sprueche(sprueche: list[str]) -> None:
    try:
        with DATEI.open("w", encoding="utf-8") as f:
            json.dump(sprueche, f, ensure_ascii=False, indent=2)
    except OSError:
        pass  # still fehlschlagen, Programm läuft weiter


def main():
    sprueche = lade_sprueche()
    print("🪳 Kakerlaken-Schreck-Generator 🪳")
    print("Drück Enter für einen Spruch, 'q' zum Beenden.")
    print("Tipp einfach einen eigenen Spruch ein, um ihn hinzuzufügen.\n")
    while True:
        try:
            eingabe = input("> ").strip()
        except EOFError:
            print("\nTschüss, Fifo – bleib stark gegen die Plage!")
            break
        if not eingabe:
            spruch = random.choice(sprueche)
            print(f"💬 {spruch}\n")
        elif eingabe.lower() == "q":
            print("Tschüss, Fifo – bleib stark gegen die Plage!")
            break
        else:
            sprueche.append(eingabe)
            speichere_sprueche(sprueche)
            print(f"✅ Hinzugefügt: „{eingabe}“\n")


if __name__ == "__main__":
    main()