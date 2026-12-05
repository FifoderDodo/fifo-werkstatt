from main import piep_und_knurr, satte_pruefung, draw_bar

# Tests für piep_und_knurr
assert piep_und_knurr(50, 0) == ""
assert "PIEP" in piep_und_knurr(10, 0)
assert "Magen knurrt" in piep_und_knurr(19, 1)

# Tests für bestehende Hilfsfunktionen
assert satte_pruefung(19) is True
assert satte_pruefung(20) is False
assert "50%" in draw_bar(50)

print("tests ok")