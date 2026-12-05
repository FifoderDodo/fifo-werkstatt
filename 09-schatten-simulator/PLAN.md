Ziel: Dreidimensionale Tiefe und echten Schattenwurf für flache digitale Bilder im Browser und als ASCII-Vorschau interaktiv und fensterfüllend erlebbar machen.

- [x] Raymarch-Shader-Fehler in index.html beheben und Fenstergröße dynamisch anpassen (groesseAnpassen) – woran man sieht, dass er klappt: Keine GLSL-Compilerfehler in der Konsole, die Szene füllt die Breite des Fensters und passt sich beim Vergrößern oder Verkleinern an.
- [x] Demo-Szenenwechsel entprellen und Licht-Schatten-Kontrast verfeinern (wechselSzene) – woran man sieht, dass er klappt: Im Demo-Modus wechselt die Szene nur alle 10 Sekunden einmal statt mehrfach pro Sekunde.
- [ ] ASCII-Vorschau korrekt aus dem gesamten Canvas-Bereich herunterskalieren (renderASCII) – woran man sieht, dass er klappt: Das ASCII-Bild zeigt die komplette 3D-Szene aufrecht statt nur die untere linke Ecke auf dem Kopf.
- [ ] Kamera-Steuerung mit Maus/Touch und Tasten ergänzen (kameraSteuerung) – woran man sieht, dass er klappt: Ziehen auf der Bühne dreht die Kamera um die Szene und Pfeiltasten verschieben den Blickpunkt.

## Bauplan
index.html: groesseAnpassen() -> void, gerufen von Einstieg und resize-Event
index.html: wechselSzene(zeit) -> void, gerufen von animate()
index.html: kameraSteuerung() -> void, gerufen von Einstieg
index.html: renderASCII() -> void, gerufen von animate()
index.html: animate() -> void, gerufen von Einstieg
main.py: vec3_norm(v) -> Vec3, gerufen von raymarch_schatten() und render_schattenbild()
main.py: vec3_dot(a, b) -> float, gerufen von render_schattenbild()
main.py: vec3_add(a, b) -> Vec3, gerufen von raymarch_schatten()
main.py: vec3_sub(a, b) -> Vec3, gerufen von vec3_cross()
main.py: vec3_scale(v, s) -> Vec3, gerufen von raymarch_schatten()
main.py: vec3_cross(a, b) -> Vec3, gerufen von raymarch_schatten()
main.py: _radical_inverse_base2(index) -> float, gerufen von hammersley_2d()
main.py: hammersley_2d(index, count) -> Tuple[float, float], gerufen von raymarch_schatten()
main.py: Tiefenkarte.get_bilinear(y, x) -> float, gerufen von raymarch_schatten() und get_normal()
main.py: Tiefenkarte.get_normal(y, x) -> Vec3, gerufen von render_schattenbild()
main.py: raymarch_schatten(tk, start, l_dir, max_dist, z_skalierung, schritte, pcf_radius, pcf_samples, light_radius, light_samples) -> float, gerufen von render_schattenbild()
main.py: render_schattenbild(tk, l_dir, z_skalierung, breite, hoehe, **params) -> str, gerufen von interaktiv() und demo_laufen()
main.py: demo_hoehenfeld() -> Tiefenkarte, gerufen von main()
main.py: demo_wellen() -> Tiefenkarte, gerufen von main()
main.py: demo_schlucht() -> Tiefenkarte, gerufen von main()
main.py: sicher_input(prompt, default) -> str, gerufen von interaktiv() und main()
main.py: parse_float(s, default) -> float, gerufen von interaktiv()
main.py: parse_int(s, default) -> int, gerufen von interaktiv()
main.py: interaktiv(tk) -> void, gerufen von main()
main.py: demo_laufen(tk) -> void, gerufen von main()
main.py: main() -> void, gerufen von Einstieg