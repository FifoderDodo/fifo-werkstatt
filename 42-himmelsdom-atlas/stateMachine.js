// stateMachine.js – Zentrale State-Maschine (Store) für Fokus, Tour, Vergleich, Ruhe und Zeit
// Einzelne Quelle der Wahrheit, Module entkoppeln sich über Events/Subscriptions

const _state = {
  fokus: { sternbild: null, aktiv: false, uebergang: false },
  tour: { aktiv: false, index: 0, liste: [], sternbild: null },
  vergleich: { aktiv: false, liste: [] },
  ruhe: { aktiv: false },
  zeit: { datum: Date.now(), speed: 1, laeuft: true, ephemeridenOffset: 0 }
};

const _listeners = new Map();

function _emit(eventName, payload) {
  const cbs = _listeners.get(eventName);
  if (cbs) cbs.forEach(cb => cb(payload));
}

function _set(path, value) {
  const keys = path.split(".");
  let obj = _state;
  for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
  const old = obj[keys[keys.length - 1]];
  obj[keys[keys.length - 1]] = value;
  if (old !== value) _emit(path, value);
}

export const Store = {
  get(path) {
    const keys = path.split(".");
    let obj = _state;
    for (const k of keys) { if (obj === undefined) return undefined; obj = obj[k]; }
    return obj;
  },
  set(path, value) { _set(path, value); },
  on(eventName, callback) {
    if (!_listeners.has(eventName)) _listeners.set(eventName, []);
    _listeners.get(eventName).push(callback);
    return () => {
      const arr = _listeners.get(eventName);
      if (arr) { const i = arr.indexOf(callback); if (i >= 0) arr.splice(i, 1); }
    };
  },
  once(eventName, callback) {
    const off = this.on(eventName, (payload) => { off(); callback(payload); });
    return off;
  },
  emit: _emit,
  hydriere() {
    try {
      const gespeichertes = localStorage.getItem("himmelsdom_state");
      if (gespeichertes) Object.assign(_state, JSON.parse(gespeichertes));
    } catch (e) { console.error("Hydrierung fehlgeschlagen", e); }
  },
  // Kompatibilitäts-Aliase
  subscribe: (eventName, callback) => Store.on(eventName, callback),
  unsubscribe: (eventName, callback) => {
    const arr = _listeners.get(eventName);
    if (arr) { const i = arr.indexOf(callback); if (i >= 0) arr.splice(i, 1); }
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