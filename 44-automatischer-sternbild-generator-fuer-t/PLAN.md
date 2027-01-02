# Plan: Automatischer Sternbild-Generator für Three.js

**Ziel:** Ein Sternbild (z. B. Orion) als 3D-Punkte im Weltraum ansehen, mit der Maus drehen/zoomen, Sternnamen per Hover-Tooltip sehen und per Dropdown zwischen Sternbildern wechseln.

- [x] Fehlendes Modul sternbild.js wiederherstellen, Sternbild-Darstellung reparieren und toten Code (stateMachine.js) entfernen
- [x] Sternbild-Datenmodul (sterne.js) mit Positionen, Namen, Helligkeit für ein Beispiel-Sternbild
- [x] 3D-Renderer (sternbild.js): Punkte aus Daten erzeugen, zur Szene hinzufügen, Tooltips vorbereiten
- [x] Interaktion: Maus-Hover zeigt Sternnamen (Tooltip/Label)
- [x] Mehrere Sternbilder auswählbar (Dropdown oder Tasten)
- [x] Verbindungslinien zwischen den Hauptsternen eines Sternbilds
- [x] Animiertes „Einblenden“ der Sterne beim Laden
- [x] Benutzeroberfläche mit Titel und Bedienhinweis verfeinern (Polishing)
- [x] Sterne mit weichem Leuchten, 3D-Hintergrund-Sternenfeld und sauberer Kamerarahmung veredeln
- [x] Astronomisch korrekte Anordnung und Linienführung von Orion sowie feinere, natürliche Lichtpunkte für die Sterne
- [x] Orion mit Schwert (inkl. Orionnebel), Bogen und Keule vervollständigen sowie Sternen-Atmosphäre und Hintergrundtiefe verfeinern
- [x] Touch- & Pointer-Interaktion für Mobilgeräte präzisieren (Tippen zeigt Tooltip mit Trefferradius, Ziehen blendet ihn sauber aus)
- [x] Sternen-Darstellung mit feinerem Kern, zarten Beugungsspikes und dezentem UI-Header für authentische Teleskop-Ästhetik veredeln
- [x] Sterne zu feinen, punktförmigen Lichtern mit exponentiellem Glanz verfeinern und Dropdown sowie Info-Karte besser lesbar skalieren
- [x] Fehlende Konstellation „Die eisige Winternacht“ in sterne.js ergänzen und Sternen-Leuchten mit Spektral-Halo feiner ausarbeiten
- [x] Sternkerne und radiale Leuchttexturen zu feinen Lichtpunkten ohne klumpige Scheiben schärfen sowie M42-Nebelkern ausblenden
- [x] Kamera-Fahrt bei Sternklick in die Hauptschleife integrieren (ohne Rotation zu stoppen) und Welt-Skalierung der Stern-Halos/Spikes korrigieren
- [x] Sternbild „Der Fliegende Federnfisch“ (Fifos Sternenbuch, Seite 31) in sterne.js und im Auswahlmenü ergänzt

- [x] Sternbild-Linien sichtbarer und ästhetischer gestalten (dicker, leuchten, sanfter Farbverlauf statt haarfeiner Linien)
- [ ] Januar-Sternbilder Stier und Zwillinge integrieren und Linien-Farbverläufe für weichere Farbübergänge mathematisch präzisieren

**Status: In Arbeit** – 19/20 Schritte umgesetzt.

## Bauplan
buehne.js: buehne(himmel) -> {szene, kamera, renderer, los}, gerufen von index.html
buehne.js: steuerung(kamera, renderer, ziel) -> Vector3, gerufen von index.html
buehne.js: los(jedesBild) -> void, gerufen von index.html
sterne.js: getSternbild(name) -> SternbildDaten, gerufen von sternbild.js
sternbild.js: holeLeuchtTextur() -> CanvasTexture, gerufen von erzeugeHintergrundSterne, erzeugeSternbild
sternbild.js: holeSternTextur() -> CanvasTexture, gerufen von erzeugeSternbild
sternbild.js: holeLinienTextur() -> CanvasTexture, gerufen von verbindeSterne
sternbild.js: setzeLinienFarbverlauf(geo, farbeA, farbeB) -> void, gerufen von verbindeSterne
sternbild.js: erzeugeHintergrundSterne(szene, anzahl) -> THREE.Group, gerufen von index.html
sternbild.js: verbindeSterne(group, daten) -> void, gerufen von erzeugeSternbild
sternbild.js: animiereEinblenden(group, dauerMs) -> void, gerufen von erzeugeSternbild
sternbild.js: erzeugeSternbild(szene, name) -> THREE.Group, gerufen von index.html
sternbild.js: erzeugeSternschnuppen(szene) -> THREE.Group, gerufen von index.html
sternbild.js: aktualisiereSternschnuppen(dt) -> void, gerufen von index.html
sternbild.js: zeigeTooltip(stern, position) -> void, gerufen von index.html
index.html: waehleSternbild(name) -> void, gerufen von Dropdown-Event
index.html: sternBeiPointer(e) -> THREE.Object3D|null, gerufen von Pointer-Events

## Quick Start
```html
<!-- Nur index.html im Browser öffnen (lokaler Server empfohlen) -->
<script type="module">
  import { buehne, steuerung } from "./buehne.js";
  import { erzeugeSternbild, erzeugeHintergrundSterne, zeigeTooltip } from "./sternbild.js";
  // … Rest siehe index.html
</script>
```
Benötigt: Three.js r170 als globale Variable `THREE` (kein Build, keine Dependencies).

## Modul-Schnittstellen (Bauplan)
| Modul | Export | Beschreibung |
|-------|--------|--------------|
| `buehne.js` | `buehne(himmel?)`, `steuerung(kamera, renderer, ziel?)`, `los(fn)`, `drehen(obj, tempo?)`, `boden(szene, größe?, farbe?)` | Szene, Kamera, Renderer, Loop, Orbit-Steuerung, Hilfsfunktionen |
| `sterne.js` | `getSternbild(name)` | Liefert `{ name, sterne: [{name,x,y,z,mag,farbe,nebel?}], verbindungen: [[i,j],…] }` für `orion` / `grosserwagen` / `dodo` |
| `sternbild.js` | `erzeugeSternbild(szene, name)` → `THREE.Group` | Baut Sterne (Mesh + Glow), Verbindungslinien, startet Einblend-Animation |
| `sternbild.js` | `erzeugeHintergrundSterne(szene, anzahl?)` → `THREE.Group` | 3D-Sternenfeld mit Parallax-Tiefe |
| `sternbild.js` | `zeigeTooltip(stern?, position?)` | Blendet Sternnamen-Tooltip ein/aus (DOM) |
| `index.html` | – | Einstieg: lädt Module, baut UI (Dropdown, Info-Karte), startet Render-Loop & Hover-/Touch-Raycaster |

## Datenformat (Stern)
```js
{ name: "Betelgeuse", x: -2.1, y: 2.7, z: -0.9, mag: 0.5, farbe: 0xff7744, nebel: false }
```
- `x,y,z`: Position in Lichtjahren (relativ zum Sternbild-Zentrum)
- `mag`: scheinbare Helligkeit (kleiner = heller → größer dargestellt)
- `farbe`: Spektralfarbe als Hex
- `nebel: true` → spezielle Darstellung (Orionnebel M42)

## Tasten / Steuerung
- **Maus ziehen**: Kamera um Ziel drehen
- **Mausrad / Pinch**: Zoomen
- **Pfeiltasten / WASD**: Ziel verschieben (Camera-Dolly)
- **Dropdown (links oben)**: Sternbild wechseln
- **Hover / Tippen auf Stern**: Name + Helligkeit als Tooltip

## Bekannte Limits / Ideen für später
- Keine echten Sternkatalog-Daten (nur zwei Beispiel-Sternbilder)
- Keine Spektralklassen-Legende, keine Entfernungs-Anzeige in ly/pc
- Keine Speicherung der Kamera-Position (localStorage)