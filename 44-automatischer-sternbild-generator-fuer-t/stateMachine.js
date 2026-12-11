/**
 * Simple State‑Machine für das asynchrone Laden von Sternbild‑Daten.
 * Zustände:
 *   idle   – nichts läuft
 *   loading – ein Fetch‑Vorgang ist aktiv
 *   ready   – Daten wurden geladen, Group ist erzeugt
 *   error   – Fehler beim Laden
 *
 * Die Klasse kümmert sich um das Caching, sodass wiederholte Aufrufe
 * desselben Sternbild‑Namens keine zusätzlichen Netzwerk‑Requests erzeugen.
 */
import { erzeugeSternbild } from "./sternbild.js";

export class SternbildLoader {
  constructor() {
    this.state = "idle";
    this.cache = new Map(); // name → THREE.Group
  }

  async load(name) {
    if (this.cache.has(name)) {
      this.state = "ready";
      return this.cache.get(name);
    }
    this.state = "loading";
    try {
      const response = await fetch(`./data/${name}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      // Erwartet: { sterne: [...], verbindungen: [...] }
      const group = erzeugeSternbildFromData(data);
      this.cache.set(name, group);
      this.state = "ready";
      return group;
    } catch (e) {
      console.error("Fehler beim Laden des Sternbilds:", e);
      this.state = "error";
      // Fallback: leeres Group zurückgeben, damit UI nicht abstürzt
      const fallback = new THREE.Group();
      this.cache.set(name, fallback);
      return fallback;
    }
  }
}

// Hilfsfunktion, die aus rohen Daten ein Sternbild‑Group erzeugt.
// Nutzt die bestehenden Funktionen aus sternbild.js, die bereits
// mit einem Daten‑Objekt arbeiten können.
function erzeugeSternbildFromData(daten) {
  // Wir erzeugen ein temporäres Szene‑Container, weil erzeugeSternbild
  // momentan eine Szene erwartet. Wir übergeben ein Dummy‑Object3D.
  const dummySzene = new THREE.Group();
  const group = erzeugeSternbild(dummySzene, daten);
  // Das eigentliche Group-Objekt ist das erste Kind der Dummy‑Szene.
  return group || new THREE.Group();
}

// Export einer Singleton‑Instanz für einfachen Gebrauch
export const loader = new SternbildLoader();

/**
 * Convenience‑Funktion, die das Laden kapselt und das fertige Group‑Objekt zurückgibt.
 */
export function loadSternbild(name) {
  return loader.load(name);
}