from main import frage, lade_fragen, stelle_frage, spiele_quiz
import time

def test_frage_logik():
    # frage() mit EOFError -> Standardwert
    import builtins
    original_input = builtins.input
    def mock_input_eof(prompt):
        raise EOFError
    builtins.input = mock_input_eof
    assert frage("Test", "Standard") == "Standard"
    builtins.input = original_input

def test_fragen_inhalt():
    fragen = lade_fragen()
    assert len(fragen) == 10
    # Erste 3 Fragen haben echte Inhalte
    assert fragen[0]["antwort"] == "Orion"
    assert fragen[1]["antwort"] == "Sirius"
    assert fragen[2]["antwort"] == "Stier (Taurus)"
    # Jede Frage hat die nötigen Keys
    for f in fragen[:3]:
        assert "frage" in f and "optionen" in f and "antwort" in f and "erklaerung" in f
        assert len(f["optionen"]) == 4
    print("tests ok")

def test_timer_abbruch():
    # Simuliere Fragen, bei denen Zeit sofort abgelaufen ist
    fragen = [
        {"frage": "Q1", "optionen": ["A", "B"], "antwort": "A", "erklaerung": "E1"},
        {"frage": "Q2", "optionen": ["A", "B"], "antwort": "B", "erklaerung": "E2"},
    ]
    start = time.time() - 200  # 200 Sekunden her = Zeit abgelaufen
    punkte = spiele_quiz(fragen, start, zeit_limit=180)
    assert punkte == 0, "Bei abgelaufener Zeit sollten 0 Punkte erreicht werden"
    print("timer test ok")

if __name__ == "__main__":
    test_frage_logik()
    test_fragen_inhalt()
    test_timer_abbruch()