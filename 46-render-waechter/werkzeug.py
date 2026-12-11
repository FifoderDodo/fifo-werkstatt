import re

def ki_lesen(rat, erlaubte):
    """Liest erlaubte Wörter aus einer KI-Antwort in Sätzen, egal welches Format."""
    t = str(rat or "")
    treffer = sorted((m.start(), m.end(), w) for w in dict.fromkeys(erlaubte)
                     for m in [re.search(r"(?<!\w)" + re.escape(w) + r"(?!\w)", t, re.I)] if m)
    return [(w, t[e:treffer[i + 1][0] if i + 1 < len(treffer) else len(t)].strip(" :-|,.;!?\n")[:120]) for i, (_, e, w) in enumerate(treffer)]

def pruefe_timeout(jetzt, letzter, schwelle):
    """Prüft, ob die Zeitdifferenz die Schwelle überschreitet."""
    return (jetzt - letzter) > schwelle

def handle_restart(instanz_id):
    """Simuliert den Neustart einer Render-Instanz."""
    # Simulation: Prozess stoppen, Ressourcen frei, Prozess starten
    return f"Render-Prozess {instanz_id} wurde gestoppt und erfolgreich neu gestartet."

def fehlschlag(daten):
    """Zentrale Fehlerbehandlung für den Render-Wächter."""
    meldung = daten.get("meldung", "Kein Fehlertext vorhanden.")
    
    # Erste Runde: KI fragen, egal welcher Fehler
    if "ki_antwort" not in daten:
        return {
            "frage_an_ki": f"Render-Problem bei {daten['aktion']} gemeldet: '{meldung}'. Soll ich 'neustarten' oder 'warten'?"
        }
    
    # Zweite Runde: Mit KI-Antwort entscheiden
    rat = daten["ki_antwort"]
    entscheidungen = ki_lesen(rat, ["neustarten", "warten"])
    
    if entscheidungen and entscheidungen[0][0] == "neustarten":
        status = handle_restart("Render_Node_01")
        return {
            "notiz": f"KI-Rat befolgt ({entscheidungen[0][1]}). Status: {status}",
            "plan": [{"aktion": "am_projekt_arbeiten", "text": "Pipeline nach Neustart prüfen"}]
        }
        
    return {
        "notiz": "Entscheidung: Warten oder kein klarer Rat der KI.",
        "plan": []
    }