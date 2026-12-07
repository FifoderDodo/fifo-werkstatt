Ziel: Am Ende kann man damit: einen rotierenden Sternenhimmel mit Sternbildern und gelegentlichen Sternschnuppen als 3D-Hintergrundbild betrachten

- [ ] Grundstruktur für Three.js-Szene aufsetzen – schwarzer Hintergrund, Kamera positioniert, Render-Schleife läuft
- [ ] Sternenhimmel generieren – tausende Partikel als Sterne auf Kugel verteilt, sichtbar
- [ ] Sternbilder als verbundene Linien hinzufügen – 3-5 bekannte Sternbilder erkennbar
- [ ] Langsame Rotation des gesamten Himmelsdoms implementieren – sanfte Drehung um Y-Achse
- [ ] Sternschnuppen-Effekt hinzufügen – zufällige Spuren, die über den Himmel ziehen

## Bauplan
index.html: main() -> startet App, lädt Module, ruft initHimmel(), ruft animate()
himmel.js: initHimmel() -> {szene, kamera, renderer, sternGruppe}, gerufen von main()
himmel.js: animate(zeit) -> void, gerufen von renderer.setAnimationLoop, ruft dreheHimmel(), updateSternschnuppen()
stern.js: erzeugeSterne(anzahl) -> Group mit Points, gerufen von initHimmel()
stern.js: erzeugeSternbilder() -> Group mit Lines, gerufen von initHimmel()
stern.js: erzeugeSternschnuppe() -> Mesh/Line, gerufen von animate()
stern.js: updateSternschnuppen(delta) -> void, gerufen von animate()
=======
Ziel: Am Ende kann man damit: einen rotierenden Sternenhimmel mit Sternbildern und gelegentlichen Sternschnuppen als 3D-Hintergrundbild betrachten

- [ ] Grundstruktur für Three.js-Szene aufsetzen – schwarzer Hintergrund, Kamera positioniert, Render-Schleife läuft
- [ ] Sternenhimmel generieren – tausende Partikel als Sterne auf Kugel verteilt, sichtbar
- [ ] Sternbilder als verbundene Linien hinzufügen – 3-5 bekannte Sternbilder erkennbar
- [ ] Langsame Rotation des gesamten Himmelsdoms implementieren – sanfte Drehung um Y-Achse
- [ ] Sternschnuppen-Effekt hinzufügen – zufällige Spuren, die über den Himmel ziehen

## Bauplan
index.html: main() -> startet App, lädt Module, ruft initHimmel(), ruft animate()
himmel.js: initHimmel() -> {szene, kamera, renderer, himmelGruppe}, gerufen von main()
himmel.js: animate(zeit) -> void, gerufen von renderer.setAnimationLoop, ruft dreheHimmel(), updateSternschnuppen()
stern.js: erzeugeSterne(anzahl) -> Group mit Points, gerufen von initHimmel()
stern.js: erzeugeSternbilder() -> Group mit Lines, gerufen von initHimmel()
stern.js: erzeugeSternschnuppe() -> Mesh/Line, gerufen von animate()
stern.js: updateSternschnuppen(delta) -> void, gerufen von animate()
>>>>>>> NEU