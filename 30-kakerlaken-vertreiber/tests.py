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
    # Liste lang genug machen, damit der Sinus-Sweep definitiv Werte verändert
    eingabe = [22000] * 10
    res_sweep = modulieren(eingabe, "sweep")
    assert len(res_sweep) == 10
    # Prüfe ob Werte sich ändern (min. ein Wert sollte abweichen)
    abw = [abs(res_sweep[i] - eingabe[i]) for i in range(len(eingabe))]
    assert max(abw) > 0
    assert modulieren([], "jitter") == []
    res_jitter = modulieren(eingabe, "jitter")
    assert len(res_jitter) == 10
    assert modulieren([22000], "unbekannt") == [22000]
    print("test_modulieren ok")


def test_darstellen():
    res = darstellen([100, 200])
    assert "█" in res
    assert darstellen([]) == ""
    print("test_darstellen ok")


if __name__ == "__main__":
    test_basisfrequenz()
    test_modulieren()
    test_darstellen()
    print("tests ok")