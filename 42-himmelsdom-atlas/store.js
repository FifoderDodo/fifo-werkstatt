// store.js – Zentrale State-Maschine für Himmelsdom-Atlas (Vorbereitung M34)
// Verwaltet Fokus, Tour, Vergleich, Ruhe-Modus und Zeit als einzige Quelle der Wahrheit.

export const Store = (() => {
  const _state = {
    // Fokus-Zustand
    fokusSternbild: null,        // aktuell fokussiertes Sternbild
    fokusAktiv: false,           // ob eine Fokus-Animation läuft
    
    // Tour-Modus (Sternen-Reise)
    tourAktiv: false,
    tourIndex: 0,
    tourListe: [],
    
    // Vergleichsmodus
    vergleichAktiv: false,
    vergleichListe: [],          // max 2 Sternbilder
    
    // Ruhe-Modus (HUD ausblenden)
    ruheModus: false,
    
    // Zeit-Simulation
    zeit: {
      datum: new Date(),         // aktuelles Simulationsdatum
      tempo: 1,                  // Zeitraffer-Faktor
      echtzeit: true             // true = folgt Systemzeit
    },
    
    // Kamera-Ziel für sanfte Übergänge
    kameraZiel: null,            // { position, target, dauer }
    
    // UI-Zustand
    katalogOffen: false,
    infoKarteOffen: false
  };

  const _listeners = new Map();  // eventName -> Set<callback>

  function _emit(eventName, payload) {
    const set = _listeners.get(eventName);
    if (set) set.forEach(cb => cb(payload));
  }

  // Öffentliche API
  return {
    // State lesen (immer Kopie zurückgeben)
    getState() {
      return JSON.parse(JSON.stringify(_state));
    },

    // Fokus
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

    // Tour
    setTour(liste, startIndex = 0) {
      _state.tourListe = liste;
      _state.tourIndex = startIndex;
      _state.tourAktiv = liste.length > 0;
      _emit('tour:change', { liste, index: startIndex, aktiv: _state.tourAktiv });
    },
    nextTourStation() {
      if (!_state.tourAktiv || _state.tourListe.length === 0) return;
      _state.tourIndex = (_state.tourIndex + 1) % _state.tourListe.length;
      _emit('tour:station', { 
        index: _state.tourIndex, 
        sternbild: _state.tourListe[_state.tourIndex] 
      });
    },
    stopTour() {
      _state.tourAktiv = false;
      _emit('tour:stop', {});
    },

    // Vergleich
    toggleVergleich(sternbild) {
      const idx = _state.vergleichListe.findIndex(s => s?.name === sternbild.name);
      if (idx >= 0) {
        _state.vergleichListe.splice(idx, 1);
      } else if (_state.vergleichListe.length < 2) {
        _state.vergleichListe.push(sternbild);
      } else {
        _state.vergleichListe.shift();
        _state.vergleichListe.push(sternbild);
      }
      _state.vergleichAktiv = _state.vergleichListe.length > 0;
      _emit('vergleich:change', { liste: [..._state.vergleichListe], aktiv: _state.vergleichAktiv });
    },
    clearVergleich() {
      _state.vergleichListe.length = 0;
      _state.vergleichAktiv = false;
      _emit('vergleich:clear', {});
    },

    // Ruhe-Modus
    setRuheModus(an) {
      _state.ruheModus = an;
      _emit('ruhe:change', { an });
    },
    toggleRuheModus() {
      this.setRuheModus(!_state.ruheModus);
    },

    // Zeit
    setZeit(datum, tempo = 1, echtzeit = false) {
      _state.zeit.datum = datum instanceof Date ? datum : new Date(datum);
      _state.zeit.tempo = tempo;
      _state.zeit.echtzeit = echtzeit;
      _emit('zeit:change', { ..._state.zeit });
    },
    tickZeit(dtSekunden) {
      if (!_state.zeit.echtzeit) {
        _state.zeit.datum = new Date(_state.zeit.datum.getTime() + dtSekunden * 1000 * _state.zeit.tempo);
        _emit('zeit:tick', { datum: _state.zeit.datum });
      }
    },

    // Kamera-Übergang
    setKameraZiel(position, target, dauer = 1.5) {
      _state.kameraZiel = { position, target, dauer, start: performance.now() / 1000 };
      _emit('kamera:ziel', _state.kameraZiel);
    },
    clearKameraZiel() {
      _state.kameraZiel = null;
      _emit('kamera:ziel:clear', {});
    },

    // UI
    setKatalogOffen(an) {
      _state.katalogOffen = an;
      _emit('ui:katalog', { an });
    },
    setInfoKarteOffen(an) {
      _state.infoKarteOffen = an;
      _emit('ui:infokarte', { an });
    },

    // Event-System
    on(eventName, callback) {
      if (!_listeners.has(eventName)) _listeners.set(eventName, new Set());
      _listeners.get(eventName).add(callback);
      return () => this.off(eventName, callback);
    },
    off(eventName, callback) {
      const set = _listeners.get(eventName);
      if (set) set.delete(callback);
    }
  };
})();