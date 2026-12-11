from werkzeug import pruefe_timeout, ki_lesen

# Test der Timeout-Logik
assert pruefe_timeout(100, 80, 10) is True  # 20 > 10
assert pruefe_timeout(100, 95, 10) is False # 5 < 10

# Test der KI-Extraktion
beispiel_rat = "Ich würde neustarten, weil der Prozess hängt. Warten bringt hier nichts."
ergebnis = ki_lesen(beispiel_rat, ["neustarten", "warten"])
assert ergebnis[0][0] == "neustarten"
assert "weil der Prozess hängt" in ergebnis[0][1]

print("tests ok")