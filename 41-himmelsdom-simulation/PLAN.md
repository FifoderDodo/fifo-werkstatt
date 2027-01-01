Ziel: Am Ende kann man damit: einen rotierenden Sternenhimmel mit Sternbildern und gelegentlichen Sternschnuppen als 3D-Hintergrundbild betrachten

- [x] Grundstruktur für Three.js-Szene aufsetzen – schwarzer Hintergrund, Kamera positioniert, Render-Schleife läuft
- [x] Sternenhimmel generieren – tausende Partikel als Sterne auf Kugel verteilt, sichtbar
- [x] Sternbilder als verbundene Linien hinzufügen – 3-5 bekannte Sternbilder erkennbar
- [x] Langsame Rotation des gesamten Himmelsdoms implementieren – sanfte Drehung um Y-Achse
- [x] Sternschnuppen-Effekt hinzufügen – zufällige Spuren, die über den Himmel ziehen
- [x] Sterne als weiche, runde Lichtpunkte darstellen, Kamera im Himmelsdom zentrieren und Sternschnuppen tangential ziehen lassen
- [x] Tiefen Horizont als ruhige Silhouette mit zartem Nachtleuchten am unteren Bildrand ergänzen
- [x] Sternschnuppen-Schwarm (5 Stück gleichzeitig sichtbar) mit weichem Schweif und einen hellen Extra-Stern ergänzen
- [x] Sternschnuppen tangential am Himmelsdom führen, Lebensdauer & Spawn-Rate für stabilen Schwarm kalibrieren, toten Code entfernen
- [x] Orion mit charakteristischen Sternfarben (Beteigeuze, Rigel) und den Sternhaufen der Plejaden prominent sichtbar ergänzen
- [x] Sternbild Fuhrmann mit Capella nahe dem Zenit für den mitteleuropäischen Winterhimmel ergänzen
- [x] Horizont-Nachtleuchten am unteren Rand korrigieren und Milchstraße sowie Sternbild-Kontrast für mehr Tiefe verfeinern
- [x] Sternbild-Linien (Orion, Plejaden, Fuhrmann) und fehlende Sternbilder ergänzen, Horizont-Glow weicher ausblenden
- [x] Horizont-Glow ohne harte Kante korrigieren, Sternengrößen, Sternbilder und Milchstraßen-Band für mehr Tiefe verbessern
- [x] Sichtbarkeit der Sternbilder (Orion komplett über Horizont, Fuhrmann im Blickfeld) sowie häufigere Sternschnuppen mit Schweif-Verlauf im sichtbaren Himmel umsetzen
- [x] Sterne als scharfe Lichtpunkte mit engem Kern darstellen, Sternbild-Linien dezenter gestalten und Horizont als sanfte, natürliche Silhouette ohne harten Bogen umsetzen
- [x] Stern-Brillanz und -Größen für klare Sichtbarkeit verbessern sowie tiefengestaffelte Horizont-Silhouette mit zweiter Gebirgsebene ergänzen
- [x] Linien der Sternbilder dezent anpassen und Gesamtszene harmonisieren

## Bauplan
index.html: main() -> startet App, lädt Module, ruft initHimmel(), ruft animate()
himmel.js: initHimmel() -> {szene, kamera, renderer, himmelGruppe}, gerufen von main()
himmel.js: animate(zeit) -> void, gerufen von renderer.setAnimationLoop, ruft dreheHimmel(), updateSternschnuppen()
stern.js: erzeugeSterne(anzahl) -> Group mit Points, gerufen von initHimmel()
stern.js: erzeugeSternbilder() -> Group mit Lines, gerufen von initHimmel()
stern.js: erzeugeSternschnuppe() -> Mesh/Line, gerufen von animate()
stern.js: updateSternschnuppen(delta) -> void, gerufen von animate()