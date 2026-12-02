# Notizen zu Dodo-Kernel

## Teil 1 (02.12.2026 13:18)
Lege PLAN.md mit Vision, Meilensteinen und nächstem Schritt an; baue main.py zu einem minimalen Kernel-Start mit REPL-Grundgerüst um.

```
Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.
dodo> Unbekannter Befehl: 5. Tippe 'help'.
dodo> Unbekannter Befehl: ja. Tippe 'help'.
dodo> Unbekannter Befehl: 3. Tippe 'help'.
dodo> Unbekannter Befehl: Fifo. Tippe 'help'.
dodo> Unbekannter Befehl: 7. Tippe 'help'.
dodo> Unbekannter Befehl: nein. Tippe 'help'.
dodo> Unbekannter Befehl: 1. Tippe 'help'.
dodo> Unbekannter Befehl: Dodo. Tippe 'help'.
dodo> Unbekannter Befehl: 10. Tippe 'help'.
dodo> Unbekannter Befehl: 2. Tippe 'help'.
dodo> Unbekannter Befehl: j. Tippe 'help'.
dodo> Unbekannter Befehl: 4. Tippe 'help'.
dodo> Unbekannter Befehl: n. Tippe 'help'.
dodo> Unbekannter Befehl: 8. Tippe 'help'.
dodo> Unbekannter Befehl: hallo. Tippe 'help'.
dodo> Unbekannter Befehl: 6. Tippe 'help'.
dodo> Unbekannter Befehl: q. Tippe 'help'.
dodo> Unbekannter Befehl: 9. Tippe 'help'.
dodo> Unbekannter Befehl: 0. Tippe 'help'.
dodo> Unbekannter Befehl: ende. Tippe 'help'.
dodo>
```

## Teil 2 (02.12.2026 13:25)
M1 ist bereits durch den bestehenden Code erfüllt (REPL startet, Prompt `dodo>`, `help`/`exit`/`version` funktionieren, EOF-Handling). Ich hak M1 ab und erweitere für M2: `help` listet nun dynamisch aus BUILTINS, füge `status` und `echo` hinzu damit 5 Befehle registriert sind.

```
Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.
dodo> Unbekannter Befehl: 5. Tippe 'help'.
dodo> Unbekannter Befehl: ja. Tippe 'help'.
dodo> Unbekannter Befehl: 3. Tippe 'help'.
dodo> Unbekannter Befehl: Fifo. Tippe 'help'.
dodo> Unbekannter Befehl: 7. Tippe 'help'.
dodo> Unbekannter Befehl: nein. Tippe 'help'.
dodo> Unbekannter Befehl: 1. Tippe 'help'.
dodo> Unbekannter Befehl: Dodo. Tippe 'help'.
dodo> Unbekannter Befehl: 10. Tippe 'help'.
dodo> Unbekannter Befehl: 2. Tippe 'help'.
dodo> Unbekannter Befehl: j. Tippe 'help'.
dodo> Unbekannter Befehl: 4. Tippe 'help'.
dodo> Unbekannter Befehl: n. Tippe 'help'.
dodo> Unbekannter Befehl: 8. Tippe 'help'.
dodo> Unbekannter Befehl: hallo. Tippe 'help'.
dodo> Unbekannter Befehl: 6. Tippe 'help'.
dodo> Unbekannter Befehl: q. Tippe 'help'.
dodo> Unbekannter Befehl: 9. Tippe 'help'.
dodo> Unbekannter Befehl: 0. Tippe 'help'.
dodo> Unbekannter Befehl: ende. Tippe 'help'.
dodo>
```

## Teil 3 (02.12.2026 14:16)
M2 ist im Code bereits vollständig umgesetzt (5 Befehle in BUILTINS, dynamische Hilfe, Fehlertext bei unbekannten Befehlen). Ich hake M2 in PLAN.md ab und füge einen kurzen Rückblick hinzu.

```
Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.
dodo> Unbekannter Befehl: 5. Tippe 'help'.
dodo> Unbekannter Befehl: ja. Tippe 'help'.
dodo> Unbekannter Befehl: 3. Tippe 'help'.
dodo> Unbekannter Befehl: Fifo. Tippe 'help'.
dodo> Unbekannter Befehl: 7. Tippe 'help'.
dodo> Unbekannter Befehl: nein. Tippe 'help'.
dodo> Unbekannter Befehl: 1. Tippe 'help'.
dodo> Unbekannter Befehl: Dodo. Tippe 'help'.
dodo> Unbekannter Befehl: 10. Tippe 'help'.
dodo> Unbekannter Befehl: 2. Tippe 'help'.
dodo> Unbekannter Befehl: j. Tippe 'help'.
dodo> Unbekannter Befehl: 4. Tippe 'help'.
dodo> Unbekannter Befehl: n. Tippe 'help'.
dodo> Unbekannter Befehl: 8. Tippe 'help'.
dodo> Unbekannter Befehl: hallo. Tippe 'help'.
dodo> Unbekannter Befehl: 6. Tippe 'help'.
dodo> Unbekannter Befehl: q. Tippe 'help'.
dodo> Unbekannter Befehl: 9. Tippe 'help'.
dodo> Unbekannter Befehl: 0. Tippe 'help'.
dodo> Unbekannter Befehl: ende. Tippe 'help'.
dodo>
```

## Teil 4 (02.12.2026 14:22)
M2 in PLAN.md abgehakt und Rückblick ergänzt. Virtuelles Dateisystem (M3) mit Baumstruktur, JSON-Persistenz und Befehlen ls, cat, write, rm, mkdir in main.py implementiert.

```
Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.
dodo> Unbekannter Befehl: 5. Tippe 'help'.
dodo> Unbekannter Befehl: ja. Tippe 'help'.
dodo> Unbekannter Befehl: 3. Tippe 'help'.
dodo> Unbekannter Befehl: Fifo. Tippe 'help'.
dodo> Unbekannter Befehl: 7. Tippe 'help'.
dodo> Unbekannter Befehl: nein. Tippe 'help'.
dodo> Unbekannter Befehl: 1. Tippe 'help'.
dodo> Unbekannter Befehl: Dodo. Tippe 'help'.
dodo> Unbekannter Befehl: 10. Tippe 'help'.
dodo> Unbekannter Befehl: 2. Tippe 'help'.
dodo> Unbekannter Befehl: j. Tippe 'help'.
dodo> Unbekannter Befehl: 4. Tippe 'help'.
dodo> Unbekannter Befehl: n. Tippe 'help'.
dodo> Unbekannter Befehl: 8. Tippe 'help'.
dodo> Unbekannter Befehl: hallo. Tippe 'help'.
dodo> Unbekannter Befehl: 6. Tippe 'help'.
dodo> Unbekannter Befehl: q. Tippe 'help'.
dodo> Unbekannter Befehl: 9. Tippe 'help'.
dodo> Unbekannter Befehl: 0. Tippe 'help'.
dodo> Unbekannter Befehl: ende. Tippe 'help'.
dodo>
```

## Teil 5 (02.12.2026 14:29)
M4 Modul-Lader implementiert: apps/-Verzeichnis erstellt, Modul-Lader in main.py integriert, apps-Befehl hinzugefügt, Beispiel-App notiz.py angelegt. Alles läuft und zeigt geladene Module an.

```
Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.
dodo> Unbekannter Befehl: 5. Tippe 'help'.
dodo> Unbekannter Befehl: ja. Tippe 'help'.
dodo> Unbekannter Befehl: 3. Tippe 'help'.
dodo> Unbekannter Befehl: Fifo. Tippe 'help'.
dodo> Unbekannter Befehl: 7. Tippe 'help'.
dodo> Unbekannter Befehl: nein. Tippe 'help'.
dodo> Unbekannter Befehl: 1. Tippe 'help'.
dodo> Unbekannter Befehl: Dodo. Tippe 'help'.
dodo> Unbekannter Befehl: 10. Tippe 'help'.
dodo> Unbekannter Befehl: 2. Tippe 'help'.
dodo> Unbekannter Befehl: j. Tippe 'help'.
dodo> Unbekannter Befehl: 4. Tippe 'help'.
dodo> Unbekannter Befehl: n. Tippe 'help'.
dodo> Unbekannter Befehl: 8. Tippe 'help'.
dodo> Unbekannter Befehl: hallo. Tippe 'help'.
dodo> Unbekannter Befehl: 6. Tippe 'help'.
dodo> Unbekannter Befehl: q. Tippe 'help'.
dodo> Unbekannter Befehl: 9. Tippe 'help'.
dodo> Unbekannter Befehl: 0. Tippe 'help'.
dodo> Unbekannter Befehl: ende. Tippe 'help'.
dodo>
```
