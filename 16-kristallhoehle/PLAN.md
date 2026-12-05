Ziel: Atmosphärische 3D-Kristallhöhle für die Webseite – frostig, funkelnd, immersiv.
- [x] Atmosphärische Beleuchtung für Eiskristalle aufbauen – sanftes Höhlenlicht, kühle Akzente, subtile Godrays
- [x] Kristallformationen aus Geometrien bauen – Gruppen aus Kegeln, Oktaedern, unregelmäßigen Clustern
- [ ] Höhlenwände und Boden andeuten – große, leicht verzerrte Planes/Boxen mit kühler Felsfarbe
- [ ] Funkel-Partikel (Points) hinzufügen – winzige schimmernde Punkte in der Luft
- [ ] Kamera per Maus/Tasten steuerbar machen – Orbit um die Szene, Zoom begrenzt
- [ ] Feinschliff: Farben, Kontrast, Animation der Lichter – alles läuft flüssig bei 400×400

## Bauplan
index.html: baueKristallCluster(anzahl, farbe, x, z) -> THREE.Group, gerufen von hauptprogramm
index.html: baueHoehlenWaende(szene) -> void, gerufen von hauptprogramm
index.html: baueFunkelPartikel(szene) -> THREE.Points, gerufen von hauptprogramm