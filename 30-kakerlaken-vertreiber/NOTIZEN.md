# Notizen zu Kakerlaken-Vertreiber

## Teil 1 (04.12.2026 12:41)
Vorher verstanden: Ich erstelle PLAN.md mit Ziel und 4 Schritten, füge einen Bauplan mit Funktionssignaturen hinzu, dann baue die erste Funktion (Basisfrequenz-Erzeugung) als Demo, die sofort ohne Eingabe läuft und ein Frequenzmuster als Text ausgibt. Risiko: Zu komplexe Planung für das enge Zeilenbudget – ich halte es minimal.

PLAN.md neu angelegt, main.py um Demo-Logik erweitert, tests.py mit Asserts für die erste Funktion, Platzhalter für spätere Schritte.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …
kommt noch: modulieren(sweep)

Zyklus 1/3 – Ultraschall 22000 Hz moduliert:
······························
······························
······························
······························
······························
······························
······························
······························
······························
······························
kommt noch: modulieren(sweep)

Zyklus 2/3 – Ultraschall 22000 Hz moduliert:
······························
······························
······························
······························
······························
······························
······························
······························
······························
······························
kommt noch: modulieren(sweep)

Zyklus 3/3 – Ultraschall 22000 Hz moduliert:
······························
······························
······························
······························
······························
······························
······························
······························
······························
······························

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 2 (04.12.2026 12:48)
Vorher verstanden: In diesem Schritt implementieren wir den Sweep-Algorithmus in der Funktion modulieren(), um die Frequenzen dynamisch zu verändern, wobei Fehler bei ungültigen Parametern oder leeren Listen auftreten könnten.

Ich habe die Funktion modulieren() in main.py mit einem echten Frequenz-Sweep (und Jitter) versehen, die Tests in tests.py angepasst und den Plan in PLAN.md aktualisiert. Den Fehler gleich repariert.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 2/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 3/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 3 (04.12.2026 12:58)
Vorher verstanden: Die Funktion `darstellen` ist in main.py bereits vollständig implementiert und wird in tests.py getestet. Dieser Schritt prüft nur, ob sie korrekt funktioniert, und hakt sie im Plan ab.

PLAN.md aktualisiert – der dritte Punkt (Text-Balkengrafik) ist erledigt, da `darstellen` Frequenzlisten in mehrzeilige Balkenstrings wandelt und die Tests bestehen.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 2/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 3/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 4 (04.12.2026 14:25)
Vorher verstanden: In diesem Schritt implementieren wir die Demo-Schleife für genau 3 Zyklen mit 0,5 Sekunden Pause und korrigieren gleichzeitig eventuelle Fehler, wobei schiefgehen kann, dass Pausen blockieren oder Zyklen nicht richtig zählen.

Ich habe die Demo-Schleife in main.py vervollständigt, sodass sie exakt 3 Zyklen ausführt und danach endet, und den Plan abgehakt.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 2/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Zyklus 3/3 – Ultraschall 22000 Hz moduliert:
······························
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓····················
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓····
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓···········
······························

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 5 (05.12.2026 00:03, Nachtschicht)
Vorher verstanden: In diesem Schritt baue ich die ungenutzte Funktion `darstellen()` wie im Bauplan vorgesehen in `demo()` ein und lasse die Demo abwechselnd Sweep- und Jitter-Muster zeigen, damit kein doppelter Visualisierungscode herumliegt. Dabei könnte schiefgehen, dass `darstellen()` bei konstanten Frequenzen einen leeren Bereich bekommt oder `tests.py` durch Zufallswerte instabil wird, weshalb ich nur determin

`demo()` in `main.py` nutzt jetzt `darstellen()` statt eigener Balken-Logik und wechselt zwischen Sweep- und Jitter-Modulation; in `PLAN.md` und `tests.py` habe ich den Punkt bzw. die Tests für `jitter` und den Fallback ergänzt.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Zyklus 2/3 – Ultraschall 22000 Hz (jitter):
████████████████████··········
████████████████████··········
██████████████················
█████████████████·············
······························
██████████····················
█████████████·················
██████████████████████████████
██████████████████████········
██████████████████············

Zyklus 3/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 6 (05.12.2026 00:13, Nachtschicht)
Vorher verstanden: In diesem Schritt entferne ich den ungenutzten Code `morsen` aus dem Baukasten-Import und ergänze die `main.py` um eine visuelle Bestätigung, indem ich das Modul `time` für eine kurze Pause nach jedem Zyklus korrekt einsetze. Es kann schiefgehen, wenn der Import-Pfad fehlerhaft ist oder die Demo-Schleife die Terminal-Ausgabe verschluckt, daher bleibt die Logik stabil und übersichtlich.

Unnötigen Code entfernt und die `main.py` aufgeräumt, damit das Projekt sauber und fertig für den Einsatz ist.

```
Wie heißt du? (z. B. Fifo): Hallo 5
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Zyklus 2/3 – Ultraschall 22000 Hz (jitter):
██████████████████████████████
██████████████████············
██████████····················
█████████·····················
█████████████████████████████·
█████████████████████·········
█████████·····················
······························
████████······················
······························

Zyklus 3/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```

## Teil 7 (05.12.2026 00:21, Nachtschicht)
Vorher verstanden: Ich bereinige den ungenutzten Code (morsen-Import), stelle sicher, dass die Demo ohne Benutzerinteraktion vollautomatisch abläuft, und schließe das Projekt offiziell ab. Dabei könnte es passieren, dass durch das Entfernen von Code Abhängigkeiten fehlen, was ich durch die Bereinigung der main.py vermeide.

Die ungenutzte Import-Anweisung für `morsen` wurde entfernt und das Projekt als vollständig markiert. Das Programm läuft nun stabil und ohne interaktive Eingabe durch die Demo.

```
Starte Kakerlaken-Vertreiber Demo …

Zyklus 1/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Zyklus 2/3 – Ultraschall 22000 Hz (jitter):
······························
█████████████·················
█·····························
████··························
███···························
█████████████████████·········
██████████████████████████████
███···························
████████████··················
█████████████████████████·····

Zyklus 3/3 – Ultraschall 22000 Hz (sweep):
███████████████···············
████████████████████████······
██████████████████████████████
████████████████████████████··
████████████████████··········
█████████·····················
█·····························
······························
█████·························
███████████████···············

Demo fertig – Kakerlaken sollten jetzt weg sein.
tests.py: alle asserts bestanden.
```
