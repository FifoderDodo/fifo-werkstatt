// stateMachine.js – Zentrale State-Maschine (Store) für Fokus, Tour, Vergleich, Ruhe und Zeit
// Einzelne Quelle der Wahrheit, Module entkoppeln sich über Events/Subscriptions

export const Store = {
  _state: {
    fokus: { sternbild: null, aktiv: false, uebergang: false },
    tour: { aktiv: false, index: 0, liste: [], sternbild: null },
    vergleich: { aktiv: false, liste: [] },
    ruhe: { aktiv: false },
    zeit: { datum: Date.now(), speed: 1, laeuft: true, ephemeridenOffset: 0 },
    ansicht: { kontrastHoch: false },
    shader: { debug: false }
  },
  _listeners: new Map(),

  get(path) {
    const keys = path.split(".");
    let obj = this._state;
    for (const k of keys) { if (obj === undefined) return undefined; obj = obj[k]; }
    return obj;
  },
  set(path, value) {
    const keys = path.split(".");
    let obj = this._state;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]] || typeof obj[keys[i]] !== "object") obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    const old = obj[keys[keys.length - 1]];
    if (old !== value) {
      obj[keys[keys.length - 1]] = value;
      this.emit(path, value);
    }
  },
  emit(eventName, payload) {
    const cbs = this._listeners.get(eventName);
    if (cbs) cbs.forEach(cb => cb(payload));
  },
  on(eventName, callback) {
    if (!this._listeners.has(eventName)) this._listeners.set(eventName, []);
    this._listeners.get(eventName).push(callback);
    return () => {
      const arr = this._listeners.get(eventName);
      if (arr) { const i = arr.indexOf(callback); if (i >= 0) arr.splice(i, 1); }
    };
  },
  subscribe(eventName, callback) {
    return this.on(eventName, callback);
  },
  hydriere() {
    try {
      const gespeichertes = localStorage.getItem("himmelsdom_state");
      if (gespeichertes) {
        const geladen = JSON.parse(gespeichertes);
        Object.assign(this._state, geladen);
        Object.keys(this._state).forEach(key => this.emit(key, this._state[key]));
      }
    } catch (e) { console.error("Hydrierung fehlgeschlagen", e); }
  }
};

// Vordefinierte Events als Konstanten
export const Events = {
  FOKUS_WECHSEL: "fokus:wechsel",
  TOUR_WECHSEL: "tour:wechsel",
  TOUR_FOKUS: "tour:fokus",
  TOUR_PULS: "tour:puls",
  VERGLEICH_START: "vergleich:start",
  VERGLEICH_STOP: "vergleich:stop",
  RUHE_AN: "ruhe:an",
  RUHE_AUS: "ruhe:aus",
  ZEIT_AENDERUNG: "zeit:aenderung",
  BESUCHT_AENDERUNG: "besucht:aenderung",
  NOTIZ_AENDERUNG: "notiz:aenderung",
  SPEKTRAL_TOGGLE: "spektral:toggle"
};