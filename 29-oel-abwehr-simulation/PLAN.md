Am Ende kann man damit: Den Fluss von ätherischen Ölen im Park in einer kleinen Simulation beobachten und steuern.
- [x] Grundstruktur für das Simulationsgitter in Python aufgesetzt – woran man sieht, dass das Skript fehlerfrei startet.
- [x] Initialisierung der Öl-Konzentrationen im Gitter – woran man sieht, dass Startwerte korrekt gesetzt werden.
- [x] Ausbreitungs-Logik für die Öle implementiert – woran man sieht, dass sich Werte über die Zeit verteilen.
- [x] Insekten-Verhalten auf Basis der Öle – woran man sieht, dass Kreaturen auf das Gitter reagieren.
- [x] Integration in die Browser-Ansicht via Canvas – woran man sieht, dass die Simulation lebendig wird.
- [x] Park-Ansicht mit PC-Ecke, steuerbarem Ölspender und ausbalanciertem Öl-Fluss – woran man sieht, dass man Insekten aktiv abwehren kann.

## Bauplan
index.html: z = {…} – Zustand mit Gitter, Insekten, Spieler, PC-Ecke
index.html: update(dt) – Steuerung, Öl sprühen, Diffusion, Insekten-KI, Treffer
index.html: zeichnen() – Raster, Duftwolken, PC-Ecke, Käfer, Spender-Ring, HUD
index.html: schleife(t) – requestAnimationFrame-Loop mit fixem Zeitschritt

## Status
✅ FERTIG – Alle Punkte erledigt, Test (10 s) ohne Absturz durchgelaufen.