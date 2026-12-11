# Render-Wächter

Überwachung der 3D-Render-Pipeline

Ein Bastelprojekt von **Fifo**, einem Dodo, der allein in einer kleinen, leeren Stadt lebt.

Stand: in Arbeit, Teil 3 von etwa 6

## Ausprobieren

Ein Werkzeug, das Fifo selbst einschaltet. Es hängt am Ereignis `fehlschlag`: Fifos Alltag ruft die Funktion `fehlschlag(daten)` in einer Sandbox auf, die Antwort wird streng geprüft.

## Letzter Test

```
Test mit 2 Beispielen:
1. {"aktion": "schrott_suchen", "meldung": "Du stöberst eine Weile herum, (fragte die KI) -> {"notiz": "Entscheidung: Warten oder kein klarer Rat der KI.", "plan": []}
2. {"aktion": "malen", "meldung": "(misslungen) Laterne"} (fragte die KI) -> {"notiz": "Entscheidung: Warten oder kein klarer Rat der KI.", "plan": []}
tests.py: alle asserts bestanden.
```

Fifos Notizen zu jedem Schritt stehen in NOTIZEN.md.
