// store.js – Zentrale State-Maschine für Himmelsdom-Atlas (M34)
// Einzige Quelle der Wahrheit für Fokus, Tour, Vergleich, Ruhe, Zeit
// Module abonnieren Events, statt sich gegenseitig aufzurufen

const _state = {
  // Fokus
  fokusSternbild: null,
  fokusAktiv: false,
  
  // Tour / Sternenreise
  tourListe: [],
  tourIndex: 0,
  tourAktiv: false,
  
  // Vergleichsmodus
  vergleichsListe: [],
  vergleichsModusAktiv: false,
  
  // Ruhe-Modus (HUD ausblenden)
  ruheModus: false,
  
  // Zeit-Simulation
  simulierteZeit: null,  // Date-Objekt oder null = Echtzeit
  zeitFaktor: 1,         // 1 = Echtzeit, >1 = Zeitraffer, <0 = rückwärts
  
  // UI-Zustand
  katalogOffen: true,
  kompassSichtbar: true,
  infoKarteOffen: false,
  
  // Intern
  _version: 0
};

const _listeners = new Map();

function _emit(eventName, payload) {
  const set = _listeners.get(eventName);
  if (set) set.forEach(cb => cb(payload));
  _state._version++;
}

function _set(path, value) {
  // Einfacher Pfad-Setter: "tour.liste" -> _state.tour.liste = value
  const keys = path.split('.');
  let obj = _state;
  for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
  obj[keys[keys.length - 1]] = value;
}

// Öffentliche API
export const Store = {
  // State lesen (immer Kopie, keine Mutation von außen)
  getState() {
    return JSON.parse(JSON.stringify(_state));
  },
  
  // Generisches Subscribe
  on(eventName, callback) {
    if (!_listeners.has(eventName)) _listeners.set(eventName, new Set());
    _listeners.get(eventName).add(callback);
    return () => _listeners.get(eventName).delete(callback); // Unsubscribe-Fn
  },
  
  once(eventName, callback) {
    const off = this.on(eventName, (payload) => {
      callback(payload);
      off();
    });
    return off;
  },

  // ----- FOKUS -----
  setFokus(sternbild, aktiv = true) {
    _state.fokusSternbild = sternbild;
    _state.fokusAktiv = aktiv;
    _emit('fokus:change', { sternbild, aktiv });
  },
  clearFokus() {
    _state.fokusSternbild = null;
    _state.fokusAktiv = false;
    _emit('fokus:clear', {});
  },

  // ----- TOUR / STERNENREISE -----
  setTour(liste, startIndex = 0) {
    _state.tourListe = liste;
    _state.tourIndex = Math.max(0, Math.min(startIndex, liste.length - 1));
    _state.tourAktiv = liste.length > 0;
    _emit('tour:change', { 
      liste, 
      index: _state.tourIndex, 
      aktiv: _state.tourAktiv,
      current: liste[_state.tourIndex] 
    });
  },
  nextTourStation() {
    if (!_state.tourAktiv || _state.tourListe.length === 0) return;
    _state.tourIndex = (_state.tourIndex + 1) % _state.tourListe.length;
    _emit('tour:change', { 
      liste: _state.tourListe, 
      index: _state.tourIndex, 
      aktiv: true,
      current: _state.tourListe[_state.tourIndex] 
    });
  },
  prevTourStation() {
    if (!_state.tourAktiv || _state.tourListe.length === 0) return;
    _state.tourIndex = (_state.tourIndex - 1 + _state.tourListe.length) % _state.tourListe.length;
    _emit('tour:change', { 
      liste: _state.tourListe, 
      index: _state.tourIndex, 
      aktiv: true,
      current: _state.tourListe[_state.tourIndex] 
    });
  },
  stopTour() {
    _state.tourAktiv = false;
    _emit('tour:stop', {});
  },

  // ----- VERGLEICH -----
  toggleVergleich(sternbild) {
    const idx = _state.vergleichsListe.findIndex(s => s && s.name === sternbild.name);
    if (idx >= 0) {
      _state.vergleichsListe.splice(idx, 1);
    } else {
      _state.vergleichsListe.push(sternbild);
      if (_state.vergleichsListe.length > 2) _state.vergleichsListe.shift();
    }
    _state.vergleichsModusAktiv = _state.vergleichsListe.length > 0;
    _emit('vergleich:change', { 
      liste: _state.vergleichsListe, 
      aktiv: _state.vergleichsModusAktiv 
    });
  },
  clearVergleich() {
    _state.vergleichsListe.length = 0;
    _state.vergleichsModusAktiv = false;
    _emit('vergleich:clear', {});
  },

  // ----- RUHE-MODUS -----
  setRuheModus(an) {
    _state.ruheModus = an;
    _emit('ruhe:change', { aktiv: an });
  },
  toggleRuheModus() {
    this.setRuheModus(!_state.ruheModus);
  },

  // ----- ZEIT -----
  setZeit(dateOrNull, faktor = 1) {
    _state.simulierteZeit = dateOrNull;
    _state.zeitFaktor = faktor;
    _emit('zeit:change', { zeit: dateOrNull, faktor });
  },
  setZeitFaktor(faktor) {
    _state.zeitFaktor = faktor;
    _emit('zeit:faktor', { faktor });
  },

  // ----- UI-ZUSTAND -----
  setKatalogOffen(an) {
    _state.katalogOffen = an;
    _emit('ui:katalog', { offen: an });
  },
  setKompassSichtbar(an) {
    _state.kompassSichtbar = an;
    _emit('ui:kompass', { sichtbar: an });
  },
  setInfoKarteOffen(an, sternbild = null) {
    _state.infoKarteOffen = an;
    _emit('ui:infokarte', { offen: an, sternbild });
  },

  // Hilfsgetter für häufige Abfragen
  get fokus() { return { sternbild: _state.fokusSternbild, aktiv: _state.fokusAktiv }; },
  get tour() { return { liste: _state.tourListe, index: _state.tourIndex, aktiv: _state.tourAktiv, current: _state.tourListe[_state.tourIndex] }; },
  get vergleich() { return { liste: _state.vergleichsListe, aktiv: _state.vergleichsModusAktiv }; },
  get ruhe() { return _state.ruheModus; },
  get zeit() { return { zeit: _state.simulierteZeit, faktor: _state.zeitFaktor }; }
};

export default Store;