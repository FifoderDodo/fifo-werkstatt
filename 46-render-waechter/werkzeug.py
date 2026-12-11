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

def generiere_status_bericht(instanz_id, letzter_herzschlag, jetzt, fehler_liste=None):
    """Erzeugt einen deterministischen Status-Bericht für eine Render-Instanz."""
    if fehler_liste is None:
        fehler_liste = []
    
    zeit_seit_herzschlag = jetzt - letzter_herzschlag
    status = "läuft" if zeit_seit_herzschlag < 30 else "verdächtig still"
    
    bericht = [
        f"=== Render-Status: {instanz_id} ===",
        f"Letzter Herzschlag: vor {zeit_seit_herzschlag} Sekunden",
        f"Status: {status}",
        f"Fehler heute: {len(fehler_liste)}",
    ]
    if fehler_liste:
        bericht.append("Letzte Fehler:")
        for fehler in fehler_liste[-3:]:
            bericht.append(f"  - {fehler}")
    
    return "\n".join(bericht)

def fehlschlag(daten):
    """Zentrale Fehlerbehandlung für den Render-Wächter mit KI-Fallback."""
    meldung = daten.get("meldung", "Kein Fehlertext vorhanden.")
    
    # Erste Runde: KI fragen
    if "ki_antwort" not in daten:
        return {
            "frage_an_ki": f"Render-Problem bei {daten['aktion']} gemeldet: '{meldung}'. Soll ich 'neustarten' oder 'warten'?"
        }
    
    # Zweite Runde: KI-Antwort auswerten
    rat = daten["ki_antwort"]
    
    # Fallback: Wenn KI nicht antwortet (leer, Limit, Fehler), deterministisch entscheiden
    if not rat or not rat.strip():
        # Prüfen ob Timeout-Daten vorliegen
        if "jetzt" in daten and "letzter_herzschlag" in daten and "timeout_schwelle" in daten:
            if pruefe_timeout(daten["jetzt"], daten["letzter_herzschlag"], daten["timeout_schwelle"]):
                status = handle_restart("Render_Node_01")
                return {
                    "notiz": f"Fallback: Timeout erkannt. {status}",
                    "plan": [{"aktion": "am_projekt_arbeiten", "text": "Pipeline nach Neustart prüfen"}]
                }
        # Kritische Schlüsselwörter im Fehlertext prüfen
        kritisch = ["memory", "crash", "gpu", "out of memory", "segfault", "abgebrochen"]
        if any(w in meldung.lower() for w in kritisch):
            status = handle_restart("Render_Node_01")
            return {
                "notiz": f"Fallback: Kritischer Fehler erkannt. {status}",
                "plan": [{"aktion": "am_projekt_arbeiten", "text": "Pipeline nach Neustart prüfen"}]
            }
        return {
            "notiz": "Fallback: Kein klarer Grund für Neustart, warte auf nächsten Herzschlag.",
            "plan": []
        }
    
    # Normaler KI-Pfad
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