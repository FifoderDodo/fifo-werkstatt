import { Store, Events } from "./stateMachine.js";
import { aktiviereSektorHighlight, deaktiviereSektorHighlights } from "./himmel.js";

const RICHTUNGEN = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
let _kompassRingEl, _anzeigeEl, _ringeGruppe, _meridianGruppe, _lokaleGruppe, _ringeSichtbar = true;
const _blickrichtung = new THREE.Vector3();

export function initialisiereHimmelsKompass() {
  if (document.getElementById("himmels-kompass-hud")) return;
  const container = document.createElement("div");
  container.id = "himmels-kompass-hud";
  container.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:950;display:flex;flex-direction:column;align-items:center;gap:0.24rem;pointer-events:none;";
  document.body.appendChild(container);
  _anzeigeEl = document.createElement("div");
  _anzeigeEl.style.cssText = "background:rgba(8,15,36,0.58);color:#cfe4ff;padding:0.12rem 0.5rem;font-size:0.64rem;border-radius:999px;backdrop-filter:blur(10px);pointer-events:auto;";
  container.appendChild(_anzeigeEl);
}

export function erzeugeHimmelsRinge(szene) {
  _ringeGruppe = new THREE.Group();
  _meridianGruppe = new THREE.Group();
  _lokaleGruppe = new THREE.Group();
  szene.add(_ringeGruppe, _meridianGruppe, _lokaleGruppe);
  return _ringeGruppe;
}

export function aktualisiereHimmelsKompass(kamera) {
  if (!kamera || !_anzeigeEl) return;
  kamera.getWorldDirection(_blickrichtung);
  const grad = THREE.MathUtils.radToDeg(Math.atan2(_blickrichtung.x, -_blickrichtung.z));
  const azimut = ((grad % 360) + 360) % 360;
  const hoehe = Math.round(THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(_blickrichtung.y, -1, 1))));
  _anzeigeEl.textContent = `${RICHTUNGEN[Math.round(azimut / 45) % 8]} · ${Math.round(azimut)}° (${hoehe >= 0 ? "+" : ""}${hoehe}°)`;
}

export function initialisiereSektorRadar(sternbilder, sternPositionen) {
  const box = document.createElement("div");
  box.id = "sektor-radar-hud";
  box.style.cssText = "position:fixed;bottom:10px;left:10px;z-index:900;padding:4px;background:rgba(4,10,26,0.72);color:#9ec8ff;font-size:0.5rem;pointer-events:auto;";
  box.textContent = "RADAR BEREIT";
  document.body.appendChild(box);
}

export function aktualisiereSektorRadar(kamera, w = 0) {}
export function initialisiereSternenLabels(p) {}
export function aktualisiereSternenLabels(k) {}