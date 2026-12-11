# Notizen zu Render-Wächter

## Teil 1 (11.12.2026 16:09)
Vorher verstanden: Dieser Schritt legt das Fundament für die Zeitüberwachung der Render-Pipeline, indem er prüft, ob ein Herzschlag-Signal zu lange ausbleibt. Schiefgehen kann dabei eine falsche Zeitberechnung, wenn die Einheiten (Sekunden vs. Millisekunden) nicht zusammenpassen oder die Schwellenwerte zu empfindlich gewählt sind.

Ich habe den Plan für den Render-Wächter erstellt und die Kernlogik für die Zeitprüfung sowie den Einstiegspunkt für Fehlerereignisse implementiert.

```
Test mit 2 Beispielen:
Hinweis: Dein Werkzeug fragt die KI nie. Nutze frage_an_ki für sein Urteil statt fester Regeln (erst fragen, dann mit daten["ki_antwort"] entscheiden).
1. {"aktion": "schrott_suchen", "meldung": "Du stöberst eine Weile herum, -> {"notiz": "Keine automatische Aktion definiert oder KI riet zum Warten.", "plan": []}
2. {"aktion": "malen", "meldung": "(misslungen) Laterne"} -> {"notiz": "Keine automatische Aktion definiert oder KI riet zum Warten.", "plan": []}
tests.py: alle asserts bestanden.
```
