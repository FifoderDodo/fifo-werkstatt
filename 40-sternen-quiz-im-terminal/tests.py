from main import frage, lade_fragen, stelle_frage, spiele_quiz, lade_highscore, speichere_highscore, frage_neustart
import time
import builtins
from io import StringIO
import sys

def test_frage_logik():
    # frage() mit EOFError -> Standardwert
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

def test_feedback_ausgabe():
    # Teste dass stelle_frage Feedback korrekt ausgibt (mock input)
    frage_dict = {
        "frage": "Testfrage?",
        "optionen": ["A", "B", "C", "D"],
        "antwort": "A",
        "erklaerung": "Testerklärung"
    }
    # Mock input für richtige Antwort
    original_input = builtins.input
    builtins.input = lambda _: "1"
    # Capture stdout
    old_stdout = sys.stdout
    sys.stdout = StringIO()
    richtig = stelle_frage(frage_dict, 1, 1)
    output = sys.stdout.getvalue()
    sys.stdout = old_stdout
    builtins.input = original_input
    assert richtig == True
    assert "✓ Richtig!" in output
    assert "Testerklärung" in output

    # Mock input für falsche Antwort
    builtins.input = lambda _: "2"
    old_stdout = sys.stdout
    sys.stdout = StringIO()
    richtig = stelle_frage(frage_dict, 1, 1)
    output = sys.stdout.getvalue()
    sys.stdout = old_stdout
    builtins.input = original_input
    assert richtig == False
    assert "✗ Falsch" in output
    assert "Richtig: A" in output
    assert "Testerklärung" in output
    print("feedback test ok")


def test_highscore():
    # Teste laden/speichern Highscore
    import os
    test_file = "highscore.txt"
    # Backup existing
    backup = None
    if os.path.exists(test_file):
        with open(test_file, "r") as f:
            backup = f.read()
    try:
        # Test default 0
        if os.path.exists(test_file):
            os.remove(test_file)
        assert lade_highscore() == 0
        # Test save and load
        speichere_highscore(42)
        assert lade_highscore() == 42
        speichere_highscore(100)
        assert lade_highscore() == 100
        print("highscore test ok")
    finally:
        # Restore
        if backup is not None:
            with open(test_file, "w") as f:
                f.write(backup)
        elif os.path.exists(test_file):
            os.remove(test_file)


def test_neustart():
    original_input = builtins.input
    try:
        builtins.input = lambda _: ""
        assert frage_neustart() is True
        builtins.input = lambda _: "n"
        assert frage_neustart() is False
        builtins.input = lambda _: "nein"
        assert frage_neustart() is False
        def mock_eof(_):
            raise EOFError
        builtins.input = mock_eof
        assert frage_neustart() is False
    finally:
        builtins.input = original_input


if __name__ == "__main__":
    test_frage_logik()
    test_fragen_inhalt()
    test_timer_abbruch()
    test_feedback_ausgabe()
    test_highscore()
    test_neustart()
    print("tests ok")