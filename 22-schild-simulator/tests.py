from main import filter_kaekelaken, formatiere_zaehler, ist_sauber

# Test 1: Leere Zähler ergeben Meldung innerhalb der Maximalbreite
assert formatiere_zaehler({"§": 0, "¶": 0}, 38) == ["Feld sauber!"]

# Test 2: Viele Typen werden sauber auf mehrere Zeilen umgebrochen
alle = {sym: 1 for sym in "§¶Þß¤ðøþ"}
zeilen = formatiere_zaehler(alle, 20)
assert len(zeilen) >= 2 and all(len(z) <= 20 for z in zeilen)

# Test 3: Filter reduziert Trefferpunkte und macht weiche Kakerlaken sauber
test_grid = [[["§", 1], None], [["Þ", 2], None]]
filter_kaekelaken(test_grid)
assert not ist_sauber(test_grid)
filter_kaekelaken(test_grid)
assert ist_sauber(test_grid)

print("tests ok")