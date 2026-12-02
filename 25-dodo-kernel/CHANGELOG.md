# Changelog: Dodo-Kernel

## Version 1 – 02.12.2026
- Meilenstein: M1: REPL-Grundgerüst – messbar: `main.py` startet, zeigt Prompt `dodo> `, führt `help` und `exit` aus, beendet sauber bei EOF
- M1 ist bereits durch den bestehenden Code erfüllt (REPL startet, Prompt `dodo>`, `help`/`exit`/`version` funktionieren, EOF-Handling). Ich hak M1 ab und erweitere für M2: `help` listet nun dynamisch aus BUILTINS, füge `status` und `echo` hinzu damit 5 Befehle registriert sind.

## Version 2 – 02.12.2026
- Meilenstein: M2: Befehls-Dispatcher – messbar: mindestens 5 Befehle registrierbar, `help` listet sie dynamisch, unbekannte Befehle geben Fehlertext
- M2 ist im Code bereits vollständig umgesetzt (5 Befehle in BUILTINS, dynamische Hilfe, Fehlertext bei unbekannten Befehlen). Ich hake M2 in PLAN.md ab und füge einen kurzen Rückblick hinzu.
