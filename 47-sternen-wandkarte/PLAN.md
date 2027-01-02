# Sternen-Wandkarte – Plan

**Ziel:** Am Ende kann man damit: eine sternklare Winternacht mit den wichtigsten Wintersternbildern (Orion, Großer Wagen, Kassiopeia, Stier, Zwillinge) als klickbare Punkte auf dunklem Canvas betrachten und per Pfeiltasten die Sicht verschieben.

- [x] Grundstruktur: HTML-Seite mit Canvas, Spielschleife, dunklem Sternenhintergrund
- [x] Stern-Daten: Wintersternbilder als Koordinaten-Arrays mit Namen und Helligkeit
- [x] Darstellung: Sterne als leuchtende Punkte zeichnen, Sternbild-Linien bei Hover
- [x] Interaktion: Klick auf Stern zeigt Namen, Pfeiltasten verschieben Ausschnitt
- [x] Feinschliff: Dämmerungs-Farbverlauf, Legende, responsive Canvas-Größe
- [x] Visuelle Verfeinerung: feinere Sterne, subtilere Glows, unaufdringliche Glas-Legende, Vignette-Tiefe
- [x] Vollbild-Canvas ohne 1200px-Deckel, überlappungsfreie Offset-Anzeige und natürliche Sterne mit weißem Kern und zarten Spikes
- [x] Sternbild-Anordnung entzerrt (keine Überlappung), zarte Grundlinien und Hover-Beschriftung direkt über dem Sternbild

## Bauplan
index.html: init() -> {canvas, ctx, zustand}, gerufen von <script> am Ende
index.html: update(dt) -> void, gerufen von schleife
index.html: zeichnen() -> void, gerufen von schleife
index.html: sterneZeichnen(ctx, zustand) -> void, gerufen von zeichnen
index.html: sternbilderZeichnen(ctx, zustand) -> void, gerufen von zeichnen
index.html: uiZeichnen(ctx, zustand) -> void, gerufen von zeichnen
index.html: handleKlick(x, y) -> void, gerufen von click-Event
index.html: handleTasten(zustand, dt) -> void, gerufen von update
index.html: groesseAnpassen() -> void, gerufen von init & resize-Event
index.html: legendeZeichnen(ctx) -> void, gerufen von zeichnen