Am Ende kann man damit: Den Fluss von ätherischen Ölen im Park in einer kleinen Simulation beobachten und steuern.
- [x] Grundstruktur für das Simulationsgitter in Python aufgesetzt – woran man sieht, dass das Skript fehlerfrei startet.
- [x] Initialisierung der Öl-Konzentrationen im Gitter – woran man sieht, dass Startwerte korrekt gesetzt werden.
- [x] Ausbreitungs-Logik für die Öle implementiert – woran man sieht, dass sich Werte über die Zeit verteilen.
- [x] Insekten-Verhalten auf Basis der Öle – woran man sieht, dass Kreaturen auf das Gitter reagieren.
- [ ] Integration in die Browser-Ansicht via Canvas – woran man sieht, dass die Simulation lebendig wird.

## Bauplan
simulation.py: erelle_gitter(breite, höhe) -> gitter, gerufen von haupteinstieg
simulation.py: setze_quelle(gitter, x, y, wert) -> gitter, gerufen von update_simulation
simulation.py: berechne_fluss(gitter) -> gitter, gerufen von update_simulation
simulation.py: aktualisiere_insekten(gitter, insekten) -> insekten, gerufen von update_simulation