import { buehne, steuerung } from "./buehne.js";
import { SceneBootstrap, Store, Events } from "./SceneBootstrap.js";
import {
  erzeugeSternenfeld,
  gibSternPositionen,
  erzeugeDoppelsternsysteme,
  aktualisiereDoppelsternsysteme,
  erzeugeDeepSpaceNebel,
  erzeugeZodiakalLicht,
  erzeugeSternenstaub,
  aktualisiereHimmel
} from "./himmel.js";
import {
  baueMythologieDaten,
  erzeugeSternbildLinien,
  bindeSternbildView
} from "./katalogDaten.js";
import {
  initialisiereKameraSteuerung,
  aktualisiereKameraSteuerung
} from "./kameraSteuerung.js";
import { initialisiereKarte, zeigeInfoKarte } from "./infokarte.js";
import { aktualisiereAtmosphaere } from "./atmosphaere.js";
import { optimiereSzeneSterne } from "./spektralGlanz.js";

// Szene, Kamera & Renderer aufbauen
const { szene, kamera, renderer, los } = buehne(0x02040a);
kamera.position.set(0, 10, 120);
kamera.lookAt(0, 0, 0);

const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

// 3D-Objekte der Sternenwelt erzeugen
const sternMesh = erzeugeSternenfeld(szene, 12000);
optimiereSzeneSterne(szene);
erzeugeDoppelsternsysteme(szene);
erzeugeDeepSpaceNebel(szene);
erzeugeZodiakalLicht(szene);
erzeugeSternenstaub(szene);

// Mythologie-Daten & Linien
const sternbildDaten = baueMythologieDaten();
const positionen = gibSternPositionen();
const linienProSternbild = new Map();
const linienGruppe = new THREE.Group();
linienGruppe.name = "SternbildLinienGruppe";
szene.add(linienGruppe);

erzeugeSternbildLinien(sternbildDaten, positionen, szene, linienProSternbild);
bindeSternbildView(Store, Events, szene, linienProSternbild, positionen, linienGruppe);

// KameraSteuerung & Info-Karte initialisieren
const sternZuSternbild = new Map();
sternbildDaten.forEach((sb) => {
  (sb.indices || []).forEach(([a, b]) => {
    sternZuSternbild.set(a, sb);
    sternZuSternbild.set(b, sb);
  });
});

initialisiereKameraSteuerung({
  kamera,
  szene,
  renderer,
  steuerZiel,
  sternPositionen: positionen,
  linienGruppe,
  linienProSternbild,
  sternMesh,
  sternZuSternbild,
  sternbilder: sternbildDaten
});

initialisiereKarte();

// Erstes Sternbild für Voransicht zeigen
if (sternbildDaten.length > 0) {
  const orion = sternbildDaten.find(s => s.name === "Orion") || sternbildDaten[0];
  zeigeInfoKarte(orion);
}

// Haupt-Render-Loop
los((dt) => {
  const delta = dt || 0.016;
  aktualisiereHimmel(delta);
  aktualisiereDoppelsternsysteme(delta);
  aktualisiereKameraSteuerung(delta);
  aktualisiereAtmosphaere(kamera, delta);
});