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
    print("kommt noch: handle_restart")
    return f"Instanz {instanz_id} wird neu gestartet..."

def fehlschlag(daten):
    """Zentrale Fehlerbehandlung für den Render-Wächter."""
    aktion = daten.get("aktion", "unbekannt")
    meldung = daten.get("meldung", "")
    
    # Wenn ein Timeout gemeldet wird, fragen wir die KI nach dem Vorgehen
    if "timeout" in meldung.lower():
        if "ki_antwort" not in daten:
            return {
                "frage_an_ki": f"Die Render-Aktion '{aktion}' meldet einen Timeout: {meldung}. "
                               "Soll ich 'neustarten' oder 'warten'?"
            }
        
        rat = daten["ki_antwort"]
        entscheidungen = ki_lesen(rat, ["neustarten", "warten"])
        
        if entscheidungen and entscheidungen[0][0] == "neustarten":
            # Platzhalter für echten Neustart-Trigger
            handle_restart("Render_Node_01")
            return {
                "notiz": "KI rät zum Neustart. " + entscheidungen[0][1],
                "plan": [{"aktion": "am_projekt_arbeiten", "text": "Render-Wächter optimieren"}]
            }
        
    return {
        "notiz": "Keine automatische Aktion definiert oder KI riet zum Warten.",
        "plan": []
    }