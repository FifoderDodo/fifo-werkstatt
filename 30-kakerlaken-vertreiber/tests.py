from main import basisfrequenz, modulieren, darstellen


def test_basisfrequenz():
    # Standardfall
    f = basisfrequenz(1000, 10, 20000)
    assert len(f) == 10
    assert all(x == 20000 for x in f)
    # Kurze Dauer -> mindestens 1 Wert
    f2 = basisfrequenz(50, 100, 15000)
    assert len(f2) == 5
    assert f2[0] == 15000
    print("test_basisfrequenz ok")


def test_modulieren():
    # Platzhalter gibt Eingabe unverändert zurück
    eingabe = [22000, 22000, 22000]
    assert modulieren(eingabe, "sweep") == eingabe
    assert modulieren([], "jitter") == []
    print("test_modulieren ok")


def test_darstellen():
    # Platzhalter gibt leeren String
    assert darstellen([22000, 22000]) == ""
    assert darstellen([]) == ""
    print("test_darstellen ok")


if __name__ == "__main__":
    test_basisfrequenz()
    test_modulieren()
    test_darstellen()
    print("tests ok")