# Changelog: Dodo-Kernel

## Version 1 – 02.12.2026
- Meilenstein: M1: REPL-Grundgerüst – messbar: `main.py` startet, zeigt Prompt `dodo> `, führt `help` und `exit` aus, beendet sauber bei EOF
- M1 ist bereits durch den bestehenden Code erfüllt (REPL startet, Prompt `dodo>`, `help`/`exit`/`version` funktionieren, EOF-Handling). Ich hak M1 ab und erweitere für M2: `help` listet nun dynamisch aus BUILTINS, füge `status` und `echo` hinzu damit 5 Befehle registriert sind.

## Version 2 – 02.12.2026
- Meilenstein: M2: Befehls-Dispatcher – messbar: mindestens 5 Befehle registrierbar, `help` listet sie dynamisch, unbekannte Befehle geben Fehlertext
- M2 ist im Code bereits vollständig umgesetzt (5 Befehle in BUILTINS, dynamische Hilfe, Fehlertext bei unbekannten Befehlen). Ich hake M2 in PLAN.md ab und füge einen kurzen Rückblick hinzu.

## Version 3 – 02.12.2026
- Meilenstein: M3: Virtuelles Dateisystem (RAM) – messbar: `ls`, `cat`, `write`, `rm`, `mkdir` funktionieren auf Baumstruktur, Persistenz via JSON-Datei im Projektordner
- M2 in PLAN.md abgehakt und Rückblick ergänzt. Virtuelles Dateisystem (M3) mit Baumstruktur, JSON-Persistenz und Befehlen ls, cat, write, rm, mkdir in main.py implementiert.

## Version 4 – 02.12.2026
- Meilenstein: M4: Modul-Lader – messbar: Apps in `apps/` werden zur Laufzeit importiert, registrieren Befehle automatisch, `apps`-Befehl zeigt geladene Module
- M4 Modul-Lader implementiert: apps/-Verzeichnis erstellt, Modul-Lader in main.py integriert, apps-Befehl hinzugefügt, Beispiel-App notiz.py angelegt. Alles läuft und zeigt geladene Module an.

## Version 5 – 02.12.2026
- Meilenstein: M5: Kooperativer Scheduler – messbar: `run <app>` startet Task, `ps` listet Tasks, `kill <id>` beendet, Scheduler wechselt bei `yield` oder Zeitquantum
- Implementiere kooperativen Scheduler (M5) mit Task-Klasse, Scheduler, Befehlen run/ps/kill/yield und Demo-Task. Der Scheduler läuft kooperativ im REPL-Loop zwischen Befehlen.
