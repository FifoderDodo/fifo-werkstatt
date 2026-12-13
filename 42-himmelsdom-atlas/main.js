// main.js – Einstiegspunkt für Himmelsdom-Atlas
import { buehne, steuerung } from "./buehne.js";

const { szene, kamera, renderer, los } = buehne(0x050d24);
import { erzeugeSternenfeld, setzeSternMeshRef, gibSternPositionen, highlightSternbilderIn3D, aktualisiereHimmelHighlight, rotiereHimmel, erzeugeSternenstaub, aktualisiereSternenstaub, erzeugeSternschnuppen, aktualisiereSternschnuppen, erzeugeDeepSpaceNebel, aktualisiereDeepSpaceNebel } from "./himmel.js";
import {
  aktiviereSternFunkeln,
  verfeinereClusterLeuchten,
  konfiguriereBloomUniforms,
  konfiguriereSternLOD,
  konfiguriereTemporalStabilitaet,
  aktiviereSpektralFarben,
  justiereClusterHalo,
  aktualisiereAtmosphaere,
  justiereSternbildLichtstreuung
} from "./atmosphaere.js";
import { initialisiereHimmelsKompass, erzeugeHimmelsRinge, aktualisiereHimmelsKompass } from "./himmelsKompass.js";
import { initialisiereKarte } from "./infokarte.js";
import { initialisiereKatalog, initialisiereHoverTooltip } from "./katalogUI.js";
import { initialisiereKameraSteuerung, aktualisiereKameraSteuerung } from "./kameraSteuerung.js";
import { STERNBILDER, gruppiereSternbilderLokal, erzeugeSternbildLinien, aktualisiereLinienWachstum } from "./katalogDaten.js";
import { Store, Events } from "./stateMachine.js";

kamera.position.set(0, 22, 118);
kamera.lookAt(0, 0, 0);
const steuerZiel = steuerung(kamera, renderer, new THREE.Vector3(0, 0, 0));

// Sterne visueller akzentuieren gegen Klumpen und Verblassen
konfiguriereSternLOD({ nahDistanz: 12.0, fernDistanz: 300.0, minOpazitaet: 0.62 });
konfiguriereTemporalStabilitaet({ aktiv: true, staerke: 0.85 });

const sternMesh = erzeugeSternenfeld(szene, 1800);
sternMesh.frustumCulled = false;
erzeugeDeepSpaceNebel(szene);
erzeugeSternenstaub(szene, 360);
const sternSchnuppen = erzeugeSternschnuppen(szene);

let mausOffset = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  mausOffset.x = (e.clientX / window.innerWidth) * 2 - 1;
  mausOffset.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

aktiviereSternFunkeln(sternMesh);
aktiviereSpektralFarben(true);
konfiguriereBloomUniforms({ bloomSchwelle: 0.52, leuchtStaerke: 1.45 });
justiereClusterHalo({ weichheit: 0.60, kernKontrast: 1.5 });

const sternPositionen = gibSternPositionen();
const _linienProSternbild = new Map();

gruppiereSternbilderLokal(STERNBILDER, sternPositionen, sternMesh);
setzeSternMeshRef(sternMesh);

const _sternZuSternbild = new Map();
for (const sb of STERNBILDER) {
  if (!sb.indices) continue;
  for (const [a, b] of sb.indices) {
    _sternZuSternbild.set(a, sb);
    _sternZuSternbild.set(b, sb);
  }
}

const sternbildLinienGruppe = erzeugeSternbildLinien(STERNBILDER, sternPositionen, szene, _linienProSternbild);
verfeinereClusterLeuchten(sternbildLinienGruppe, sternMesh, STERNBILDER, sternPositionen);

initialisiereHimmelsKompass();
const himmelsRinge = erzeugeHimmelsRinge(szene);
initialisiereKarte();

let katalogEl = document.getElementById("katalogContainer");
if (!katalogEl) {
  katalogEl = document.createElement("div");
  katalogEl.id = "katalogContainer";
  document.body.appendChild(katalogEl);
}

// Kamera-Subsystem initialisieren
initialisiereKameraSteuerung({
  kamera,
  szene,
  renderer,
  steuerZiel,
  sternPositionen,
  linienGruppe: sternbildLinienGruppe,
  linienProSternbild: _linienProSternbild,
  sternMesh,
  sternZuSternbild: _sternZuSternbild,
  sternbilder: STERNBILDER
});

initialisiereKatalog(STERNBILDER, katalogEl);
initialisiereHoverTooltip({
  renderer,
  kamera,
  sternMesh,
  sternZuSternbild: _sternZuSternbild,
  istZiehenAktiv: () => false
});

// Hinweis-Box
let _hinweisTimer = null;
const hinweisBox = document.getElementById("hinweisBox");
function zeigeHinweisBox() {
  if (!hinweisBox || Store.get("ruhe.aktiv")) return;
  hinweisBox.style.transition = "opacity 0.5s ease";
  hinweisBox.style.opacity = "0.85";
}
function versteckeHinweisBox() {
  if (!hinweisBox) return;
  hinweisBox.style.transition = "opacity 0.4s ease";
  hinweisBox.style.opacity = "0";
}
function hinweisBoxZuruecksetzen() {
  if (_hinweisTimer) clearTimeout(_hinweisTimer);
  _hinweisTimer = setTimeout(() => {
    if (!Store.get("ruhe.aktiv")) zeigeHinweisBox();
  }, 4000);
}

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "h") {
    const aktuell = Store.get("ruhe.aktiv") || false;
    Store.set("ruhe.aktiv", !aktuell);
    Store.emit(!aktuell ? "ruhe:an" : "ruhe:aus");
  }
  hinweisBoxZuruecksetzen();
});

renderer.domElement.addEventListener("pointerdown", () => versteckeHinweisBox());
renderer.domElement.addEventListener("pointermove", () => versteckeHinweisBox());

Store.subscribe(Events.SPEKTRAL_TOGGLE, (payload) => {
  aktiviereSpektralFarben(payload?.aktiv !== false);
});

Store.subscribe("ruhe:an", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    el.style.transition = "opacity 0.6s ease";
  });
});

Store.subscribe("ruhe:aus", () => {
  document.querySelectorAll(".hud-glas, #hinweisBox, #sternen-reise-ui, #katalogContainer").forEach(el => {
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  });
  hinweisBoxZuruecksetzen();
});

let himmelWinkel = 0;
let _letzteFrameZeit = performance.now() / 1000;
hinweisBoxZuruecksetzen();

los(() => {
  if (renderer.domElement.clientWidth !== window.innerWidth || renderer.domElement.clientHeight !== window.innerHeight) {
    window.dispatchEvent(new Event("resize"));
  }
  const jetzt = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0.001, jetzt - _letzteFrameZeit));
  _letzteFrameZeit = jetzt;

  if (Number.isNaN(kamera.position.x) || Number.isNaN(kamera.position.y) || Number.isNaN(kamera.position.z)) {
    kamera.position.set(0, 22, 118);
    steuerZiel.set(0, 0, 0);
  }

  // Hydrierung persistenter Optionen aus Store beim Start
  Store.hydriere();

  himmelWinkel += 0.00025;
  rotiereHimmel(sternMesh, himmelWinkel);
  rotiereHimmel(sternbildLinienGruppe, himmelWinkel);
  if (himmelsRinge) rotiereHimmel(himmelsRinge, himmelWinkel);

  aktualisiereKameraSteuerung(dt);
  aktualisiereLinienWachstum(dt);
  aktualisiereAtmosphaere(kamera, dt);
  aktualisiereHimmelHighlight();
  aktualisiereSternenstaub(kamera);
  aktualisiereSternschnuppen(sternSchnuppen, dt);
  aktualisiereDeepSpaceNebel(kamera, mausOffset, dt);
  aktualisiereHimmelsKompass(kamera);
});