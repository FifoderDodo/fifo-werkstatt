import { buehne, steuerung } from "./buehne.js";
import { erzeugeSternenfeld, aktualisiereHimmel, erzeugeGalaktischeNebelFilamente, erzeugeDeepSpaceNebel, erzeugeDoppelsternsysteme, aktualisiereDoppelsternsysteme, gibSternPositionen } from "./himmel.js";
import { erzeugeAstrolabiumRaster, aktualisiereAstrolabiumRaster, aktualisiereAtmosphaere } from "./atmosphaere.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien } from "./katalogDaten.js";
import { HimmelsEreignisse } from "./ereignisse.js";

const { szene, kamera, renderer } = buehne(0x030816);
window.__himmelsSzene = szene;
kamera.position.set(0, 12, 165);
kamera.lookAt(0, 0, 0);

const sternMesh = erzeugeSternenfeld(szene, 10000);
const sternPositionen = gibSternPositionen();
gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);

erzeugeDoppelsternsysteme(szene);
erzeugeGalaktischeNebelFilamente(szene);
erzeugeDeepSpaceNebel(szene);
erzeugeAstrolabiumRaster(szene);
const himmelsEreignisse = new HimmelsEreignisse(szene);

const linienProSternbild = new Map();
erzeugeSternbildLinien(STERNBILDER, sternPositionen, szene, linienProSternbild);

const ziel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

let zeitFaktor = 1.0;
const setzeZeit = (faktor, aktivId) => {
  zeitFaktor = faktor;
  ["zeitPause", "zeit1x", "zeit10x"].forEach((id) => {
    document.getElementById(id)?.classList.toggle("aktiv", id === aktivId);
  });
};
document.getElementById("zeitPause")?.addEventListener("click", () => setzeZeit(0.0, "zeitPause"));
document.getElementById("zeit1x")?.addEventListener("click", () => setzeZeit(1.0, "zeit1x"));
document.getElementById("zeit10x")?.addEventListener("click", () => setzeZeit(10.0, "zeit10x"));
document.getElementById("kontrastKnopf")?.addEventListener("click", (e) => {
  const aktiv = document.body.classList.toggle("hoher-kontrast");
  e.currentTarget.classList.toggle("aktiv", aktiv);
});

renderer.setAnimationLoop(() => {
  const dt = 0.016 * zeitFaktor;
  aktualisiereHimmel(dt);
  aktualisiereDoppelsternsysteme(dt);
  aktualisiereAtmosphaere(kamera, dt);
  aktualisiereAstrolabiumRaster(kamera, dt);
  himmelsEreignisse.update(dt);
  renderer.render(szene, kamera);
});