from werkzeug import pruefe_timeout, ki_lesen, handle_restart, fehlschlag, generiere_status_bericht

# Test der Prozess-Simulation
assert "gestoppt" in handle_restart("Node_01")
assert "neu gestartet" in handle_restart("Node_01")

# Test der Timeout-Logik
assert pruefe_timeout(100, 80, 10) is True  # 20 > 10
assert pruefe_timeout(100, 95, 10) is False # 5 < 10

# Test der KI-Extraktion
beispiel_rat = "Ich würde neustarten, weil der Prozess hängt. Warten bringt hier nichts."
ergebnis = ki_lesen(beispiel_rat, ["neustarten", "warten"])
assert ergebnis[0][0] == "neustarten"
assert "weil der Prozess hängt" in ergebnis[0][1]

# Test fehlschlag: 1. Runde -> KI-Frage
daten1 = {"aktion": "render_frame", "meldung": "GPU memory full"}
antwort1 = fehlschlag(daten1)
assert "frage_an_ki" in antwort1
assert "render_frame" in antwort1["frage_an_ki"]
assert "GPU memory full" in antwort1["frage_an_ki"]

# Test fehlschlag: 2. Runde mit 'neustarten' -> Restart + Plan
daten2 = {"aktion": "render_frame", "meldung": "GPU memory full", "ki_antwort": "Lieber neustarten, der Speicher ist voll."}
antwort2 = fehlschlag(daten2)
assert "notiz" in antwort2
assert "plan" in antwort2
assert len(antwort2["plan"]) == 1
assert antwort2["plan"][0]["aktion"] == "am_projekt_arbeiten"
assert "neu gestartet" in antwort2["notiz"]

# Test fehlschlag: 2. Runde mit 'warten' -> Warten, leerer Plan
daten3 = {"aktion": "render_frame", "meldung": "Short timeout", "ki_antwort": "Einfach warten, das regelt sich."}
antwort3 = fehlschlag(daten3)
assert "Warten" in antwort3["notiz"]
assert antwort3["plan"] == []

# Test fehlschlag: Fallback bei leerer KI-Antwort + Timeout
daten4 = {"aktion": "render_frame", "meldung": "Kein Herzschlag", "ki_antwort": "", "jetzt": 100, "letzter_herzschlag": 50, "timeout_schwelle": 30}
antwort4 = fehlschlag(daten4)
assert "Fallback: Timeout" in antwort4["notiz"]
assert len(antwort4["plan"]) == 1
assert "neu gestartet" in antwort4["notiz"]

# Test fehlschlag: Fallback bei kritischem Fehler (OOM / Shader)
daten5 = {"aktion": "render_frame", "meldung": "CUDA out of memory or shader compile error", "ki_antwort": "   "}
antwort5 = fehlschlag(daten5)
assert "Fallback: Kritischer Fehler" in antwort5["notiz"]
assert "neu gestartet" in antwort5["notiz"]

# Test fehlschlag: Fallback wartet bei harmlosem Fehler
daten6 = {"aktion": "render_frame", "meldung": "Frame took 5ms longer", "ki_antwort": None}
antwort6 = fehlschlag(daten6)
assert "warte auf nächsten Herzschlag" in antwort6["notiz"]
assert antwort6["plan"] == []

# Test Status-Bericht-Generator
bericht = generiere_status_bericht("Node_01", 80, 100, ["GPU memory full", "Timeout frame 42"])
assert "Node_01" in bericht
assert "vor 20 Sekunden" in bericht
assert "läuft" in bericht
assert "Fehler heute: 2" in bericht
assert "GPU memory full" in bericht
assert "Timeout frame 42" in bericht

# Test Status-Bericht: Instanz still
bericht2 = generiere_status_bericht("Node_02", 50, 100, [])
assert "verdächtig still" in bericht2
assert "Fehler heute: 0" in bericht2

print("tests ok")