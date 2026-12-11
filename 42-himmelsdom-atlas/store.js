// Zentrale State-Maschine (Store) für Himmelsdom-Atlas
// Einzige Quelle der Wahrheit für Fokus, Tour, Vergleich, Ruhe, Zeit
// Module kommunizieren ausschließlich über Events/Subscriptions

const _listeners = new Map();
let _version = 0;

const _state = {
  // Fokus: aktuell ausgewähltes Sternbild (oder null)
  fokus: {
    sternbild: null,
    istAktiv: false,
    uebergangLaufend: false
  },

  // Tour: geführte Sternenreise
  tour: {
    aktiv: false,
    liste: [],
    aktuellerIndex: -1,
    autoWechsel: true,
    wechselIntervall: 30 // Sekunden
  },

  // Vergleich: zwei Sternbilder nebeneinander
  vergleich: {
    aktiv: false,
    links: null,
    rechts: null
  },

  // Ruhe-Modus: UI ausgeblendet für reines Sternen-Erlebnis
  ruhe: {
    aktiv: false,
    vorherigerZustand: null
  },

  // Zeit-Simulation
  zeit: {
    datum: new Date(),
    tempo: 1, // 1 = Echtzeit, 0 = pausiert, >1 = Zeitraffer
    folgen: true // Kamera folgt Himmelsrotation
  },

  // Intern: Versionszähler für Debug/Reactivity
  _version: 0
};

function _emit(eventName, payload) {
  const set = _listeners.get(eventName);
  if (set) set.forEach(cb => cb(payload));
  _state._version = ++_version;
}

function _set(path, value) {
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
  setFokus(sternbild) {
    const vorher = _state.fokus.sternbild;
    _set('fokus.sternbild', sternbild);
    _set('fokus.istAktiv', !!sternbild);
    _emit('fokus:wechsel', { sternbild, vorher });
  },

  setFokusUebergang(laufend) {
    _set('fokus.uebergangLaufend', laufend);
    _emit('fokus:uebergang', { laufend });
  },

  klarFokus() {
    this.setFokus(null);
  },

  // ----- TOUR -----
  setTourListe(liste) {
    _set('tour.liste', liste || []);
    _set('tour.aktuellerIndex', 0);
    _emit('tour:liste', { liste: _state.tour.liste });
  },

  starteTour() {
    if (_state.tour.liste.length === 0) return;
    _set('tour.aktiv', true);
    _set('tour.aktuellerIndex', 0);
    _emit('tour:start', { index: 0, sternbild: _state.tour.liste[0] });
  },

  stoppeTour() {
    _set('tour.aktiv', false);
    _emit('tour:stop', { index: _state.tour.aktuellerIndex });
  },

  umschalteTour() {
    if (_state.tour.aktiv) this.stoppeTour();
    else this.starteTour();
  },

  naechsteStation() {
    if (!_state.tour.aktiv || _state.tour.liste.length === 0) return;
    const neu = (_state.tour.aktuellerIndex + 1) % _state.tour.liste.length;
    _set('tour.aktuellerIndex', neu);
    _emit('tour:wechsel', { index: neu, sternbild: _state.tour.liste[neu] });
  },

  vorherigeStation() {
    if (!_state.tour.aktiv || _state.tour.liste.length === 0) return;
    const neu = (_state.tour.aktuellerIndex - 1 + _state.tour.liste.length) % _state.tour.liste.length;
    _set('tour.aktuellerIndex', neu);
    _emit('tour:wechsel', { index: neu, sternbild: _state.tour.liste[neu] });
  },

  setzeStation(index) {
    if (index < 0 || index >= _state.tour.liste.length) return;
    _set('tour.aktuellerIndex', index);
    _emit('tour:wechsel', { index, sternbild: _state.tour.liste[index] });
  },

  setAutoWechsel(an) {
    _set('tour.autoWechsel', an);
    _emit('tour:auto', { an });
  },

  // ----- VERGLEICH -----
  starteVergleich(links, rechts) {
    _set('vergleich.aktiv', true);
    _set('vergleich.links', links);
    _set('vergleich.rechts', rechts);
    _emit('vergleich:start', { links, rechts });
  },

  stoppeVergleich() {
    _set('vergleich.aktiv', false);
    _set('vergleich.links', null);
    _set('vergleich.rechts', null);
    _emit('vergleich:stop', {});
  },

  setzeVergleichSeite(seite, sternbild) {
    if (seite === 'links' || seite === 'rechts') {
      _set(`vergleich.${seite}`, sternbild);
      _emit('vergleich:seite', { seite, sternbild });
    }
  },

  // ----- RUHE -----
  aktiviereRuhe() {
    if (_state.ruhe.aktiv) return;
    _set('ruhe.aktiv', true);
    _set('ruhe.vorgaengerZustand', {
      fokus: _state.fokus.sternbild,
      tour: _state.tour.aktiv,
      vergleich: _state.vergleich.aktiv
    });
    _emit('ruhe:an', {});
  },

  deaktiviereRuhe() {
    if (!_state.ruhe.aktiv) return;
    const vor = _state.ruhe.vorgaengerZustand;
    _set('ruhe.aktiv', false);
    _set('ruhe.vorgaengerZustand', null);
    _emit('ruhe:aus', { vorgaenger: vor });
  },

  umschalteRuhe() {
    if (_state.ruhe.aktiv) this.deaktiviereRuhe();
    else this.aktiviereRuhe();
  },

  // ----- ZEIT -----
  setZeit(datum) {
    const alt = _state.zeit.datum;
    _set('zeit.datum', datum instanceof Date ? datum : new Date(datum));
    _emit('zeit:wechsel', { datum: _state.zeit.datum, alt });
  },

  setTempo(tempo) {
    _set('zeit.tempo', Math.max(0, tempo));
    _emit('zeit:tempo', { tempo: _state.zeit.tempo });
  },

  setFolgeHimmel(an) {
    _set('zeit.folgen', an);
    _emit('zeit:folge', { an });
  },

  jetzt() {
    this.setZeit(new Date());
  },

  // ----- HILFSFUNKTIONEN -----
  getSnapshot() {
    return {
      fokus: _state.fokus.sternbild,
      tourAktiv: _state.tour.aktiv,
      tourIndex: _state.tour.aktuellerIndex,
      vergleichAktiv: _state.vergleich.aktiv,
      ruheAktiv: _state.ruhe.aktiv,
      zeit: _state.zeit.datum,
      tempo: _state.zeit.tempo
    };
  },

  // Alias für on() – kompatibel zu Code, der subscribe() nutzt
  subscribe(eventName, callback) {
    return this.on(eventName, callback);
  }
};

export default Store;