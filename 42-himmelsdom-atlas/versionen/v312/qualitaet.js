/**
 * qualitaet.js: Adaptive Qualitätssteuerung (LOD, DPR, Shader-Skalierung)
 * Skaliert Bildqualität, Partikeldichte und Shader-Details dynamisch anhand der Framerate (30–144 Hz).
 */
export class AdaptiveQualitaet {
  constructor(renderer, szene) {
    this.renderer = renderer;
    this.szene = szene;
    
    this.fpsVerlauf = [];
    this.fensterGroesse = 45;
    this.durchschnittFps = 60;
    this.aktuelleStufe = 1; // 0: Sparsam (30 Hz/Mobile), 1: Ausgewogen (60 Hz), 2: Ultra (90-144 Hz)
    this.zielDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.letzteAnpassung = performance.now();
    this.anpassungsIntervall = 750; // ms

    this.badgeEl = document.getElementById("lodBadge");
    this._initialisierePunkteSchrumpfung();
  }

  _initialisierePunkteSchrumpfung() {
    // Schärfe Punkte: Mäßige unnatürlich große Partikel für gestochene Brillanz
    if (!this.szene) return;
    this.szene.traverse((obj) => {
      if (obj.isPoints && obj.material) {
        if (obj.material.size > 2.5) {
          obj.material.size = Math.min(obj.material.size, 1.8);
        }
      }
    });
  }

  aktualisiere(dt) {
    if (dt <= 0) return;
    const instantFps = 1 / dt;
    this.fpsVerlauf.push(instantFps);
    if (this.fpsVerlauf.length > this.fensterGroesse) {
      this.fpsVerlauf.shift();
    }

    const summe = this.fpsVerlauf.reduce((a, b) => a + b, 0);
    this.durchschnittFps = Math.round(summe / this.fpsVerlauf.length);

    const jetzt = performance.now();
    if (jetzt - this.letzteAnpassung > this.anpassungsIntervall) {
      this._bewerteQualitaet();
      this.letzteAnpassung = jetzt;
    }
  }

  _bewerteQualitaet() {
    const fps = this.durchschnittFps;
    const maxDpr = window.devicePixelRatio || 1;
    let neueStufe = this.aktuelleStufe;

    if (fps >= 85) {
      // 90-144 Hz High-Refresh-Display
      neueStufe = 2;
      this.zielDpr = Math.min(maxDpr, 2.0);
    } else if (fps >= 48) {
      // 60 Hz Standard
      neueStufe = 1;
      this.zielDpr = Math.min(maxDpr, 1.5);
    } else {
      // 30 Hz Sparmodus / Mobile Drosselung
      neueStufe = 0;
      this.zielDpr = Math.min(maxDpr, 1.0);
    }

    this.aktuelleStufe = neueStufe;
    this._wendeStufeAn();
  }

  _wendeStufeAn() {
    if (this.renderer) {
      this.renderer.setPixelRatio(this.zielDpr);
    }

    const stufenNamen = ["30Hz • Mobil/Eco", "60Hz • HQ Ausgewogen", "120Hz • Ultra/Brillant"];
    const farben = ["#ffd644", "#50e3c2", "#7fa8ff"];

    if (this.badgeEl) {
      this.badgeEl.textContent = `AUTO • ${this.durchschnittFps} FPS (${stufenNamen[this.aktuelleStufe]})`;
      this.badgeEl.style.borderColor = farben[this.aktuelleStufe];
      this.badgeEl.style.color = farben[this.aktuelleStufe];
    }

    // Shader- & Punkte-Feinjustierung
    this.szene.traverse((obj) => {
      if (obj.isPoints && obj.material) {
        // Nadelspitze Sternpunkte statt verwaschener Klumpen
        obj.material.sizeAttenuation = true;
        if (this.aktuelleStufe === 2) {
          obj.material.size = 1.35;
        } else if (this.aktuelleStufe === 1) {
          obj.material.size = 1.15;
        } else {
          obj.material.size = 0.95;
        }
      }
    });
  }
}