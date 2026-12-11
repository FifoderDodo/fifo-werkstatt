// Sternen-Reise-Modus (Auto-Tour) durch ausgewählte Sternbilder

const BEVORZUGTE_NAMEN = [
  "Orion",
  "Großer Wagen",
  "Kassiopeia",
  "Schwan",
  "Skorpion",
  "Leier",
  "Löwe",
  "Stier",
  "Zwillinge"
];

const MINDEST_STATIONEN = 6;
const VERWEILZEIT_SEKUNDEN = 6.0;

let _tourListe = [];
let _beiStationWechsel = null;
let _aktiv = false;
let _retikelAktiv = false;
let _aktuellerIndex = 0;
let _letzterWechsel = 0;

let _buttonEl = null;
let _statusEl = null;

/**
 * Stellt eine Auswahl von mindestens 6 Sternbildern für die Rundreise zusammen.
 */
function waehleTourSternbilder(sternbilder) {
  if (!Array.isArray(sternbilder) || sternbilder.length === 0) return [];

  const ausgewaehlt = [];
  const gesehen = new Set();

  for (const wunschName of BEVORZUGTE_NAMEN) {
    const treffer = sternbilder.find(
      (sb) => sb && sb.name && sb.name.toLowerCase() === wunschName.toLowerCase()
    );
    if (treffer && !gesehen.has(treffer)) {
      gesehen.add(treffer);
      ausgewaehlt.push(treffer);
    }
  }

  // Falls weniger als 6 Treffer vorliegen, gleichmäßig aus dem Katalog auffüllen
  if (ausgewaehlt.length < MINDEST_STATIONEN) {
    const schritt = Math.max(1, Math.floor(sternbilder.length / MINDEST_STATIONEN));
    for (let i = 0; i < sternbilder.length && ausgewaehlt.length < MINDEST_STATIONEN; i += schritt) {
      const kandidat = sternbilder[i];
      if (kandidat && !gesehen.has(kandidat)) {
        gesehen.add(kandidat);
        ausgewaehlt.push(kandidat);
      }
    }
  }

  return ausgewaehlt;
}

/**
 * Erzeugt das kompakte UI-Overlay für den Sternen-Reise-Modus.
 */
function erstelleReiseUI() {
  if (document.getElementById("sternen-reise-ui")) return;

  const container = document.createElement("div");
  container.id = "sternen-reise-ui";
  Object.assign(container.style, {
    position: "fixed",
    top: "14px",
    right: "14px",
    zIndex: "1000",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "0.4rem",
    fontFamily: "monospace"
  });

  const button = document.createElement("button");
  button.type = "button";
  button.className = "hud-glas hud-knopf atlas-btn";
  button.textContent = "✦ Sternen-Reise starten";

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    umschalteSternenReise();
  });

  const status = document.createElement("div");
  status.className = "hud-glas";
  status.textContent = "";
  Object.assign(status.style, {
    color: "#ffcc66",
    borderColor: "rgba(255, 204, 102, 0.32)",
    padding: "0.28rem 0.65rem",
    fontSize: "0.76rem",
    display: "none"
  });

  container.appendChild(button);
  container.appendChild(status);
  document.body.appendChild(container);

  _buttonEl = button;
  _statusEl = status;
}

function aktualisiereUI() {
  if (!_buttonEl || !_statusEl) return;

  if (_aktiv && _tourListe.length > 0) {
    const aktuell = _tourListe[_aktuellerIndex];
    _buttonEl.textContent = "❚❚ Sternen-Reise stoppen";
    _buttonEl.style.borderColor = "rgba(255, 204, 102, 0.7)";
    _buttonEl.style.background = "rgba(32, 26, 56, 0.88)";
    _statusEl.textContent = `Station ${_aktuellerIndex + 1}/${_tourListe.length}: ${aktuell.name}`;
    _statusEl.style.display = "block";
    // Visuelles Feedback im 3D-Raum: Retikel-Ring an aktueller Station
    if (!_retikelAktiv) {
      Store.emit("tour:fokus", { sternbild: aktuell, index: _aktuellerIndex, gesamt: _tourListe.length });
      _retikelAktiv = true;
    } else {
      Store.emit("tour:fokus", { sternbild: aktuell, index: _aktuellerIndex, gesamt: _tourListe.length });
    }
  } else {
    _buttonEl.textContent = "✦ Sternen-Reise starten";
    _buttonEl.style.borderColor = "";
    _buttonEl.style.background = "";
    _statusEl.style.display = "none";
    if (_retikelAktiv) {
      Store.emit("tour:fokus", { sternbild: null, index: -1, gesamt: 0 });
      _retikelAktiv = false;
    }
  }
}

/**
 * Initialisiert den Sternen-Reise-Modus mit Katalogdaten und Kamera-Callback.
 */
export function initialisiereSternenReise(sternbilder, beiStationWechsel) {
  _tourListe = waehleTourSternbilder(sternbilder);
  _beiStationWechsel = beiStationWechsel;
  erstelleReiseUI();
  aktualisiereUI();

  window.addEventListener("keydown", (event) => {
    if (event.key === "t" || event.key === "T") {
      umschalteSternenReise();
    }
  });
}

/**
 * Startet die geführte Rundreise bei der aktuellen Station.
 */
export function starteSternenReise() {
  if (_tourListe.length === 0 || typeof _beiStationWechsel !== "function") return;

  _aktiv = true;
  _aktuellerIndex = 0;
  _letzterWechsel = performance.now() / 1000;

  aktualisiereUI();
  _beiStationWechsel(_tourListe[_aktuellerIndex]);
}

/**
 * Beendet die geführte Rundreise.
 */
export function stoppeSternenReise() {
  if (!_aktiv) return;
  _aktiv = false;
  aktualisiereUI();
}

/**
 * Schaltet zwischen aktiver Auto-Tour und manuellem Modus um.
 */
export function umschalteSternenReise() {
  if (_aktiv) {
    stoppeSternenReise();
  } else {
    starteSternenReise();
  }
}

/**
 * Gibt zurück, ob die Auto-Tour gerade aktiv ist.
 */
export function istSternenReiseAktiv() {
  return _aktiv;
}

/**
 * Prüft im Animations-Loop, ob zur nächsten Station weitergeflogen werden soll.
 */
export function aktualisiereSternenReise() {
  if (!_aktiv || _tourListe.length === 0 || typeof _beiStationWechsel !== "function") return;

  const jetzt = performance.now() / 1000;
  if (jetzt - _letzterWechsel >= VERWEILZEIT_SEKUNDEN) {
    _aktuellerIndex = (_aktuellerIndex + 1) % _tourListe.length;
    _letzterWechsel = jetzt;
    aktualisiereUI();
    _beiStationWechsel(_tourListe[_aktuellerIndex]);
  }
  // Retikel-Puls aktualisieren (läuft über Store-Event in himmel.js)
  if (_retikelAktiv && _tourListe.length > 0) {
    Store.emit("tour:puls", { zeit: jetzt, index: _aktuellerIndex });
  }
}