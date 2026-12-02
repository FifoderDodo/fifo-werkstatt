## Vision
Der Dodo-Kernel wächst zu einem kleinen Text-Betriebssystem, das Befehle parst, Module lädt, einen virtuellen Dateibaum verwaltet und einfache Prozesse plant. In Monaten bietet er eine REPL mit History, ein Dateisystem im RAM, ladbare Apps (Notiz, Timer, Kalender) und einen kooperativen Scheduler. Alles läuft in reiner Python-Standardbibliothek, startet in unter einer Sekunde und ist per Tastatur bedienbar. Der Code bleibt lesbar, erweiterbar und dient als Lernbasis für OS-Konzepte im Dodo-Alltag.

## Meilensteine
- [x] M1: REPL-Grundgerüst – messbar: `main.py` startet, zeigt Prompt `dodo> `, führt `help` und `exit` aus, beendet sauber bei EOF
- [ ] M2: Befehls-Dispatcher – messbar: mindestens 5 Befehle registrierbar, `help` listet sie dynamisch, unbekannte Befehle geben Fehlertext
- [ ] M3: Virtuelles Dateisystem (RAM) – messbar: `ls`, `cat`, `write`, `rm`, `mkdir` funktionieren auf Baumstruktur, Persistenz via JSON-Datei im Projektordner
- [ ] M4: Modul-Lader – messbar: Apps in `apps/` werden zur Laufzeit importiert, registrieren Befehle automatisch, `apps`-Befehl zeigt geladene Module
- [ ] M5: Kooperativer Scheduler – messbar: `run <app>` startet Task, `ps` listet Tasks, `kill <id>` beendet, Scheduler wechselt bei `yield` oder Zeitquantum
- [ ] M6: Eingabe-History & Editing – messbar: Pfeil-hoch/runter durchläuft History, Strg+C bricht aktuellen Befehl ab, History wird beim Beenden gespeichert
- [ ] M7: Kernel-Konfiguration – messbar: `config` zeigt/ändert Settings (Prompt, Farben, Quantum), Werte persistieren in `kernel.cfg`
- [ ] M8: Demo-Apps-Suite – messbar: Notiz, Timer, Kalender, Rechner als Apps in `apps/` lauffähig, `demo` startet alle nacheinander automatisiert

## Nächstes Mal
M1 läuft: REPL startet, Prompt erscheint, 5 Befehle (help, exit, version, status, echo) gehen, EOF beendet sauber. Nächstes Mal: M2 vollständig prüfen (dynamische Hilfe listet alle 5, unbekannte Befehle geben Fehlertext), dann M3 virtuelles Dateisystem angehen.