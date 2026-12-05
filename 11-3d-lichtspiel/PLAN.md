Ziel: Räumliche Tiefe und stimmungsvolle Lichtkegel im herbstlichen Park erzeugen.

- [x] Kamera-Höhe in updateCamera stabilisieren – Kamera bleibt im Park statt nach oben wegzufliegen, Pfeiltasten und Leertaste steuern sauber
- [ ] Lichtkegel-Ausrichtung und Shader-Uniforms korrigieren – Kegel zeigen exakt in Spotlight-Richtung, ungenutzte Uniforms entfernt
- [ ] Schwebende Herbstblätter im Lichtkegel ergänzen – kleine farbige Blätter sinken sanft durch die Lichtkegel und verstärken die räumliche Tiefe
- [ ] Fenstergröße dynamisch anpassen – Canvas füllt das Browserfenster aus und reagiert auf Größenänderungen

## Bauplan
index.html: makeTree(x, z, scale, seed) -> THREE.Group, gerufen von Hauptskript
index.html: updateCamera() -> void, gerufen von render
index.html: animateTrees(time) -> void, gerufen von render
index.html: fixConeOrientation() -> void, gerufen von Hauptskript
index.html: createFallingLeaves(count) -> THREE.Group, gerufen von Hauptskript
index.html: animateLeaves(leaves, time) -> void, gerufen von render
index.html: handleResize() -> void, gerufen von resize-Event und Hauptskript
index.html: render(time) -> void, gerufen von requestAnimationFrame