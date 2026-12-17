## Vision
In einigen Monaten wird der Himmelsdom-Atlas ein lebendiges, immersives Sternen-Archiv sein, in dem man zwischen den Sternen wandelt. 
Die Nutzer können Sternbilder nicht nur sehen, sondern ihre organische Entstehung beobachten und durch Berührung in ihre mythologischen Geschichten eintauchen. 
Es soll sich wie ein flüsterndes Weltraum-Museum anfühlen, das Ästhetik mit astronomischer Neugier verbindet.

## Meilensteine
- [x] M1: Himmelskuppel-Architektur mit 500 generierten Sternpunkten ist im 3D-Raum sichtbar.
- [x] M2: Datenstruktur für Sternbilder (Verbindungslisten) implementiert und erste Linien gezeichnet.
- [x] M3: Kamera-Fokus-System: Bei Klick auf einen Stern gleitet die Sicht sanft zum Zentrum des jeweiligen Sternbilds.
- [x] M4: Interaktive Info-Karten: Einblendung von Text-Overlays mit Geschichten zu den Sternbildern.
- [x] M5: Visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden im Hintergrund.
- [x] M6: Katalog-Modus: Eine UI-Liste zum schnellen Anspringen von über 50 verschiedenen Sternbildern.
- [x] M7: Hintergrund-Reparatur: Übergroße weiße Nebel-Blobs aus der Atmosphäre gedämpft bzw. durch feinen blauen Sternenstaub ersetzt, damit Sterne und Sternbilder klar sichtbar sind.
- [x] M8: Organische Himmelsregionen & Linien-Wachstum: Alle 54 Sternbilder in mindestens 12 räumliche Himmelssektoren gruppieren und ihre Verbindungslinien beim Fokussieren animiert wachsen lassen.
- [x] M9: Sternen-Reise-Modus (Auto-Tour): Eine umschaltbare geführte Rundreise durch mindestens 5 ausgewählte Sternbilder mit sanften Kamera-Übergängen und Info-Karten.
- [x] M10: Himmels-Kompass & Orientierungs-HUD: Ein leichtes Orientierungs-Overlay mit Himmelsrichtungen, das sich live mit der Kamerablickrichtung mitdreht.
- [x] M11: Entdecker-Archiv: Markierung bereits besuchter Sternbilder im Katalog mit Fortschrittszähler (z. B. 3/54) und Reset-Knopf.
- [x] M12: Sternen-Notizen: Besuchte Sternbilder & persönliche Notizen persistent im localStorage speichern; Notiz-Eingabefeld in der Info-Karte pro Sternbild; Daten bleiben nach Neuladen erhalten.
- [x] Politur: Riesige Nebel-Blobs entfernt, feine Sternenstaub-Partikel genutzt, Tone-Mapping & UI-Overlay optimiert.
- [x] M13: Zeit-Simulation: Datum & Uhrzeit einstellbar; Sternhimmel dreht sich entsprechend (Jahreszeiten, Sternauf-/untergang); UI-Slider für Zeitreise.
- [x] M14: Stern-Details auf Hover: Bei Maus über Stern Tooltip mit Name, Helligkeit (mag), Entfernung (ly), Spektralklasse; Daten aus Katalog anreichern.
- [x] M15: Erweiterte Suche & Filter: Katalog durchsuchbar nach Name, Latein, Hemisphäre, Jahreszeit; Filter-Chips für schnelle Auswahl; Treffer-Highlight in 3D.

## Meilensteine Version 107 (nächste Hauptversion)
- [x] M47: Interaktiver Sternbild-Editor & Custom-Linien – Dynamische Bearbeitung und Generierung von Sternbild-Verbindungsnetzen mit persistentem Speicher.
- [x] Politur: Einbindung von `aktualisiereSternbildGeometrie` in die Linienverwaltung, Glättung der Sternbild-Linien-Brillanz und HUD-Veredelung.
- [x] Politur: Einbindung von `aktualisiereSternbildGeometrie` in die Linienverwaltung, tote Modul-Funktionen aufräumen, Sternen-Nebelschleier sanft abstimmen und HUD-Visuals schärfen.
- [x] Politur: Toten Code in katalogDaten.js entfernt, Modul unter 300 Zeilen gestrafft, Sternen-Brillanz nachgeschärft und HUD-Glas-Elemente harmonisiert.
- [x] Politur: Sternbild-Linienleuchten & Geometrie-Synthese verfeinert, katalogDaten.js unter 280 Zeilen gestrafft und HUD-Glas-Lesbarkeit geschärft.
- [x] Politur: Tiefenraum-Nebel mit kosmischem Farbgradienten veredeln, himmel.js unter 270 Zeilen straffen und HUD-Glaseffekte harmonisieren.
- [x] Politur: Nebel-Texturierung durch Shader-Glättung verfeinern, galaktische Dichte-Zonen integrieren und tote Shader-Parameter in himmel.js entfernen.
- [x] Politur: Nebel-Struktur & Galaktische Dynamik verfeinern, Shader-Logik in himmel.js straffen und tote Uniforms bereinigen.
- [x] Politur: Nebel-Schleier entflecken & glätten – Diffuse Punkt-Blobs durch feine, stufenlose Radial-Überblendungen und gleichmäßigere galaktische Schichten ersetzen.
- [x] Politur: Sternpunkt-Präsenz (Größe 4.2, Opazität 0.92) und kosmische Nebeltiefe veredelt, Winter-/Dezemberhimmel-Akzent (Orion, Stier & Zwillinge) harmonisiert.
- [x] Politur: UI-Dock am unteren Rand harmonisiert, störenden 84px-Versatz und doppelten CSS-Code entfernt, Hinweis-Typografie für optimale Nachthimmel-Lesbarkeit geschärft.
- [x] Politur: Sternpunkt-Brillanz & Leuchtkraft via Canvas-Farbverstärkung geschärft, kosmischen Himmelsdom-Tiefengradienten vertieft und Katalog-Container-Stile von Inline-Attributen ins CSS konsolidiert.
- [x] Politur: Sternen-Präsenz & immersive Himmelsdom-Tiefe – Sternpunkte durch Leucht-Aura-Filterung geschärft, atmosphärische Randvignette ergänzt und HUD-Glas-Ästhetik für lebendigeren Nachthimmel harmonisiert.
- [x] Politur: Galaktische Farbtiefe & Nebel-Struktur – Harmonische Verschmelzung der Layer und Bereinigung ungenutzter Uniforms in himmel.js zur Vorbereitung des galaktischen Kerns.
- [x] Politur: Stern-Brillanz & Galaktische Tiefenschärfe – Duplikate im Sternenstaub entfernt, Shader-Kern geschärft (Exponent 82) und HUD-Lesbarkeit für filigrane Sternbilder optimiert.
- [x] Politur: UI-Minimalismus & Galaktische Schärfe – HUD-Overlays filigraner gestaltet, ungenutzte Shader-Logik in himmel.js entfernt und Sternpunkt-Präsenz nachgeschärft.
- [x] Politur: Sternpunkt-Brillanz & Galaktische Tiefenschärfe – Nadelscharfe Lichtpunkte (uKernExponent 115) und Optimierung der HUD-Glas-Reflexionen für maximale Klarheit.
- [x] Politur: Sternpunkt-Feinzeichnung & HUD-Dekompression – Nadelscharfe Sterne (Exponent 140) und entzerrte UI-Menüs für maximale Himmels-Klarheit.
- [x] Politur: Code-Strukturierung & Modul-Kapselung der Nebel-Logik
- [x] M48: Kosmische Nebel-Varianten & Galaktischer Kern – Dynamische Farbmodulation und Nebel-Dichte-Steuerung für tiefe Galaxie-Anblicke.
- [x] Politur: Koordinatengitter-Opazität und Linien-Feinheit für subtile Integration verfeinern.
- [x] M49: Astronomische Koordinaten-Projektion – Anzeige von Rektaszension und Deklination im 3D-Raum mit Ausrichtungsgitter.
- [x] M50: Generatives Stern-Klangbild II – Erweiterung der generativen Klangsynthese um mehrstimmige Akkorde je nach Spektralklasse.

## Nächstes Mal
M195 abgeschlossen: Atmosphärische Extinktion (Pickering-Luftmasse, 10^(-0.4*k*X)) und Rayleigh-Streuung (kanalabhängig ~λ⁻⁴) im Funkel-Shader implementiert. Sterne am Horizont (Altitude ~0°) werden sichtbar gedimmt und rötlich gefärbt, Zenit-Sterne bleiben unverändert. `konfiguriereAtmosphaere()` erlaubt Laufzeit-Anpassung. Beim nächsten Meilenstein (M196) prozeduraler Deep-Space-Flow für dynamische Gasnebel angehen.

## Meilensteine Version 33 (nächste Hauptversion)
- [x] M30: Sternen-Leuchtkraft & Linien-Präsenz – Prägnantere Leitsterne und deutlich besser lesbare Sternbild-Linien im 3D-Raum für maximale Übersicht.
- [x] Politur: Harmonisiertes HUD-Design mit Glas-Effekten und Vorbereitung der Schnell-Navigationsleiste (Zenit/Pol).
- [x] Politur: Shader-Tiefe & Sternenlicht-Verfeinerung – Spektralfarben im Funkel-Shader aktivieren, Bloom-Schwelle für helte Sterne schärfen, Cluster-Halo sanfter abstufen, toten Import-Code in index.html entfernen.
- [x] Politur: Kamera-Distanz 160 für vollen Kuppel-Überblick, Exposure 1.15, Bloom-Schwelle 0.68/Stärke 0.65 für präzise Sterne, Top-Bar minimal, Hinweis-Toast bedarfsweise, toter Code (_hintTimer doppelt, ungenutzte Imports) entfernt.
- [x] M31: Zenit- & Pol-Schnellfokus – Automatische Kameraausrichtung auf Polarstern (Nordpol) und Zenit per Schnellauswahl.
- [x] Politur: Konsolidierung der Linien-Wachstum-Shader, Entfernung redundanter Kamera-Animations-Callback-Logik, visuelle Harmonisierung der Vergleichs-Highlights.
- [x] Politur: Shader-Uniforms finalisieren (Bloom 0.65/0.55, Halo 0.45/1.8, LOD 10/280/0.42), tote Imports in index.html entfernen (highlightSternbilderIn3D, stoppeHighlightAnimation, erzeugeSternbilder), UI-Glas-Effekte harmonisieren, doppelte Easing-Funktion konsolidieren, _hintTimer als Modul-Variable führen.
- [x] Politur: Stern-Sichtbarkeit & UI-Klarheit – Sterne etwas größer & kontrastreicher (Kern 1.0→1.15, Halo weicher 0.45→0.35, Kontrast 1.8→2.0), Bloom schwächer (0.55→0.45) für schärfere Punkte, UI-Schrift minimal größer & kontrastreicher (Top-Bar, Zeitanzeige, Hinweis), Fokus-Rahmen Basis-Opazität 0.22→0.35, Tooltip-Hintergrund dunkler für Lesbarkeit.
- [x] Politur: UI-Harmonie & toter Code – Top-Bar Glas-Effekte vereinheitlichen, doppelte Easing-Funktion konsolidieren, ungenutzte Imports in index.html entfernen, Fokus-Rahmen Opazität finalisieren (0.35), Tooltip-Hintergrund dunkler für Lesbarkeit.
- [x] Politur: Top-Bar & Kompass entzerrt, ZEIT-Label lesbar gemacht, doppelten setzeSternMeshRef-Aufruf, ungenutzte Imports (gibSternMesh, erfasseSternbilderGruppe) & No-Op-Listener in index.html entfernt, Kamera-Vergleichs-Check korrigiert.
- [x] Politur: Toten Code (erfasseSternbilderGruppe) und doppelte Radius-Berechnung entfernt, Shader-Uniforms gebündelt, Stern-Brillanz (Bloom 0.62/0.95, Kern-Exponent 22) und Sternbild-Linien (Opazität 0.44) verfeinert.
- [x] Politur: Katalog-Seitenleiste verschlankt (192px, weicher Ausblend-Verlauf), Stern-Kern & Cluster-Halo gegen Verwaschenheit geschärft (Bloom 0.56/0.55, Halo 0.75/2.4), toten Code in himmel.js entfernt.
- [x] Politur: Präzisere Sternpunkte (Radius 0.14, Kern-Exponent 36, Bloom 0.68/0.42), luftigeres HUD (Kompass-Abstand, kompaktere Overlays) und toten/doppelten Code in index.html & himmel.js bereinigen.
- [x] Politur: Kompass-HUD kompakter (64px, Anzeige & Gradnetz nebeneinander) für freieren Nordhimmel, Milchstraßen-Staubband dezenter vertieft, doppelten Kamera-Reset/Keydown-Listener & toten Code (maxRadius, redundante Highlight-Farbzuweisung, _netzSchalterEl) entfernt.
- [x] Politur: Stern-Schärfe & UI-Ränder – Bloom 0.58/0.48, Halo 0.30/2.6, Kern-Exponent 42, LOD 12/300/0.38 für feinste Punkte; Kompass 8px weiter vom Rand, Katalog 180px Breite, toter Export `erzeugeSternbilder` aus himmel.js entfernt; FRAGE: Wintergoldhähnchen-Referenztextur für Partikel.
- [x] Politur: Architektur-Glättung – `setzeSternbilderDaten` integriert, Fokus-Pulsing organischer gestaltet und UI-Transitions (Ruhe-Modus) harmonisiert.
- [x] Politur: Vergleichs-UI-Stil veredelt, Fokus-Retikel-Management konsolidiert und Shader-Brillanz (Kern-Exponent 48) für nadelscharfe Sterne finalisiert.
- [x] M32: Sternbild-Vergleichsmodus – Gleichzeitiges Auswählen und optisches Vergleichen zweier Sternbilder im Raum.
- [x] M33: Kosmische Performanz-Glättung – Shader-Optimierungen für butterweiche Framerates bei hoher Sterndichte.
- [x] Politur: Kamera-Fokus-Logik auf Store-Events umstellen (fokus:wechsel, tour:wechsel, vergleich:start/stop, ruhe:an/aus), doppelte Animations-Callbacks in main.js konsolidieren, tote Imports & globale Fokus-Variablen entfernen – sichtbar an saubereren Übergängen und weniger Code.

## Meilensteine Version 34 (nächste Hauptversion)
- [x] Politur: Doppeltes Inline-Skript aus index.html in main.js überführt, tote Imports entfernt, runde leuchtende Sternpunkte per Radial-Shader statt harter Quadrate, Katalog-Buttons (.nav-knopf) im dunklen Glas-Stil harmonisiert und Himmelsringe eingebunden.
- [x] Politur: InstancedMesh-Altcode in atmosphaere.js auf Points-Shader vereinheitlichen, Cluster-Leuchten & Spektralfarben einbinden, Sternbild-Linienkontrast (0.42–0.60) & Katalog-Breite verbessern sowie Tour-Abbruch bei manueller Auswahl aktivieren.
- [x] Politur: HUD-Ausrichtung oben bündig (14px), Kamera-Nähe (118) für volleren Himmelsdom, Shader-Uniform uKernExponent anbinden & tote Exporte/Global-Hooks entfernen.
- [x] Politur: Sternen-Brillanz & Leitstern-Kontrast (uKernExponent 14, PointSize bis 7.2), Himmelsringe um Kuppel (Radius 64.5), doppelten rAF-Loop & totes AmbientLight in himmel.js entfernen, HUD-Glasstil harmonisieren.
- [x] Politur: Hintergrundsterne mit Spektralfarben (Gold, Weiß, Blau) beleben, Sternbild-Linienkontrast (0.28–0.42) & Sternkern (uKernExponent 18) schärfen, HUD-Glasstil in sternenReise.js & himmelsKompass.js vereinheitlichen.
- [x] Politur: Himmelsringe (Radius 66.4–67.2) um die Sternbild-Schale legen, Milchstraßen-Staubband (520 Partikel) vertiefen, Info-Karte an .hud-glas angleichen und ungenutzten Export aktualisiereKapitelAnsicht in infokarte.js entfernen.
- [x] Politur: Tote Event-Listener in main.js (doppelter Kamera-Reset, Keydown) konsolidiert, Shader-Uniforms gebündelt (Bloom 0.58/0.48, Halo 0.30/2.6, Kern-Exponent 42), Kompass 8px weiter vom Rand, Katalog 180px Breite für freieren Himmelsblick.
- [x] Politur: HUD-Glasstil vereinheitlichen, Atlas-Button & Anweisungsboxen ins Layout rücken, tote CSS-Regeln entfernen, Katalog-Container responsive machen.
- [x] Politur: Glas-HUD-Stil auf den Atlas-Button übertragen und einheitliche CSS-Klasse (.hud-knopf) für interaktive UI-Elemente definieren.
- [x] Politur: Sternen-Präsenz & Shader-Brillanz schärfen (LOD-Min-Opazität 0.50, Bloom-Stärke 1.65) und Hinweis-Toast komprimieren für freien Blick auf die Sternbilder.
- [x] Politur: Sternen-Klarheit & Rand-Glättung verfeinern (LOD minOpazitaet 0.48, Bloom-Schwelle 0.44), Sternenlicht-Glanz schärfen und HUD-Glas-Reflexionen anpassen.
- [x] Politur: Stern-Schärfe & Radial-Shader-Glättung (uKernExponent 28, crispere Lichtpunkte, geschärfte HUD-Typografie), Kassiopeia-Akzentuierung und Säuberung redundanter Shader-Uniforms.
- [x] Politur: Stern-Brillanz & Pinpoint-Schärfe – Point-Size (2.2–5.2px), geschärfter Kern (Exponent 45), feinerer Cluster-Halo und kristallklare HUD-Lesbarkeit.
- [x] Politur: Stern-Brillanz & UI-Schärfe – Exaktere Punktlicht-Parameter gegen Klumpenbildung, knackige Schriftkontraste ohne Weichzeichnungs-Schatten im HUD.
- [x] Politur: Tour-Visuelles – Pulsierender Retikel-Ring am aktuellen Tour-Sternbild im 3D-Raum, Store-Event `tour:fokus` für saubere Entkopplung, tote Imports in index.html & himmel.js entfernt, doppelter Kamera-Reset in main.js bereinigt.
- [x] Politur: Stern-Brillanz & Punktlicht-Feinzeichnung – Stern-Partikelgröße (3.2px) und Bloom-Parameter harmonisieren, doppelte Konfigurationen in index.html und main.js bereinigen.
- [x] Politur: Sternpunkt-Radianten mit weichem Subpixel-Abfall (smoothstep) gegen Klumpenbildung verfeinern, HUD-Typografie für gestochen scharfe Menüs nachschärfen und ungenutzte Shader-Altlasten bereinigen.
- [x] Politur: UI-Typografie auf antialiased-Schriftbild für knallharte Lesbarkeit auf dunklem Glas umgestellt und Sternpunkt-LOD/Bloom-Brillanz nachjustiert.
- [x] Politur: Sternpunkt-Brillanz geschärft (Kern 2.1, Bloom 0.44/1.55), HUD-Glaseffekte harmonisiert und zentrale Store-Integration stabilisiert (Fix _retikelAktiv).
- [x] Politur: Winter-Brillanz & Architektur-Schnitt – Sternpunkt-Größe für bessere Sichtbarkeit (LOD 0.55) justiert, „Zwillinge“ in Tour aufgenommen und Ruhe-Modus (Taste H) über Store vorbereitet.
- [x] M34: Zentrale State-Maschine (Store) für Fokus, Tour, Vergleich, Ruhe und Zeit einführen, um Module über Events sauber zu entkoppeln.
- [x] Politur: Code-Basis-Sanierung – Entfernung verbliebener Callback-Prop-Drilling-Muster in infokarte.js und katalogUI.js zugunsten direkter Store-Events.
- [x] Politur: Weich leuchtende Sternpunkte per Radial-Shader statt harter Kugeln, toten Material-Code entfernt, Zeit-Slider nach unten rechts verschoben und Katalog-Leiste verschlankt.
- [x] M17: Sternencluster-Lichtintensität verfeinern – additives Blending, Bloom-Vorbereitung, cluster-spezifische Intensität für sanftes Galaxien-Leuchten.
- [x] M18: Bloom/Post-Processing-Pipeline – UnrealBloomPass oder Custom Shader für weiches Leuchten um helle Sterne/Cluster.
- [x] M19: Dynamische LOD für Sterne – Distanz-basierte Größen/Opazitäts-Skalierung, damit ferne Sterne nicht klumpen.
- [x] Politur: Sternfarben im Funkel-Shader aktiviert, Stern-Halo & Linien-Opazität (0.38) ausbalanciert, toten Code/Imports in katalogUI.js & index.html entfernt und Katalog-Listenrand geglättet.
- [x] M20: UI-Overhaul – Kompakte, ausblendbare Katalog-Seitenleiste, Such-Highlight bleibt, Tooltip weniger dominant.
- [x] M21: Himmelsdom-Narrative – Erweiterte Sternbild-Geschichten mit Audio-Hinweisen, Kapitel-Navigation, Fortschritts-Tracking.

## Meilensteine Version 24 (nächste Hauptversion)
- [x] M22: Himmels-Äquator & Ekliptik-Ringe – Feine, halbtransparente Koordinatenringe (Himmelsäquator, 23,4°-Ekliptik mit 30°-Markierungen, Meridian) mit HUD-Schalter, die sich bei Zeit-Reise mitdrehen.
- [x] Politur: Toten Nebel-/CSS-Code entfernt, Stern-Shader & Milchstraßen-Staubband für schärfere Sterne und mehr Tiefenwirkung verfeinert, Katalog-Persistenz-Anzeige & HUD-Stil harmonisiert.
- [x] M23: Sternbild-Kapitel & Audio-Flüstern – Info-Karte um 3 umschaltbare Kapitel (Mythos, Astronomie, Beobachtung), Kapitel-Fortschritt und optionalen Web-Audio-Klanghinweis erweitern.
- [x] M24: Sanfter Kamera-Flug & Fokus-Rahmen – Beim Auswählen eines Sternbilds gleitet auch die Kameraposition sanft in einen optimalen Betrachtungswinkel zum Sternbild-Zentrum.
- [x] M25: Sternschnuppen & Zenit-Glanz – Gelegentliche, dezent verglühende Sternschnuppen-Spuren über der Kuppel für lebendige Nachthimmel-Tiefe.

## Meilensteine Version 29 (nächste Hauptversion)
- [x] M26: Klarere Sternbild-Silhouetten & UI-Balance – Sternbild-Verbindungslinien mit höherer Lesbarkeit (Opazität 0.36) und schlankerem Katalog-/Hinweis-Overlay für mehr freien Nachthimmel.
- [x] Politur: Katalog-Listenrand mit weichem Ausblend-Verlauf & HUD-Glasstil (#zeitKontrolle, #tooltip) harmonisiert, doppelte Highlight-Logik/toten Code in himmel.js entfernt und katalogUI.js unter 300 Zeilen gestrafft.
- [x] M27: Himmelsregionen-Legende & Sektor-Fokus – Die 12 Himmelssektoren (Nord-Krone, Äquator-Band, Süd-Krone) im Katalog filterbar machen und beim Auswählen sanft hervorheben.
- [x] M28: Astronomische Uhr & Jahreszeiten-Anzeige – Den Zeit-Reise-Slider um eine kompakte Monats-/Uhrzeit-Anzeige und einen „Jetzt“-Schnellknopf ergänzen.
- [x] M29: Himmels-Ruhe-Modus – Ein kompakter HUD-Schalter (oder Taste H), der alle Menüs sanft ausblendet, damit man den Sternenhimmel im Vollbild genießen kann.

## Meilensteine Version 35 (nächste Hauptversion)
- [x] Politur: Sternbild „Der Himmlische Nusssammler“ (7 Sterne) als Entdecker-Meilenstein integriert und Katalog-UI-Typografie geschärft.
- [x] M35: Store-Reaktive Entdecker-Chronik – Katalog und Info-Karten synchronisieren „Besucht“-Status und Notizen in Echtzeit via Store-Events.
- [x] M36: Sound-Vignette & Tiefen-Ambiente – Subtiles, räumliches Hintergrundrauschen und sanfte Audio-Bestätigung bei Sternbild-Fokus.
- [x] M37: Kosmische Partikel-Dynamik – Einführung von interaktivem Sternenstaub, der auf Kamera-Turbulenzen reagiert.

## Meilensteine Version 81 (nächste Hauptversion)
- [x] M38: Sternen-Klick & Organisches Linien-Wachstum – Direkte 3D-Auswahl von Sternbildern per Klick/Tap auf Sterne (Raycasting) sowie animiertes Herauswachsen der Verbindungslinien über ~0,85 s beim Fokussieren.
- [x] Politur: Stern-Kern-Schärfe (uKernExponent 13,5) & Größenkontrast, klarere Sternbild-Linien (0,31–0,46), feineres Milchstraßen-Band & Himmelsringe sowie toten `.ruhe-modus`-CSS-Code in index.html entfernt.
- [x] M39: Sternschnuppen-Schauer & Zenit-Schimmer – Periodische, dezent verglühende Sternschnuppen-Spuren über die Himmelskuppel (mindestens 2 wiederkehrende Spuren pro Minute) für lebendige Nachthimmel-Tiefe.
- [x] M40: Stern-Hover-Tooltip & Spektral-Daten – Bei Mauszeiger über einem Sternbild-Stern erscheint ein kompakter Glas-Tooltip mit Sternbild-Name, Latein und Sektor, ohne die Sicht zu verdecken.
- [x] M41: Konstellations-Fokus-Retikel & HUD-Feinschliff – Ein feiner, animierter Zielring um das fokussierte Sternbild im 3D-Raum sowie Beseitigung überlappender Hinweis-Banner am unteren Bildschirmrand.

## Meilensteine Version 86 (nächste Hauptversion)
- [x] M42: Retikel-Quaternion-Billboard – Blickfeld-parallele Ausrichtung des Fokus-Retikels per Kamera-Quaternion-Copy für verzerrungsfreie Sicht aus jedem Kuppel-Winkel.
- [x] Politur: Visuelle Veredelung des Fokus-Retikels (Gegenlauf-Doppelring & Rautenmarkierungen) und Straffung der main.js-Struktur.
- [x] M43: Deep-Space Nebel-Schichten & Parallax-Tiefe – Mehrschichtiges atmosphärisches Nebel-Leuchten mit räumlichem Parallax-Versatz.
- [x] M44: Interaktives Sternbild-Audio-Klangbild – Generative Klangsynthese und sanftes Audio-Feedback bei Sternbild-Fokus und Tour-Wechsel.
- [x] M45: Touch- & Gesten-Optimierung – Smooth Pinch-to-Zoom und Zwei-Finger-Gestensteuerung für mobile Endgeräte.
- [x] M46: E37 Automatischer Sternbild-Generator – Dynamische Distanz- & Nachbarschaftsanalyse für automatische Linienverbindungen.

## Meilensteine Version 116 (nächste Hauptversion)
- [x] Politur: Sternpunkt-Sichtbarkeit & UI-Harmonie – Nadelscharfe Sterne (Exponent 160) bei besserer Erkennbarkeit (PointSize 2.2–6.8, Bloom 0.42, Halo 0.58), Katalog 170px & Hinweis-Box kompakter, toter Code in himmel.js/main.js/index.html bereinigt.
- [x] M116-1: Sternen-Shader-Präzision & Eisige Klarheit – Nadelscharfe Kernpunkte (Exponent ≥160), gedämpfter Bloom (≤0.38), straffe Halo-Übergänge (Weichheit ≤0.62) für klare Winternacht-Ästhetik ohne Klumpenbildung.
- [x] M116-2: Spektrale Sternfarben-Tiefe – Temperatur-basierte Farbmodulation (O/B/A/F/G/K/M) im Funkel-Shader mit subtiler Farbtrennung bei helle Sterne, abschaltbar über UI.
- [x] M116-3: Adaptive LOD & Temporal Stability – Distanz- und bewegungsabhängige Punktgrößen/Opazität mit Temporal Anti-Aliasing für flimmerfreie Sterne bei Kameraschwenks.
- [x] Politur: Sternbild-Balance & HUD-Feinschliff – Zartere Ruhe-Linien (0.22–0.36) mit präsenteren Ankersternen (bis 6.8px), Z-Wachstums-Bugfix in katalogDaten.js, einzeilige Atlas-Kopfzeile (264px) & schlankere Hinweis-Box sowie Entfernung toter/doppelter Logik (uKernExponent angebunden, setzeSternbilderDaten, doppeltes easeInOutCubic & Inline-CSS).
- [x] M116-4: Galaktischer Kern & Milchstraßen-Bogen – Zentrale Nebel-Dichtezone mit Parallax-Tiefe, farblich modulierter Staubband-Verlauf und dynamischer Helligkeitsverteilung.
- [x] M116-5: Immersive Audio-Raumakustik – Räumliches Klangfeld (Web Audio Panner) für Sternbild-Fokus, Tour und Umgebung mit Ocklusion durch Nebel-Layer.

## Meilensteine Version 121 (nächste Hauptversion)
- [x] M121-1: Render-Loop-Stabilisierung & NaN/Glitches-Schutz – Mathematisch abgesicherte Render-Schleife mit Guard-Clauses gegen NaN-Kamera-Vektoren und framerate-unabhängige Zeit-Deltas.
- [x] Politur: Sternbild-Linienkontrast & Retikel-Schärfung – Präzisere Linien-Opazitäten für knackige Sternbild-Silhouetten im 3D-Raum und visuelle Glättung des Fokus-Zielrings.
- [x] M121-2: Modulare Kamera- & Interaktions-Architektur – Auslagerung von Fokus-, Retikel- und Gesten-Handling aus main.js in ein dediziertes Kamera-Subsystem.
- [x] M121-3: Persistente State-Hydrierung & Store-Synchronisation – Automatische Wiederherstellung von Einstellungen, Tour-Status und Audio-Optionen beim Anwendungsstart.
- [x] M121-4: Galaktische Kern-Dynamik & Pulsations-Effekte – Harmonische Lichtpulsation des galaktischen Zentrums gekoppelt an Web-Audio-Frequenzen.

## Meilensteine Version 127 (nächste Hauptversion)
- [x] M127-1: Harmonische Resonanzringe & Galaktische Architektur – Feine Resonanz-Wellen mit dynamischer Frequenzmodulation, sphärischer Präzession und harmonischer Audio-Kopplung im Himmelsdom.
- [x] Politur: Galaktische Resonanz-Wellen & Vignette veredelt – Harmonischere Schwingung der Resonanzringe, sanftere Kuppelvignette für brillante Randsterne und Inline-Stile in index.html bereinigt.
- [x] M127-2: Mythologische Erzähl-Vignetten & Sternen-Folklore – Vertiefte Überlieferungen im Info-Overlay mit interaktiver Sternpfad-Hervorhebung.
- [x] M127-3: Spektral-Klangfelder & Binaurale Stern-Resonanz – Räumliche 3D-Klangausrichtung (PannerNode) über Himmelskoordinaten jedes Sternbilds.
- [x] M127-4: Dynamische Konstellations-Grenzlinien (IAU-Grenzen) – Präzise sphärische Sektorgrenzen als zarte Projektionslinien auf der Himmelskuppel.

## Nächstes Mal
M127-4 komplettiert: IAU-Konstellationsgrenzen als sphärische Segmente mit RA-Wrap-Handling implementiert und an das Fokus-Highlight-System gekoppelt.

## Meilensteine Version 135 (nächste Hauptversion)
- [x] M131: Sphärische Sektor-Resonanz & Galaktische Dichteverteilung – Verfeinerung der Cluster-Shader durch zeitabhängige Pulsation der Halo-Parameter für organische Lichtflüsse.
- [x] Politur: Stern-Brillanz & Code-Hygiene – Shader-Parameter für nadelscharfe Punkte kalibriert (Kern-Exponent 220), toten Code entfernt und HUD-Animationen geglättet.
- [x] M132: Galaktischer Meridian & Horizon-Ebene – Projektion lokaler Orientierungshilfen zur astronomischen Verortung im Himmelsraum.
- [x] M133: Stellar-Chronometer – Ephemeriden-basierte Zeitreise-Logik für historisch korrekte Himmelsansichten.
- [x] M134: Multimodale Gesten-Steuerung – Optimierung der Touch-Interaktion durch Inertial-Scroll und Fokus-Gesten.
- [x] M135-1: Stern-Sichtbarkeit & Lesbarkeit – PointSize/LOD/Bloom für klar erkennbare Sternpunkte bei nadelscharfer Darstellung nachjustiert (Exponent 180, Bloom 0.40, Halo 0.55, MinOpazität 0.58).

## Nächstes Mal
M135-1 komplettiert: Sternpunkte sind jetzt klarer lesbar (PointSize 2.8–7.5, Kern-Exponent 180, Bloom 0.40, Halo-Weichheit 0.55) ohne Klumpenbildung. Beim nächsten Meilenstein (M135-2) finale HUD-Politur, Performance-Check und Abschluss-Dokumentation für Version 135.

## Meilensteine Version 136 (nächste Hauptversion)
- [x] M136-1: Sternenbuch-Skizzen & Zwillinge-Präzision – Exakte Konstellations-Geometrie für Zwillinge (6 Sterne, 5 Linien nach Sternenbuch Seite 22), Info-Karten-Vignetten repariert und Atlas-Kopfzeile vollständig sichtbar gemacht.
- [x] M136-2: Sternen-Brillanz & HUD-Glas-Integration – Klarer sichtbare, nadelscharfe Sternpunkte (Kern-Exponent 48, PointSize 2.4–7.2) und nahtlose Glas-HUD-Integration des unteren Hinweis-Balkens.
- [x] Politur: Sternpunkt-Sichtbarkeit & Shader-Fix (`uKernExponent` nicht mehr per Frame auf 220 überschreiben, Kern-Exponent 34, Bloom-Multiplikator 0.82, PointSize 2.8–8.2) sowie ungenutzte Imports & redundante Frame-Hydrierung in `main.js` bereinigen.
- [x] M136-3: Visuelles Sternenbuch-Diagramm in der Info-Karte – Kompakte, prozedurale Mini-Sternkarte des gewählten Sternbilds direkt in der Info-Karte mit Sternpunkten und Verbindungslinien.
- [x] M136-4: Himmels-Sektor-Übergänge & Katalog-Politur – Sanfte Hervorhebung beim Wechseln zwischen den 12 Himmelssektoren inklusive responsiver UI-Prüfung.

## Meilensteine Version 141 (nächste Hauptversion)
- [x] M141-1: Sphärische Sternen-Interpolation & Organischer Lichtwanderer – Mathematisch exakte SLERP-Großkreis-Bögen mit bogenabstandsgetreuer Himmelsweg-Berechnung und narrativem Geschichten-HUD.
- [x] M141-2: Narrativer Sternenpfad & Kapitel-Wanderung – Visuelle Reisepunkte entlang der Sternen-Interpolation, synchronisiert mit den mythologischen Texten der Info-Karten.
- [x] M141-3: Organische Resonanz-Choreographie – Sanft rhythmisch gestaffeltes Aufglimmen verbundener Sterne entlang des berechneten Großkreis-Pfads beim Fokussieren.
- [x] Politur: IAU-Grenzlinien ästhetisch dämpfen & Store-Event reparieren, Pfad-Resonanzschwingung einbinden und kosmischen Tiefenschimmer veredeln.
- [x] M141-4: Gesten-gestützte Sternbild-Projektion – Interaktive Auslenkung und sphärisches Greifen von Sternlinien im 3D-Kuppelraum.

## Meilensteine Version 150 (nächste Hauptversion)
- [x] M150-1: Zentrale Kamera-Instanz als Modul zur Entkopplung von `main.js`.
- [x] M150-2: Persistente State-Hydrierung via `localStorage`-Event-Broadcast.
- [x] Politur: Shader-Parameter für Stern-Brillanz und galaktische Resonanz harmonisieren, redundanten Halo-Aufruf & Kamera-Referenzen konsolidieren.
- [x] M150-3: Performance-Optimierung der Render-Schleife durch Subsystem-Delegation.
- [x] M150-4: Finale Archiv-Vollendung – Integration des Frühlingssternbilds „Löwe“ inklusive mythologischer Pfad-Narrative zum Nemeischen Löwen.

## Meilensteine Version 151 (nächste Hauptversion)
- [x] Politur: Stern-Brillanz & Nebel-Struktur geschärft – Punkte sichtbarer, ungenutzten zeichneSternbildStrichzeichnung-Stub bereinigt und Kuppelbeleuchtung optimiert.
- [x] M151-1: Galaktische Struktur-Veredelung – Textur-Mapping der Nebel-Layer für realistischere Gas-Strukturen und Lichtstreuung.
- [x] M151-2: Prozedurale Konstellations-Skizzen – Dynamische Einblendung von Strichzeichnungen der mythologischen Figuren beim Fokussieren.
- [x] M151-3: Globaler Koordinaten-Sync – Abgleich der simulierten Sternenpositionen mit Echtzeit-Ephemeriden-Daten zur Erhöhung der astronomischen Genauigkeit.
- [x] Politur: Reisepunkt-Marker-Geometrie wiederverwendet, toten Label-Code in himmel.js entfernt und Leuchtkraft der Sternenpfad-Bögen im 3D-Kuppelraum verfeinert.
- [x] M151-4: VR/AR-Basis-Support – Optimierung der Kamera-Matrizen und Input-Handler für immersive Headsets.

## Meilensteine Version 160 (nächste Hauptversion)
- [x] M160-1: Visuelle Feinkalibrierung der Linienleuchtkraft & VR-Tiefen-Harmonisierung – Tiefensortierung (depthWrite: false) und optimierte Additive Blending-Leuchtkraft der Sternbildlinien für makellose VR- & 2D-Darstellung.
- [x] Reparatur: Stern-Präsenz & HUD-Kohärenz geschärft – Pixelierende Canvas-Filter entfernt, Bloom/Halo-Weichheit für sichtbare, glatte Lichtpunkte kalibriert und HUD-Glasästhetik harmonisiert.
- [x] Politur: HUD-Glasästhetik & Sternenpfad-Leuchtakzente verfeinert – Zarter Glow-Effekt an HUD-Kanten, geschärfte Pfad-Marker im 3D-Raum und Code-Harmonisierung.
- [x] M160-2: Interaktives Himmels-Sektor-Radar – Visuelles Mini-Radar am HUD zur Anzeige aktiver Sternbilder und Sektor-Grenzwerte im Raum.
- [x] M160-3: Dynamischer Meteor-Schauer & Kosmische Perturbationen – Periodische Meteorstrahlen mit Physik-Simulation und Partikelstaub.
- [x] M160-4: Audio-Spektral-Synthesizer II – Mehrstimmige prozedurale Oberton-Synthese gekoppelt an Spektralklassen und Sternbild-Fluss.

## Meilensteine Version 163 (nächste Hauptversion)
- [x] Politur: UI-Entzerrung & HUD-Dezentsetzung – Schmalere Katalog-Seitenleiste (210px), dezentere HUD-Glasränder und reduzierte Hinweis-Box-Präsenz für maximale Nachthimmel-Immersion.
- [x] M161: Interaktive 3D-Sternen-Labels – Sanft einblendende Namen und Daten im Nahfokus mittels Sprite-Batches.
- [x] M162: Visuelle Barrierefreiheit & Kontrast-Politur – Dynamische HUD-Skalierung und Optimierung der Punkt-Brillanz für verschiedene Display-Typen.
- [x] M163: Kosmische Wolken-Dynamik – Shader-basierte Turbulenzen und sanfter Flow der Nebelschichten für eine lebendigere Atmosphäre.

- [x] M163: Kosmische Wolken-Dynamik – Shader-basierte Turbulenzen und sanfter Flow der Nebelschichten für eine lebendigere Atmosphäre.

## Meilensteine Version 170 (nächste Hauptversion)
- [x] M168: Meteor-Resonanz-Echo – Implementierung von räumlicher Audio-Kopplung an Sternschnuppen und visuellem Schweif-Nachleuchten (Persistence).
- [x] Politur: Sternpunkt-Brillanz & Architektur-Hygiene – Fix der ReferenceErrors (fernDistanz), Schärfung der Punktlicht-Parameter (Kern-Exponent 162) für nadelscharfe Sterne und HUD-Glas-Optimierung.
- [x] M169: Südliche Hemisphäre & Deep-Space-Katalog – Erweiterung des Archivs um 15 Sternbilder des Südhimmels inklusive Narrativen.
- [x] M170: Galaktische Pulsar-Signale – Visuelle Repräsentation von Radioquellen durch prozedurale Geometrie-Overlays im 3D-Raum.
- [x] M171: High-Res Atlas-Vignetten – Export-Funktion für generierte Himmelskarten-Ausschnitte im Stile antiker Sternatlanten.

## Meilensteine Version 172 (nächste Hauptversion)
- [x] M172: Atlas-Export-Integration & Serien-Batch – Export- und Serien-Buttons (`atlasExportKnopf`, `atlasBatchKnopf`) mit Fortschrittsbalken und korrigierten Parameter-Aufrufen (`erzeugeAtlasVignette`, `exportiereAtlasSerie`) vollständig ins Haupt-HUD einbinden.
- [x] Politur: Sternpunkt- & Linien-Feinheit (PointSize 2.1–6.4, strafferer Halo, zartere Sternbild-Linien 0.11–0.17 & dezentere Kern-Ringe) sowie toten/doppelten Code in `main.js` entfernt (`sternenSlerp`, redundante Lichter, `mausOffset`, ungenutzte `zeigePfadFuerSternbild`- & Frame-Checks).
- [x] M173: Galaktische Pulsar-Signale II – Prozedurale Pulsar-Leuchtfeuer mit rotierenden Strahlungskegeln (`ConeGeometry`) an mindestens 4 Himmelskoordinaten und pulsierender Opazität.
- [x] M174: Barrierefreie Tastatur-Navigation & Fokus-Steuerung – Vollständige Tab-/Pfeiltasten-Navigation durch den Sternbild-Katalog mit sichtbarem Fokus-Ring und ARIA-Statusmeldungen.
- [x] M175: Performance-Budget & Modul-Entschlackung – Render-Loop unter 16 ms bei 5000 Sternen absichern, Export-Logik aus `kameraSteuerung.js` auslagern (Module unter 300 Zeilen) und tote Stubs bereinigen.

## Meilensteine Version 180 (nächste Hauptversion)
- [x] M176: Mythologische Erzählebene & Interaktiver 3D-Story-Modus – Vertiefung der Sternbild-Lore durch eine prozedural animierte 3D-Erzählebene, bei der mythologische Pfade und Stern-Aura-Effekte organisch aufleuchten.
- [x] Politur: Sternpunkt-Brillanz & Pinpoint-Schärfe – Bloom-Schwelle und Leuchtstärke kalibrieren für nadelscharfe Sterne ohne Klumpenbildung, HUD-Glas-Integration verfeinern.
- [x] M177: Organic Starlight & Dynamic Stellar Magnitudes – Variierende Sternengrößen, Farbtemperaturen und ein organischeres 3D-Tiefen-Parallax-Gefühl.
- [x] M178: UI-Entzerrung & Immersiver Vollbild-Archivmodus – Responsive Neustrukturierung der HUD-Panels zur Vermeidung von Sicht-Verdeckung des Himmelsdoms.
- [x] M179: Organisches Sternbild-Beleuchtungsnetz & Ambient Audio Resonanz II – Dynamische Linien-Aura-Pulse und adaptive Nebel-Resonanzen.

## Meilensteine Version 185 (nächste Hauptversion)
- [x] M181: Himmelskoordinaten-Projektion & Hemisphären-Tiefendämpfung – Koordinatengetreue Tiefenstaffelung der Himmelskuppel im Sternen-Shader zur Entzerrung der überlappenden Konstellationen im Sphärenzentrum.
- [x] Politur: Sternpunkt-Brillanz & Architektur-Hygiene – Punkt-Schärfung (Kern 185) gegen Verwaschenheit, Redundanz in der Render-Schleife entfernt und Himmels-Gradient für maximale Tiefe gedunkelt.
- [x] M182: Interaktive Äquatorial- & Ekliptik-Grade – Präzise Gradnetz-Teilstriche mit Winkelbezeichnungen entlang des Himmelsäquators und der Ekliptik.
- [x] M183: Spektrale Präzessions-Projektion – Dynamische Neigung der Himmelsachse zur Visualisierung der astronomischen Präzession über Jahrtausende.
- [x] M184: Taktiler Sternenkarten-Export im Vektor-Stil – Hochaufgelöster SVG/Canvas-Export mit Messskalen und mythologischer Umrisszeichnung.

## Nächstes Mal
M184 abgeschlossen: Der taktile SVG-Vektor-Export (`erzeugeVektorSternkarteSVG`) projiziert 3D-Sternbilder samt Grad-Messskalen, Maßstabsbalken und goldener mythologischer Umrisszeichnung sauber über `#atlasSvgKnopf`. Die Integration direkt in `katalogUI.js` hielt die Modulanzahl schlank; beim nächsten Mal widme ich mich der weiteren Entschlackung großer Module.

## Meilensteine Version 190 (nächste Hauptversion)
- [x] M185: Immersive Kuppel-Tiefenwirkung & Sternen-Brillanz – Rückwärtige Himmelskuppel-Linien und -Sterne tiefenabhängig auf ≤ 16 % Opazität dämpfen, Vorderseiten-Sterne mit klarer Punkt-Brillanz schärfen und den Sphärenraum optisch entzerren.
- [x] Politur: Atlas-Panel entzerrt (214px, 27vh ohne Abschneiden), aktualisiereHimmel-dt-Bug behoben sowie tote Imports, ungenutztes #sternenpfadHud/#vrKnopf-Markup und toten Präzessions-Block in main.js/index.html entfernt.
- [x] M186: Automatisches Performance- & Qualitäts-Budget – Live-Frametime-Überwachung (Ziel < 16 ms bei 5000 Sternen) mit adaptiver Partikel-Drosselung sowie automatische NaN-/WebGL-Kontextverlust-Wiederherstellung.
- [x] M187: Sternbild-Mythologie-Audio-Erzähler – Prozedurale Web-Audio-Klanglandschaft, die beim Fokussieren eines Sternbilds eine individuelle harmonische Melodie passend zu Spektralklasse und Sektor spielt.
- [x] M188: Interaktive Sternen-Suche & Himmelspfad-Lesezeichen – Tastatur- und Maus-gestützte Schnellsuche mit direktem 3D-Kameraflug sowie persistente Lesezeichen-Sammlung für eigene Beobachtungstouren.

## Meilensteine Version 200 (nächste Hauptversion)
- [x] M194: Sternpfad-Algorithmus-Optimierung – Shader-basiertes, butterweiches Wachstum von Konstellationslinien und Geometrie-Batching.
- [x] Politur: Shader-Struktur & Performance – Uniform-Bündelung, tote Parameter entfernen, LOD-Logik straffen, messbar an Framezeit < 16 ms
- [x] M195: Atmosphärische Extinktion & Rayleigh-Streuung – Physikalisch korrektes Dimmen und rötliche Färbung der Sterne am Horizont.
- [ ] M196: Prozeduraler Deep-Space-Flow – Dynamische Gasnebel-Strukturen, die organisch auf Benutzerpräsenz und Kamera-Turbulenzen reagieren.
- [ ] M197: Taktiler Sternenkarten-Export 2.0 – Erweiterung des SVG-Exports um Braille-Druck-Optionen (Marburg-Standard) und taktile Orientierungsgitter.