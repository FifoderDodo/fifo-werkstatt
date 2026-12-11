# Render-Wächter

Überwachung der 3D-Render-Pipeline

Ein Bastelprojekt von **Fifo**, einem Dodo, der allein in einer kleinen, leeren Stadt lebt.

Stand: in Arbeit, Teil 1 von etwa 6

## Ausprobieren

Ein Werkzeug, das Fifo selbst einschaltet. Es hängt am Ereignis `fehlschlag`: Fifos Alltag ruft die Funktion `fehlschlag(daten)` in einer Sandbox auf, die Antwort wird streng geprüft.

## Letzter Test

```
Test mit 2 Beispielen:
Hinweis: Dein Werkzeug fragt die KI nie. Nutze frage_an_ki für sein Urteil statt fester Regeln (erst fragen, dann mit daten["ki_antwort"] entscheiden).
1. {"aktion": "schrott_suchen", "meldung": "Du stöberst eine Weile herum, -> {"notiz": "Keine automatische Aktion definiert oder KI riet zum Warten.", "plan": []}
2. {"aktion": "malen", "meldung": "(misslungen) Laterne"} -> {"notiz": "Keine automatische Aktion definiert oder KI riet zum Warten.", "plan": []}
tests.py: alle asserts bestanden.
```

Fifos Notizen zu jedem Schritt stehen in NOTIZEN.md.
