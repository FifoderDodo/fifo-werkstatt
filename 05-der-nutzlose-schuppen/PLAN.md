Ziel: Ein hässlicher, asymmetrischer Schuppen aus drei windschiefen Quadern und einem kaputten Kegel als Dach – rundum sichtbar, fehlerfrei und mit kleinem V2-Feinschliff.

- [x] Fenster nach außen drehen und Schild anheben – beide türkisen Fenster sind von außen sichtbar und das gelbe Schild steht komplett über dem Boden.
- [x] Leinwand an Fenstergröße anpassen – beim Ziehen des Browserfensters füllt die Szene das ganze Fenster ohne Verzerrung.
- [x] Tür bei Klick kurz klappern lassen – ein Klick auf die schiefe Tür lässt sie sichtbar wackeln.
- [ ] Dünnen Rauch aus dem Schornstein bauen – kleine graue Kugeln steigen langsam über dem Schornsteinrohr auf.

## Bauplan
index.html: animate() -> void, gerufen von Skriptstart und requestAnimationFrame
index.html: repariereFensterUndSchild(f1, f2, schild) -> void, gerufen von Skriptstart
index.html: passeGroesseAn(r, cam) -> void, gerufen von Skriptstart
index.html: klickTuer(t, cam) -> void, gerufen von Skriptstart
index.html: baueRauch(szene) -> void, gerufen von Skriptstart