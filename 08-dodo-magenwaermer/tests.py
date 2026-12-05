from main import piep_und_knurr, satte_pruefung, draw_bar, schatten_mischen, hunger_trend

# Tests für piep_und_knurr
assert piep_und_knurr(50, 0) == ""
assert "PIEP" in piep_und_knurr(10, 0)
assert "Magen knurrt" in piep_und_knurr(19, 1)

# Tests für bestehende Hilfsfunktionen
assert satte_pruefung(19) is True
assert satte_pruefung(20) is False
assert "50%" in draw_bar(50)

# Tests für schatten_mischen
assert schatten_mischen(["  A  "], []) == ["  A  "]
assert schatten_mischen(["  A  "], ["..B.."]) == ["..A.."]
assert schatten_mischen(["\033[32m  |  |\033[0m"], ["\033[2m  (~~)\033[0m"]) == [
    "\033[2m  \033[0m\033[32m|\033[0m\033[2m~~\033[0m\033[32m|\033[0m"
]

# Tests für hunger_trend
assert "Satter" in hunger_trend([50, 70])
assert "Hungriger" in hunger_trend([60, 40])
assert "unverändert" in hunger_trend([50, 50])

print("tests ok")