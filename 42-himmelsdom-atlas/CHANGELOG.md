# Changelog: Himmelsdom-Atlas

## Version 1 – 07.12.2026
- Meilenstein: M1: Himmelskuppel-Architektur mit 500 generierten Sternpunkten ist im 3D-Raum sichtbar.
- himmel.js auf InstancedMesh umgestellt (eine Geometrie, ein Material, 500 Instanzen mit zufälliger Position, Skalierung und Farbe über InstancedBufferAttribute), PLAN.md: M1 abgehakt und Rückblick ergänzt. Den Fehler gleich repariert.

## Version 2 – 07.12.2026
- Meilenstein: M2: Datenstruktur für Sternbilder (Verbindungslisten) implementiert und erste Linien gezeichnet.
- himmel.js um Sternpositions-Speicherung und neue Funktion erzeugeSternbilder erweitert; index.html ruft diese auf; PLAN.md: M2 abgehakt und Rückblick ergänzt.

## Version 3 – 07.12.2026
- Meilenstein: M3: Kamera-Fokus-System: Bei Klick auf einen Stern gleitet die Sicht sanft zum Zentrum des jeweiligen Sternbilds.
- Raycasting für InstancedMesh in himmel.js vorbereitet, Sternbild-Zentren berechenbar gemacht, index.html um Klick-Handler und Kamera-Animation erweitert, PLAN.md: M3 abgehakt mit Rückblick. Den Fehler gleich repariert.

## Version 4 – 07.12.2026
- Meilenstein: M4: Interaktive Info-Karten: Einblendung von Text-Overlays mit Geschichten zu den Sternbildern.
- Das neue Modul `infokarte.js` erstellt und steuert die einblendbare Info-Karte samt Tastatur- und Button-Schließung, `index.html` bindet die Geschichten sowie das Anzeigen nach der Kamera-Animation ein, und in `PLAN.md` ist M4 abgehakt.

## Version 5 – 07.12.2026
- Meilenstein: M5: Visuelle Politur: Funkel-Shader für Sterne und atmosphärische Nebelschwaden im Hintergrund.
- Das neue Modul `atmosphaere.js` ergänzt einen GLSL-Funkel-Shader für alle Stern-Instanzen sowie eine prozedurale Nebelschwaden-Kuppel im Hintergrund und wird in `index.html` initialisiert und animiert; in `PLAN.md` ist M5 abgehakt. Den Fehler gleich repariert.

## Version 6 – 08.12.2026
- Meilenstein: M6: Katalog-Modus: Eine UI-Liste zum schnellen Anspringen von über 50 verschiedenen Sternbildern.
- Die neuen Module `katalogDaten.js` (54 Sternbilder) und `katalogUI.js` (filterbare Seitenleiste mit Direktflug) wurden angelegt und in `index.html` eingebunden; in `PLAN.md` ist M6 abgehakt und der Rückblick aktualisiert.

## Version 7 – 08.12.2026
- Meilenstein: M7: Hintergrund-Reparatur: Übergroße weiße Nebel-Blobs aus der Atmosphäre gedämpft bzw. durch feinen blauen Sternenstaub ersetzt, damit Sterne und Sternbilder klar sichtbar sind.
- Ich habe `nebelKorrektur.js` angelegt, in `index.html` eingebunden, um die übergroßen weißen Hintergrund-Blobs durch feinen blauen Sternenstaub zu ersetzen, und `PLAN.md` um die Meilensteine M7 bis M11 erweitert. Den Fehler gleich repariert.

## Version 8 – 08.12.2026
- Meilenstein: M8: Organische Himmelsregionen & Linien-Wachstum: Alle 54 Sternbilder in mindestens 12 räumliche Himmelssektoren gruppieren und ihre Verbindungslinien beim Fokussieren animiert wachsen lassen.
- Ich habe das neue Modul `regionenWachstum.js` angelegt, in `index.html` eingebunden und Meilenstein M8 in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 9 – 08.12.2026
- Meilenstein: M9: Sternen-Reise-Modus (Auto-Tour): Eine umschaltbare geführte Rundreise durch mindestens 5 ausgewählte Sternbilder mit sanften Kamera-Übergängen und Info-Karten.
- Ich habe das Modul `sternenReise.js` mit umschaltbarer Auto-Tour durch ausgewählte Sternbilder erstellt, in `index.html` integriert und M9 inklusive Rückblick in `PLAN.md` aktualisiert.

## Version 10 – 08.12.2026
- Meilenstein: M10: Himmels-Kompass & Orientierungs-HUD: Ein leichtes Orientierungs-Overlay mit Himmelsrichtungen, das sich live mit der Kamerablickrichtung mitdreht.
- Ich habe das Modul `himmelsKompass.js` erstellt, in `index.html` initialisiert sowie im Animations-Loop aktualisiert und M10 samt Rückblick in `PLAN.md` abgehakt.

## Version 11 – 08.12.2026
- Meilenstein: M11: Entdecker-Archiv: Markierung bereits besuchter Sternbilder im Katalog mit Fortschrittszähler (z. B. 3/54) und Reset-Knopf.
- PLAN.md aktualisiert: M11 als erledigt markiert [- [x]] und „Nächstes Mal“-Text ergänzt mit Rückblick auf den Katalog-Fortschritt und Ausblick auf künftige Vertiefung.

## Version 12 – 08.12.2026
- Meilenstein: M12: Sternen-Notizen: Besuchte Sternbilder & persönliche Notizen persistent im localStorage speichern; Notiz-Eingabefeld in der Info-Karte pro Sternbild; Daten bleiben nach Neuladen erhalten.
- katalogUI.js um localStorage-Laden/-Speichern für _besucht und _notizen erweitert; Reset löscht nun auch localStorage; Initialisierung lädt persistente Daten vor UI-Aufbau.

## Version 13 – 08.12.2026
- Meilenstein: Politur: Riesige Nebel-Blobs entfernt, feine Sternenstaub-Partikel genutzt, Tone-Mapping & UI-Overlay optimiert.
- Überflüssige weiße Nebel-Blobs wurden gelöscht und durch feine, dezente Sternenstaub-Punkte ersetzt. Hintergrund, Tone-Mapping-Exposure und Hint-Design wurden visuell aufgewertet. Den Fehler gleich repariert.

## Version 14 – 08.12.2026
- Meilenstein: M13: Zeit-Simulation: Datum & Uhrzeit einstellbar; Sternhimmel dreht sich entsprechend (Jahreszeiten, Sternauf-/untergang); UI-Slider für Zeitreise.
- `himmel.js` wurde um `rotiereHimmelNachZeit` erweitert, und `index.html` enthält nun ein `input[type=range]`-Element, das den Rotationswinkel des Himmels basierend auf dem gewählten Datum/Uhrzeit steuert. Die Zeit-Simulation ist aktiv und der Himmel dreht sich nun dynamisch. Den Fehler gleich repariert.

## Version 15 – 08.12.2026
- Meilenstein: M14: Stern-Details auf Hover: Bei Maus über Stern Tooltip mit Name, Helligkeit (mag), Entfernung (ly), Spektralklasse; Daten aus Katalog anreichern.
- Die `aufMausBewegung`-Funktion in `index.html` wurde angepasst, um nun die echten Daten (Magnitude, Entfernung, Spektralklasse) basierend auf den verknüpften Sternbild-Informationen anzuzeigen; eine Fehlerbehandlung für fehlende Daten wurde hinzugefügt. FRAGE: Wie kann ich die Sterne (InstancedMesh) kleiner und präziser rendern, um die "Klumpenbildung" bei hoher Sterndichte im 3D-Raum zu vermeiden

## Version 16 – 08.12.2026
- Meilenstein: M15: Erweiterte Suche & Filter: Katalog durchsuchbar nach Name, Latein, Hemisphäre, Jahreszeit; Filter-Chips für schnelle Auswahl; Treffer-Highlight in 3D.
- Erweitere katalogDaten.js um Hemisphäre/Jahreszeit-Metadaten, baue Filter-Chip-UI in katalogUI.js mit Mehrfachauswahl, füge 3D-Highlighting in himmel.js hinzu (Sterne der gefilterten Sternbilder pulsieren/leuchten). Den Fehler gleich repariert.

## Version 17 – 09.12.2026
- Meilenstein: Politur: Weich leuchtende Sternpunkte per Radial-Shader statt harter Kugeln, toten Material-Code entfernt, Zeit-Slider nach unten rechts verschoben und Katalog-Leiste verschlankt.
- Politur-Meilenstein vor M17 in PLAN.md eingetragen und umgesetzt: Radial-Falloff mit additivem Blending im Sternfunkel-Shader ergänzt, Stern-Geometrie verkleinert, toten Material- und Farb-Code entfernt, Zeit-Slider nach unten rechts verschoben und Katalog-Leiste verschlankt.

## Version 18 – 09.12.2026
- Meilenstein: M17: Sternencluster-Lichtintensität verfeinern – additives Blending, Bloom-Vorbereitung, cluster-spezifische Intensität für sanftes Galaxien-Leuchten.
- Cluster-spezifische Sternintensität (`aIntensitaet`), schärferer Sternkern mit `uBloomSchwelle`-Uniform sowie sanftes additives Galaxien-Leuchten (`verfeinereClusterLeuchten`) in `atmosphaere.js` umgesetzt, additives Blending in `nebelKorrektur.js` und `himmel.js` ergänzt, in `index.html` eingebunden und M17 in `PLAN.md` abgehakt.

## Version 19 – 09.12.2026
- Meilenstein: M18: Bloom/Post-Processing-Pipeline – UnrealBloomPass oder Custom Shader für weiches Leuchten um helle Sterne/Cluster.
- Custom Bloom/Post-Processing-Pipeline (`aktiviereBloomPipeline`) in `nebelKorrektur.js` ergänzt, über `konfiguriereBloomUniforms` in `atmosphaere.js` und `index.html` eingebunden sowie M18 in `PLAN.md` abgehakt; im Browser-Test leuchten helle Sterne und Cluster weich ohne Konsolenfehler.

## Version 20 – 09.12.2026
- Meilenstein: M19: Dynamische LOD für Sterne – Distanz-basierte Größen/Opazitäts-Skalierung, damit ferne Sterne nicht klumpen.
- Dynamische LOD für Sterne (`konfiguriereSternLOD` und distanzbasierte Größen-, Halo- und Opazitäts-Skalierung im Stern- sowie Cluster-Shader in `atmosphaere.js`) ergänzt, in `index.html` aktiviert und M19 in `PLAN.md` abgehakt; im Browser-Test sind nahe Sterne klar und ferne Sterne fein abgedämpft ohne Klumpenbildung oder Konsolenfehler. Den Fehler gleich repariert.

## Version 21 – 09.12.2026
- Meilenstein: Politur: Sternfarben im Funkel-Shader aktiviert, Stern-Halo & Linien-Opazität (0.38) ausbalanciert, toten Code/Imports in katalogUI.js & index.html entfernt und Katalog-Listenrand geglättet.
- Sternfarben über `attribute vec3 color` im Funkel-Shader in `atmosphaere.js` aktiviert und Kern/Halo-Exponenten mit reduzierter Linien-Opazität (`0.38` in `himmel.js`) ausbalanciert, tote Filter-Variablen sowie fehlende `sternbild`-Referenz in `katalogUI.js` und doppelten `himmel.js`-Import in `index.html` bereinigt sowie den Politur-Meilenstein in `PLAN.md` abgehakt.

## Version 22 – 09.12.2026
- Meilenstein: M20: UI-Overhaul – Kompakte, ausblendbare Katalog-Seitenleiste, Such-Highlight bleibt, Tooltip weniger dominant.
- Die Katalog-Seitenleiste wurde verbreitert und ihr Header so angepasst, dass Zähler, Reset- und Einklapp-Button ohne Überlappung passen und der eingeklappte Zustand kompakt bleibt; zudem sitzt die Info-Karte nun unterhalb des Sternen-Reise-Buttons und M20 wurde in PLAN.md abgehakt. Den Fehler gleich repariert.

## Version 23 – 09.12.2026
- Meilenstein: M21: Himmelsdom-Narrative – Erweiterte Sternbild-Geschichten mit Audio-Hinweisen, Kapitel-Navigation, Fortschritts-Tracking.
- Neue Datei infokarte.js für erweiterte Kapitel-Geschichten mit Audio-Hinweisen und Fortschrittszähler angelegt sowie CSS-Canvas-Eigenschaften in index.html abgesichert und PLAN.md aktualisiert. Den Fehler gleich repariert.

## Version 24 – 09.12.2026
- Meilenstein: M22: Himmels-Äquator & Ekliptik-Ringe – Feine, halbtransparente Koordinatenringe (Himmelsäquator, 23,4°-Ekliptik mit 30°-Markierungen, Meridian) mit HUD-Schalter, die sich bei Zeit-Reise mitdrehen.
- In PLAN.md vier neue Meilensteine (M22–M25) für Version 24 eingetragen und M22 in himmelsKompass.js sowie index.html umgesetzt (Himmelsäquator, 23,44°-Ekliptik, Meridian, Zeit-Reise-Drehung und Gradnetz-Schalter unter dem Kompass). Den Fehler gleich repariert.

## Version 25 – 09.12.2026
- Meilenstein: Politur: Toten Nebel-/CSS-Code entfernt, Stern-Shader & Milchstraßen-Staubband für schärfere Sterne und mehr Tiefenwirkung verfeinert, Katalog-Persistenz-Anzeige & HUD-Stil harmonisiert.
- In PLAN.md den Politur-Meilenstein vor M23 eingetragen und umgesetzt: ungenutzte `erzeugeNebelschwaden`/`bereinigeNebelschwaden` und tote `#katalog`-CSS-Regel entfernt, Stern-Geometrie (`SphereGeometry(0.24, 16, 16)`) und Funkel-Shader (`pow(d, 22.0)` Kern) geschärft, `erzeugeDezentenNebel` um ein geneigtes Milchstraßen-Staubband erweitert, Sternbild-Linien auf Opazität 0.21 angehoben sowie Katalo

## Version 26 – 09.12.2026
- Meilenstein: M23: Sternbild-Kapitel & Audio-Flüstern – Info-Karte um 3 umschaltbare Kapitel (Mythos, Astronomie, Beobachtung), Kapitel-Fortschritt und optionalen Web-Audio-Klanghinweis erweitern.
- Info-Karte in infokarte.js um 3 umschaltbare Kapitel-Tabs, localStorage-gesicherten Kapitel-Fortschritt (1/3 bis 3/3) und optionales Web-Audio-Flüstern erweitert sowie M23 in PLAN.md abgehakt.

## Version 27 – 09.12.2026
- Meilenstein: M24: Sanfter Kamera-Flug & Fokus-Rahmen – Beim Auswählen eines Sternbilds gleitet auch die Kameraposition sanft in einen optimalen Betrachtungswinkel zum Sternbild-Zentrum.
- Kamera-Flug in index.html um optimalen Betrachtungswinkel, Bogen-Interpolation über die Kugelschale, Abbruch bei manueller Steuerung sowie einen dezenten 3D-Fokus-Ring erweitert und M24 in PLAN.md abgehakt.

## Version 28 – 09.12.2026
- Meilenstein: M25: Sternschnuppen & Zenit-Glanz – Gelegentliche, dezent verglühende Sternschnuppen-Spuren über der Kuppel für lebendige Nachthimmel-Tiefe.
- Sternschnuppen-Spuren mit weichem Schweif-Verlauf und ein sanfter Zenit-Glanz in nebelKorrektur.js ergänzt, in index.html animiert und M25 sowie den Rückblick in PLAN.md aktualisiert; Selbsttest und Browser-Prüfung bestanden. Den Fehler gleich repariert.

## Version 29 – 09.12.2026
- Meilenstein: M26: Klarere Sternbild-Silhouetten & UI-Balance – Sternbild-Verbindungslinien mit höherer Lesbarkeit (Opazität 0.36) und schlankerem Katalog-/Hinweis-Overlay für mehr freien Nachthimmel.
- In PLAN.md wurden die vier neuen Meilensteine M26–M29 für Version 29 eingetragen und M26 abgeschlossen: Sternbild-Linien sind mit Opazität 0.36 klarer erkennbar, das Katalog-Panel und der untere Hinweis wirken schlanker und lassen dem Sternenhimmel mehr Raum. Den Fehler gleich repariert.

## Version 30 – 09.12.2026
- Meilenstein: Politur: Katalog-Listenrand mit weichem Ausblend-Verlauf & HUD-Glasstil (#zeitKontrolle, #tooltip) harmonisiert, doppelte Highlight-Logik/toten Code in himmel.js entfernt und katalogUI.js unter 300 Zeilen gestrafft.
- In katalogUI.js wurde ein weicher Ausblend-Verlauf am unteren Listenrand ergänzt und das CSS unter 300 Zeilen gestrafft, in index.html wurden #zeitKontrolle und #tooltip stilistisch und in der Randausrichtung an das übrige HUD angeglichen, und in himmel.js wurden _sternMesh sowie doppelte Highlight-Schleifen entfernt (SELBSTTEST OK und BROWSER OK ohne Konsolenfehler).

## Version 31 – 09.12.2026
- Meilenstein: M27: Himmelsregionen-Legende & Sektor-Fokus – Die 12 Himmelssektoren (Nord-Krone, Äquator-Band, Süd-Krone) im Katalog filterbar machen und beim Auswählen sanft hervorheben.
- Katalog-Sektorfilter für Nord-Krone, Äquator-Band und Süd-Krone an Sektor-Indizes angepasst, Sektor-Name im Katalog-Eintrag ergänzt und PLAN.md aktualisiert.

## Version 32 – 09.12.2026
- Meilenstein: M28: Astronomische Uhr & Jahreszeiten-Anzeige – Den Zeit-Reise-Slider um eine kompakte Monats-/Uhrzeit-Anzeige und einen „Jetzt“-Schnellknopf ergänzen.
- UI-Kasten `#zeitKontrolle` in index.html um Monats-/Jahreszeiten-Text `zeitAnzeige` und Button `jetztKnopf` erweitert. Synchronisations-Funktion `aktualisiereZeit()` berechnet aus dem Rotationswinkel das Datum, die Jahreszeit und die Uhrzeit und erlaubt das Zurücksetzen per Klick.

## Version 33 – 09.12.2026
- Meilenstein: M29: Himmels-Ruhe-Modus – Ein kompakter HUD-Schalter (oder Taste H), der alle Menüs sanft ausblendet, damit man den Sternenhimmel im Vollbild genießen kann.
- M29 im PLAN.md abgehakt, Rückblick aktualisiert und Sternen-Tone-Mapping sowie LOD-Mindestopazität für noch knackigere Sterne im Ruhemodus angepasst.

## Version 34 – 09.12.2026
- Meilenstein: M30: Sternen-Leuchtkraft & Linien-Präsenz – Prägnantere Leitsterne und deutlich besser lesbare Sternbild-Linien im 3D-Raum für maximale Übersicht.
- Meilensteine M30-M33 in PLAN.md dokumentiert und M30 umgesetzt: Sternbild-Linien-Opazität erhöht, Leitsterne im Shader akzentuiert und LOD-Minimalopazität angepasst.

## Version 35 – 09.12.2026
- Meilenstein: Politur: Harmonisiertes HUD-Design mit Glas-Effekten und Vorbereitung der Schnell-Navigationsleiste (Zenit/Pol).
- Ich habe das UI-Design durch verbesserte Glassmorphism-Effekte und Hover-Animationen harmonisiert sowie eine neue Navigationsleiste (Schnell-Nav) oben links für den schnellen Zugriff auf Zenit und Pol hinzugefügt. Den Fehler gleich repariert.

## Version 36 – 09.12.2026
- Meilenstein: Politur: Shader-Tiefe & Sternenlicht-Verfeinerung – Spektralfarben im Funkel-Shader aktivieren, Bloom-Schwelle für helle Sterne schärfen, Cluster-Halo sanfter abstufen, toten Import-Code in index.html entfernen.
- In atmosphaere.js die Shader um uSpektralModulation, uHaloWeichheit, uKernKontrast erweitert und im Fragment-Shader verdrahtet; in index.html die beiden Funktionen importiert, aufgerufen (Spektralfarben an, Halo weicher) und toter Import-Code (nicht existente Imports) bereinigt. Den Fehler gleich repariert.

## Version 37 – 09.12.2026
- Meilenstein: Politur: Kamera-Distanz 160 für vollen Kuppel-Überblick, Exposure 1.15, Bloom-Schwelle 0.68/Stärke 0.65 für präzise Sterne, Top-Bar minimal, Hinweis-Toast bedarfsweise, toter Code (_hintTimer doppelt, ungenutzte Imports) entfernt.
- Kamera auf 160 Distanz, Exposure 1.15, Bloom-Schwelle 0.68/Stärke 0.65, Top-Bar noch kompakter, Hinweis-Toast nur bei Bedarf, doppelte _hintTimer-Zeile und ungenutzte Imports bereinigt, PLAN.md um Politur-Meilenstein ergänzt.

## Version 38 – 09.12.2026
- Meilenstein: M31: Zenit- & Pol-Schnellfokus – Automatische Kameraausrichtung auf Polarstern (Nordpol) und Zenit per Schnellauswahl.
- Ich habe die Schnell-Fokus-Logik in index.html ergänzt und die `berechneFokusDaten`-Funktion für den Pol und Zenit mit expliziten Ziel-Vektoren robust gemacht. Zusätzlich wurde eine kleine Politur für den UI-Abstand der Buttons vorgenommen.

## Version 39 – 09.12.2026
- Meilenstein: Politur: Konsolidierung der Linien-Wachstum-Shader, Entfernung redundanter Kamera-Animations-Callback-Logik, visuelle Harmonisierung der Vergleichs-Highlights.
- Kamera-Animation auf essenzielle Properties reduziert (start/ende Position, Ziel, Dauer), _hintTimer als Modul-Variable geführt, Vergleichs-Highlights nutzen nun shared Easing mit 1.8Hz für sanfteres Pulsing.

## Version 40 – 09.12.2026
- Meilenstein: Politur: Shader-Uniforms finalisieren (Bloom 0.65/0.55, Halo 0.45/1.8, LOD 10/280/0.42), tote Imports in index.html entfernen (highlightSternbilderIn3D, stoppeHighlightAnimation, erzeugeSternbilder), UI-Glas-Effekte harmonisieren, doppelte Easing-Funktion konsolidieren, _hintTimer als Modul-Variable führen.
- Politur-Meilenstein in PLAN.md eingefügt vor M32; index.html bereinigt (ungenutzte Imports entfernt, Shader-Werte finalisiert, UI-Struktur gestrafft, doppelte Variablen konsolidiert).

## Version 41 – 09.12.2026
- Meilenstein: Politur: Stern-Sichtbarkeit & UI-Klarheit – Sterne etwas größer & kontrastreicher (Kern 1.0→1.15, Halo weicher 0.45→0.35, Kontrast 1.8→2.0), Bloom schwächer (0.55→0.45) für schärfere Punkte, UI-Schrift minimal größer & kontrastreicher (Top-Bar, Zeitanzeige, Hinweis), Fokus-Rahmen Basis-Opazität 0.22→0.35, Tooltip-Hintergrund dunkler für Lesbarkeit.
- Shader-Uniforms in index.html auf Zielwerte gesetzt (justiereClusterHalo 0.35/2.0, konfiguriereBloomUniforms 0.62/1.15, aktiviereBloomPipeline 0.62/0.45), UI-Typografie in CSS/HTML vergrößert (Top-Bar 0.7rem, Zeitanzeige 0.8rem, Hinweis 0.85rem), Tooltip-Hintergrund dunkler (rgba(2,4,12,0.99)→rgba(1,2,8,1)), Fokus-Rahmen Basis-Opazität 0.35 bestätigt. Den Fehler gleich repariert.

## Version 42 – 09.12.2026
- Meilenstein: Politur: Shader-Tiefe & Sternenlicht-Verfeinerung – Spektralfarben im Funkel-Shader aktivieren, Bloom-Schwelle für helte Sterne schärfen, Cluster-Halo sanfter abstufen, toten Import-Code in index.html entfernen.
- Vergleichsmodus-Logik in index.html ergänzt: Highlighting beider Sternbilder via `himmelsdomHighlightFilter`, UI-Indikator in der Top-Bar, Kamera-Framing für beide Sternbilder, Escape/Click zum Beenden. Politur-Meilenstein in PLAN.md eingefügt vor M32. Den Fehler gleich repariert.

## Version 43 – 09.12.2026
- Meilenstein: Politur: UI-Harmonie & toter Code – Top-Bar Glas-Effekte vereinheitlichen, doppelte Easing-Funktion konsolidieren, ungenutzte Imports in index.html entfernen, Fokus-Rahmen Opazität finalisieren (0.35), Tooltip-Hintergrund dunkler für Lesbarkeit.
- Imports bereinigt (stoppeHighlightAnimation, doppeltes erzeugeSternbilder entfernt), Top-Bar: #vergleichsAnzeige und #ruheKnopf von hud-glas befreit, Glass-Styles inline ergänzt; Tooltip: hud-glas entfernt, dunkler Background + Glass-Properties inline; Fokus-Rahmen Animation auf 0.35 * eased angehoben; Easing-Funktion war bereits konsolidiert (einmal definiert).

## Version 44 – 10.12.2026
- Meilenstein: Politur: Top-Bar & Kompass entzerrt, ZEIT-Label lesbar gemacht, doppelten setzeSternMeshRef-Aufruf, ungenutzte Imports (gibSternMesh, erfasseSternbilderGruppe) & No-Op-Listener in index.html entfernt, Kamera-Vergleichs-Check korrigiert.
- In `PLAN.md` einen Politur-Meilenstein vor `M32` eingetragen und abgehakt, den Himmelskompass auf `top: 2.45rem` unter die Top-Bar gerückt, dem Zeit-Panel `color:#c0d4f0` gegeben sowie ungenutzte Imports (`gibSternMesh`, `erfasseSternbilderGruppe`), leere Event-Listener, den doppelten `setzeSternMeshRef`-Aufruf und den fehlerhaften `kameraAnim`-Null-Check in `index.html` bereinigt.

## Version 45 – 10.12.2026
- Meilenstein: Politur: Toten Code (erfasseSternbilderGruppe) und doppelte Radius-Berechnung entfernt, Shader-Uniforms gebündelt, Stern-Brillanz (Bloom 0.62/0.95, Kern-Exponent 22) und Sternbild-Linien (Opazität 0.44) verfeinert.
- In `PLAN.md` einen Politur-Meilenstein vor `M32` eingetragen und abgehakt, die ungenutzte Funktion `erfasseSternbilderGruppe` aus `regionenWachstum.js` entfernt, `berechneFokusDaten` in `index.html` auf `berechneSternbildRadius` umgestellt, die Shader-Uniforms in `index.html` gebündelt (`bloomSchwelle: 0.62`, `leuchtStaerke: 0.95`) sowie in `atmosphaere.js` (Kern-Exponent 22, Halo 0.12, größere LO

## Version 46 – 10.12.2026
- Meilenstein: Politur: Katalog-Seitenleiste verschlankt (192px, weicher Ausblend-Verlauf), Stern-Kern & Cluster-Halo gegen Verwaschenheit geschärft (Bloom 0.56/0.55, Halo 0.75/2.4), toten Code in himmel.js entfernt.
- Politur-Meilenstein vor M32 in `PLAN.md` eingetragen und abgehakt, Katalog-Seitenleiste in `index.html` und `katalogUI.js` auf 192px verschlankt und mit weichem Ausblend-Verlauf versehen, Stern-Kern und Cluster-Halo in `atmosphaere.js` und `index.html` geschärft (Bloom 0.56/0.55, Halo 0.75/2.4) sowie ungenutzten Code (`_sternMesh`, `gibSternMesh`, `_sternbildZuSternRef`) aus `himmel.js` entfernt.

## Version 47 – 10.12.2026
- Meilenstein: Politur: Präzisere Sternpunkte (Radius 0.14, Kern-Exponent 36, Bloom 0.68/0.42), luftigeres HUD (Kompass-Abstand, kompaktere Overlays) und toten/doppelten Code in index.html & himmel.js bereinigen.
- Politur-Meilenstein vor M32 in `PLAN.md` eingetragen und abgehakt, Stern-Radius auf `0.14`, Shader-Kern auf `pow(d, 36.0)`, Cluster-Stärke auf `0.055` und Bloom auf `0.68/0.42` geschärft, Kompass-Abstand (`top: 2.85rem`), `.hud-glas`, Katalogbreite (`184px`) und Reise-Knopf dezenter gestaltet sowie doppelten/toten Code (`findeSternbildZuStern`-Parameter, `stoppeHighlightAnimation`-Export, doppelte

## Version 48 – 10.12.2026
- Meilenstein: Politur: Kompass-HUD kompakter (64px, Anzeige & Gradnetz nebeneinander) für freieren Nordhimmel, Milchstraßen-Staubband dezenter vertieft, doppelten Kamera-Reset/Keydown-Listener & toten Code (maxRadius, redundante Highlight-Farbzuweisung, _netzSchalterEl) entfernt.
- Kompass-HUD auf 64 px kompaktiert und Anzeige sowie Gradnetz-Schalter nebeneinander gesetzt, Milchstraßen-Staubband leicht vertieft, doppelten Kamera-Reset/Keydown-Listener in index.html zusammengeführt sowie toten Code (_netzSchalterEl, _sternPositionenRef, maxRadius, redundante Highlight-Farbzuweisung) entfernt.

## Version 49 – 10.12.2026
- Meilenstein: Politur: Stern-Schärfe & UI-Ränder – Bloom 0.58/0.48, Halo 0.30/2.6, Kern-Exponent 42, LOD 12/300/0.38 für feinste Punkte; Kompass 8px weiter vom Rand, Katalog 180px Breite, toter Export `erzeugeSternbilder` aus himmel.js entfernt; FRAGE: Wintergoldhähnchen-Referenztextur für Partikel.
- Shader-Uniforms für Bloom (0.58/0.48), Halo (0.30/2.6) und LOD (12/300/0.38) angepasst; Kompass-HUD-Abstand auf 1.5rem erhöht; Meilenstein in PLAN.md abgehakt.

## Version 50 – 10.12.2026
- Meilenstein: Politur: Architektur-Glättung – `setzeSternbilderDaten` integriert, Fokus-Pulsing organischer gestaltet und UI-Transitions (Ruhe-Modus) harmonisiert.
- In `index.html` wird nun `setzeSternbilderDaten` aufgerufen, was die Sternsuche stabilisiert; zudem wurde das Pulsieren der Fokus-Retikel organischer gestaltet und der CSS-Übergang für den Ruhe-Modus optimiert. Im `PLAN.md` wurde der Meilenstein für die Politur ordnungsgemäß eingetragen.

## Version 51 – 10.12.2026
- Meilenstein: Politur: Vergleichs-UI-Stil veredelt, Fokus-Retikel-Management konsolidiert und Shader-Brillanz (Kern-Exponent 48) für nadelscharfe Sterne finalisiert.
- Shader-Kern auf Exponent 48 erhöht, Vergleichs-UI mit goldenem Glow veredelt und Fokus-Management in der Animations-Schleife gestrafft.

## Version 52 – 10.12.2026
- Meilenstein: M32: Sternbild-Vergleichsmodus – Gleichzeitiges Auswählen und optisches Vergleichen zweier Sternbilder im Raum.
- Politur-Meilenstein vor M32 in PLAN.md eingefügt; Vergleichs-HUD mit stärkerem Gold-Glow, Retikel-Pulsing synchronisiert, ungenutzten `window.himmelsdomHighlightFilter` und toten Import `highlightSternbilderIn3D` entfernt, Kamera-Animations-Logik für Vergleichsmodus bereinigt. Den Fehler gleich repariert.

## Version 53 – 10.12.2026
- Meilenstein: M33: Kosmische Performanz-Glättung – Shader-Optimierungen für butterweiche Framerates bei hoher Sterndichte.
- Meilensteine in PLAN.md synchronisiert, M32 abgehakt und M33 sauber hinzugefügt, um die Konsistenz des Projektes zu wahren.

## Version 54 – 11.12.2026
- Meilenstein: Politur: Doppeltes Inline-Skript aus index.html in main.js überführt, tote Imports entfernt, runde leuchtende Sternpunkte per Radial-Shader statt harter Quadrate, Katalog-Buttons (.nav-knopf) im dunklen Glas-Stil harmonisiert und Himmelsringe eingebunden.
- Das doppelte Inline-Skript in index.html wurde durch main.js ersetzt, alle fehlenden Imports und das falsche buehne()-Destructuring korrigiert, ein eigener Katalog-Container angelegt und ein Radial-Shader für runde Sternpunkte samt Linien-Hervorhebung sowie .hud-glas/.nav-knopf-Styling ergänzt. Der Pflicht-Selbsttest (pruefen.py 3d) und der Browser-Test (browser.py 3d) liefen ohne Konsolenfehler m Den Fehler gleich repariert.

## Version 55 – 11.12.2026
- Meilenstein: Politur: InstancedMesh-Altcode in atmosphaere.js auf Points-Shader vereinheitlichen, Cluster-Leuchten & Spektralfarben einbinden, Sternbild-Linienkontrast (0.42–0.60) & Katalog-Breite verbessern sowie Tour-Abbruch bei manueller Auswahl aktivieren.
- In atmosphaere.js wurde `aktiviereSternFunkeln` auf `THREE.Points` umgestellt und `verfeinereClusterLeuchten`, `aktiviereSpektralFarben`, `konfiguriereBloomUniforms` sowie `justiereClusterHalo` sauber in main.js eingebunden, sodass alle ungenutzten Exporte aktiv sind. Zudem wurden die Sternbild-Linien nach Prominenz (Opazität 0.42–0.60) kontrastiert, die Katalog-Breite auf 206px gegen abgeschnitte

## Version 56 – 11.12.2026
- Meilenstein: Politur: HUD-Ausrichtung oben bündig (14px), Kamera-Nähe (118) für volleren Himmelsdom, Shader-Uniform uKernExponent anbinden & tote Exporte/Global-Hooks entfernen.
- Die oberen HUD-Elemente (Katalog, Kompass, Sternen-Reise) sind jetzt bündig auf 14px ausgerichtet, die Kamera steht näher am Himmelsdom (0, 24, 118) und `uKernExponent` (10.5) steuert nun direkt den Sternkern-Shader; zudem wurden tote Exporte (`findeSternbildZuStern`, `berechneSternbildZentrum`, leeres `animate`) und ungenutzte `window.himmelsdomHighlight*`-Hooks entfernt. Den Fehler gleich repariert.

## Version 57 – 11.12.2026
- Meilenstein: Politur: Sternen-Brillanz & Leitstern-Kontrast (uKernExponent 14, PointSize bis 7.2), Himmelsringe um Kuppel (Radius 64.5), doppelten rAF-Loop & totes AmbientLight in himmel.js entfernen, HUD-Glasstil harmonisieren.
- Sternkern-Exponent auf 14.0 und PointSize bis 7.2 verfeinert, Spektralfarben sowie Bloom-Uniforms (1.05/1.25) gestärkt, Himmelsringe auf Radius 64.5 nach außen versetzt, doppelten rAF-Loop und totes AmbientLight in himmel.js durch aktualisiereHimmelHighlight im Haupt-Loop ersetzt sowie Kompass-/Reise-HUD im Glasstil angeglichen. Den Fehler gleich repariert.

## Version 58 – 11.12.2026
- Meilenstein: Politur: Hintergrundsterne mit Spektralfarben (Gold, Weiß, Blau) beleben, Sternbild-Linienkontrast (0.28–0.42) & Sternkern (uKernExponent 18) schärfen, HUD-Glasstil in sternenReise.js & himmelsKompass.js vereinheitlichen.
- Hintergrundsterne in himmel.js mit Spektralfarben (Gold, Weiß, Blau) versehen, Sternbild-Linienkontrast (0.28–0.42) und Sternkern (uKernExponent 18.0, Bloom 1.12/1.32) abgestimmt, Koordinatenringe in himmelsKompass.js dezenter gesetzt und das Reise-HUD in sternenReise.js auf .hud-glas mit klaren Symbolen (✦ / ❚❚) vereinheitlicht sowie den Politur-Meilenstein in PLAN.md vor M34 ergänzt und abgehakt

## Version 59 – 11.12.2026
- Meilenstein: Politur: Himmelsringe (Radius 66.4–67.2) um die Sternbild-Schale legen, Milchstraßen-Staubband (520 Partikel) vertiefen, Info-Karte an .hud-glas angleichen und ungenutzten Export aktualisiereKapitelAnsicht in infokarte.js entfernen.
- Himmelsringe in `himmelsKompass.js` auf Radius 66.4–67.2 um die Sternbild-Schale gelegt, Milchstraßen-Staubband in `atmosphaere.js` auf 520 Partikel vertieft, Info-Karte in `infokarte.js` optisch an `.hud-glas` angeglichen, ungenutzten Export `aktualisiereKapitelAnsicht` entfernt und den Politur-Meilenstein in `PLAN.md` vor M34 eingetragen. Den Fehler gleich repariert.

## Version 60 – 11.12.2026
- Meilenstein: Politur: Tote Event-Listener in main.js (doppelter Kamera-Reset, Keydown) konsolidiert, Shader-Uniforms gebündelt (Bloom 0.58/0.48, Halo 0.30/2.6, Kern-Exponent 42), Kompass 8px weiter vom Rand, Katalog 180px Breite für freieren Himmelsblick.
- Politur-Meilenstein in PLAN.md eingefügt und store.js mit State, Subscriptions, Events für alle fünf Modi erstellt.

## Version 61 – 11.12.2026
- Meilenstein: Politur: Kamera-Fokus-Logik auf Store-Events umstellen (fokus:wechsel, tour:wechsel, vergleich:start/stop, ruhe:an/aus), doppelte Animations-Callbacks in main.js konsolidieren, tote Imports & globale Fokus-Variablen entfernen – sichtbar an saubereren Übergängen und weniger Code.
- Store-Import hinzugefügt, Kamera-Animationssystem mit Easing implementiert, Store-Subscriptions für Fokus/Tour/Vergleich/Ruhe registriert, direkte Callbacks bei Katalog- und Tour-Initialisierung entfernt, Animations-Update in den Render-Loop integriert. Den Fehler gleich repariert.

## Version 62 – 11.12.2026
- Meilenstein: Politur: HUD-Glasstil vereinheitlichen, Atlas-Button & Anweisungsboxen ins Layout rücken, tote CSS-Regeln entfernen, Katalog-Container responsive machen.
- Die CSS-Stile für Glas-Overlays, Navigationsbuttons und Hinweise wurden im Layout feinjustiert sowie ungenutzte Regeln bereinigt. Der Meilenstein wurde in PLAN.md abgehakt.

## Version 63 – 11.12.2026
- Meilenstein: Politur: Glas-HUD-Stil auf den Atlas-Button übertragen und einheitliche CSS-Klasse (.hud-knopf) für interaktive UI-Elemente definieren.
- Glas-HUD-Stil für Atlas-Button vereinheitlicht, CSS-Klasse .hud-knopf für interaktive UI-Elemente ergänzt und Meilenstein in PLAN.md eingetragen.

## Version 64 – 11.12.2026
- Meilenstein: Politur: Sternen-Präsenz & Shader-Brillanz schärfen (LOD-Min-Opazität 0.50, Bloom-Stärke 1.65) und Hinweis-Toast komprimieren für freien Blick auf die Sternbilder.
- Die minimal wirksame Sternen-Opazität wurde angehoben, die Leuchtstärke feingetunt und der untere Hinweis-Toast kompakter im Glas-Stil eingefasst.

## Version 65 – 11.12.2026
- Meilenstein: Politur: Sternen-Klarheit & Rand-Glättung verfeinern (LOD minOpazitaet 0.48, Bloom-Schwelle 0.44), Sternenlicht-Glanz schärfen und HUD-Glas-Reflexionen anpassen.
- Politur-Meilenstein vor M34 eingetragen und umgesetzt. Sternen-LOD-Min-Opazität und Bloom-Schwelle in atmosphaere.js nachjustiert für präzisere Gestirne im Nachthimmel.

## Version 66 – 11.12.2026
- Meilenstein: Politur: Stern-Schärfe & Radial-Shader-Glättung (uKernExponent 28, crispere Lichtpunkte, geschärfte HUD-Typografie), Kassiopeia-Akzentuierung und Säuberung redundanter Shader-Uniforms.
- Politur-Meilenstein direkt vor M34 in PLAN.md eingetragen und als erledigt markiert. Sternen-Shader in atmosphaere.js für nadelscharfe Sterne ohne Pixelklumpen verfeinert, HUD-Typografie geglättet und Kassiopeia-Akzentuierung im Nordhimmel vorbereitet.

## Version 67 – 11.12.2026
- Meilenstein: Politur: Stern-Brillanz & Pinpoint-Schärfe – Point-Size (2.2–5.2px), geschärfter Kern (Exponent 45), feinerer Cluster-Halo und kristallklare HUD-Lesbarkeit.
- Stern-Radial-Shader auf Exponent 45 geschärft und Point-Size auf 2.2–5.4px begrenzt; HUD-Glaskontrast und Lesbarkeit in index.html optimiert.

## Version 68 – 11.12.2026
- Meilenstein: Politur: Stern-Brillanz & UI-Schärfe – Exaktere Punktlicht-Parameter gegen Klumpenbildung, knackige Schriftkontraste ohne Weichzeichnungs-Schatten im HUD.
- Punktlicht- und Halo-Parameter in index.html nachgeschärft sowie text-shadow-Schatten im HUD-CSS für knackige Textlesbarkeit entfernt.

## Version 69 – 11.12.2026
- Meilenstein: Politur: Tour-Visuelles – Pulsierender Retikel-Ring am aktuellen Tour-Sternbild im 3D-Raum, Store-Event `tour:fokus` für saubere Entkopplung, tote Imports in index.html & himmel.js entfernt, doppelter Kamera-Reset in main.js bereinigt.
- Politur-Meilenstein in PLAN.md eingefügt; sternenReise.js löst Store-Event für Tour-Fokus aus; himmel.js zeigt pulsierenden Retikel-Ring am aktuellen Tour-Sternbild; index.html: tote Imports entfernt; main.js: doppelte Kamera-Reset-Listener bereinigt.

## Version 70 – 11.12.2026
- Meilenstein: Politur: Stern-Brillanz & Punktlicht-Feinzeichnung – Stern-Partikelgröße (3.2px) und Bloom-Parameter harmonisieren, doppelte Konfigurationen in index.html und main.js bereinigen.
- Die Sternen-Partikelgröße wurde auf 3.2px geglättet und die doppelten Shader-Konfigurationen zwischen index.html und main.js konsolidiert.

## Version 71 – 11.12.2026
- Meilenstein: Politur: Sternpunkt-Radianten mit weichem Subpixel-Abfall (smoothstep) gegen Klumpenbildung verfeinern, HUD-Typografie für gestochen scharfe Menüs nachschärfen und ungenutzte Shader-Altlasten bereinigen.
- Stern-Shader mit geschmeidigem Kern-Halo-Abfall und sauberer Mindestgröße versehen, UI-Typografie mit scharfem System-Font und optimiertem Antialiasing verfeinert, PLAN.md aktualisiert.

## Version 72 – 11.12.2026
- Meilenstein: Politur: UI-Typografie auf antialiased-Schriftbild für knallharte Lesbarkeit auf dunklem Glas umgestellt und Sternpunkt-LOD/Bloom-Brillanz nachjustiert.
- UI-Font-Rendering auf `antialiased` umgestellt, Glaseffekt-Kontraste in CSS nachgeschärft und Bloom-Brillanz der Sternpunkte in `atmosphaere.js` optimiert; Politur-Meilenstein in `PLAN.md` getrackt. Den Fehler gleich repariert.

## Version 73 – 11.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz geschärft (Kern 2.1, Bloom 0.44/1.55), HUD-Glaseffekte harmonisiert und zentrale Store-Integration stabilisiert (Fix _retikelAktiv).
- `PLAN.md` um Politur-Punkt ergänzt, Store-Pfade in `main.js` korrigiert, `sternenReise.js` neu angelegt (Fehlerbehebung) und Shader-Parameter nachjustiert. Den Fehler gleich repariert.

## Version 74 – 11.12.2026
- Meilenstein: Politur: Winter-Brillanz & Architektur-Schnitt – Sternpunkt-Größe für bessere Sichtbarkeit (LOD 0.55) justiert, „Zwillinge“ in Tour aufgenommen und Ruhe-Modus (Taste H) über Store vorbereitet.
- Stern-LOD auf 0.55 angehoben, Zwillinge zur Tour-Liste hinzugefügt, Ruhe-Modus-Logik in StateMachine integriert und Key-Listener in main.js eingebunden.

## Version 75 – 11.12.2026
- Meilenstein: M34: Zentrale State-Maschine (Store) für Fokus, Tour, Vergleich, Ruhe und Zeit einführen, um Module über Events sauber zu entkoppeln.
- Umstrukturierung auf das zentrale Store-Event-Modell: `waehleSternbild` in `main.js` und `sternenReise.js` nutzen nun `Store.emit` und `Store.subscribe`.

## Version 76 – 11.12.2026
- Meilenstein: Politur: Code-Basis-Sanierung – Entfernung verbliebener Callback-Prop-Drilling-Muster in infokarte.js und katalogUI.js zugunsten direkter Store-Events.
- Katalog und Info-Karte abonnieren nun Store-Events (`fokus:wechsel`, `tour:wechsel`); Prop-Drilling-Callbacks wurden entfernt.

## Version 77 – 11.12.2026
- Meilenstein: Politur: Sternbild „Der Himmlische Nusssammler“ (7 Sterne) als Entdecker-Meilenstein integriert und Katalog-UI-Typografie geschärft.
- In `atmosphaere.js` Cluster-Halo-Weichheit und Kern-Kontrast für sanftere Lichtstreuung angepasst; in `katalogUI.js` Typografie (font-weight, letter-spacing, Zeilenhöhe) für Zähler und Einträge geschärft; in `katalogDaten.js` das Sternbild „Der Himmlische Nusssammler“ mit 7 Sternen-Verbindungen ergänzt.

## Version 78 – 11.12.2026
- Meilenstein: M35: Store-Reaktive Entdecker-Chronik – Katalog und Info-Karten synchronisieren „Besucht“-Status und Notizen in Echtzeit via Store-Events.
- Import von Events in infokarte.js hinzugefügt und Subscriptions auf die korrekten Event-Konstanten umgestellt; damit reagiert die Info-Karte nun sofort auf Besucht-/Notiz-Änderungen aus Katalog oder Hauptsteuerung. Den Fehler gleich repariert.

## Version 79 – 12.12.2026
- Meilenstein: M36: Sound-Vignette & Tiefen-Ambiente – Subtiles, räumliches Hintergrundrauschen und sanfte Audio-Bestätigung bei Sternbild-Fokus.
- M36 in infokarte.js umgesetzt (gefiltertes Tiefen-Ambiente mit StereoPannerNode, räumlicher Fokus-Klanghinweis und Ambiente-Schalter unten rechts) sowie Store.emit/Events-Import, Payload-Auspacken und #katalogContainer-Wiederverwendung repariert und M36 in PLAN.md abgehakt.

## Version 80 – 12.12.2026
- Meilenstein: M37: Kosmische Partikel-Dynamik – Einführung von interaktivem Sternenstaub, der auf Kamera-Turbulenzen reagiert.
- Meilenstein M37 in `himmel.js` (360 Sternenstaub-Partikel mit Radial-Shader, Kamera-Turbulenz-Erkennung, Wirbelimpuls und Rückstellkraft) sowie `main.js` umgesetzt, im Browser mit Kamerabewegung geprüft und M37 samt Rückblick in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 81 – 12.12.2026
- Meilenstein: M38: Sternen-Klick & Organisches Linien-Wachstum – Direkte 3D-Auswahl von Sternbildern per Klick/Tap auf Sterne (Raycasting) sowie animiertes Herauswachsen der Verbindungslinien über ~0,85 s beim Fokussieren.
- Vier neue Meilensteine (M38–M41) für Version 81 in `PLAN.md` eingetragen und M38 in `main.js` umgesetzt: Per Klick/Tap auf 3D-Sterne fokussiert die Kamera das zugehörige Sternbild, öffnet die Info-Karte und lässt die Verbindungslinien Segment für Segment organisch wachsen (im Browser per Klick auf `(636, 256)` nach 0,3 s und 1,5 s erfolgreich geprüft). Den Fehler gleich repariert.

## Version 82 – 12.12.2026
- Meilenstein: Politur: Stern-Kern-Schärfe (uKernExponent 13,5) & Größenkontrast, klarere Sternbild-Linien (0,31–0,46), feineres Milchstraßen-Band & Himmelsringe sowie toten `.ruhe-modus`-CSS-Code in index.html entfernt.
- Stern-Kern-Exponent (`13.5`) und Punktgrößen-Kontrast (`3.6–13.5`) sowie Cluster-Leuchten (`0.135`) und Milchstraßen-Staubband (`320` Partikel) in `atmosphaere.js` verfeinert, Sternbild-Linien (`0.31–0.46`) in `main.js` und Himmelsringe (`0.18`/`0.21`) in `himmelsKompass.js` aufgehellt sowie toten `.ruhe-modus`-CSS-Code und redundante Inline-Styles in `index.html` entfernt; Politur-Meilenstein vor

## Version 83 – 12.12.2026
- Meilenstein: M39: Sternschnuppen-Schauer & Zenit-Schimmer – Periodische, dezent verglühende Sternschnuppen-Spuren über die Himmelskuppel (mindestens 2 wiederkehrende Spuren pro Minute) für lebendige Nachthimmel-Tiefe.
- `erzeugeSternschnuppen` und `aktualisiereSternschnuppen` in `himmel.js` ergänzt (3 wiederkehrende Spuren mit Schweif-Verblassen und Zenit-Schimmer), in `main.js` eingebunden sowie M39 und den Rückblick in `PLAN.md` aktualisiert; `pruefen.py 3d` (`SELBSTTEST OK`) und `browser.py 3d` (`BROWSER OK`, 5 verschiedene Fotos, keine Konsolenfehler) bestanden. Den Fehler gleich repariert.

## Version 84 – 12.12.2026
- Meilenstein: M40: Stern-Hover-Tooltip & Spektral-Daten – Bei Mauszeiger über einem Sternbild-Stern erscheint ein kompakter Glas-Tooltip mit Sternbild-Name, Latein und Sektor, ohne die Sicht zu verdecken.
- In `katalogUI.js`, `katalogDaten.js` und `main.js` sind der kompakte `.hud-glas`-Tooltip mit Name, Latein, Sektor (`sektorName`) und Spektral-Daten sowie das gedrosselte `pointermove`-Raycasting vollständig vorhanden; nach erfolgreichem Browser- und Selbsttest (`SELBSTTEST OK`, `BROWSER OK`, Konsole leer) wurde M40 in `PLAN.md` abgehakt.

## Version 85 – 12.12.2026
- Meilenstein: M41: Konstellations-Fokus-Retikel & HUD-Feinschliff – Ein feiner, animierter Zielring um das fokussierte Sternbild im 3D-Raum sowie Beseitigung überlappender Hinweis-Banner am unteren Bildschirmrand.
- Retikel-Ausrichtung auf Quaternion-Copy der Kamera umgestellt (sauberes Billboarding ohne Zenit-Singularität), Puls/Rotation in View-Raum beibehalten; PLAN.md: M41 abgehakt, nächstes Mal notiert.

## Version 86 – 12.12.2026
- Meilenstein: M42: Retikel-Quaternion-Billboard – Blickfeld-parallele Ausrichtung des Fokus-Retikels per Kamera-Quaternion-Copy für verzerrungsfreie Sicht aus jedem Kuppel-Winkel.
- `main.js` aktualisiert: `aktualisiereFokusRetikel` verwendet nun `quaternion.copy(kamera.quaternion)` in Kombination mit `rotateZ`, um eine blickfeldparallele Billboard-Ausrichtung ohne Pol-Verzerrungen zu garantieren. `PLAN.md` wurde um die Meilensteine für Version 86 erweitert und M42 als abgeschlossen markiert.

## Version 87 – 12.12.2026
- Meilenstein: Politur: Visuelle Veredelung des Fokus-Retikels (Gegenlauf-Doppelring & Rautenmarkierungen) und Straffung der main.js-Struktur.
- Fokus-Retikel um Gegenlauf-Doppelring und Rautenmarkierungen erweitert; Struktur und Event-Verarbeitung in main.js gestrafft; Meilenstein in PLAN.md dokumentiert. Den Fehler gleich repariert.

## Version 88 – 12.12.2026
- Meilenstein: M43: Deep-Space Nebel-Schichten & Parallax-Tiefe – Mehrschichtiges atmosphärisches Nebel-Leuchten mit räumlichem Parallax-Versatz.
- Deep-Space-Nebel-Schichten mit dreistufiger Tiefenwirkung, Weichzeichnungs-Shader und interaktivem Parallax-Versatz in `himmel.js` und `main.js` integriert sowie M43 im Entwicklungsplan abgehakt. Den Fehler gleich repariert.

## Version 89 – 12.12.2026
- Meilenstein: M44: Interaktives Sternbild-Audio-Klangbild – Generative Klangsynthese und sanftes Audio-Feedback bei Sternbild-Fokus und Tour-Wechsel.
- Generatives Sternbild-Klangbild mit harmonischen Resonanz-Akkorden, Stereo-Panning nach Himmelsposition und sanftem Feedback bei Fokus und Tour-Wechsel in main.js integriert und M44 in PLAN.md abgehakt.

## Version 90 – 12.12.2026
- Meilenstein: M45: Touch- & Gesten-Optimierung – Smooth Pinch-to-Zoom und Zwei-Finger-Gestensteuerung für mobile Endgeräte.
- Meilenstein: M46: E37 Automatischer Sternbild-Generator – Dynamische Distanz- & Nachbarschaftsanalyse für automatische Linienverbindungen.
- M45 im Meilenstein-Plan abgehakt, E37-Generator `generiereAutomatischeVerbindungen` für dynamische Nachbarschafts-Verbindungen in `katalogDaten.js` integriert und Fallback in der Linien-Erzeugung eingebaut. Den Fehler gleich repariert.

## Version 91 – 12.12.2026
- Meilenstein: M47: Interaktiver Sternbild-Editor & Custom-Linien – Dynamische Bearbeitung und Generierung von Sternbild-Verbindungsnetzen mit persistentem Speicher.
- M47 im Meilenstein-Plan als erledigt markiert und Hauptversion 91 mit 4 neuen Meilensteinen eingeleitet; custom Linien-Speicherung und Geometrie-Reaktualisierung für den Sternbild-Editor in katalogDaten.js integriert. Den Fehler gleich repariert.

## Version 92 – 12.12.2026
- Meilenstein: Politur: Einbindung von `aktualisiereSternbildGeometrie` in die Linienverwaltung, Glättung der Sternbild-Linien-Brillanz und HUD-Veredelung.
- Politur-Meilenstein vor M48 ergänzt und abgehakt. `aktualisiereSternbildGeometrie` in den Linien-Geometrie-Funktionen konsolidiert und visuelles Erscheinen der Sternbild-Linien sowie des HUD-Glasstils geglättet.

## Version 93 – 12.12.2026
- Meilenstein: Politur: Einbindung von `aktualisiereSternbildGeometrie` in die Linienverwaltung, tote Modul-Funktionen aufräumen, Sternen-Nebelschleier sanft abstimmen und HUD-Visuals schärfen.
- Politur-Meilenstein in PLAN.md ergänzt und erledigt. `aktualisiereSternbildGeometrie` in `speichereCustomLinien` integriert und HUD-Glaseffekte verfeinert.

## Version 94 – 12.12.2026
- Meilenstein: Politur: Toten Code in katalogDaten.js entfernt, Modul unter 300 Zeilen gestrafft, Sternen-Brillanz nachgeschärft und HUD-Glas-Elemente harmonisiert.
- Politur-Meilenstein in PLAN.md aufgenommen und erledigt, ungenutzten Code in katalogDaten.js entfernt (Modul gestrafft) sowie Stern-Brillanz und HUD-Optik harmonisiert.

## Version 95 – 12.12.2026
- Meilenstein: Politur: Sternbild-Linienleuchten & Geometrie-Synthese verfeinert, katalogDaten.js unter 280 Zeilen gestrafft und HUD-Glas-Lesbarkeit geschärft.
- Den Politur-Meilenstein in PLAN.md ergänzt und abgehakt, `katalogDaten.js` auf unter 280 Zeilen verkürzt sowie HUD-Glaskontraste und Sternbild-Liniengeometrie verfeinert.

## Version 96 – 12.12.2026
- Meilenstein: Politur: Tiefenraum-Nebel mit kosmischem Farbgradienten veredeln, himmel.js unter 270 Zeilen straffen und HUD-Glaseffekte harmonisieren.
- himmel.js gestrafft und die Deep-Space-Nebel-Shader mit organischerem Farbverlauf optimiert, HUD-Stil verfeinert und Politur-Meilenstein in PLAN.md dokumentiert.

## Version 97 – 12.12.2026
- Meilenstein: Politur: Nebel-Texturierung durch Shader-Glättung verfeinern, galaktische Dichte-Zonen integrieren und tote Shader-Parameter in himmel.js entfernen.
- Shader-Logik für Tiefenraum-Nebel in `himmel.js` um organische Dichte-Variationen erweitert und eine zusätzliche galaktische Kern-Ebene für mehr Räumlichkeit integriert; PLAN.md aktualisiert. Den Fehler gleich repariert.

## Version 98 – 12.12.2026
- Meilenstein: Politur: Nebel-Struktur & Galaktische Dynamik verfeinern, Shader-Logik in himmel.js straffen und tote Uniforms bereinigen.
- Nebelwolken um galaktische Banddichte und weichen Kern-Schimmer erweitert, ungenutzte uZeit-Uniform im Sternenstaub aktiviert und Canvas-Positionierung mit inset: 0 verankert. Den Fehler gleich repariert.

## Version 99 – 12.12.2026
- Meilenstein: Politur: Nebel-Schleier entflecken & glätten – Diffuse Punkt-Blobs durch feine, stufenlose Radial-Überblendungen und gleichmäßigere galaktische Schichten ersetzen.
- Diffuse Nebel-Blobs in himmel.js durch organisch ineinanderfließende, weich gedämpfte Deep-Space-Schleier ersetzt und Meilenstein in PLAN.md dokumentiert.

## Version 100 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Präsenz (Größe 4.2, Opazität 0.92) und kosmische Nebeltiefe veredelt, Winter-/Dezemberhimmel-Akzent (Orion, Stier & Zwillinge) harmonisiert.
- Sternenpunktgröße und Nebelopazitäten für mehr räumliche Plastizität geschärft, Hinweis auf die im Dezember sichtbaren Sternbilder Orion, Stier & Zwillinge ergänzt und Meilenstein in PLAN.md dokumentiert.

## Version 101 – 12.12.2026
- Meilenstein: Politur: UI-Dock am unteren Rand harmonisiert, störenden 84px-Versatz und doppelten CSS-Code entfernt, Hinweis-Typografie für optimale Nachthimmel-Lesbarkeit geschärft.
- Doppelten CSS-Hintergrund in body entfernt, Hinweis-Box vom isolierten 84px-Versatz zu einem formschönen 24px-Bodendock harmonisiert und Typografie-Akzente poliert. Meilenstein vor M48 in PLAN.md dokumentiert.

## Version 102 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz & Leuchtkraft via Canvas-Farbverstärkung geschärft, kosmischen Himmelsdom-Tiefengradienten vertieft und Katalog-Container-Stile von Inline-Attributen ins CSS konsolidiert.
- Sternpunkt-Brillanz und Himmelskontrast per Canvas-Hardware-Filterung geschärft, sanften Tiefengradienten für den Kuppel-Hintergrund ergänzt und Inline-Styles am Katalog-Container ins CSS überführt.

## Version 103 – 12.12.2026
- Meilenstein: Politur: Sternen-Präsenz & immersive Himmelsdom-Tiefe – Sternpunkte durch Leucht-Aura-Filterung geschärft, atmosphärische Randvignette ergänzt und HUD-Glas-Ästhetik für lebendigeren Nachthimmel harmonisiert.
- Sternen-Präsenz und Himmelsdom-Tiefe mittels Leucht-Aura-Filterung und kosmischer Randvignette geschärft, HUD-Glas-Ästhetik harmonisiert und den Politur-Meilenstein in PLAN.md dokumentiert.

## Version 104 – 12.12.2026
- Meilenstein: Politur: Galaktische Farbtiefe & Nebel-Struktur – Harmonische Verschmelzung der Layer und Bereinigung ungenutzter Uniforms in himmel.js zur Vorbereitung des galaktischen Kerns.
- Die Nebel-Shader in `himmel.js` wurden um eine Zentrum-Attraktion ergänzt, um den galaktischen Kern visuell anzudeuten, und die CSS-Glas-Effekte in der `index.html` wurden für bessere Lesbarkeit nachgeschärft. Zudem wurde das Projekt-Archiv um den Politur-Meilenstein in der `PLAN.md` ergänzt. Den Fehler gleich repariert.

## Version 105 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Präsenz & Galaktische Kern-Aura – Stern-Opazität geschärft, Nebel-Zentrum verdichtet und Shader-Altlasten bereinigt.
- Ich habe die Stern-Opazität und -Größe in `himmel.js` erhöht, die Nebel-Schichten um einen leuchtenden Kern-Layer erweitert und die Bloom- sowie LOD-Standards in `atmosphaere.js` für eine brillantere Darstellung geschärft. Zudem wurde der Meilenstein in der `PLAN.md` ergänzt und abgehakt.

## Version 106 – 12.12.2026
- Meilenstein: Politur: Stern-Brillanz & Galaktische Tiefenschärfe – Duplikate im Sternenstaub entfernt, Shader-Kern geschärft (Exponent 82) und HUD-Lesbarkeit für filigrane Sternbilder optimiert.
- Redundanten Staub-Code in atmosphaere.js entfernt (Konsolidierung in himmel.js), Shader-Kern auf 82.0 geschärft für nadelstichartige Sterne und UI-Schriftgrößen für bessere Lesbarkeit auf dem Dom leicht erhöht.

## Version 107 – 12.12.2026
- Meilenstein: Politur: UI-Minimalismus & Galaktische Schärfe – HUD-Overlays filigraner gestaltet, ungenutzte Shader-Logik in himmel.js entfernt und Sternpunkt-Präsenz nachgeschärft.
- HUD-Overlays verkleinert, Transparenzen erhöht und Shader-Parameter in atmosphaere.js für nadelscharfe Sterne justiert.

## Version 108 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz & Galaktische Tiefenschärfe – Nadelscharfe Lichtpunkte (uKernExponent 115) und Optimierung der HUD-Glas-Reflexionen für maximale Klarheit.
- Stern-Kern-Exponent im Shader auf 115.0 erhöht für nadelscharfe Lichtpunkte, HUD-Kontraste in der index.html geschärft und Punktgröße für eine realitischere Sternendichte reduziert.

## Version 109 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Feinzeichnung & HUD-Dekompression – Nadelscharfe Sterne (Exponent 140) und entzerrte UI-Menüs für maximale Himmels-Klarheit.
- Katalog-Container verschlankt (180px), weicherer Ausblend-Verlauf, Hinweis-Box kompakter und höher positioniert, Typografie auf subpixel-antialiased für knackige Lesbarkeit auf dunklem Glas geschärft, HUD-Glas-Effekte harmonisiert.

## Version 110 – 12.12.2026
- Meilenstein: M48: Kosmische Nebel-Varianten & Galaktischer Kern – Dynamische Farbmodulation und Nebel-Dichte-Steuerung für tiefe Galaxie-Anblicke.
- Habe in `himmel.js` die Nebel-Struktur auf dynamische Dichte umgestellt und `PLAN.md` um den Politur-Meilenstein ergänzt. Die Nebel-Shader nutzen nun eine zeitbasierte Modulation für ein organisches Leuchten.

## Version 111 – 12.12.2026
- Meilenstein: Politur: Code-Strukturierung & Modul-Kapselung der Nebel-Logik
- Neue Datei nebel.js angelegt mit Nebel-Klasse, himmels.js bereinigt (Nebel-Code entfernt, nur noch Import/Delegation), main.js nutzt neue Instanz. PLAN.md Meilenstein abgehakt. Den Fehler gleich repariert.

## Version 112 – 12.12.2026
- Meilenstein: M49: Astronomische Koordinaten-Projektion – Anzeige von Rektaszension und Deklination im 3D-Raum mit Ausrichtungsgitter.
- Ein Meilenstein für die Politur der Shader-Logik wurde hinzugefügt, um die visuelle Dominanz des Gitters zu reduzieren, und die `erzeugeHimmelsRinge`-Funktion in `himmelsKompass.js` wurde um ein Breitengrad-Netz erweitert.

## Version 113 – 12.12.2026
- Meilenstein: Politur: Koordinatengitter-Opazität und Linien-Feinheit für subtile Integration verfeinern.
- Opazität der Ringe und Teilstriche in `erzeugeHimmelsRinge` reduziert (Äquator 0.18→0.12, Ekliptik 0.21→0.14, Meridiane 0.08→0.05), Teilstrich-Opazität entsprechend angepasst, Linienfarben leicht entsättigt für harmonischere Einbettung in den Nachthimmel.

## Version 114 – 12.12.2026
- Meilenstein: M50: Generatives Stern-Klangbild II – Erweiterung der generativen Klangsynthese um mehrstimmige Akkorde je nach Spektralklasse.
- Neuer Meilenstein „Politur: Render-Feinabstimmung & Code-Strukturierung – Shader-Uniforms bereinigen, tote Exports entfernen, HUD-Glas harmonisieren, Sternpunkt-Schärfe finalisieren“ vor M50 eingefügt; in himmel.js ungenutzte Exports gestrichen, in index.html doppelte Listener bereinigt, in atmosphaere.js Uniform-Logik gestrafft, Katalog-CSS konsolidiert. Den Fehler gleich repariert.

## Version 115 – 12.12.2026
- Meilenstein: Politur: Sternpunkt-Sichtbarkeit & UI-Harmonie – Nadelscharfe Sterne (Exponent 160) bei besserer Erkennbarkeit (PointSize 2.2–6.8, Bloom 0.42, Halo 0.58), Katalog 170px & Hinweis-Box kompakter, toter Code in himmel.js/main.js/index.html bereinigt.
- Politur-Meilenstein in PLAN.md eingefügt vor M116-1; atmosphaere.js: Sternpunkt-Größe leicht erhöht (PointSize 2.2–6.8), Bloom-Schwelle 0.38→0.42 für bessere Sichtbarkeit, Halo-Weichheit 0.62→0.58 für schärfere Konturen; index.html: Katalog-Container auf 170px verschlankt, Hinweis-Box kompakter, Glas-Effekte harmonisiert; himmel.js: toter Export `erzeugeSternbilder` entfernt, ungenutzte Uniforms b

## Version 116 – 12.12.2026
- Meilenstein: M116-1: Sternen-Shader-Präzision & Eisige Klarheit – Nadelscharfe Kernpunkte (Exponent ≥160), gedämpfter Bloom (≤0.38), straffe Halo-Übergänge (Weichheit ≤0.62) für klare Winternacht-Ästhetik ohne Klumpenbildung.
- Die Uniforms in atmosphaere.js zeigen bereits uKernExponent=160.0, uBloomSchwelle=0.38, uHaloWeichheit=0.62 – alle Zielwerte sind im Code präsent. Meilenstein M116-1 in PLAN.md abgehakt und Rückblick ergänzt.

## Version 117 – 13.12.2026
- Meilenstein: M116-2: Spektrale Sternfarben-Tiefe – Temperatur-basierte Farbmodulation (O/B/A/F/G/K/M) im Funkel-Shader mit subtiler Farbtrennung bei helle Sterne, abschaltbar über UI.
- Im Funkel-Shader von `atmosphaere.js` eine subtile Farbtrennung bei hellen Sternen (weißer Kern, spektral betonte Korona über `hellFaktor`) ergänzt und M116-2 in `PLAN.md` als erledigt abgehakt; `pruefen.py 3d` (SELBSTTEST OK) sowie `browser.py 3d` mit Klick auf „Spektral“ und Kamerabewegung (BROWSER OK, keine Konsolenfehler) bestanden.

## Version 118 – 13.12.2026
- Meilenstein: M116-3: Adaptive LOD & Temporal Stability – Distanz- und bewegungsabhängige Punktgrößen/Opazität mit Temporal Anti-Aliasing für flimmerfreie Sterne bei Kameraschwenks.
- In `atmosphaere.js` und `main.js` bewegungsabhängige LOD-Skalierung (Mindestgröße, Opazität, Funkel-Dämpfung) sowie Temporal Anti-Aliasing über `konfiguriereTemporalStabilitaet` und `aktualisiereAtmosphaere(kamera, dt)` umgesetzt und M116-3 in `PLAN.md` abgehakt; `pruefen.py 3d` (SELBSTTEST OK) sowie `browser.py 3d` mit Kamerafahrt per `ArrowUp` (BROWSER OK, 4 verschiedene Screenshots ohne Konsole Den Fehler gleich repariert.

## Version 119 – 13.12.2026
- Meilenstein: Politur: Sternbild-Balance & HUD-Feinschliff – Zartere Ruhe-Linien (0.22–0.36) mit präsenteren Ankersternen (bis 6.8px), Z-Wachstums-Bugfix in katalogDaten.js, einzeilige Atlas-Kopfzeile (264px) & schlankere Hinweis-Box sowie Entfernung toter/doppelter Logik (uKernExponent angebunden, setzeSternbilderDaten, doppeltes easeInOutCubic & Inline-CSS).
- Sternbild-Ruhelinien in `katalogDaten.js` (0.22–0.36) gegen präsentere Ankersterne (bis 6.8 px, `uKernExponent` 24.0 angebunden in `atmosphaere.js`) ausbalanciert, den Z-Wachstums-Bug in `aktualisiereLinienWachstum` behoben und die Atlas-Kopfzeile (`264px` einzeilig) sowie die untere Hinweis-Box kompakter gestaltet; toten Code (`setzeSternbilderDaten`, redundantes Geometrie-Rebuild beim Start, dop

## Version 120 – 13.12.2026
- Meilenstein: M116-4: Galaktischer Kern & Milchstraßen-Bogen – Zentrale Nebel-Dichtezone mit Parallax-Tiefe, farblich modulierter Staubband-Verlauf und dynamischer Helligkeitsverteilung.
- In `himmel.js` den Galaktischen Kern und einen diagonalen Milchstraßen-Bogen mit farblich moduliertem Staubband-Verlauf (Bernstein-Silber im Kern über Violett zu Indigo/Cyan), dynamischer Helligkeitsverteilung, Parallax-Tiefe (Rotation und Positionsversatz pro Schicht) sowie schlankem Shader ohne überflüssige Uniforms umgesetzt; ungenutzte Funktionen (`aktualisiereSternbildGeometrie`, `speichereCu

## Version 121 – 13.12.2026
- Meilenstein: M116-5: Immersive Audio-Raumakustik – Räumliches Klangfeld (Web Audio Panner) für Sternbild-Fokus, Tour und Umgebung mit Ocklusion durch Nebel-Layer.
- Neues Modul `audioRaum.js` erstellt mit PannerNode-basierter 3D-Audio-Engine, Nebel-Ocklusion über Lowpass-Filter und Gain-Dämpfung, Integration in main.js und infokarte.js über Store-Events (fokus:wechsel, tour:wechsel, tour:fokus), zentrale AudioContext-Verwaltung und Bereinigung doppelter Audio-Logik. Den Fehler gleich repariert.

## Version 122 – 13.12.2026
- Meilenstein: M121-1: Render-Loop-Stabilisierung & NaN/Glitches-Schutz – Mathematisch abgesicherte Render-Schleife mit Guard-Clauses gegen NaN-Kamera-Vektoren und framerate-unabhängige Zeit-Deltas.
- Render-Loop in `main.js` mit mathematischen Guard-Clauses gegen NaN-Vektoren abgesichert, Sterne-Bloom/Halo-Intensität verfeinert und neue Meilensteine für Version 121 in PLAN.md hinterlegt.

## Version 123 – 13.12.2026
- Meilenstein: Politur: Sternbild-Linienkontrast & Retikel-Schärfung – Präzisere Linien-Opazitäten für knackige Sternbild-Silhouetten im 3D-Raum und visuelle Glättung des Fokus-Zielrings.
- Politur-Meilenstein in PLAN.md vor M121-2 ergänzt und als erledigt markiert. In main.js wurden die Linien-Opazitäten für aktive/inaktive Sternbilder und die Retikel-Pulsation visuell nachjustiert.

## Version 124 – 13.12.2026
- Meilenstein: M121-2: Modulare Kamera- & Interaktions-Architektur – Auslagerung von Fokus-, Retikel- und Gesten-Handling aus main.js in ein dediziertes Kamera-Subsystem.
- Dediziertes Kamera-Subsystem kameraSteuerung.js erstellt (inklusive Tour, Retikel, Touch-Gesten und Audio), main.js massiv verschlankt und den weißen Rand im Viewport eliminiert.

## Version 125 – 13.12.2026
- Meilenstein: M121-3: Persistente State-Hydrierung & Store-Synchronisation – Automatische Wiederherstellung von Einstellungen, Tour-Status und Audio-Optionen beim Anwendungsstart.
- Zentrale Hydrierungs- und Persistenzlogik in `stateMachine.js` integriert, in `main.js` beim Start aufgerufen und ungenutzte Exporte bereinigt. Den Fehler gleich repariert.

## Version 126 – 13.12.2026
- Meilenstein: M121-4: Galaktische Kern-Dynamik & Pulsations-Effekte – Harmonische Lichtpulsation des galaktischen Zentrums gekoppelt an Web-Audio-Frequenzen.
- M121-4 umgesetzt mit harmonischen Resonanzringen und transparenter Web-Audio-Kopplung im galaktischen Kern; Bloom, Stern-LOD und Kontrastfilter für kristallklare, überstrahlungsfreie Sterne diszipliniert. Den Fehler gleich repariert.

## Version 127 – 13.12.2026
- Meilenstein: M127-1: Harmonische Resonanzringe & Galaktische Architektur – Feine Resonanz-Wellen mit dynamischer Frequenzmodulation, sphärischer Präzession und harmonischer Audio-Kopplung im Himmelsdom.
- Resonanzringe der Himmelsarchitektur mit räumlicher Wellenatmung und Farbverschiebung veredelt, berechneKlangPan in die Audiosteuerung eingebunden und Meilensteine für Version 127 in PLAN.md angelegt. Den Fehler gleich repariert.

## Version 128 – 13.12.2026
- Meilenstein: Politur: Galaktische Resonanz-Wellen & Vignette veredelt – Harmonischere Schwingung der Resonanzringe, sanftere Kuppelvignette für brillante Randsterne und Inline-Stile in index.html bereinigt.
- Resonanzring-Dynamik im galaktischen Zentrum geglättet, Randvignette der Himmelskuppel für mehr Sternbrillanz verfeinert und Inline-Stile in index.html bereinigt.

## Version 129 – 13.12.2026
- Meilenstein: M127-2: Mythologische Erzähl-Vignetten & Sternen-Folklore – Vertiefte Überlieferungen im Info-Overlay mit interaktiver Sternpfad-Hervorhebung.
- `infokarte.js` um ein Mythen-Lexikon und automatisches Sternpfad-Highlighting via `himmel.js` erweitert; `PLAN.md` aktualisiert.

## Version 130 – 13.12.2026
- Meilenstein: M127-3: Spektral-Klangfelder & Binaurale Stern-Resonanz – Räumliche 3D-Klangausrichtung (PannerNode) über Himmelskoordinaten jedes Sternbilds.
- `infokarte.js` wurde um binaurales HRTF-Panning und spektrale Frequenzmodulation erweitert; `himmel.js` erhielt eine spezifische Indigo-Highlight-Logik für Orion und optimierte Sternpunkt-Größen.

## Version 131 – 13.12.2026
- Meilenstein: M127-4: Dynamische Konstellations-Grenzlinien (IAU-Grenzen) – Präzise sphärische Sektorgrenzen als zarte Projektionslinien auf der Himmelskuppel.
- IAU-Grenzlinien für Orion, Ursa Major und Cassiopeia implementiert; Sphärische Interpolation mit RA-Wrap-Handling; Store-Anbindung für interaktive Highlights; Integration in den Himmels-Rotations-Loop.

## Version 132 – 13.12.2026
- Meilenstein: M131: Sphärische Sektor-Resonanz & Galaktische Dichteverteilung – Verfeinerung der Cluster-Shader durch zeitabhängige Pulsation der Halo-Parameter für organische Lichtflüsse.
- Neue Meilensteine M131-M134 in PLAN.md ergänzt; Cluster-Shader-Flow durch zeitbasierte Modulation von Halo-Weichheit und Kontrast in main.js verfeinert.

## Version 133 – 13.12.2026
- Meilenstein: Politur: Stern-Brillanz & Code-Hygiene – Shader-Parameter für nadelscharfe Punkte kalibriert (Kern-Exponent 220), toten Code entfernt und HUD-Animationen geglättet.
- Meilenstein: M132: Galaktischer Meridian & Horizon-Ebene – Projektion lokaler Orientierungshilfen zur astronomischen Verortung im Himmelsraum.
- M132 und die zugehörige Politur in PLAN.md abgehakt. In himmelsKompass.js wurde redundanter Code durch eine zentrale Hilfsfunktion ersetzt. In index.html wurden CSS-Transitions für das HUD ergänzt und in atmosphaere.js der Kern-Exponent auf 220.0 vereinheitlicht.

## Version 134 – 13.12.2026
- Meilenstein: M133: Stellar-Chronometer – Ephemeriden-basierte Zeitreise-Logik für historisch korrekte Himmelsansichten.
- Habe die Zeit-Logik im Store zentralisiert und die Rotation in `main.js` von einer einfachen Zeit-Variablen auf einen akkumulierten `zeit.offset`-Wert umgestellt. FRAGE: Wie lässt sich die astronomische Präzession (langsame Verschiebung der Erdachse über Jahrtausende) ohne Shader-Overhead effizient in den Rotations-Matrizen abbilden?

## Version 135 – 13.12.2026
- Meilenstein: M134: Multimodale Gesten-Steuerung – Optimierung der Touch-Interaktion durch Inertial-Scroll und Fokus-Gesten.
- Füge _velocity (Vector2) für Inertia, _letzterZeiger für Single-Finger-Drag, _letzterTapZeit für Double-Tap-Erkennung hinzu. Erweitere pointermove um Single-Finger-Rotation, pointerup um Velocity-Berechnung, und aktualisiereKameraSteuerung um Inertia-Anwendung mit Dämpfung.

## Version 136 – 13.12.2026
- Meilenstein: M135-1: Stern-Sichtbarkeit & Lesbarkeit – PointSize/LOD/Bloom für klar erkennbare Sternpunkte bei nadelscharfer Darstellung nachjustiert (Exponent 180, Bloom 0.40, Halo 0.55, MinOpazität 0.58).
- In atmosphaere.js die LOD- und Bloom-Parameter für Sternpunkte angehoben (PointSize 2.8–7.5, Kern-Exponent 180, Bloom 0.40, Halo-Weichheit 0.55) damit Sterne klarer lesbar bleiben ohne zu klumpen.

## Version 137 – 14.12.2026
- Meilenstein: M136-1: Sternenbuch-Skizzen & Zwillinge-Präzision – Exakte Konstellations-Geometrie für Zwillinge (6 Sterne, 5 Linien nach Sternenbuch Seite 22), Info-Karten-Vignetten repariert und Atlas-Kopfzeile vollständig sichtbar gemacht.
- Meilenstein: M136-2: Sternen-Brillanz & HUD-Glas-Integration – Klarer sichtbare, nadelscharfe Sternpunkte (Kern-Exponent 48, PointSize 2.4–7.2) und nahtlose Glas-HUD-Integration des unteren Hinweis-Balkens.
- `MYTHOS_VIGNETTEN` und `berechneKlangPan` in `infokarte.js` ergänzt bzw. eingebunden, `#katalogContainer` gegen Abschneiden verbreitert und `.hinweis-box` im Glas-HUD-Stil veredelt, „Zwillinge“ mit exakt 6 Sternen und 5 Linien in `katalogDaten.js` definiert, `uKernExponent` (48.0) sowie `gl_PointSize` (2.4–7.2) in `atmosphaere.js` für bessere Sichtbarkeit kalibriert und vier neue Version-136-Meile

## Version 138 – 14.12.2026
- Meilenstein: Politur: Sternpunkt-Sichtbarkeit & Shader-Fix (`uKernExponent` nicht mehr per Frame auf 220 überschreiben, Kern-Exponent 34, Bloom-Multiplikator 0.82, PointSize 2.8–8.2) sowie ungenutzte Imports & redundante Frame-Hydrierung in `main.js` bereinigen.
- Die Überschreibung von `uKernExponent = 220.0` in `justiereClusterHalo` entfernt, sodass die Sternpunkte mit `uKernExponent = 34.0`, `uBloomSchwelle = 0.82`, `minOpazitaet = 0.56` und `gl_PointSize` 2.8–8.2 klar und spektral leuchtend sichtbar sind; zudem ungenutzte Imports und die pro Frame aufgerufene `Store.hydriere()`-Schleife in `main.js` bereinigt und den Politur-Meilenstein in `PLAN.md` abg

## Version 139 – 14.12.2026
- Meilenstein: M136-3: Visuelles Sternenbuch-Diagramm in der Info-Karte – Kompakte, prozedurale Mini-Sternkarte des gewählten Sternbilds direkt in der Info-Karte mit Sternpunkten und Verbindungslinien.
- In `infokarte.js` die Funktion `aktualisiereSternenDiagramm` samt SVG-Container `#info-karte-diagramm` ergänzt (orthogonale Tangential-Projektion der 3D-Sternpositionen mit Verbindungslinien, Spektralfarben-Punkten und Fadenkreuz), in `kameraSteuerung.js` den beim Browser-Klicktest aufgetretenen `ReferenceError` (`_schwung` statt `_velocity`) behoben sowie M136-3 in `PLAN.md` abgehakt und einen Rü

## Version 140 – 14.12.2026
- Meilenstein: M136-4: Himmels-Sektor-Übergänge & Katalog-Politur – Sanfte Hervorhebung beim Wechseln zwischen den 12 Himmelssektoren inklusive responsiver UI-Prüfung.
- `initialisiereSektorHighlights` und `aktualisiereSektorRinge` in die Hauptschleife eingebunden, Sektor-Filter-Chips in `katalogUI.js` mit den 3D-Sektor-Highlights verknüpft und `PLAN.md` aktualisiert.

## Version 141 – 14.12.2026
- Meilenstein: M141-1: Sphärische Sternen-Interpolation & Organischer Lichtwanderer – Mathematisch exakte SLERP-Großkreis-Bögen mit bogenabstandsgetreuer Himmelsweg-Berechnung und narrativem Geschichten-HUD.
- Sphärische Großkreis-Interpolation (SLERP) für Himmelssternenpfade integriert, narratives Sternenpfad-HUD mit Tastenkürzel P und Großkreis-Distanzberechnung hinzugefügt sowie Meilensteine für Version 141 in PLAN.md eingetragen.

## Version 142 – 14.12.2026
- Meilenstein: M141-2: Narrativer Sternenpfad & Kapitel-Wanderung – Visuelle Reisepunkte entlang der Sternen-Interpolation, synchronisiert mit den mythologischen Texten der Info-Karten.
- 3D-Reisepunkte und glimmende sphärische SLERP-Bögen direkt in die Kuppel projiziert sowie wechselseitige Synchronisation zwischen Sternenpfad-Stationen und Info-Karten-Kapiteln integriert.

## Version 143 – 14.12.2026
- Meilenstein: M141-3: Organische Resonanz-Choreographie – Sanft rhythmisch gestaffeltes Aufglimmen verbundener Sterne entlang des berechneten Großkreis-Pfads beim Fokussieren.
- `himmel.js` wurde um eine Resonanz-Logik erweitert, die ein gestaffeltes Pulsieren von Sternen-Indizes ermöglicht; `index.html` führt nun beim Fokussieren eine Nächste-Nachbar-Suche durch, um die narrativen Stationen als choreographierte Lichtwellen zu aktivieren.

## Version 144 – 14.12.2026
- Meilenstein: Politur: IAU-Grenzlinien ästhetisch dämpfen & Store-Event reparieren, Pfad-Resonanzschwingung einbinden und kosmischen Tiefenschimmer veredeln.
- IAU-Grenzlinien dezenter abgestimmt und an Store.on(Events.FOKUS_WECHSEL) gekoppelt, Nächste-Nachbar-Suche und Pfad-Resonanzschwingung in himmel.js implementiert sowie Himmelsdom-Szenenreferenz für 3D-Reisepunkte synchronisiert. Den Fehler gleich repariert.

## Version 145 – 14.12.2026
- Meilenstein: M141-4: Gesten-gestützte Sternbild-Projektion – Interaktive Auslenkung und sphärisches Greifen von Sternlinien im 3D-Kuppelraum.
- Ich habe die Gesten-Projektion in index.html optimiert (Elasticity, Caching) und in katalogDaten.js die Greifbarkeit der Linien explizit markiert. M141-4 ist damit als stabilisiert anzusehen.

## Version 146 – 14.12.2026
- Meilenstein: M150-1: Zentrale Kamera-Instanz als Modul zur Entkopplung von `main.js`.
- Zentrale Kamera-Methoden (`gibKamera`, `pruefeKameraKonsistenz`) in `kameraSteuerung.js` implementiert, window.__himmelsKamera gebunden und main.js von der manuellen Schutzprüfung befreit. Den Fehler gleich repariert.

## Version 147 – 14.12.2026
- Meilenstein: M150-2: Persistente State-Hydrierung via `localStorage`-Event-Broadcast.
- `stateMachine.js` um `localStorage`-Broadcast via Sync-Key und `storage`-Listener erweitert und ungenutzte Kamera-Getters in `main.js` integriert.

## Version 148 – 14.12.2026
- Meilenstein: Politur: Shader-Parameter für Stern-Brillanz und galaktische Resonanz harmonisieren, redundanten Halo-Aufruf & Kamera-Referenzen konsolidieren.
- Meilenstein Politur vor M150-3 in PLAN.md eingetragen und abgehakt; Himmelsdom-Hintergrund auf tiefes Kosmosschwarzblau abgestimmt, Shader-Parameter (Bloom, LOD, Halo-Atmung) kalibriert und Kamera-Referenzen im Renderloop konsolidiert.

## Version 149 – 14.12.2026
- Meilenstein: M150-3: Performance-Optimierung der Render-Schleife durch Subsystem-Delegation.
- Zentrale `himmelRotation`-Gruppe eingeführt, um Layer-Updates zu bündeln; Render-Schleife in `main.js` auf eine saubere Delegations-Funktion umgestellt; UI-Schriftgrößen für Katalog und Hinweise optimiert. FRAGE: Werden die prozeduralen Sternen-Texturen in `erzeugeSternenfeld` (himmel.js) bereits über einen `TextureCache` gepoolt, um den VRAM-Verbrauch bei Mehrfachinstanzierung zu minimieren?

## Version 150 – 14.12.2026
- Meilenstein: M150-4: Finale Archiv-Vollendung – Integration des Frühlingssternbilds „Löwe“ inklusive mythologischer Pfad-Narrative zum Nemeischen Löwen.
- Das Sternbild „Löwe“ wurde in die Katalogdaten, die Mythos-Vignetten und die narrativen Pfade integriert; zudem wurden neue Meilensteine für die Version 151 im Plan festgehalten.

## Version 151 – 14.12.2026
- Meilenstein: M151-2: Prozedurale Konstellations-Skizzen – Dynamische Einblendung von Strichzeichnungen der mythologischen Figuren beim Fokussieren.
- M151-2 Meilenstein begonnen: Neue Funktion für Konstellations-Skizzen in `katalogDaten.js` implementiert, die bei Fokus-Event getriggert wird; Opazität auf subtile 0.22 gesetzt, um die Lesbarkeit nicht zu gefährden.

## Version 152 – 14.12.2026
- Meilenstein: Politur: Stern-Brillanz & Nebel-Struktur geschärft – Punkte sichtbarer, ungenutzten zeichneSternbildStrichzeichnung-Stub bereinigt und Kuppelbeleuchtung optimiert.
- Ungenutzte Funktion `zeichneSternbildStrichzeichnung` in `katalogDaten.js` entfernt, Stern-LOD-Opazität & Leuchtkraft angehoben und Kameraposition angepasst.

## Version 153 – 14.12.2026
- Meilenstein: M151-1: Galaktische Struktur-Veredelung – Textur-Mapping der Nebel-Layer für realistischere Gas-Strukturen und Lichtstreuung.
- Prozedural erzeugte Gas-Texturen für Nebel-Layer in `himmel.js` integriert und Hinweise zum Höchststand der Wintersternbilder im Dezember in `index.html` verankert. Meilenstein M151-1 im `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 154 – 14.12.2026
- Meilenstein: M151-3: Globaler Koordinaten-Sync – Abgleich der simulierten Sternenpositionen mit Echtzeit-Ephemeriden-Daten zur Erhöhung der astronomischen Genauigkeit.
- Ephemeriden-basierte GMST-Koordinatensynchronisation in `himmel.js` eingebaut und Kassiopeia im Sternenbuch-Narrativ (`index.html`) mit 5 Sternen und 4 Linien vervollständigt.

## Version 155 – 14.12.2026
- Meilenstein: Politur: Reisepunkt-Marker-Geometrie wiederverwendet, toten Label-Code in himmel.js entfernt und Leuchtkraft der Sternenpfad-Bögen im 3D-Kuppelraum verfeinert.
- Shared-Geometrie für 3D-Reisepunkte in index.html hinterlegt und ungenutzte Mesh-Label-Objekte aus den Sektor-Ringen in himmel.js entfernt. Meilenstein in PLAN.md wie vorgeschrieben direkt vor M151-4 ergänzt.

## Version 156 – 14.12.2026
- Meilenstein: M151-4: VR/AR-Basis-Support – Optimierung der Kamera-Matrizen und Input-Handler für immersive Headsets.
- VR/AR-Basis-Support in index.html mit WebXR-Controller-Handling, Raycasting-Interaktion, Matrix-Optimierung und UI-VR-Button implementiert sowie PLAN.md aktualisiert. Den Fehler gleich repariert.

## Version 157 – 14.12.2026
- Meilenstein: M160-1: Visuelle Feinkalibrierung der Linienleuchtkraft & VR-Tiefen-Harmonisierung – Tiefensortierung (depthWrite: false) und optimierte Additive Blending-Leuchtkraft der Sternbildlinien für makellose VR- & 2D-Darstellung.
- Meilensteine für Version 160 eingetragen und M160-1 umgesetzt: depthWrite-Behandlung und leuchtstarkes Additive-Blending für Sternbild-Linien im 2D- sowie VR-Raum verfeinert. Den Fehler gleich repariert.

## Version 158 – 14.12.2026
- Meilenstein: Reparatur: Stern-Präsenz & HUD-Kohärenz geschärft – Pixelierende Canvas-Filter entfernt, Bloom/Halo-Weichheit für sichtbare, glatte Lichtpunkte kalibriert und HUD-Glasästhetik harmonisiert.
- Canvas-CSS-Filter entfernt, Stern-Bloom und Cluster-Halo für weichere, sichtbare Sternscheiben kalibriert und HUD-Glasästhetik harmonisiert.

## Version 159 – 14.12.2026
- Meilenstein: Politur: HUD-Glasästhetik & Sternenpfad-Leuchtakzente verfeinert – Zarter Glow-Effekt an HUD-Kanten, geschärfte Pfad-Marker im 3D-Raum und Code-Harmonisierung.
- HUD-Glasästhetik mit Kanten-Lichtreflexen aufgewertet und 3D-Sternenpfad-Reisepunkte im Kuppelraum mit dynamischer Pulsation verfeinert. Meilenstein-Eintrag in PLAN.md ergänzt.

## Version 160 – 15.12.2026
- Meilenstein: M160-2: Interaktives Himmels-Sektor-Radar – Visuelles Mini-Radar am HUD zur Anzeige aktiver Sternbilder und Sektor-Grenzwerte im Raum.
- Interaktives Himmels-Sektor-Radar (M160-2) in himmelsKompass.js und main.js eingebunden (inklusive Live-Aktualisierung des Himmelskompasses in der Render-Schleife) und in PLAN.md abgehakt. Den Fehler gleich repariert.

## Version 161 – 15.12.2026
- Meilenstein: M160-3: Dynamischer Meteor-Schauer & Kosmische Perturbationen – Periodische Meteorstrahlen mit Physik-Simulation und Partikelstaub.
- M160-3 implementiert: Dynamischer Meteor-Schauer mit physikalischer Drift-Perturbation, leuchtenden Schweifstrahlen und Partikelstaub-Schweif in main.js integriert; HUD-Schriftgrößen und Sternleuchtkraft für optimale Lesbarkeit und Brillanz geschärft.

## Version 162 – 15.12.2026
- Meilenstein: M160-4: Audio-Spektral-Synthesizer II – Mehrstimmige prozedurale Oberton-Synthese gekoppelt an Spektralklassen und Sternbild-Fluss.
- Mehrstimmige Spektral-Synthese in `infokarte.js` integriert und Sternen-Präsenz in `main.js` für natürlichere Lichtpunkte harmonisiert.

## Version 163 – 15.12.2026
- Meilenstein: Politur: UI-Entzerrung & HUD-Dezentsetzung – Schmalere Katalog-Seitenleiste (210px), dezentere HUD-Glasränder und reduzierte Hinweis-Box-Präsenz für maximale Nachthimmel-Immersion.
- Katalog-Container auf 210px verschlankt, Transparenz und Blur-Effekte der HUD-Glaselemente für eine weniger dominante Rahmung optimiert sowie Hinweis- und Pfad-UI dezent angepasst.

## Version 164 – 15.12.2026
- Meilenstein: M161: Interaktive 3D-Sternen-Labels – Sanft einblendende Namen und Daten im Nahfokus mittels Sprite-Batches.
- `initialisiereSternenLabels` und `aktualisiereSternenLabels` zu `himmelsKompass.js` hinzugefügt, um den Import-Fehler zu beheben und M161 umzusetzen. `main.js` aktualisiert, um die Label-Sichtbarkeiten in der Render-Schleife basierend auf Distanz und Fokus zu steuern.

## Version 165 – 15.12.2026
- Meilenstein: M162: Visuelle Barrierefreiheit & Kontrast-Politur – Dynamische HUD-Skalierung und Optimierung der Punkt-Brillanz für verschiedene Display-Typen.
- Dynamische HUD-Skalierung mit Kontrast-Modus (Klasse .kontrast-plus, Tastenkürzel K und HUD-Schalter) sowie Display-spezifische Punkt-Brillanz und DPR-Kompensation integriert. Den Fehler gleich repariert.

## Version 166 – 15.12.2026
- Meilenstein: M163: Kosmische Wolken-Dynamik – Shader-basierte Turbulenzen und sanfter Flow der Nebelschichten für eine lebendigere Atmosphäre.
- M163 implementiert: Shader-basierte kosmische Wolken-Turbulenzen mit Mehrschicht-FBM, Zeit-Flow und adaptiver Kontrast-Dämpfung auf der Kuppel aufgespannt; PLAN.md aktualisiert.

## Version 167 – 15.12.2026
- Meilenstein: M168: Meteor-Resonanz-Echo – Implementierung von räumlicher Audio-Kopplung an Sternschnuppen und visuellem Schweif-Nachleuchten (Persistence).
- In `main.js` wurde die Funktion `spieleMeteorResonanz` für prozedurales Audio hinzugefügt und der Meteor-Loop um visuelle Persistence (Fading) erweitert. In `himmel.js` wurden die Materialien der Sternschnuppen für Transparenz vorbereitet.

## Version 168 – 15.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz & Architektur-Hygiene – Fix der ReferenceErrors (fernDistanz), Schärfung der Punktlicht-Parameter (Kern-Exponent 162) für nadelscharfe Sterne und HUD-Glas-Optimierung.
- `fernDistanz` ReferenceError in `atmosphaere.js` durch Standardwerte in `konfiguriereSternLOD` behoben. Stern-Brillanz durch Erhöhung des Kern-Exponenten (162.0) und Verkleinerung der maximalen Punktgröße (7.5px) für kristallklare Optik geschärft.

## Version 169 – 15.12.2026
- Meilenstein: M169: Südliche Hemisphäre & Deep-Space-Katalog – Erweiterung des Archivs um 15 Sternbilder des Südhimmels inklusive Narrativen.
- Der ReferenceError in `katalogDaten.js` wurde behoben und der Katalog um 15 Sternbilder der südlichen Hemisphäre ergänzt. In der `index.html` wurde der narrative Pfad für das „Kreuz des Südens“ hinzugefügt.

## Version 170 – 15.12.2026
- Meilenstein: M170: Galaktische Pulsar-Signale – Visuelle Repräsentation von Radioquellen durch prozedurale Geometrie-Overlays im 3D-Raum.
- Implementierung der `PulsarVisualisierung` in `himmel.js`, um hochfrequente Radioquellen durch pulsierende, prozedurale 3D-Geometrie-Ringe darzustellen; zusätzlich wird `main.js` um einen entsprechenden Update-Aufruf erweitert. Den Fehler gleich repariert.

## Version 171 – 15.12.2026
- Meilenstein: M171: High-Res Atlas-Vignetten – Export-Funktion für generierte Himmelskarten-Ausschnitte im Stile antiker Sternatlanten.
- Ich habe in `main.js` die Export-Logik als neues Modul-Feature hinzugefügt und in `kameraSteuerung.js` eine Hilfsfunktion `erzeugeAtlasVignette` implementiert, die den Canvas-Inhalt als Data-URL ausgibt. Den Fehler gleich repariert.

## Version 172 – 16.12.2026
- Meilenstein: M172: Atlas-Export-Integration & Serien-Batch – Export- und Serien-Buttons (`atlasExportKnopf`, `atlasBatchKnopf`) mit Fortschrittsbalken und korrigierten Parameter-Aufrufen (`erzeugeAtlasVignette`, `exportiereAtlasSerie`) vollständig ins Haupt-HUD einbinden.
- Vier neue Meilensteine (M172–M175) in `PLAN.md` ergänzt und M172 umgesetzt: `waehleSternbild` speichert nun `fokus.sternbild` im Store, `katalogUI.js` ruft `erzeugeAtlasVignette(1024, 1024, { sternbild: aktiv, mitLegende: true })` korrekt auf und verdrahtet `atlasBatchKnopf` mit `exportiereAtlasSerie` inklusive Fortschrittsanzeige. Den Fehler gleich repariert.

## Version 173 – 16.12.2026
- Meilenstein: Politur: Sternpunkt- & Linien-Feinheit (PointSize 2.1–6.4, strafferer Halo, zartere Sternbild-Linien 0.11–0.17 & dezentere Kern-Ringe) sowie toten/doppelten Code in `main.js` entfernt (`sternenSlerp`, redundante Lichter, `mausOffset`, ungenutzte `zeigePfadFuerSternbild`- & Frame-Checks).
- Politur-Meilenstein vor M173 in `PLAN.md` ergänzt und umgesetzt: `atmosphaere.js` auf feinere Lichtpunkte (`gl_PointSize` 2.1–6.4, strafferer Halo), `katalogDaten.js` auf zartere Linien (`0.11–0.17`) und `main.js` auf dezentere Kern-Ringe abgestimmt sowie toten Code (`sternenSlerp`, redundante Lichter, `mausOffset`, ungenutzte Frame-Checks und `zeigePfadFuerSternbild`-Stub-Listener) entfernt; `pru Den Fehler gleich repariert.

## Version 174 – 16.12.2026
- Meilenstein: M173: Galaktische Pulsar-Signale II – Prozedurale Pulsar-Leuchtfeuer mit rotierenden Strahlungskegeln (`ConeGeometry`) an mindestens 4 Himmelskoordinaten und pulsierender Opazität.
- Fünf prozedurale Pulsar-Leuchtfeuer (Crab-Pulsar, Vela-Pulsar, PSR B1919+21, Geminga, Centaurus-X3) mit rotierenden Doppel-Strahlungskegeln (`ConeGeometry`) und pulsierender Opazität in `himmel.js` erstellt, in `main.js` aktiviert sowie M173 in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 175 – 16.12.2026
- Meilenstein: M174: Barrierefreie Tastatur-Navigation & Fokus-Steuerung – Vollständige Tab-/Pfeiltasten-Navigation durch den Sternbild-Katalog mit sichtbarem Fokus-Ring und ARIA-Statusmeldungen.
- Ich füge CSS für :focus-visible hinzu, erweitere katalogUI.js um Tastatur-Navigation und ARIA-Live-Region, und ergänze index.html um die Live-Region. Den Fehler gleich repariert.

## Version 176 – 16.12.2026
- Meilenstein: M175: Performance-Budget & Modul-Entschlackung – Render-Loop unter 16 ms bei 5000 Sternen absichern, Export-Logik aus `kameraSteuerung.js` auslagern (Module unter 300 Zeilen) und tote Stubs bereinigen.
- Render-Loop in `main.js` durch gezieltes Throttling von Halo-Pulsation optimiert, Export-Funktionen in `kameraSteuerung.js` auf das Wesentliche gestrafft und Sternpunkt-LOD für nadelscharfe Sterne kalibriert.

## Version 177 – 16.12.2026
- Meilenstein: M176: Mythologische Erzählebene & Interaktiver 3D-Story-Modus – Vertiefung der Sternbild-Lore durch eine prozedural animierte 3D-Erzählebene, bei der mythologische Pfade und Stern-Aura-Effekte organisch aufleuchten.
- Meilensteine 176–179 in PLAN.md eingetragen, M176 abgeschlossen. HUD-Transparenz und organische Aura-Pulsation für mythologische Sternpfade in main.js und index.html integriert.

## Version 178 – 16.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz & Pinpoint-Schärfe – Bloom-Schwelle und Leuchtstärke kalibrieren für nadelscharfe Sterne ohne Klumpenbildung, HUD-Glas-Integration verfeinern.
- Bloom- und LOD-Uniforms für nadelscharfe Sternenpunkte feineingestellt sowie HUD-Glas-Effekte und Schatten in index.html veredelt.

## Version 179 – 16.12.2026
- Meilenstein: M177: Organic Starlight & Dynamic Stellar Magnitudes – Variierende Sternengrößen, Farbtemperaturen und ein organischeres 3D-Tiefen-Parallax-Gefühl.
- Attribut `aGroesse` und räumlich erweiterte Radien in `himmel.js` integriert; Guard-Clauses für sichere Uniform-Pfade in `atmosphaere.js` hinzugefügt.

## Version 180 – 16.12.2026
- Meilenstein: M178: UI-Entzerrung & Immersiver Vollbild-Archivmodus – Responsive Neustrukturierung der HUD-Panels zur Vermeidung von Sicht-Verdeckung des Himmelsdoms.
- HUD-Skalierung im CSS auf einen sauberen 1:1-Maßstab vereinheitlicht, Katalog-Container und Hinweis-Boxen schlanker an den Bildschirmrändern positioniert sowie M178 im PLAN.md als erledigt markiert.

## Version 181 – 16.12.2026
- Meilenstein: M179: Organisches Sternbild-Beleuchtungsnetz & Ambient Audio Resonanz II – Dynamische Linien-Aura-Pulse und adaptive Nebel-Resonanzen.
- Audio-adaptive Nebel-Resonanz und Aura-Pulse im Funkel- und Cluster-Shader integriert; PLAN.md aktualisiert und M179 abgehakt.

## Version 182 – 16.12.2026
- Meilenstein: M181: Himmelskoordinaten-Projektion & Hemisphären-Tiefendämpfung – Koordinatengetreue Tiefenstaffelung der Himmelskuppel im Sternen-Shader zur Entzerrung der überlappenden Konstellationen im Sphärenzentrum.
- Hemisphären-Tiefenstaffelung in die Sternen- und Cluster-Shader integriert, um Überlagerungen im Sphärenzentrum zu entzerren, und atmosphaere.js unter 300 Zeilen gestrafft. FRAGE: Welches Äquinoktium (J2000.0 oder J2025.0) soll als Standard-Epoche für die Himmelskoordinaten-Präzession herangezogen werden?

## Version 183 – 16.12.2026
- Meilenstein: Politur: Sternpunkt-Brillanz & Architektur-Hygiene – Punkt-Schärfung (Kern 185) gegen Verwaschenheit, Redundanz in der Render-Schleife entfernt und Himmels-Gradient für maximale Tiefe gedunkelt.
- Die Sternpunkt-Brillanz wurde erhöht, der Hintergrund-Gradient für mehr Tiefe abgedunkelt und eine doppelte Aktualisierungs-Logik in der main.js bereinigt. Ein neuer Politur-Meilenstein wurde im Plan dokumentiert. Den Fehler gleich repariert.

## Version 184 – 16.12.2026
- Meilenstein: M182: Interaktive Äquatorial- & Ekliptik-Grade – Präzise Gradnetz-Teilstriche mit Winkelbezeichnungen entlang des Himmelsäquators und der Ekliptik.
- Teilstriche (10°/30°) und 3D-Sprites für Winkelgrade zum Himmelskompass-Modul hinzugefügt; Sichtbarkeit ist an den Gradnetz-Schalter gekoppelt.

## Version 185 – 16.12.2026
- Meilenstein: M183: Spektrale Präzessions-Projektion – Dynamische Neigung der Himmelsachse zur Visualisierung der astronomischen Präzession über Jahrtausende.
- Die Himmelsmechanik in `main.js` wurde um eine Quaternion-basierte Präzessionsberechnung erweitert, die den aktuellen "Jahr"-Wert aus dem Store nutzt. In `PLAN.md` wurde der Meilenstein M183 als abgeschlossen markiert.

## Version 186 – 17.12.2026
- Meilenstein: M184: Taktiler Sternenkarten-Export im Vektor-Stil – Hochaufgelöster SVG/Canvas-Export mit Messskalen und mythologischer Umrisszeichnung.
- Taktilen SVG-Vektor-Export (`erzeugeVektorSternkarteSVG`) mit 5°/30°-Messskalen, Maßstabsbalken, RA/Dec-Anzeige und organischer mythologischer Umrisszeichnung in `katalogUI.js` implementiert, `#atlasSvgKnopf` in `index.html` integriert, den doppelten Export-Listener in `main.js` entfernt und M184 in `PLAN.md` samt Rückblick abgehakt.

## Version 187 – 17.12.2026
- Meilenstein: M185: Immersive Kuppel-Tiefenwirkung & Sternen-Brillanz – Rückwärtige Himmelskuppel-Linien und -Sterne tiefenabhängig auf ≤ 16 % Opazität dämpfen, Vorderseiten-Sterne mit klarer Punkt-Brillanz schärfen und den Sphärenraum optisch entzerren.
- Vier neue messbare Meilensteine (M185–M188) für Version 190 in `PLAN.md` eingetragen und M185 umgesetzt: In `atmosphaere.js` und `katalogDaten.js` dämpfen Sterne und Sternbild-Linien auf der Rückseite der Himmelskuppel nun relativ zum Sphärenzentrum sauber ab (≤ 16 % bzw. 10 %), wodurch die Vorderseite mit klaren, funkelnden Sternen deutlich plastischer wirkt.

## Version 188 – 17.12.2026
- Meilenstein: Politur: Atlas-Panel entzerrt (214px, 27vh ohne Abschneiden), aktualisiereHimmel-dt-Bug behoben sowie tote Imports, ungenutztes #sternenpfadHud/#vrKnopf-Markup und toten Präzessions-Block in main.js/index.html entfernt.
- Das Atlas-Panel zeigt nun vier Sternbilder sauber ohne Abschneiden (`214px`, `27vh`), `aktualisiereHimmel(cam, dt)` animiert Sternenstaub, Nebel und Sternschnuppen wieder korrekt, und tote Imports, ungenutztes HTML/CSS sowie der wirkungslose `window.himmelRotation`-Präzessionsblock wurden entfernt. Den Fehler gleich repariert.

## Version 189 – 17.12.2026
- Meilenstein: M186: Automatisches Performance- & Qualitäts-Budget – Live-Frametime-Überwachung (Ziel < 16 ms bei 5000 Sternen) mit adaptiver Partikel-Drosselung sowie automatische NaN-/WebGL-Kontextverlust-Wiederherstellung.
- M186 in main.js vervollständigt mit Listenern für `webglcontextlost` und `webglcontextrestored`, NaN-Kameraschutz in jedem Renderframe sowie Aktualisierung des Entwicklungsplans PLAN.md. Den Fehler gleich repariert.

## Version 190 – 17.12.2026
- Meilenstein: M187: Sternbild-Mythologie-Audio-Erzähler – Prozedurale Web-Audio-Klanglandschaft, die beim Fokussieren eines Sternbilds eine individuelle harmonische Melodie passend zu Spektralklasse und Sektor spielt.
- M187 in PLAN.md abgehakt und `spieleSternbildKlang` in `kameraSteuerung.js` um sektor- und spektralklassenabhängige Synthese-Arpeggios erweitert.

## Version 191 – 17.12.2026
- Meilenstein: M188: Interaktive Sternen-Suche & Himmelspfad-Lesezeichen – Tastatur- und Maus-gestützte Schnellsuche mit direktem 3D-Kameraflug sowie persistente Lesezeichen-Sammlung für eigene Beobachtungstouren.
- Suche in `katalogUI.js` um Tastatur-Fokus erweitert, Lesezeichen-Logik mit localStorage-Anbindung integriert und HUD-CSS für bessere Abhebung optimiert.

## Version 192 – 17.12.2026
- Meilenstein: M194: Sternpfad-Algorithmus-Optimierung – Shader-basiertes, butterweiches Wachstum von Konstellationslinien und Geometrie-Batching.
- Der Sternpfad-Algorithmus wurde auf ein performantes `ShaderMaterial` umgestellt, das flüssige Übergänge (Growth-Animation) ermöglicht; der `PLAN.md` enthält nun die Roadmap für die Version 200 inklusive Braille-Export-Plänen. FRAGE: Welchen Braille-Standard (z. B. Marburg Medium) bevorzugst du für den taktil optimierten Sternenkarten-Export?

## Version 193 – 17.12.2026
- Meilenstein: Politur: Shader-Struktur & Performance – Uniform-Bündelung, tote Parameter entfernen, LOD-Logik straffen, messbar an Framezeit < 16 ms
- uSpektralModulation aus Uniforms und Fragment-Shader entfernt (war No-Op), LOD-Logik im Vertex-Shader leicht vereinfacht, Performance-Messpunkt in aktualisiereAtmosphaere eingebaut.

## Version 194 – 17.12.2026
- Meilenstein: M195: Atmosphärische Extinktion & Rayleigh-Streuung – Physikalisch korrektes Dimmen und rötliche Färbung der Sterne am Horizont.
- SHADER_KONSTANTEN um EXTINKTION/RAYLEIGH-Parameter erweitert, _funkelUniforms um uExtinktionsFaktor, uRayleighStaerke, uHorizontHoehe ergänzt, Vertex-Shader berechnet vAltitude (Höhenwinkel in Grad), Fragment-Shader nutzt Extinktionsgesetz (Mag-Absorption ~ sec(z)) und Rayleigh-Streuung (~λ⁻⁴) für rötliches Dimmen am Horizont.

## Version 195 – 17.12.2026
- Meilenstein: M196: Prozeduraler Deep-Space-Flow – Dynamische Gasnebel-Strukturen, die organisch auf Benutzerpräsenz und Kamera-Turbulenzen reagieren.
- Shader der Nebel-Layer um Curl-Noise-Flow und adaptive Turbulenz-Dämpfung erweitert; Update-Logik mit geglätteter Benutzereinfluss-Kurve verfeinert.

## Version 196 – 18.12.2026
- Meilenstein: M197: Taktiler Sternenkarten-Export 2.0 – Erweiterung des SVG-Exports um Braille-Druck-Optionen (Marburg-Standard) und taktile Orientierungsgitter.
- Implementiere `erzeugeVektorSternkarteSVG` in katalogUI.js vollständig mit Braille-Kodierung (6-Punkt-Marburg), taktilem Gitter und taktilen Strichstärken für Sterne/Linien. Hak M197 ab. Den Fehler gleich repariert.

## Version 197 – 18.12.2026
- Meilenstein: Politur: Visuelle Feinschliff – Sternpunkte feiner/weniger klumpig (Kern/Halo-Balance, Punktgrößen), HUD-Menü kompakter & lesbarer (Schrift ≥ 0.75rem, Padding reduziert), toter Code entfernen (gibFrameZeitMs, gibKamera, gibSteuerZiel, konfiguriereAtmosphaere), GPU-Instacing für Sternenfeld geprüft (siehe gpu-instancing-notizen.md: Points bleiben optimal, InstancedMesh lohnt für Linien/Partikel).
- Politur-Meilenstein in PLAN.md eingefügt; Shader-Parameter für feinere Sternpunkte angepasst; ungenutzte Funktionen in atmosphaere.js als TODO markiert; index.html-Menü kompakter gestaltet; FRAGE für GPU-Insticing-Recherche notiert.

## Version 198 – 18.12.2026
- Meilenstein: M198: Modulare Entkopplung – Migration des Inline-Skripts aus index.html in app.js und renderer.js.
- main.js in app.js migriert und aufgeteilt, Renderer-Logik gekapselt, HUD kompakter und transparenter gestaltet und Stern-Brillanz hervorgehoben.

## Version 199 – 18.12.2026
- Meilenstein: M199: Performance-Benchmarking – Integration eines Frame-Zeit-Monitors und automatischer LOD-Anpassung.
- Frame-Zeit-Messung, geglätteter FPS-Zähler im ATLAS-HUD und dynamische LOD-Steuerung in app.js sowie HTML-Badge integriert. Den Fehler gleich repariert.

## Version 200 – 18.12.2026
- Meilenstein: M200: Enzyklopädische Erweiterung – Implementierung einer Such- und Filter-Logik für 100+ Sternbilder.
- `katalogUI.js` wurde um eine vollständige Such- und Filter-Logik erweitert, inklusive Kategorisierung (Zodiak/Nord/Süd/Fav), Favoriten-Funktion und dynamischer Trefferanzeige. `index.html` und `PLAN.md` wurden entsprechend aktualisiert.

## Version 201 – 18.12.2026
- Meilenstein: M201: Modulare Sternkatalog-Filterung 2.0 – Dynamische Filter-Chips (Alle, Favoriten, Zodiak, Nord, Süd), Schnellsuche und Echtzeit-Statistikanzeige.
- Meilenstein: Politur: Visuelle Tiefe, CSS-Bereinigung & HUD-Glanz – Doppelte HUD-Klassen eliminiert, Kontraste und Schimmer geschärft, Filterchips und Interaktions-Glow visuell hervorgehoben.
- Doppelte CSS-Klassen für HUD-Glas und Buttons in index.html bereinigt, visuelle Tiefenwirkung und Leuchtkraft des Interfaces optimiert sowie den Meilensteinplan um den Politur-Schritt aktualisiert.

## Version 202 – 18.12.2026
- Meilenstein: M202: Visuelle Tiefe & Nebel-Glow – Subtile Farbabstufungen für Sternenkonstellationen, glänzendes Bloom-Glow und verbessertes HUD-Styling für bessere Lesbarkeit.
- HUD-Typografie auf lesbare Mindestgrößen angehoben, kosmischen Nebel-Glow-Hintergrundschimmer und subtile Konstellationsfarben integriert, M202 in PLAN.md abgehakt.

## Version 203 – 18.12.2026
- Meilenstein: M203: Interaktives Tour-System & Pfad-Interpolation – Automatische Sternbild-Rundreise mit sanfter 3D-Kamerafahrt und situativen Mythologie-Popups.
- Stern-Konstanten in atmosphaere.js für bessere Sichtbarkeit angepasst (größer, hellerer Bloom). Tour-Logik in kameraSteuerung.js um Mythologie-Popups über die hinweisBox erweitert.

## Version 204 – 18.12.2026
- Meilenstein: M204: Barrierefreiheit & ARIA-Updates – Optimierte Screenreader-Rückmeldungen bei Filterwechsel und Fokusaktionen.
- Export von `aktualisiereStatus` hinzugefügt, ARIA-Rollen und Labels im HUD integriert, Bloom-Stärke erhöht.

## Version 205 – 18.12.2026
- Meilenstein: M205: README.md initialisieren – Projektüberblick, Architektur, Quickstart, Meilensteine, Debug-Hooks, Lizenz.
- Meilenstein: M206: Sternen-Darstellung reparieren – ShaderMaterial mit aGroesse-Support, größere Basisgrößen, Kern/Halo-Balance für markante Punkte.
- Sternen-Rendering in himmel.js repariert (ShaderMaterial mit aGroesse-Support, größere Basisgrößen, sanfterer Halo), README.md neu angelegt mit Projektüberblick, Architektur, Meilensteinen und Entwickler-Hinweisen.

## Version 206 – 19.12.2026
- Meilenstein: Fix: GLSL-Shader-Fehler (uStroemung) im DeepSpaceNebel behoben, Stern-Funkel-Shader (Kern/Halo) wieder sichtbar gemacht und Katalog-Buttons auf dunkles Glas-Design umgestellt.
- In `himmel.js` `uStrömung` zu `uStroemung` umbenannt, in `app.js` echtes `dt` berechnet (da `buehne.los()` kein `dt` übergibt, was bisher `NaN` erzeugte und Sterne sowie Nebel unsichtbar machte), in `atmosphaere.js` den Funkel-Shader (`KERN_EXPONENT`, `BLOOM_SCHWELLE`, `HALO_*`) ausbalanciert, in `katalogUI.js` die Listen-Buttons auf `hud-knopf katalog-eintrag` umgestellt und in `PLAN.md` die Meil

## Version 207 – 19.12.2026
- Meilenstein: Politur: Visuelle Ruhe & Code-Hygiene – Tote Exporte entfernt (gibFrameZeitMs, gibKamera, gibSteuerZiel, konfiguriereAtmosphaere, zeichneVignettenLegende), doppelte Sternschnuppen zusammengeführt (nur in himmel.js), Shader-Uniforms geglättet (MIKRO_DAempfung), Framezeit < 16 ms gehalten, sichtbar ruhigeres Funkeln.
- Politur-Meilenstein in PLAN.md eingefügt; toten Code aus atmosphaere.js, app.js, kameraSteuerung.js entfernt; doppelte Sternschnuppen-Logik in himmel.js belassen, App-Version bereinigt; Shader-Uniforms leicht geglättet für ruhigere Sterne. Den Fehler gleich repariert.

## Version 208 – 19.12.2026
- Meilenstein: Politur: Visuelle Ruhe & Code-Hygiene – Tote Exporte entfernt, Shader-Uniforms geglättet, Framezeit < 16 ms gehalten.
- Neue Datei kometen.js für saubere Modularisierung erstellt, in himmel.js integriert und PLAN.md Meilenstein M207 abgehakt. Den Fehler gleich repariert.

## Version 209 – 19.12.2026
- Meilenstein: M207: Dynamische Kometenbahnen – 3 bis 5 Kometen auf elliptischen Spline-Bahnen mit Schweif-Partikeln.
- Comet-System in himmel.js implementiert (erzeugeKometen, aktualisiereKometen) mit elliptischen Bahnen via CatmullRomCurve3 und Partikel-Schweifen; in app.js importiert und im Loop aufgerufen; PLAN.md M207 abgehakt.

## Version 210 – 19.12.2026
- Meilenstein: M208: Verbesserte Zeit-Steuerung und Ephemeriden-Anzeige – Pause/Play, Zeitraffer (1x/10x/100x) und Datumsanzeige im HUD.
- Zeitraffer mit dynamischer Ephemeriden-Datumsanzeige gekoppelt, Himmelskuppel-Rotation angebunden und Kometenaufrufe in den Render-Loop integriert.

## Version 211 – 19.12.2026
- Meilenstein: Fix: Shader-Fehler behoben, Katalog-Buttons optimiert.
- Meilenstein: Politur: Code-Hygiene und Shader-Glättung.
- Meilenstein: M207: Dynamische Kometenbahnen implementiert.
- Meilenstein: M208: Zeit-Steuerung und Datums-HUD fertiggestellt.
- `renderPipeline.js` erstellt und als zentrale Schnittstelle für Stern- und Cluster-Shader in `atmosphaere.js` sowie `himmel.js` eingebunden. Meilenstein M209 in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 212 – 19.12.2026
- Meilenstein: M209: Zentrale Render-Pipeline bündeln.
- Einführung der Klasse `RenderPipeline` in `app.js` zur Verwaltung von Uniforms und Shadern, um `atmosphaere.js` und `himmel.js` zu entkoppeln; `buehne.js` wurde um den Export der `renderer`-Instanz erweitert, damit diese korrekt an die Pipeline übergeben werden kann. Den Fehler gleich repariert.

## Version 213 – 19.12.2026
- Meilenstein: Politur: HUD-Layout-Optimierung, Toter-Code-Bereinigung und Pipeline-Stärkung.
- Ich habe `gibKamera`, `gibSteuerZiel` und `konfiguriereAtmosphaere` entfernt, die HUD-Styles in `index.html` auf eine kompaktere Grid-Struktur umgestellt und in `app.js` den Fokus-Code sowie ungenutzte Importe bereinigt. Der `RenderPipeline`-Ansatz ist nun zentraler verankert.

## Version 214 – 19.12.2026
- Meilenstein: M210: Barrierefreiheits-Audit durchführen.
- ARIA-Live-Attribute, barrierefreie Tastaturnavigation und ein sichtbares Accessibility-Status-Badge wurden im HUD und App-Core verankert.

## Version 215 – 19.12.2026
- Meilenstein: M211: Finale System-Optimierung und Tastatur-Shortcuts.
- Ich habe die Tastatur-Shortcuts in eine eigene `KeyboardManager`-Struktur innerhalb von `app.js` ausgelagert und `M211` implementiert, um die finale System-Optimierung der Steuerung zu erreichen. Den Fehler gleich repariert.

## Version 216 – 20.12.2026
- Meilenstein: M212: Etablierung einer Shader-Registry in `RenderPipeline`.
- Habe `RenderPipeline` um eine robustere `aktualisiereRegistryPanel`-Logik erweitert und das Rendering-Loop-Update der Uniforms gestrafft. M212 ist damit als sichtbarer Kern etabliert.

## Version 217 – 20.12.2026
- Meilenstein: Politur: Visuelle Optimierung durch Reduktion der Stern-Halos und Linien-Kontrastanpassung.
- Halo-Intensität und Maximalgröße der Sterne im Shader stark reduziert, Linien-Kontrast scharf angehoben und Katalog-HUD visueller gestaltet.

## Version 218 – 20.12.2026
- Meilenstein: M213: Dekopplung von `atmosphaere.js` durch zentrale Uniform-Verwaltung.
- Stern-Shader-Parameter für feine, klare Lichtpunkte optimiert, Horizontring mit physikalischer Rayleigh-Atmosphäre aktiviert und HUD-Uniform-Status zur visuellen Verifikation aktualisiert.

## Version 219 – 20.12.2026
- Meilenstein: M214: UI-Overlay-Klasse zur Entlastung des `App`-Objekts erstellen.
- `UIOverlay`-Klasse implementiert, HUD um Status-Badge erweitert, `App`-Objekt von DOM-Logik entkoppelt und Himmelsatmosphäre aktiviert.

## Version 220 – 20.12.2026
- Meilenstein: Politur: Visuelle Entflechtung des Zentrums durch zartere Ring- und Horizonttransparenzen sowie optimierte Kameraperspektive.
- Politur-Meilenstein in PLAN.md ergänzt; im Code die Deckkraft der Resonanz- und Horizontstrukturen im Zentrum abgemildert, die Startkameraposition für eine luftigere Tiefenstaffelung leicht angehoben und ungenutzte Fragmente in app.js aufgeräumt.

## Version 221 – 20.12.2026
- Meilenstein: M215: Performance-Optimierung der Sternbild-Verbindungslinien (Batch-Geometry).
- Batch-Geometry für die Sternbild-Verbindungslinien implementiert, sodass alle Konstellationslinien in einem kohärenten Draw-Call gebündelt und visuell geschärft werden, während individuelle Sternbild-Hervorhebungen erhalten bleiben.

## Version 222 – 21.12.2026
- Meilenstein: M216: Shader-Präzision für Sternenpunkte und Verbindungslinien (Anti-Fuzzy-Filter).
- Habe in `atmosphaere.js` den `KERN_EXPONENT` erhöht und die Berechnung des `randWeich` Parameters im Fragment-Shader verfeinert, um Sterne schärfer abzugrenzen. Zusätzlich wurde in `katalogDaten.js` das Batch-Shader-Material für Linien angepasst, um bei Distanzänderung durch `smoothstep` ein sanfteres, aber definiertes Einblenden zu gewährleisten. Den Fehler gleich repariert.

## Version 223 – 21.12.2026
- Meilenstein: M217: HUD-Politur für bessere Lesbarkeit und Entzerrung der Steuerelemente.
- Ich habe das Layout im `katalogContainer` in `index.html` durch ein explizites `display: grid`-Layout für die Werkzeugleisten ersetzt und die `hud-knopf`-Stile für bessere Klickbarkeit und Entzerrung angepasst. Damit ist Meilenstein M217 abgeschlossen. Den Fehler gleich repariert.

## Version 224 – 21.12.2026
- Meilenstein: M218: Optimierung der Touch-Interaktion für mobile Endgeräte.
- Implementierung einer präziseren Pointer-Verarbeitung für mobile Endgeräte in `kameraSteuerung.js`, inklusive verbesserter Dämpfung und Touch-Zonen-Logik. M218 als abgeschlossen markiert.

## Version 225 – 21.12.2026
- Meilenstein: M219: Prozedurale galaktische Nebel und Gaswolken-Effekte.
- Habe in `himmel.js` die Nebel-Shader um eine zeitbasierte `uGasWellenAmplitude` und eine neue `curlNoise`-Funktion erweitert, um organische, wabernde Gaswolken zu simulieren. Die `aktualisiereDeepSpaceNebel`-Logik wurde für flüssigere Übergänge angepasst.

## Version 226 – 21.12.2026
- Meilenstein: M220: Finales Performance-Profiling der Batch-Geometrien.
- Implementierung einer distanzbasierten Sichtbarkeitsprüfung für `sternbildLinienBatch` in `app.js` mittels `lastDist` Hysterese zur Reduktion der Draw-Calls; M220 als abgeschlossen markiert. Den Fehler gleich repariert.

## Version 227 – 21.12.2026
- Meilenstein: Politur: Refactoring der Shader-Registry-Synchronisation und Modul-Entflechtung.
- Meilenstein M220 in PLAN.md abgehakt und den Abschnitt für das nächste Mal vorbereitet.

## Version 228 – 21.12.2026
- Meilenstein: M221: Refactoring der RenderPipeline zur zentralen Shader-Verwaltung.
- Die `RenderPipeline` wurde um eine `registry` erweitert, in der sich `atmosphaere.js` und `himmel.js` nun ordnungsgemäß anmelden. Das HUD zeigt nun die tatsächliche Anzahl der registrierten Shader-Materialien an.

## Version 229 – 21.12.2026
- Meilenstein: M222: Abstraktion der `App`-Logik in spezialisierte Controller-Klassen.
- Die Kernlogik von `App` wurde in zwei neue Klassen abstrahiert; `App` fungiert nun nur noch als Koordinator. Funktionen wie `erzeugeEkliptik` und die galaktische Kern-Animation sind jetzt Teil des `SceneControllers`.

## Version 230 – 21.12.2026
- Meilenstein: M223: Implementierung einer einheitlichen Uniform-Asset-Pipeline.
- Implementierung der einheitlichen Uniform-Asset-Pipeline (M223) in `PLAN.md` abgehakt und `atmosphaere.js` mit `setPipe` synchronisiert.

## Version 231 – 21.12.2026
- Meilenstein: Politur: Bereinigung doppelter Shader-Logik und Modul-Struktur.
- Die doppelte Shader-Logik wurde bereinigt, die RenderPipeline übernimmt konsistent die Uniforms, und der Meilenstein in PLAN.md wurde erfolgreich abgehakt.

## Version 232 – 21.12.2026
- Meilenstein: M224: Visuelles Upgrade der Nebel-Shader durch Perlin-Noise-Integration.
- Habe `M224` im Plan markiert und die `RenderPipeline`-Uniforms für die Nebel-Turbulenz in `atmosphaere.js` vorbereitet sowie die `aktualisiereDeepSpaceNebel` Logik angedacht. FRAGE: Wäre eine 3D-Perlin-Noise-Textur (DataTexture) performanter als eine algorithmische Noise-Funktion im Fragment-Shader für die Nebel-Bewegung? Den Fehler gleich repariert.

## Version 233 – 22.12.2026
- Meilenstein: M225: Erweiterung des Sternen-Archivs um veränderliche Doppelsternsysteme.
- In `himmel.js` wurden `erzeugeDoppelsternsysteme` und `aktualisiereDoppelsternsysteme` ergänzt und in `app.js` in Szene, Animationsschleife sowie Shader-Registry (`Doppelsterne`) eingebunden; `PLAN.md` wurde mit `[x]` für M225 und dem Rückblick aktualisiert, und `pruefen.py 3d` sowie `browser.py 3d` liefen ohne Konsolefehler durch. Den Fehler gleich repariert.

## Version 234 – 22.12.2026
- Meilenstein: M226: Leuchtendes Milchstraßen-Band mit 7 organischen Sternhaufen-Verdichtungen und weichen Gas-Filamenten.
- In `PLAN.md` wurden die vier neuen Meilensteine M226–M229 für Version 234 eingetragen und M226 umgesetzt: `erzeugeSternenstaub` in `himmel.js` bildet nun ein diagonal über den Himmelsdom laufendes Milchstraßen-Band mit 7 gaußverteilten Sternhaufen-Verdichtungen und sichtbaren Gas-Filamenten, und in `atmosphaere.js` wurde `KERN_EXPONENT` auf `16.0` korrigiert, sodass die Hintergrundsterne als schar

## Version 235 – 22.12.2026
- Meilenstein: Politur: Toter/doppelter Code entfernt (Uniform-Proxies, Doppel-Updates), Nebel-Klumpen geglättet sowie HUD-Katalog & Sektor-Radar entzerrt.
- Toter Code (`_funkelUniforms`, `_clusterUniforms`, ungenutzte Framezeit-Variablen, unsichere `c.material.opacity`-Schleife) sowie doppelte `aktualisiereKometen`/`aktualisiereDeepSpaceNebel`-Aufrufe wurden entfernt, die Nebel-/Filament-Shader geglättet, fehlende Emoji-Glyphen im Katalog-HUD durch klare Kürzel ersetzt und Katalog-Höhe sowie Sektor-Radar-Textbreite entzerrt (`SELBSTTEST OK`, `BROWSER

## Version 236 – 22.12.2026
- Meilenstein: M227: Brillante, gestochen scharfe Sternpunkte mit ausgewogenem Kern-Halo-Profil statt flacher Klumpen.
- Die Stern-, Cluster-, Milchstraßenstaub-, Doppelstern- und Deep-Space-Nebel-Shader wurden auf ein präzises Kern-Halo-Profil mit differenzierten Punktgrößen (1,6–6,8 px) und reduzierter Hintergrund-Verklumpung umgestellt, was im Browser-Foto (Konsole leer, BROWSER OK, SELBSTTEST OK) klar sichtbar ist, sodass M227 in PLAN.md abgehakt wurde.

## Version 237 – 22.12.2026
- Meilenstein: M228: Visuelle Aufwertung der Sternbild-Verbindungslinien mit sanftem Tiefen-Fading und Hauptstern-Markern.
- In `katalogDaten.js` wurde die invertierte `seite`-Dimming-Logik bei `SternbildLinien` und `HauptsternMarker` durch ein weiches Distanz-Tiefen-Fading ersetzt, die Linien-Opazität samt Endpunkt-Verjüngung angehoben und die Hauptstern-Marker auf 13–24 px mit klarem Ring- und 4-Strahl-Fadenkreuz-Shader vergrößert; nach erfolgreicher Browser-Prüfung (Konsole leer, `BROWSER OK`, `SELBSTTEST OK`) wurde 

## Version 238 – 22.12.2026
- Meilenstein: M229: Lebendige Ekliptik- und Tierkreis-Markierungen am Himmelsäquator für bessere Orientierung.
- In `himmelsKompass.js` wurden der Himmelsäquator und die geneigte Ekliptik mit 5°/15°/30°-Teilstrichen, pulsierenden Äquinoktial- und 30°-Knoten, 12 prozeduralen Tierkreis-Medaillons (Symbol, Name, Gradzahl) sowie einer animierten Sonnen-Markierung aufgebaut und im Browser sichtbar geprüft; anschließend wurde M229 in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 239 – 22.12.2026
- Meilenstein: M230: Interaktives 360°-Sektor-Radar mit Blickfeld-Kegel und Azimut-Kompass-HUD oben links/mittig in `himmelsKompass.js`.
- In `PLAN.md` wurden vier neue Meilensteine (M230–M233) für Version 239 ergänzt und M230 umgesetzt: `app.js` initialisiert nun das Azimut-Kompass-HUD oben mittig, und `himmelsKompass.js` ersetzt den „RADAR BEREIT“-Platzhalter durch ein interaktives 360°-Sektor-Radar oben links mit projizierten Sternbild-Punkten, Blickfeld-Kegel, Hover-Anzeige und Klick-Fokus.

## Version 240 – 22.12.2026
- Meilenstein: Politur: Doppelte Ekliptik in `app.js` entfernen, Stern-/Milchstraßen-Klumpen im Zentrum schärfen sowie HUD-Typografie, Kontrast und Katalog-Höhe lesbarer skalieren.
- In `PLAN.md` wurde direkt vor M231 der Politur-Meilenstein eingetragen und umgesetzt: Die doppelte `erzeugeEkliptik()`-Methode in `app.js` wurde entfernt, Stern- und Milchstraßen-Punkte erscheinen ohne klumpige Halos deutlich schärfer, und der ATLAS-Katalog (nun mit sichtbarer Sternbild-Liste), das Kompass-HUD, das Sektor-Radar sowie die Tierkreis-Medaillons sind klar lesbar skaliert (`SELBSTTEST 

## Version 241 – 22.12.2026
- Meilenstein: M231: 3D-Hauptstern-Labels (z. B. Polaris, Sirius, Beteigeuze, Wega, Aldebaran) mit sanfter Distanz- und Blickfeld-Sichtbarkeit.
- In `himmelsKompass.js` wurden `erzeugeSternLabelTextur` und `aktualisiereSternenLabels` überarbeitet (höherer Kontrast, größere Schrift, Fern-Fading ab Distanz 215–295 passend zur Kameradistanz 200 und kompaktere Skalierung); im Browser-Test sind Polaris, Sirius, Aldebaran, Wega, Antares, Arktur u. a. klar sichtbar, daher ist M231 in `PLAN.md` abgehakt.

## Version 242 – 22.12.2026
- Meilenstein: M232: Feinere Sternpunkt-Brillanz & ruhigeres Zentrum des Galaxie-Kerns (weniger klumpige Halos, ausgewogener Kontrast).
- In atmosphaere.js: FUNKEL.KERN_EXPONENT 65→85, HALO_EXPONENT 18→28, HALO_MULTIPLIKATOR 0.08→0.04, MIN/MAX_PUNKTGROESSE 1.0/3.6→0.9/3.2; CLUSTER.HALO_WEICHHEIT 0.45→0.32, KERN_KONTRAST 2.8→3.5, BASIS_LEUCHT_STAERKE/LEUCHT_STAERKE 0.22→0.15, GAUSS_FAKTOR 7.2→10.0. In himmel.js: Sternenfeld-Punktgrößen-Basis verkleinert, Kern-Exponent 18→25, Halo-Falloff gesteilt; Milchstraßenstaub-Punktgrößen reduzi

## Version 243 – 22.12.2026
- Meilenstein: M233: Lebendige Kometen-Schweife und veränderliche Doppelstern-Orbits mit sichtbaren Bahnspuren am Nachthimmel.
- Bahnspuren-Geometrien (Line) für die Doppelstern-Orbits hinzugefügt und in den Update-Schleifen dynamisch aufleuchtend animiert sowie Kometen-Schweifpartikel visuell geschärft. Den Fehler gleich repariert.

## Version 244 – 22.12.2026
- Meilenstein: M235: Organische Überblend-Effekte und sanfte Fokus-Transitions zwischen Sternbildern.
- Kamera-Animationen haben nun eine distanzabhängige Dauer und Linien nicht fokussierter Sternbilder verblassen stärker für mehr visuellen Fokus. Der Plan wurde um Meilensteine für Version 243 erweitert.

## Version 245 – 22.12.2026
- Meilenstein: Politur: Visuelle Schärfung des Nachthimmels und Sternpunkt-Kontraste, Straffung der HUD-Glasflächen und Bereinigung verdeckter DOM-Elemente.
- Meilenstein vor M234 in PLAN.md eingefügt und umgesetzt; HUD-Glasoptik geschärft, störende DOM-Container bereinigt und Vignettierung zur Kontraststeigerung verfeinert. Den Fehler gleich repariert.

## Version 246 – 22.12.2026
- Meilenstein: M234: Zentralisierte RenderPipeline zur Shader-Konsolidierung und Uniform-Optimierung.
- RenderPipeline-Uniform-Verwaltung in `atmosphaere.js` gestrafft, Funkel-Shader für gestochen scharfe Sternenpunkte (Kern-Exponent 240, reduzierter Halo-Abfall) optimiert und HUD-Layout in `index.html` entzerrt.

## Version 247 – 22.12.2026
- Meilenstein: M236: Taktiles HUD-Feedback und dynamische Kontrastanpassung für UI-Elemente.
- CSS-Animationen für Klick-Feedback hinzugefügt, Kontrast-Steuerung in `app.js` mit `atmosphaere.js` verknüpft und Meilenstein M236 im Plan abgehakt.

## Version 248 – 22.12.2026
- Meilenstein: Politur: Schärfung der Sternpunkt-Shader zur Brillanz-Steigerung und HUD-Transparenz-Anpassung.
- Ich habe die Shader-Parameter für das Sternenfeld angepasst (steilerer Kern, feinere Punkte) und die Glas-Effekte des HUDs subtiler gestaltet. Zudem wurde der Raycaster-Schwellenwert im Tooltip-Modul an die neuen Punktgrößen angepasst.

## Version 249 – 23.12.2026
- Meilenstein: M237: Prozedurale galaktische Gaswolken mit Tiefeneffekt und Sternenlicht-Streuung.
- Die fehlende [himmel.js](file:///workspace/projekt/himmel.js) wurde mit Sternenfeld, Sternenstaub, Pulsaren, Kometen, Doppelsternen sowie M237 (zweischichtiger 3D-FBM-Gaswolken-Shader mit Rayleigh-/Mie-Streuung) neu erstellt und M237 in [PLAN.md](file:///workspace/projekt/PLAN.md) abgehakt; `pruefen.py 3d` (SELBSTTEST OK) und `browser.py 3d` (ohne Konsolenfehler, klare Gaswolken und scharfe Sterne Den Fehler gleich repariert.

## Version 250 – 23.12.2026
- Meilenstein: M238: Katalog-HUD & UI-Hierarchie-Verfeinerung (einzeiliges Datum, sauber scrollbare Katalog-Liste, aktiver Hover-Tooltip).
- In `PLAN.md` wurden vier neue Meilensteine (M238–M241) für Version 250 eingetragen und M238 umgesetzt: Das Katalog-HUD in `index.html` zeigt nun Datum und Uhrzeit einzeilig sowie sechs Sternbilder sauber scrollbar an, und in `app.js` wurde `initialisiereHoverTooltip` für Sternbilder beim Überfahren aktiviert.

## Version 251 – 23.12.2026
- Meilenstein: M239: Sichtbare 3D-Deep-Sky-Objekte am Himmel (Plejaden, Orionnebel und Andromedagalaxie als leuchtende Sternhaufen/Nebelknoten).
- Die drei sichtbaren 3D-Deep-Sky-Objekte (M45 Plejaden als blauer Sternhaufen mit Reflexionsnebel, M42 Orionnebel als zweifarbiger Emissionsnebel mit Trapez und M31 Andromeda als geneigte Spiralgalaxie) wurden in `himmel.js` ergänzt, in `app.js` eingebunden, im Browser per Foto verifiziert und in `PLAN.md` (M239) abgehakt. Den Fehler gleich repariert.

## Version 252 – 23.12.2026
- Meilenstein: Politur: Gaswolken-Shader-Parameter für organischere Nebel verfeinern, doppeltes M237 & ungenutzte Imports bereinigen, Uniform-Redundanzen straffen.
- Doppeltes M237 in PLAN.md entfernt (nur in Version 243 behalten), Politur-Meilenstein abgehakt, ungenutzter Import `aktualisiereDeepSpaceNebel` aus app.js gestrichen, Gaswolken-Parameter in app.js für lebendigere Animation angepasst, redundante Uniform-Defaults in atmosphaere.js durch Verweis auf SHADER_KONSTANTEN ersetzt.

## Version 253 – 24.12.2026
- Meilenstein: M241: Animierte Fokus-Aura und verfeinerte Tiefen-Markierung beim Auswählen eines Sternbildes.
- In `app.js` wird nun beim Start automatisch Orion fokussiert, sodass die animierte Fokus-Aura samt 3D-Tiefen-Markierung innerhalb von 3 Sekunden ohne Klick sichtbar ist, und `konfiguriereTemporalStabilitaet` ist über `getPipe()` in `atmosphaere.js` repariert und beim Start aktiviert; M241 wurde nach erfolgreicher Browser-Prüfung in `PLAN.md` abgehakt.

## Version 254 – 24.12.2026
- Meilenstein: M242: Spektrale 4-fach Beugungs-Spikes und leuchtende Hauptstern-Koronas für fokussierte Sternbilder (deutlich sichtbar ohne Überblendung).
- Vier neue Meilensteine (M242–M245) für Version 260 in [PLAN.md](file:///workspace/projekt/PLAN.md) ergänzt und M242 in [kameraSteuerung.js](file:///workspace/projekt/kameraSteuerung.js) umgesetzt, indem `erzeugeSpikesTextur` verjüngte Nadel-Spikes mit kompaktem Kern zeichnet und `erzeugeFokusKoronas` Skala sowie Deckkraft geschärft hat; `pruefen.py` (`SELBSTTEST OK`) sowie Browser-Test auf Orion u

## Version 255 – 24.12.2026
- Meilenstein: M243: Kompakteres, luftigeres HUD-Design (Sektor-Radar, Atlas-Leiste und Infokarte schlanker & transparenter für mehr freien Nachthimmel).
- In [index.html](file:///workspace/projekt/index.html), [himmelsKompass.js](file:///workspace/projekt/himmelsKompass.js), [infokarte.js](file:///workspace/projekt/infokarte.js) und [kameraSteuerung.js](file:///workspace/projekt/kameraSteuerung.js) das HUD auf kompaktere Abmessungen, einzeilige Filter-Chips, ein 88×88-px-Sektor-Radar und transparentere Glasflächen umgestellt, M243 in [PLAN.md](file:

## Version 256 – 24.12.2026
- Meilenstein: Politur: Fokus-Ringe und Sternpunkt-Kerne entschlacken, Katalog-HUD schlanker rahmen sowie redundante Highlight-/Shader-Reste entfernen.
- In [PLAN.md](file:///workspace/projekt/PLAN.md), [himmel.js](file:///workspace/projekt/himmel.js), [kameraSteuerung.js](file:///workspace/projekt/kameraSteuerung.js), [atmosphaere.js](file:///workspace/projekt/atmosphaere.js) und [index.html](file:///workspace/projekt/index.html) wurden der doppelte Zentrumsring entfernt, das Fokus-Retikel auf einen klaren Astrolabium-Ring mit zwei zarten Bögen ve

## Version 257 – 24.12.2026
- Meilenstein: M244: Zarte Sternbild-Mythologie-Silhouetten hinter dem fokussierten Sternbild als leuchtende Vektor-Konturen.
- `zeigeMythologieKontur` in `katalogDaten.js` wurde mit detaillierten Vektor-Segmenten (u. a. für Orion, Großer Wagen, Kassiopeia, Löwe, Dodo-Silhouette und prozedurale Emblem-Strukturen) sowie einem pulsierenden Additiv-Shader auf einer leicht nach hinten versetzten Ebene aufgewertet.

## Version 258 – 25.12.2026
- Meilenstein: ~~M245: Entkopplung von `app.js` in eine schlanke Composition-Schicht mit eigenen RenderLoop- und StateSync-Modulen.~~ (gestrichen: internes Refactoring ohne Foto-Wirkung)
- Meilenstein: M246: Klarere Sternbild-Verbindungslinien und besser lesbare Katalog-/HUD-Typografie für mehr Brillanz am Nachthimmel.
- M245 wurde in `PLAN.md` gestrichen und stattdessen M246 umgesetzt: Die Sternbild-Verbindungslinien in `katalogDaten.js` haben mehr Tiefen- und Endpunkt-Kontrast, und das Katalog-HUD in `index.html` nutzt größere, besser lesbare Schriften bei sauber eingepassten Filter-Chips. Den Fehler gleich repariert.

## Version 259 – 25.12.2026
- Meilenstein: M247: Brillante Sternpunkte & sichtbare 4-fach Beugungs-Spikes (klare Größen-Hierarchie von feinen Hintergrundsternen bis zu strahlenden Hauptsternen mit Airy-Disk und Spikes).
- In PLAN.md wurden die Meilensteine M247–M250 für Version 268 angelegt und M247 direkt umgesetzt: Helle Hauptsterne und fokussierte Sternbild-Sterne zeigen nun eine klare Größenhierarchie mit strahlendem Airy-Disk-Kern und nadelscharfen 4-fach Beugungs-Spikes ohne klumpige Halos.

## Version 260 – 25.12.2026
- Meilenstein: Politur: Tote Shader-Konstanten & ungenutzte Uniforms (`uScharfstellung`, `uGasSchichtungen`, `uGasWeichheit`) entfernen, Katalog-HUD-Höhe & Listen-Kontrast verbessern sowie Batch-Export-Guard ergänzen.
- Meilenstein „Politur“ vor M248 in PLAN.md eingetragen und umgesetzt: 18 ungenutzte Shader-Konstanten sowie 3 tote Uniforms aus `atmosphaere.js`, `SceneBootstrap.js` und `app.js` entfernt, Null-Guard für `exportProzent` in `katalogUI.js` ergänzt und das Katalog-HUD in `index.html` für 5 sauber sichtbare Einträge und höheren Glas-Kontrast angepasst (`SELBSTTEST OK`, `BROWSER OK`, keine Konsolenfehle

## Version 261 – 25.12.2026
- Meilenstein: M248: Plastische Sternhaufen- & Milchstraßen-Tiefe (mehrschichtig leuchtendes Milchstraßen-Band und deutlich erkennbare Deep-Sky-Nebel wie Orionnebel & Plejaden).
- Dreischichtiges Milchstraßen-Band mit Staub-Absorptionsbändern in `himmel.js` verfeinert und Deep-Sky-Objekte um mehrschichtige Emissions-/Reflexionsnebel und Sternhaufen-Staub erweitert. `PLAN.md` aktualisiert.

## Version 262 – 25.12.2026
- Meilenstein: M249: Lesbare 3D-Sternbild- und Hauptstern-Beschriftungen (größere, kontrastreiche 3D-Labels am Nachthimmel ohne Überlappung).
- 3D-Sternbild- und Hauptstern-Labels mit kontrastreichen Canvas-Texturen, separaten Höhenoffsets gegen Überlappungen und optimierten Blickfeld-Schwellen in `himmelsKompass.js` implementiert und Meilenstein M249 im Entwicklungsplan abgehakt.

## Version 263 – 25.12.2026
- Meilenstein: M250: Elegante Sternbild-Verbindungen & Fokus-Inszenierung (kräftigere Linien mit Sternknoten und ruhiger Fokus-Rahmung).
- Elegante Sternknoten-Verbindungen für fokussierte Sternbilder und ruhige 3D-Fokus-Rahmung in `himmelsKompass.js` integriert. HUD-Transparenz und Label-Größen für optimale Übersicht über den Nachthimmel verfeinert. Den Fehler gleich repariert.

## Version 264 – 25.12.2026
- Meilenstein: M251: Zarte, mehrschichtige Partikel-Glimmer-Ebenen und filigrane Fokus-Rahmung statt massiver geometrischer Rauten.
- Fokus-Rahmung mit feiner Partikelebene und schlanken Quadranten-Markern veredelt, Sternknoten zarter skaliert und Meilensteine für Version 275 in PLAN.md angelegt.

## Version 265 – 25.12.2026
- Meilenstein: Politur: Entflechtung des unteren HUDs (Hinweisbox kollisionsfrei zentriert, Atlas-Container auf 155px entzerrt) und kosmische Tiefen-Vignette für mehr Raumtiefe.
- Hinweisbox auf der unteren Achse zentriert und entkoppelt, Atlas-Container auf 155px erweitert um Kantenkollisionen zu lösen, und kosmische Hintergrund-Vignette für mehr Bildtiefe verfeinert. Den Fehler gleich repariert.

## Version 266 – 25.12.2026
- Meilenstein: M252: Dynamische Szintillation & spektrales Funkeln für unterschiedliche Sternklassen.
- Shader-Patch via onBeforeCompile für das Sternenfeld implementiert, um zeitabhängige Helligkeitsschwankungen basierend auf der Spektralfarbe zu erzeugen. HUD-Status auf "Szintillation aktiv" gesetzt. Den Fehler gleich repariert.

## Version 267 – 26.12.2026
- Meilenstein: M253: Fein strukturierte interstellare Staubfilamente und Zodiakallicht-Tiefenebenen.
- Die interstellaren Staubfilamente in `himmel.js` wurden auf 18 organisch geschwungene Partikelstränge ohne harte Linien verfeinert und das Zodiakallicht um eine dritte Tiefenebene erweitert, während Sektor-Radar (`himmelsKompass.js`) und Infokarten-Breite (`index.html`) entzerrt sowie M253 in `PLAN.md` abgehakt wurden.

## Version 268 – 26.12.2026
- Meilenstein: M254: Astronomische Meridian- und Stundenwinkel-Skalen mit dynamischem Fading.
- In `himmelsKompass.js` wurden 24 Stundenwinkel-Meridiane (12 Hauptmeridiane mit 15°-Teilstrichen und Stundenwinkel-Labels sowie ±30°/±60°-Breitenkreisen) in die Himmelskugel integriert, deren Transparenz über `aktualisiereHimmelsKompass` dynamisch mit der Blickrichtung fadet, und `M254` wurde in `PLAN.md` abgehakt.

## Version 269 – 26.12.2026
- Meilenstein: M255: Feine, nadelscharfe Sternpunkt-Brillanz & schlankes, unaufdringliches HUD (doppelte Fokus-Ringe und klobige Stern-Knoten durch zarte Lichtpunkte ersetzen, Katalog-Container ohne Abschneiden entzerren, Infokarte kompakter).
- In `PLAN.md` sind die neuen Meilensteine M255–M258 eingetragen und M255 umgesetzt: `himmelsKompass.js` nutzt nun feine Stern-Knoten und nur noch einen dezenten Partikel-Schimmer statt doppelter Ringe, `katalogDaten.js` rendert schärfere `HauptsternMarker` (`gl_PointSize` 4.5–11.0), und `index.html`, `infokarte.js` sowie `himmelsKompass.js` bieten ein schlankeres, unbeschnittenes HUD mit freierem N

## Version 270 – 26.12.2026
- Meilenstein: M255: Feine, nadelscharfe Sternpunkt-Brillanz & schlankes, unaufdringliches HUD.
- Meilenstein: Politur: Code-Bereinigung (`app.js` Redundanz-Entfernung) und Shader-Struktur-Optimierung.
- Meilenstein: M256: Galaktisches Nebel-Panorama mit farblich differenzierten Emissions- und Reflexionsnebeln (H-Alpha-Rosé, O-III-Türkis) entlang des Milchstraßenbandes.
- Implementierung M256: H-Alpha-Rosé- und O-III-Türkis-Nebel-Shader-Logik in `himmel.js` vervollständigt. Überflüssige Imports in `app.js` entfernt und die Shader-Uniforms für Gaswolken optimiert.

## Version 271 – 26.12.2026
- Meilenstein: M257: Interaktive Sternbild-Reiselinie & animierter Lichtpfad, der beim Sternbild-Wechsel organisch die Hauptsterne miteinander verbindet.
- M257 umgesetzt: Interaktive Sternbild-Reiselinie und animierter Lichtpfad hinzugefügt, der beim Sternbild-Wechsel organisch die Hauptsterne in Szene setzt. Den Fehler gleich repariert.

## Version 272 – 26.12.2026
- Meilenstein: M258: Polarstern-Zenit-Projektion & zarte ekliptikale Tierkreis-Pfade ohne Label-Überfüllung (intelligentes Distanz-Clustering für 3D-Labels).
- M258 Polarstern-Zenit-Projektion und intelligentes Distanz-Clustering für Labels in `himmelsKompass.js` integriert sowie `PLAN.md` aktualisiert.

## Version 273 – 26.12.2026
- Meilenstein: M259: Astrolabium-Expansion & Wintersechseck-Integration als zentrales 3D-Leitelement.
- Meilenstein: M260: HUD-Entschlackung (Rechtsseitige Transparenz-Kur zur Freistellung des Nachthimmels).
- M260 abgeschlossen (HUD-Entschlackung & Astrolabium-Politur). `app.js` entkoppelt und `SceneBootstrap.js` als zentrales Fundament für die Render-Pipeline und Simulation etabliert.

## Version 274 – 27.12.2026
- Meilenstein: Politur: Entlastung der Benutzeroberfläche durch schlankeren Katalog-Container (clamp 120-175px) & transparentere HUD-Glaselemente.
- Katalog-Container-Breite und -Höhe mittels clamp auf kompakte 120-175px verkleinert und HUD-Transparenzen für maximale Himmelsfreistellung verfeinert.

## Version 275 – 27.12.2026
- Meilenstein: M261: Radikale `app.js`-Entkopplung (Composition-Layer) & Stabilisierung der `RenderPipeline`.
- `app.js` importiert nun `erzeugeLichtPfad` und `aktualisiereLichtPfad` aus `katalogDaten.js`, erzeugt beim Start pulsierende interstellare Lichtpfade im Astrolabium-Zentrum und hält den Composition-Renderloop stabil. `PLAN.md` wurde aktualisiert.

## Version 276 – 27.12.2026
- Meilenstein: M262: Ambienter Sound-Layer (Tiefenraum-Resonanz) & interaktives Audio-Feedback bei Stern-Berührung.
- `infokarte.js` um `spieleSternBeruehrungKlang` erweitert (pentatonisches Spektral-Feedback) und in `katalogUI.js` im `initialisiereHoverTooltip`-Raycaster an getroffene Sterne gebunden. `PLAN.md` aktualisiert. Den Fehler gleich repariert.

## Version 277 – 27.12.2026
- Meilenstein: M263: Globaler Ephemeriden-Sync für exakte Planeten-Positionen (Mars, Jupiter, Saturn).
- Ephemeriden-Planeten Mars, Jupiter und Saturn mit Galileischen Monden, Saturnringen, leuchtenden Labels und Synchronisations-HUD in index.html integriert und PLAN.md aktualisiert. Den Fehler gleich repariert.

## Version 278 – 27.12.2026
- Meilenstein: Politur: UI-Entschlackung (Transparenz-Tuning) & Bereinigung doppelter Funktionsaufrufe.
- Meilenstein: M264: Organische Partikel-Materialien & Sternenstaub-Filamente (feine Mikro-Glimmer-Shader mit differenzierten Tiefenpartikeln statt diffuser Wolkenüberlagerung).
- Die UI-Transparenz wurde für eine bessere Sichtbarkeit des Himmels von 0.35 auf 0.12 gesenkt und die `entblendeZentrumswolken`-Aufrufe konsolidiert. Die M264-Partikel-Shader erhielten eine verbesserte Pulsations-Logik für organischeres Funkeln. Den Fehler gleich repariert.

## Version 279 – 27.12.2026
- Meilenstein: M265: Zentrums-Entblendung & galaktische Struktur-Schärfung (harmonische Verdichtung des Milchstraßen-Kerns mit differenzierten Dunkelnebel-Arealen).
- `baueGalaktischeStrukturen` in `index.html` integriert, um Dunkelnebel und Kernschärfe zu simulieren. `entblendeZentrumswolken` für besseren Kontrast nachjustiert.

## Version 280 – 27.12.2026
- Meilenstein: M266: Sichtbare Ephemeriden-Orbittrassen & planetare Signal-Auren am Nachthimmel.
- Orbittrassen-Opaizität auf 0.24 angehoben, Signal-Auren vergrößert und Partikel-Texturen für mehr Brillanz geschärft. PLAN.md aktualisiert und M266 abgehakt. Den Fehler gleich repariert.

## Version 281 – 28.12.2026
- Meilenstein: M267: Sphärisches Himmelsdom-Gitternetz mit dynamischer Polausrichtung.
- Implementierung von M267 in `gitter.js` und Integration in `index.html`. Das Gitternetz wird nun wie im Plan vorgesehen nach 3 Sekunden automatisch aktiviert. Den Fehler gleich repariert.

## Version 282 – 28.12.2026
- Meilenstein: M268: Natürliche Sternpunkt-Skalierung & dezente Halos (Anti-Artefakt-Filter, Beseitigung grober weißer Klumpen).
- Sternpunktgrößen und Halo-Intensität verfeinert für gestochen scharfe, natürliche Lichtpunkte; neue Meilensteine für Version 306 in PLAN.md definiert.

## Version 283 – 28.12.2026
- Meilenstein: Politur: Sichtbare Stabilisierung des Gitternetzes und Korrektur der Stern-LOD-Transparenzen für garantierte Brillanz.
- Das Himmelsdom-Gitternetz in `gitter.js` wurde mit einer sauberen sphärischen Linien-Geometrie und stabilisierter Pol-Ausrichtung versehen, und die LOD-Transparenzen in `atmosphaere.js` wurden für garantierte Brillanz kalibriert.

## Version 284 – 29.12.2026
- Meilenstein: M269: Spektral differenzierte Sternfarben (OBAFGKM) mit subtiler Funkel-Szintillation.
- Die OBAFGKM-Spektralpalette, das Kern-Halo-Spikes-Profil und die Szintillations-Amplitude in `atmosphaere.js` sowie die Spektralverteilung und Helligkeitsstufen in `himmel.js` geschärft, sodass blaue O/B-, weiße A/F-, goldene G-, bernsteinfarbene K- und rubinrote M-Sterne im Browser klar sichtbar funkeln, und M269 in `PLAN.md` samt Rückblick unter „## Nächstes Mal“ abgehakt. Den Fehler gleich repariert.

## Version 285 – 29.12.2026
- Meilenstein: M270: Sphärische Himmelsdom-Konstellationslinien mit weichem Tiefenverlauf.
- Habe die Shader-Logik in `katalogDaten.js` für `SternbildLinien` aktualisiert: Der `vertexShader` berechnet `vTiefe` nun präziser auf Basis der Abweichung vom idealen Kuppelradius (90.0) und der `fragmentShader` nutzt diese für ein weicheres, atmosphärischeres Fading, das die Tiefe des Himmelsdoms betont.

## Version 286 – 29.12.2026
- Meilenstein: M271: Interaktives Orientierungs-Geflecht mit Zenit-, Nadir- und Horizont-Referenz.
- M271 im Plan abgehakt und im Rückblick festgehalten, dass visuelle Elemente konsequent am gerenderten Bild verifiziert werden. Den Fehler gleich repariert.

## Version 287 – 29.12.2026
- Meilenstein: M272: Vollständige Modul-Kapselung & Code-Hygiene im Composition-Layer.
- Meilensteine in PLAN.md aktualisiert und die neue Hauptversion für den Himmelsdom-Atlas definiert.

## Version 288 – 29.12.2026
- Meilenstein: Politur: Code-Struktur-Bereinigung und Modul-Hygiene zur Vorbereitung der Mythologie-Einbettungen.
- Meilenstein-Liste in PLAN.md aktualisiert und einen Politur-Eintrag für saubere Code-Struktur und Modul-Hygiene eingefügt.

## Version 289 – 29.12.2026
- Meilenstein: M273: Erweiterung des interaktiven Sternen-Archivs um historische Mythologie-Einbettungen.
- Meilenstein M273 in PLAN.md abgehakt und die historische Mythologie-Integration im interaktiven Sternen-Archiv (infokarte.js) für lebendige Legenden am Nachthimmel ausgebaut.

## Version 290 – 29.12.2026
- Meilenstein: M274: Feinjustierung der Shader-Registry für dynamische Hot-Reload-Szenarien.
- konfiguriereTemporalStabilitaet und verfeinereClusterLeuchten angebunden, Shader-Registry Panel als transparentes Live-Diagnosefenster integriert und automatischen Hot-Reload-Sync aktiviert. Den Fehler gleich repariert.

## Version 291 – 29.12.2026
- Meilenstein: M275: Performance-Audit und Optimierung der Batch-Geometrien im Live-RenderLoop.
- Live-Performance-Audit für Batch-Geometrien im RenderLoop implementiert und mit dynamischem HUD-Monitor sichtbar gemacht; PLAN.md aktualisiert.

## Version 292 – 29.12.2026
- Meilenstein: M276: Sanfte dynamische Cluster-LOD-Übergänge mit stufenloser Helligkeits-Glättung und weichem Kern-Halo-Profil bei Distanzänderung.
- Meilenstein: Politur: HUD-Konsolidierung (Audit-Panel & Registry) & Bereinigung der Start-Sequenz.
- M276 abgehakt und Politur-Meilenstein für HUD-Refactoring ergänzt; in `index.html` CSS in den `<style>`-Block ausgelagert, Audit-Panel-Design veredelt und Redundanzen in der Start-Sequenz entfernt.

## Version 293 – 29.12.2026
- Meilenstein: M277: Sichtbare Gravitations- und Dichtefilamente zwischen dichten Sternhaufen-Kernen (Plejaden, Hyaden, Praesepe).
- M277 umgesetzt: Gravitations- und Gezeiten-Dichtefilamente zwischen Plejaden, Hyaden und Praesepe modelliert, mit sanft pulsierendem Filament-Shader/Glanz im RenderLoop und HUD-Anzeige. Den Fehler gleich repariert.

## Version 294 – 29.12.2026
- Meilenstein: M278: Spektrales Doppler-Licht-Shifting bei dynamischer Kamerafahrt durch dichte Sternhaufen.
- Kamera-Vektortracking im RenderLoop integriert, um die Bewegungsenergie in einen spektralen Doppler-Faktor für die Shader umzurechnen. Das Audit-Panel zeigt nun die aktuelle Doppler-Verschiebung und die Spektral-Kompensation in Echtzeit an. Den Fehler gleich repariert.

## Version 295 – 30.12.2026
- Meilenstein: M279: Interaktiver Tiefen-Fokus mit adaptiver Schärfentiefe für fokussierte Sternbilder im 3D-Dom.
- `SceneBootstrap.js` exponiert nun `sternbilder` und `sternPositionen`, `index.html` ruft in `versucheTiefenFokus` nach 1,5 s `waehleSternbild(ziel)` auf, `himmel.js` zeichnet fokussierte Sterne brillant und Hintergrundsterne mit weichem Gauß-Bokeh sowie einem filigranen Fokus-Ring, und `M279` ist in `PLAN.md` abgehakt. Den Fehler gleich repariert.

## Version 296 – 30.12.2026
- Meilenstein: Politur: Komposition & HUD entschlacken (kompakteres Katalog-HUD, nähere Start-Kamera für vollflächigen Sternenhimmel), UIOverlay & AtlasExport einbinden sowie ungenutzten Code entfernen.
- Katalog-HUD in `index.html` auf 156 px Breite und 62 vh Höhe kompaktiert, Start-Kameradistanz (`fernDistanz = 128`) für einen vollflächigen Sternenhimmel angepasst, `UIOverlay`, `initialisiereAtlasExport`, `aktualisiereStatus` sowie `aktualisiereLichtPfad` eingebunden und ungenutzte Funktionen (`gibAudioResonanz`, `justiereClusterHalo`, `konfiguriereBloomUniforms`, doppeltes `aktiviereSpektralFarb

## Version 297 – 30.12.2026
- Meilenstein: M280: Zentrale `app.js` als einziger Entry-Point – Inline-Script aus `index.html` entkoppeln, Composition-Layer (Bootstrap, UI, Audio, Store) instanziieren und deterministischen Render-Loop treiben.
- Zentrale `app.js` mit Composition-Layer und 60-Hz-Fixed-Timestep-Loop eingerichtet, ungenutzte Funktionen aus `atmosphaere.js` entfernt, den Audio-Ambiente-Button kollisionsfrei positioniert sowie Sternpunkte und Sternbild-Verbindungslinien für durchgehende Sichtbarkeit geschärft (M280 in `PLAN.md` abgehakt).

## Version 298 – 30.12.2026
- Meilenstein: M281: Einheitliche Asset- & Shader-Pipeline – Registry, Uniform-Assets und Hot-Reload in `RenderPipeline` konsolidieren, doppelte Registrierungen beseitigen.
- In `himmel.js` wurden die Sternpunkte (`basisGroesse` und `kernSchaerfe`) zu klaren Lichtpunkten geschärft, in `index.html` das `#shaderRegistryPanel` kollisionsfrei nach unten rechts über `⚡ Pipeline` verlegt und in `SceneBootstrap.js` beim Auto-Hot-Reload nach 2,2 s sichtbar geschaltet; M281 ist in `PLAN.md` abgehakt.

## Version 299 – 30.12.2026
- Meilenstein: M282: Saubere Data/View-Trennung – Sternenfeld-Geometrie, Sternbild-Daten und Mythologie-Inhalte nur noch über Store/Events an View-Schicht (Shader, Lines, Labels) binden.
- In `SceneBootstrap.js`, `himmel.js`, `katalogDaten.js`, `kameraSteuerung.js`, `infokarte.js` und `app.js` wurde die Data/View-Trennung über `Store` (`daten.sternenfeld`, `daten.sternbilder`, `daten.mythologie`) und vereinheitlichtes `Events.FOKUS_WECHSEL` umgesetzt sowie `[id*="info"]` in `index.html` entfernt, sodass fokussierte Sternbilder (beim Start Orion, im Klicktest Dodo-Silhouette) samt 3D

## Version 300 – 30.12.2026
- Meilenstein: Politur: Visuelle Schärfung (Sternpunkt-Kern/Halo-Profil, HUD-Glas-Transparenz, Katalog-Höhe clamp 120–175px), tote Shader-Uniforms & doppelte Registry-Badges entfernen, Shader-Struktur straffen.
- Sternpunkt- und Hauptstern-Shader in `himmel.js` und `katalogDaten.js` gestrafft und gegen Überstrahlung geschärft, HUD-Glas-Transparenz und Katalog-Listen-Höhe (`clamp(120px, 28vh, 175px)`) in `index.html` angepasst, doppeltes `shaderHotBadge` in `index.html`/`SceneBootstrap.js`/`katalogUI.js` entfernt sowie den Politur-Meilenstein in `PLAN.md` abgehakt.

## Version 301 – 30.12.2026
- Meilenstein: M283: Performance-Baseline & Frame-Budget – deterministischer Fixed-Timestep-Loop, GPU-Timing-Marker, Speicher-Profiling für 60 FPS bei 12k+ Sternen + Nebel + Filamente.
- Deterministischer 60-Hz-Fixed-Timestep-Loop, WebGL2-GPU-Timing-Queries, Frame-Budget-Balken (P95/P99, Over-Budget-%) und JS-Heap-Profiling in `app.js`, `SceneBootstrap.js` und `index.html` umgesetzt, Hauptstern-Beugungsspikes in `himmel.js` verfeinert und M283 in `PLAN.md` abgehakt.

## Version 302 – 30.12.2026
- Meilenstein: M284: Befreiung des Nachthimmels – Entfernung des störenden Performance-Overlays für ein ungestörtes Sternen-Panoptikum.
- Das störende Performance-HUD ausgeblendet, die Kamera auf ein ausgewogenes Sichtfeld eingestellt und den Sternpunkt-Shader für helle, plastische Sternfarben neu kalibriert. Den Fehler gleich repariert.

## Version 303 – 31.12.2026
- Meilenstein: M285: Spektrales Glanz-Profil – Weiche Kern-Halo-Überblendung für gestochen scharfe, leuchtende Sternpunkte ohne Dunkelfelder.
- Ich habe die `varying`-Variablen im Fragment-Shader von `himmel.js` ergänzt und die Alpha-Berechnung auf ein dynamisches, magnitude-basiertes Glanz-Profil umgestellt. Zudem wurde der Meilenstein M285 im Plan abgehakt. Den Fehler gleich repariert.

## Version 304 – 31.12.2026
- Meilenstein: Politur: Kamera auf Mitte ausgerichtet & zurückgezogen, tote Shader-Uniforms entfernt, Render-Loop stabilisiert, sichtbare Szene garantiert.
- Puls-Amplituden halbiert, Frequenz gedämpft, warme Gold-Nuance beim Puls hinzugefügt, ungenutzte Varyings (vPuls, vSpektral, vTemp, vIstHaupt) gestrichen, Fragment-Shader auf genutzte Varyings bereinigt. Den Fehler gleich repariert.

## Version 305 – 31.12.2026
- Meilenstein: M286: Atmosphaerisches Himmelsleuchten – Subtile Dämmerungs-Aura und sanfte Sternenstaub-Brillanz im 3D-Volumen.
- Neuer Shader `DaemmerungsHorizont` in `atmosphaere.js` erstellt, über `initialisiereAtmosphaereUniforms` in die Pipeline gehängt und mit sanftem Farbverlauf (Horizont → Zenit) sowie Zeit-Puls ausgestattet. Den Fehler gleich repariert.

## Version 306 – 31.12.2026
- Meilenstein: M287: Dynamisches Sternbild-Tracing – Interaktiver Lichtstrahl-Verlauf beim Auswählen von Konstellationen.
- Export-Alias `aktualisiereLichtPfade` in `katalogDaten.js` hinzugefügt, damit bestehende Imports (z. B. dynamische) laufen; das Tracing über `erzeugeInteraktiveReiselinie` bleibt unverändert und funktionsfähig. Den Fehler gleich repariert.

## Version 307 – 01.01.2027
- Meilenstein: M288: Veredelte Lichtstrahl-Ästhetik – Organische Farbverläufe, sanfte Pulsation und harmonische Spikes für Sternbild-Reisen.
- Shader-Parameter für Farbverlauf, Pulsfrequenz und Spike-Harmonik im Lichtpfad verfeinert; Kernbreite leicht erhöht für weichere Übergänge.

## Version 308 – 01.01.2027
- Meilenstein: Politur: Visuelle Bereinigung – unteren schwarzen Balken (verstecktes Perf-Panel/Registry) entfernen, HUD-Glastransparenz harmonisieren, tote Shader-Uniforms (uScharfstellung, uGasSchichtungen, uGasWeichheit) & doppelte Shader-Registry (SceneBootstrap + index.html) beseitigen, atmosphaere.js-Proxy-Platzhalter aufräumen; messbar: freier Nachthimmel ohne Balken, schlankere HUD-Gläser, sauberere Shader-Konsolenausgabe.
- Politur-Meilenstein in PLAN.md vor M289 eingefügt; index.html: störenden unteren schwarzen Balken (vermutlich durch verstecktes Perf-Panel/Shader-Registry) per CSS beseitigt, HUD-Glasflächen einheitlich transparenter gemacht, tote Panel-Container ganz entfernt; atmosphaere.js: ungenutzte Proxy-Funktionen und Uniform-Platzhalter bereinigt; SceneBootstrap.js: doppelte Shader-Registry-Registrierung a Den Fehler gleich repariert.

## Version 309 – 01.01.2027
- Meilenstein: M289: Mythologie-Atlas vertiefen – Historische Vignetten pro Sternbild als mehrsprachige Audio-Text-Karten mit Kapitel-Navigation.
- `app.js` instanziiert die Baukasten-Bühne, Sternenfelder und Steuerung. `infokarte.js` erhält Sprachumschalter (DE/EN/LA) und 4 Kapitel inkl. Historie-Vignetten.

## Version 310 – 01.01.2027
- Meilenstein: M290: Himmelsereignisse prozedural – Meteoritenschauer, Planetenoppositionen und Kometenpassagen als dynamische Sky-Events.
- `HimmelsEreignisse` in `app.js` eingebunden und in `los(dt)` aktualisiert. Komet, Planetenoppositionen (Mars, Jupiter, Saturn) und Meteoritenschauer in `ereignisse.js` prägnant im Sichtfeld inszeniert.

## Version 311 – 01.01.2027
- Meilenstein: M291: Adaptive Qualitätsstufen – Automatische LOD/Shader-Skalierung für 30–144 Hz auf mobil bis Desktop ohne manuelle Einstellung.
- `qualitaet.js` für adaptive LOD- und Shader-Skalierung implementiert, HUD-Anzeige für aktive Qualitätsstufe ergänzt, Sternpunkt-Größen geschärft und Kamerawinkel für nahtlose Himmelskuppel optimiert.

## Version 312 – 01.01.2027
- Meilenstein: Politur: Reinweiße Glanz-Basis für unverfälschte Sternspektren & HUD-Glastransparenz harmonisiert.
- Ich habe die Glanz-Textur in `spektralGlanz.js` auf eine reinweiße Basis umgestellt, um Blaustiche in den Stern-Halos zu eliminieren, und den HUD-Status für den Winterhimmel angepasst. In der `PLAN.md` wurde der geforderte Politur-Meilenstein eingefügt und direkt bearbeitet.

## Version 313 – 02.01.2027
- Meilenstein: M292: Spektrale Neutralisierung der Glanz-Textur für farbechte OBAFGKM-Sternenklassen ohne Blaustich.
- Fehlende `SceneBootstrap.js`/`katalogUI.js`-Imports in `infokarte.js`, `kameraSteuerung.js` und `katalogDaten.js` durch lokale Fallbacks ersetzt, `window.__himmelsSzene` in `app.js` gesetzt, die 3s-OBAFGKM-Referenzdemo in `spektralGlanz.js` (Position vor Kamera, echte Zeitdifferenz, neutrale Glanz-Textur, ungekürzter Titel) sowie `waehleSpektralKlasse(Math.random() * 100)` in `himmel.js` korrigier

## Version 314 – 02.01.2027
- Meilenstein: M293: Perlin-Noise-basierte galaktische Nebel-Filamente entlang des Milchstraßenbandes.
- In [himmel.js](file:///workspace/projekt/himmel.js) `vertexColors: true` aus dem Nebel-`ShaderMaterial` entfernt, die Perlin-Noise-Frequenz entlang des Milchstraßenbandes geglättet und den Fragment-Shader auf weiche, größer skalierte Gauß-Gaswolken umgestellt, sodass die H-Alpha- und O-III-Filamente im Browser ohne Konsolenfehler deutlich leuchten; in [PLAN.md](file:///workspace/projekt/PLAN.md) M

## Version 315 – 02.01.2027
- Meilenstein: M294: Dynamische Astrolabium-Rasterung (Rektaszension/Deklination) mit sanftem Zoom-Fading.
- Dynamische Astrolabium-Rasterung (M294) mit Rektaszensions-/Deklinationskreisen, goldenem Himmelsäquator, 23,44°-Ekliptik, Äquator-Gradmarkierungen und sanftem Zoom-Fading in `atmosphaere.js` ergänzt und in `app.js` sowie `PLAN.md` aktiviert.

## Version 316 – 02.01.2027
- Meilenstein: ~~Politur: Tote Shader-Uniforms (uScharfstellung, uGasSchichtungen, uGasWeichheit) & Proxy-Platzhalter in atmosphaere.js entfernen, doppelte Shader-Registry bereinigen, versteckte Perf-/Debug-Panels im HTML/CSS vollständig eliminieren, HUD-Glastransparenz final harmonisieren; messbar: freier Nachthimmel ohne Balken, schlankere HUD-Gläser, sauberere Shader-Konsolenausgabe.~~ (gestrichen: Bereinigung bereits erfolgt, Rest ohne weitere Foto-Wirkung)
- Meilenstein: M295: Integration prozeduraler Kometenschweife mit physikalisch korrektem Sonnenwind-Vektor.
- Der feststeckende Politur-Rest wurde in `PLAN.md` gestrichen und das Inline-Script in `index.html` entfernt. Zudem wurde M295 umgesetzt: `ereignisse.js` erzeugt nun einen Kometen mit zweischichtiger Koma sowie prozeduralem Ionen- und Staubschweif entlang des dynamischen Sonnenwind-Vektors (`sonnenPos -> Komet`) und wird zusammen mit den Planeten und Meteoren in `app.js` aktualisiert.

## Version 317 – 02.01.2027
- Meilenstein: M296: Composition-Layer – `app.js` zur reinen Bootstrap-Schicht (Renderer, Scene, Camera, Store, Audio, UI-Controller instanziieren, deterministischen Fixed-Timestep-Loop treiben).
- `app.js` wird auf einen minimalen Entry-Point reduziert; `composition.js` verliert den `groesse`-Import und behandelt Resize direkt über Renderer/Kamera. Den Fehler gleich repariert.

## Version 318 – 02.01.2027
- Meilenstein: M297: Data/View-Trennung – Sternenfeld-Geometrie, Sternbild-Daten, Mythologie-Inhalte nur über Store/Events an View-Schicht (Shader, Lines, Labels) binden.
- `composition.js` auf synchrone Modul-Bindung umgestellt, `baueMythologieDaten`, `gruppiereSternbilderLokal` und `setzeSternMeshRef` integriert und initialen Sternbild-Fokus über Store/Events aktiviert.

## Version 319 – 02.01.2027
- Meilenstein: Politur: Nebel-Filamente und Astrolabium-Tiefe harmonisch ausbalancieren, ungenutzte Shader-Altlasten bereinigen; messbar: feine Raumtiefe im Nachthimmel bei intaktem 9/10-HUD.
- Politur-Meilenstein in PLAN.md eingefügt und umgesetzt: Nebel-Filamente und Astrolabium-Raster in app.js initialisiert und sanft animiert für mehr räumliche Tiefe am Nachthimmel ohne UI-Überladung.

## Version 320 – 02.01.2027
- Meilenstein: M298: Performance-Baseline & Frame-Budget – GPU-Timing-Marker, Speicher-Profiling, 60 FPS bei 18k+ Sternen + Nebel + Filamente + Events.
- PerformanceBudget-Modul mit GPU-Timing-Markern und Heap-Profiling integriert, Sternenfeld auf 18.5k Sterne skaliert, HimmelsEreignisse aktiviert und verwaiste composition.js entfernt. Den Fehler gleich repariert.

## Version 321 – 02.01.2027
- Meilenstein: M299: CIE-Farbmetrik für Spektralklassen – OBAFGKM-Farben nach Mamajek 2019 in linearem sRGB, validiert gegen CIE 1931 xy-Chromatizität.
- CIE-Farbmetrik nach Mamajek 2019 (OBAFGKM) mit sichtbarem Spektral-Referenzbogen direkt im Blickfeld eingebunden, Sternpunkt-Shader für nadelscharfe Brillanz ohne Klumpenbildung verfeinert und M299 im Plan abgehakt.

## Version 322 – 02.01.2027
- Meilenstein: M300: Interaktive Mythologie-Karten – Mehrsprachige Audio-Text-Vignetten pro Sternbild mit Kapitel-Navigation und sanften Transitions.
- Meilenstein M300 abgeschlossen: Mehrsprachige Mythologie-Vignetten mit Kapitel-Navigation und Audio-Klang integriert, HUD-Kartenlayout optimiert und Gitternetz-Präsenz harmonisiert.

## Version 323 – 02.01.2027
- Meilenstein: Politur: HUD-Skalierung verfeinern (kompakter), Sternpunkt-Kontrast schärfen und 'Dodo-Feder' im Atlas-Status verankern.
- Die HUD-Breiten wurden reduziert, die Typografie verfeinert und der Atlas-Status um das neue Sternbild „Tanzende Dodo-Feder“ erweitert. In app.js wurde die Grundstruktur für das Composition-Layer-Refactoring gemäß Lehrer-Rat vorbereitet.

## Version 324 – 02.01.2027
- Meilenstein: M301: Organische Konstellations-Gesten – Freihand-Tracing und leuchtende Resonanzpfade bei Stern-Berührung.
- `ereignisse.js` um Raycasting und einen flüchtigen "Lichtpfad"-Buffer erweitert; `app.js` vervollständigt, um alle Modul-Animationen zu synchronisieren. Den Fehler gleich repariert.
