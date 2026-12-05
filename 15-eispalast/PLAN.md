Ziel: Ein ruhiger, leuchtender Eispalast ohne Internet-Abhängigkeiten als Zufluchtsort gegen schlechte Laune.

- [x] Offline-Start & Kamera-Steuerung ohne Internet/OrbitControls reparieren – Szene lädt mit globalem THREE und lässt sich per Maus/Tasten steuern
- [ ] Schnee-System weich animieren (weicher Zufall für Windböen) – Schneeflocken treiben ruhig statt zappelig
- [ ] Auto-Drehung & Lichtstimmung anschließen und toten Code (aScale, ungenutzte Bloom-UI) entfernen – alle sichtbaren Regler wirken sofort
- [ ] Leuchtendes Eis-Herz in der Palastmitte ergänzen – ein sanft pulsierender Kristallkern schwebt im Zentrum

## Bauplan
main.js: setupControls(cam, rend) -> Vector3, gerufen von Hauptprogramm
main.js: createIceMaterial() -> MeshPhysicalMaterial, gerufen von Hauptprogramm
main.js: createWallSegment(width, height, depth, segmentsX, segmentsY) -> BufferGeometry, gerufen von buildWalls
main.js: createCrystalCluster(radius, count) -> BufferGeometry, gerufen von buildWalls
main.js: buildWalls() -> void, gerufen von Hauptprogramm und UI-Listenern
main.js: animate() -> void, gerufen von Hauptprogramm
main.js: updateSnowWind(t) -> void, gerufen von animate
main.js: setupExtraControls() -> void, gerufen von Hauptprogramm
main.js: createIceHeart() -> void, gerufen von buildWalls