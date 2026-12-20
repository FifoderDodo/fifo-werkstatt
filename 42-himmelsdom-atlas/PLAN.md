## Meilensteine Version 206 (nächste Hauptversion)
- [x] Fix: Shader-Fehler behoben, Katalog-Buttons optimiert.
- [x] Politur: Code-Hygiene und Shader-Glättung.
- [x] M207: Dynamische Kometenbahnen implementiert.
- [x] M208: Zeit-Steuerung und Datums-HUD fertiggestellt.
- [x] M209: Zentrale Render-Pipeline bündeln.
- [x] Politur: HUD-Layout-Optimierung, Toter-Code-Bereinigung und Pipeline-Stärkung.
- [x] M210: Barrierefreiheits-Audit durchführen.
- [x] M211: Finale System-Optimierung und Tastatur-Shortcuts.

## Meilensteine Version 216
- [x] Politur: Visuelle Optimierung durch Reduktion der Stern-Halos und Linien-Kontrastanpassung.
- [x] M212: Etablierung einer Shader-Registry in `RenderPipeline`.
- [x] M213: Dekopplung von `atmosphaere.js` durch zentrale Uniform-Verwaltung.
- [ ] M214: UI-Overlay-Klasse zur Entlastung des `App`-Objekts erstellen.
- [ ] M215: Performance-Optimierung der Sternbild-Verbindungslinien (Batch-Geometry).

## Nächstes Mal
Die zentrale Uniform-Verwaltung steuert nun alle Atmosphäre- und Funkel-Shader harmonisch, der Horizontring ist aktiv und die Sternpunkte sind feiner und klarer skaliert. Als Nächstes wird mit M214 eine eigenständige UI-Overlay-Klasse geschaffen, um das überladene `App`-Objekt sauber zu entflechten.