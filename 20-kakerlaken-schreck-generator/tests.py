from main import lade_sprueche, zeige_statistik

def teste_alles():
    sprueche = lade_sprueche()
    assert isinstance(sprueche, list)
    assert len(sprueche) > 0
    zeige_statistik(sprueche)
    print("tests ok")

if __name__ == "__main__":
    teste_alles()