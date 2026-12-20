Am Ende kann man damit eine Render-Instanz überwachen und bei Inaktivität einen Neustart auslösen.
- [x] Zeit-Überwachung für Herzschlag-Signale implementiert.
- [x] Prozess-Handling für Render-Instanzen (Start/Stop-Simulation).
- [x] KI-Entscheidungshilfe bei hartnäckigen Render-Fehlern integriert.
- [x] Status-Bericht-Generator für die Render-Pipeline erstellt.
- [x] Tests für Shader-Registry-Fehler und Stabilität ausgeführt.

## Bauplan
werkzeug.py: pruefe_timeout(jetzt, letzter, schwelle) -> bool, gerufen von fehlschlag
werkzeug.py: fehlschlag(daten) -> dict, Haupteinstiegspunkt
werkzeug.py: ki_lesen(rat, erlaubte) -> list, Hilfsfunktion für KI-Antworten
werkzeug.py: handle_restart(instanz_id) -> str, gerufen von fehlschlag
werkzeug.py: generiere_status_bericht(instanz_id, letzter_herzschlag, jetzt, fehler_liste) -> str, Status-Report