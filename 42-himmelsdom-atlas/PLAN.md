## Meilensteine Version 200 (nächste Hauptversion)
- [x] M194: Sternpfad-Algorithmus-Optimierung – Shader-basiertes, butterweiches Wachstum von Konstellationslinien und Geometrie-Batching.
- [x] Politur: Shader-Struktur & Performance – Uniform-Bündelung, tote Parameter entfernen, LOD-Logik straffen, messbar an Framezeit < 16 ms
- [x] M195: Atmosphärische Extinktion & Rayleigh-Streuung – Physikalisch korrektes Dimmen und rötliche Färbung der Sterne am Horizont.
- [x] M196: Prozeduraler Deep-Space-Flow – Dynamische Gasnebel-Strukturen, die organisch auf Benutzerpräsenz und Kamera-Turbulenzen reagieren.
- [x] M197: Taktiler Sternenkarten-Export 2.0 – Erweiterung des SVG-Exports um Braille-Druck-Optionen (Marburg-Standard) und taktile Orientierungsgitter.
- [x] Politur: Visuelle Feinschliff – Sternpunkte feiner/weniger klumpig (Kern/Halo-Balance, Punktgrößen), HUD-Menü kompakter & lesbarer (Schrift ≥ 0.75rem, Padding reduziert), toter Code entfernen (gibFrameZeitMs, gibKamera, gibSteuerZiel, konfiguriereAtmosphaere), GPU-Instacing für Sternenfeld geprüft (siehe gpu-instancing-notizen.md: Points bleiben optimal, InstancedMesh lohnt für Linien/Partikel).

## Meilensteine Version 201
- [x] M198: Modulare Entkopplung – Migration des Inline-Skripts aus index.html in app.js und renderer.js.
- [x] M199: Performance-Benchmarking – Integration eines Frame-Zeit-Monitors und automatischer LOD-Anpassung.
- [x] M200: Enzyklopädische Erweiterung – Implementierung einer Such- und Filter-Logik für 100+ Sternbilder.

## Meilensteine Version 202 (nächste Hauptversion)
- [x] M201: Modulare Sternkatalog-Filterung 2.0 – Dynamische Filter-Chips (Alle, Favoriten, Zodiak, Nord, Süd), Schnellsuche und Echtzeit-Statistikanzeige.
- [x] Politur: Visuelle Tiefe, CSS-Bereinigung & HUD-Glanz – Doppelte HUD-Klassen eliminiert, Kontraste und Schimmer geschärft, Filterchips und Interaktions-Glow visuell hervorgehoben.
- [x] M202: Visuelle Tiefe & Nebel-Glow – Subtile Farbabstufungen für Sternenkonstellationen, glänzendes Bloom-Glow und verbessertes HUD-Styling für bessere Lesbarkeit.
- [x] M203: Interaktives Tour-System & Pfad-Interpolation – Automatische Sternbild-Rundreise mit sanfter 3D-Kamerafahrt und situativen Mythologie-Popups.
- [x] M204: Barrierefreiheit & ARIA-Updates – Optimierte Screenreader-Rückmeldungen bei Filterwechsel und Fokusaktionen.

## Meilensteine Version 203 (Dokumentation & Qualitätssicherung)
- [x] M205: README.md initialisieren – Projektüberblick, Architektur, Quickstart, Meilensteine, Debug-Hooks, Lizenz.
- [x] M206: Sternen-Darstellung reparieren – ShaderMaterial mit aGroesse-Support, größere Basisgrößen, Kern/Halo-Balance für markante Punkte.

## Meilensteine Version 206 (nächste Hauptversion)
- [x] Fix: GLSL-Shader-Fehler (uStroemung) im DeepSpaceNebel behoben, Stern-Funkel-Shader (Kern/Halo) wieder sichtbar gemacht und Katalog-Buttons auf dunkles Glas-Design umgestellt.
- [x] Politur: Visuelle Ruhe & Code-Hygiene – Tote Exporte entfernt, Shader-Uniforms geglättet, Framezeit < 16 ms gehalten.
- [x] M207: Dynamische Kometenbahnen – 3 bis 5 Kometen auf elliptischen Spline-Bahnen mit Schweif-Partikeln.
- [x] M208: Verbesserte Zeit-Steuerung und Ephemeriden-Anzeige – Pause/Play, Zeitraffer (1x/10x/100x) und Datumsanzeige im HUD.
- [ ] M209: Zentrale RenderPipeline-Bündelung – Gemeinsame Shader-Basis für Sterne, Cluster und Nebel ohne Duplikation.
- [ ] M210: Barrierefreiheits-Audit – Vollständige Tastatur-Fokus-Reihenfolge, Screenreader-Ansagen und Braille-Export-Prüfung.

## Nächstes Mal
Die Zeit-Steuerung mit Ephemeriden-Simulation läuft flüssig und aktualisiert Kuppeldrehung sowie Datums-HUD präzise. Beim nächsten Meilenstein bündeln wir die Render-Pipeline, um Shader-Duplikate in himmel.js und atmosphaere.js zu eliminieren.