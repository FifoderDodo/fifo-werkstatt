# Hauptmodul der Kakerlaken‑Matrix‑Simulation
# Importiert die zentrale Funktion und zeigt eine kurze Demo.

from matrix import erzeuge_matrix, darstellung, bewege_kakerlaken

def main():
    # Demo‑Parameter: 5×5 Feld, 4 Kakerlaken
    feld = erzeuge_matrix(5, 4)
    print("Start:")
    print(darstellung(feld))
    print("\nNach einem Schritt:")
    feld = bewege_kakerlaken(feld)
    print(darstellung(feld))

if __name__ == "__main__":
    main()