// katalogUI.js – Katalog-UI, Filter, Tooltip, SVG-Export, Atlas-Export, Notizen
import { Store, Events } from "./SceneBootstrap.js";
import { exportiereAtlasSerie } from "./kameraSteuerung.js";
import { gibSternPositionen } from "./himmel.js";
import { spieleSternBeruehrungKlang } from "./infokarte.js";

const STORAGE_NOTIZEN = "himmelsdom-notizen";
const STORAGE_LESEZEICHEN = "himmelsdom-lesezeichen";
let _notizen = {};
let _lesezeichen = new Set();

function ladeDaten() {
  try {
    const n = localStorage.getItem(STORAGE_NOTIZEN);
    if (n) _notizen = JSON.parse(n);
    const l = localStorage.getItem(STORAGE_LESEZEICHEN);
    if (l) _lesezeichen = new Set(JSON.parse(l));
  } catch (_) {}
}
ladeDaten();

export function gibNotiz(name) {
  return _notizen[name] || "";
}

export function setzeNotiz(name, text) {
  _notizen[name] = text;
  try {
    localStorage.setItem(STORAGE_NOTIZEN, JSON.stringify(_notizen));
  } catch (_) {}
}

export function aktualisiereStatus(text, istPuls = false) {
  const st = document.getElementById("atlasStatus");
  if (!st) return;
  st.textContent = text;
  if (istPuls) {
    st.classList.add("status-puls");
    setTimeout(() => st.classList.remove("status-puls"), 3000);
  }
}

export function initialisiereKatalog(sternbilder, containerEl, onWaehle = null) {
  if (!containerEl || !Array.isArray(sternbilder)) return;
  
  const suche = document.createElement("input");
  suche.type = "search";
  suche.className = "katalog-suche";
  suche.placeholder = "Suchen (Enter)...";
  suche.setAttribute("aria-label", "Sternbilder suchen");
  containerEl.appendChild(suche);

  let aktiverKategorieFilter = "alle";

  const filterBar = document.createElement("div");
  filterBar.className = "filter-bar";
  filterBar.setAttribute("role", "group");
  filterBar.setAttribute("aria-label", "Filterkategorien");
  
  const kategorien = [
    { id: "alle", label: "Alle" },
    { id: "fav", label: "★ Fav" },
    { id: "zodiak", label: "Zodiak" },
    { id: "nord", label: "Nord" },
    { id: "sued", label: "Süd" }
  ];

  kategorien.forEach((kat) => {
    const chip = document.createElement("button");
    const istAktiv = kat.id === aktiverKategorieFilter;
    chip.className = `filter-chip ${istAktiv ? "aktiv" : ""}`;
    chip.textContent = kat.label;
    chip.setAttribute("aria-pressed", istAktiv ? "true" : "false");
    chip.onclick = () => {
      aktiverKategorieFilter = kat.id;
      filterBar.querySelectorAll(".filter-chip").forEach(c => {
        c.classList.remove("aktiv");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("aktiv");
      chip.setAttribute("aria-pressed", "true");
      zeichneListe(suche.value);
      aktualisiereStatus(`Filter: ${kat.label}`);
    };
    filterBar.appendChild(chip);
  });
  containerEl.appendChild(filterBar);

  const liste = document.createElement("div");
  liste.className = "katalog-liste";
  containerEl.appendChild(liste);

  const zodiakNamen = new Set(["Widder", "Stier", "Zwillinge", "Krebs", "Löwe", "Jungfrau", "Waage", "Skorpion", "Schütze", "Steinbock", "Wassermann", "Fische"]);
  const besuchtSet = Store.get("besucht") || new Set();

  const filterMatch = (sb, q, kat) => {
    if (q && !sb.name.toLowerCase().includes(q) && !(sb.latein || "").toLowerCase().includes(q)) return false;
    if (kat === "fav") return _lesezeichen.has(sb.name);
    if (kat === "zodiak") return sb.zodiak || sb.kategorie === "zodiak" || zodiakNamen.has(sb.name);
    if (kat === "nord") return sb.hemisphaere === "nord" || (sb.sektor !== undefined && sb.sektor < 6) || (sb.deklinationsGrad !== undefined && sb.deklinationsGrad >= 0);
    if (kat === "sued") return sb.hemisphaere === "sued" || (sb.sektor !== undefined && sb.sektor >= 6) || (sb.deklinationsGrad !== undefined && sb.deklinationsGrad < 0);
    return true;
  };

  function zeichneListe(filter = "") {
    const q = filter.trim().toLowerCase();
    const fragment = document.createDocumentFragment();
    
    // Sortierung: Favoriten zuerst, dann Name
    const sortiert = [...sternbilder].sort((a, b) => {
      const favA = _lesezeichen.has(a.name), favB = _lesezeichen.has(b.name);
      if (favA !== favB) return favB ? 1 : -1;
      return a.name.localeCompare(b.name);
    });

    let anzTreffer = 0;
    sortiert.forEach((sb) => {
      if (!filterMatch(sb, q, aktiverKategorieFilter)) return;
      anzTreffer++;
      const row = document.createElement("div");
      row.style.display = "flex"; row.style.gap = "2px";
      row.style.marginBottom = "1px";
      
      const btn = document.createElement("button");
      btn.className = "hud-knopf katalog-eintrag";
      btn.style.flex = "1"; btn.style.fontSize = "0.72rem"; btn.style.textAlign = "left";
      const istFav = _lesezeichen.has(sb.name);
      btn.innerHTML = `<span style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">${istFav ? '★ ' : ''}${sb.name}</span> <small style="opacity:0.4">${besuchtSet.has(sb.name) ? '✦' : ''}</small>`;
      btn.setAttribute("aria-label", `${sb.name} anzeigen`);
      btn.onclick = () => {
        if (onWaehle) onWaehle(sb);
        else Store.emit(Events.FOKUS_WECHSEL, { sternbild: sb });
        aktualisiereStatus(sb.name, true);
      };
      
      const fav = document.createElement("button");
      fav.className = "hud-knopf"; fav.innerHTML = istFav ? "★" : "☆";
      fav.style.fontSize = "0.6rem"; fav.style.padding = "0 5px";
      fav.title = istFav ? "Von Lesezeichen entfernen" : "Zu Lesezeichen hinzufügen";
      fav.onclick = (e) => {
        e.stopPropagation();
        if (istFav) _lesezeichen.delete(sb.name); else _lesezeichen.add(sb.name);
        localStorage.setItem(STORAGE_LESEZEICHEN, JSON.stringify([..._lesezeichen]));
        zeichneListe(suche.value);
        Store.emit(Events.LESEZEICHEN_AENDERUNG, { name: sb.name, aktiv: !istFav });
      };
      row.append(btn, fav); fragment.appendChild(row);
    });
    
    liste.innerHTML = "";
    liste.appendChild(fragment);

    const stEl = document.getElementById("katalogStatus");
    if (stEl) stEl.textContent = `${anzTreffer} Sternbilder gelistet`;
  }

  suche.onkeydown = (e) => {
    if (e.key === "Enter") {
      const treffer = sternbilder.find(sb => filterMatch(sb, suche.value.trim().toLowerCase()));
      if (treffer) Store.emit(Events.FOKUS_WECHSEL, { sternbild: treffer });
    }
  };
  suche.oninput = () => zeichneListe(suche.value);
  Store.subscribe(Events.BESUCHT_AENDERUNG, () => zeichneListe(suche.value));
  zeichneListe();
}

export function initialisiereHoverTooltip({ renderer, kamera, sternMesh, sternZuSternbild, istZiehenAktiv }) {
  if (!renderer || !kamera || !sternMesh) return;

  const tip = document.createElement("div");
  tip.id = "sternTooltip";
  tip.className = "hud-glas";
  tip.style.cssText = "position:fixed;pointer-events:none;z-index:950;padding:4px 9px;font-size:0.70rem;display:none;white-space:nowrap;border-radius:6px;box-shadow:0 0 15px rgba(0,0,0,0.5);";
  document.body.appendChild(tip);

  const ray = new THREE.Raycaster();
  ray.params.Points.threshold = 2.15;
  const maus = new THREE.Vector2();
  let letzterHoverStern = -1;

  renderer.domElement.addEventListener("pointermove", (e) => {
    if ((istZiehenAktiv && istZiehenAktiv()) || !kamera || !sternMesh || !sternMesh.geometry) {
      tip.style.display = "none";
      letzterHoverStern = -1;
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    maus.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    maus.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
    ray.setFromCamera(maus, kamera);
    const hits = ray.intersectObject(sternMesh);
    if (hits && hits.length > 0) {
      const idx = hits[0].index;
      if (idx === undefined || !sternZuSternbild) return;
      const sb = sternZuSternbild.get(idx);
      if (sb) {
        if (letzterHoverStern !== idx) {
          letzterHoverStern = idx;
          if (typeof spieleSternBeruehrungKlang === "function") {
            spieleSternBeruehrungKlang(sb, idx);
          }
        }
        tip.textContent = `${sb.name} (${sb.latein || ""})`;
        tip.style.left = `${Math.min(window.innerWidth - 180, e.clientX + 14)}px`;
        tip.style.top = `${Math.max(10, e.clientY - 24)}px`;
        tip.style.display = "block";
        return;
      }
    }
    letzterHoverStern = -1;
    tip.style.display = "none";
  });
}

function _escapeXml(str = "") {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// M197: Taktiler Sternenkarten-Export 2.0 – Braille (Marburg), taktiles Gitter, taktile Strichstärken
export function erzeugeVektorSternkarteSVG(sternbild, sternPositionen = gibSternPositionen(), optionen = {}) {
  const {
    braille = false,
    taktilesGitter = false,
    marburg = true,
    umriss = true,
    breite = 1050,
    hoehe = 700
  } = optionen;
  const groesse = Math.max(breite, hoehe);
  if (!sternbild || !sternPositionen) return "";
  const cx = groesse / 2, cy = groesse / 2, radius = groesse * 0.41;
  const paare = sternbild.indices || [];
  const punktMap = new Map();

  for (const [a, b] of paare) {
    for (const idx of [a, b]) {
      if (!punktMap.has(idx) && idx * 3 + 2 < sternPositionen.length) {
        punktMap.set(idx, new THREE.Vector3(sternPositionen[idx * 3], sternPositionen[idx * 3 + 1], sternPositionen[idx * 3 + 2]));
      }
    }
  }

  const zentrum3D = new THREE.Vector3();
  punktMap.forEach((v) => zentrum3D.add(v));
  if (punktMap.size > 0) zentrum3D.divideScalar(punktMap.size);
  else zentrum3D.set(0, 0, -1);

  const norm = zentrum3D.clone().normalize();
  const upRef = Math.abs(norm.y) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const achseX = new THREE.Vector3().crossVectors(upRef, norm).normalize();
  const achseY = new THREE.Vector3().crossVectors(norm, achseX).normalize();

  const roh2D = new Map();
  let maxDist = 0.001;
  punktMap.forEach((v, idx) => {
    const rel = v.clone().sub(zentrum3D);
    const px = rel.dot(achseX), py = -rel.dot(achseY);
    roh2D.set(idx, { x: px, y: py });
    maxDist = Math.max(maxDist, Math.hypot(px, py));
  });

  const skalierung = (radius * 0.62) / maxDist;
  const punkte2D = new Map();
  roh2D.forEach((p, idx) => punkte2D.set(idx, { x: cx + p.x * skalierung, y: cy + p.y * skalierung }));

  // M197 Taktile Ergänzungen
  let taktileElemente = "";
  if (taktilesGitter) {
    taktileElemente += `<rect x="50" y="50" width="${groesse-100}" height="${groesse-100}" fill="none" stroke="black" stroke-width="0.5" stroke-dasharray="10 10" opacity="0.3"/>`;
  }
  if (braille) {
    taktileElemente += `<text x="50" y="${groesse-50}" font-size="24" font-family="sans-serif">⠓⠊⠍⠍⠑⠇</text>`;
  }

  // Messskala: Teilstriche alle 5°, Beschriftung alle 30°
  let skalaMarkup = "";
  for (let grad = 0; grad < 360; grad += 5) {
    const rad = (grad - 90) * (Math.PI / 180);
    const haupt = grad % 30 === 0;
    const rInnen = radius - (haupt ? 16 : 8);
    const x1 = (cx + Math.cos(rad) * rInnen).toFixed(1), y1 = (cy + Math.sin(rad) * rInnen).toFixed(1);
    const x2 = (cx + Math.cos(rad) * radius).toFixed(1), y2 = (cy + Math.sin(rad) * radius).toFixed(1);
    skalaMarkup += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#88b8e0" stroke-width="${haupt ? 1.8 : 0.9}" opacity="${haupt ? 0.85 : 0.45}"/>`;
    if (haupt) {
      const tx = (cx + Math.cos(rad) * (radius + 22)).toFixed(1);
      const ty = (cy + Math.sin(rad) * (radius + 22) + 4).toFixed(1);
      skalaMarkup += `<text x="${tx}" y="${ty}" fill="#9ec8ee" font-size="15" font-family="Georgia,serif" text-anchor="middle">${grad}°</text>`;
    }
  }

  // Mythologische Umrisszeichnung (organische Hüllkurve um die Sterne)
  let umrissPfad = "";
  const liste = Array.from(punkte2D.values());
  if (liste.length >= 3) {
    const hull = liste
      .map((p) => ({ ...p, w: Math.atan2(p.y - cy, p.x - cx) }))
      .sort((a, b) => a.w - b.w)
      .map((p) => ({
        x: cx + (p.x - cx) * 1.24 + Math.cos(p.w) * 28,
        y: cy + (p.y - cy) * 1.24 + Math.sin(p.w) * 28
      }));
    const n = hull.length;
    const startMitteX = ((hull[n - 1].x + hull[0].x) / 2).toFixed(1);
    const startMitteY = ((hull[n - 1].y + hull[0].y) / 2).toFixed(1);
    let d = `M ${startMitteX} ${startMitteY}`;
    for (let i = 0; i < n; i++) {
      const aktuell = hull[i], naechster = hull[(i + 1) % n];
      const mx = ((aktuell.x + naechster.x) / 2).toFixed(1);
      const my = ((aktuell.y + naechster.y) / 2).toFixed(1);
      d += ` Q ${aktuell.x.toFixed(1)} ${aktuell.y.toFixed(1)} ${mx} ${my}`;
    }
    umrissPfad = `<path d="${d} Z" fill="rgba(212,175,55,0.06)" stroke="#d4af37" stroke-width="2.2" stroke-dasharray="8 6" opacity="0.78"/>`;
  }

  const linienMarkup = paare.map(([a, b]) => {
    const p1 = punkte2D.get(a), p2 = punkte2D.get(b);
    if (!p1 || !p2) return "";
    return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#cce6ff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`;
  }).join("");

  const sterneMarkup = Array.from(punkte2D.entries()).map(([idx, p], i) => {
    const r = i === 0 ? 7.5 : (i % 3 === 0 ? 5.8 : 4.4);
    const x = p.x.toFixed(1), y = p.y.toFixed(1);
    return `<g><circle cx="${x}" cy="${y}" r="${(r * 1.9).toFixed(1)}" fill="#7ad1ff" opacity="0.22"/><path d="M ${x} ${(p.y - r * 1.7).toFixed(1)} L ${(p.x + r * 0.45).toFixed(1)} ${(p.y - r * 0.45).toFixed(1)} L ${(p.x + r * 1.7).toFixed(1)} ${y} L ${(p.x + r * 0.45).toFixed(1)} ${(p.y + r * 0.45).toFixed(1)} L ${x} ${(p.y + r * 1.7).toFixed(1)} L ${(p.x - r * 0.45).toFixed(1)} ${(p.y + r * 0.45).toFixed(1)} L ${(p.x - r * 1.7).toFixed(1)} ${y} L ${(p.x - r * 0.45).toFixed(1)} ${(p.y - r * 0.45).toFixed(1)} Z" fill="#ffffff"/><title>Stern #${idx}</title></g>`;
  }).join("");

  const ra = ((Math.atan2(zentrum3D.x, zentrum3D.z) * 12 / Math.PI) + 24) % 24;
  const dec = Math.asin(Math.max(-1, Math.min(1, zentrum3D.y / Math.max(0.001, zentrum3D.length())))) * 180 / Math.PI;
  const koordText = `RA ${Math.floor(ra)}h ${Math.floor((ra % 1) * 60)}m · Dec ${dec >= 0 ? "+" : ""}${dec.toFixed(1)}°`;
  const geschichte = _escapeXml((sternbild.geschichte || "").slice(0, 110));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${groesse} ${groesse}" width="${groesse}" height="${groesse}">
  <rect width="${groesse}" height="${groesse}" fill="#040a1a"/>
  <rect x="24" y="24" width="${groesse - 48}" height="${groesse - 48}" fill="none" stroke="#4a7ab0" stroke-width="1.5" opacity="0.6"/>
  <circle cx="${cx}" cy="${cy}" r="${radius}" fill="#061028" stroke="#78aee0" stroke-width="2" opacity="0.9"/>
  <circle cx="${cx}" cy="${cy}" r="${(radius * 0.66).toFixed(1)}" fill="none" stroke="#4672a0" stroke-width="1" stroke-dasharray="4 6" opacity="0.5"/>
  <circle cx="${cx}" cy="${cy}" r="${(radius * 0.33).toFixed(1)}" fill="none" stroke="#4672a0" stroke-width="1" stroke-dasharray="4 6" opacity="0.5"/>
  <line x1="${cx - radius}" y1="${cy}" x2="${cx + radius}" y2="${cy}" stroke="#4672a0" stroke-width="0.9" opacity="0.45"/>
  <line x1="${cx}" y1="${cy - radius}" x2="${cx}" y2="${cy + radius}" stroke="#4672a0" stroke-width="0.9" opacity="0.45"/>
  ${skalaMarkup}
  ${umrissPfad}
  ${linienMarkup}
  ${sterneMarkup}
  ${taktileElemente}
  <text x="52" y="72" fill="#eef6ff" font-size="34" font-family="Georgia,serif" font-weight="bold">${_escapeXml(sternbild.name)}</text>
  <text x="52" y="102" fill="#9ec8ee" font-size="20" font-family="Georgia,serif" font-style="italic">${_escapeXml(sternbild.latein || "")}</text>
  <text x="${groesse - 52}" y="72" fill="#d4af37" font-size="18" font-family="monospace" text-anchor="end">${koordText}</text>
  <g transform="translate(52, ${groesse - 86})">
    <line x1="0" y1="0" x2="180" y2="0" stroke="#9ec8ee" stroke-width="2"/>
    <line x1="0" y1="-6" x2="0" y2="6" stroke="#9ec8ee" stroke-width="2"/>
    <line x1="90" y1="-4" x2="90" y2="4" stroke="#9ec8ee" stroke-width="1.5"/>
    <line x1="180" y1="-6" x2="180" y2="6" stroke="#9ec8ee" stroke-width="2"/>
    <text x="0" y="22" fill="#9ec8ee" font-size="14" font-family="monospace">0°</text>
    <text x="82" y="22" fill="#9ec8ee" font-size="14" font-family="monospace">5°</text>
    <text x="168" y="22" fill="#9ec8ee" font-size="14" font-family="monospace">10°</text>
  </g>
  <text x="${groesse - 52}" y="${groesse - 64}" fill="#b8d4f0" font-size="15" font-family="Georgia,serif" text-anchor="end">${geschichte}</text>
</svg>`;
}

export class UIOverlay {
  constructor(pipeline) {
    this.pipeline = pipeline;
    this.hinweisTimer = null;
    this.hinweisBox = document.getElementById("hinweisBox");
    this.perfEl = document.getElementById("perfMonitor");
    this.datumEl = document.getElementById("datumAnzeige");
    this.srKnopf = document.getElementById("shaderRegistryKnopf");
    this.srPanel = document.getElementById("shaderRegistryPanel");
    this.hotBadge = document.getElementById("shaderHotBadge");
    this.kontrastKnopf = document.getElementById("kontrastKnopf");
    this.a11yEl = document.getElementById("a11yText");
    this.katStatus = document.getElementById("katalogStatus");
    this.initialisiere();
  }

  hideHinweis() {
    if (this.hinweisBox) this.hinweisBox.style.opacity = "0";
  }

  resetHinweis() {
    if (this.hinweisTimer) clearTimeout(this.hinweisTimer);
    this.hinweisTimer = setTimeout(() => {
      if (this.hinweisBox && !Store.get("ruhe.aktiv")) {
        this.hinweisBox.style.opacity = "0.75";
      }
    }, 4000);
  }

  initialisiere() {
    if (this.kontrastKnopf) {
      this.kontrastKnopf.addEventListener("click", () => {
        const akt = !Store.get("ansicht.kontrastHoch");
        Store.set("ansicht.kontrastHoch", akt);
        Store.emit("ansicht:kontrast", { aktiv: akt });
        this.kontrastKnopf.classList.toggle("aktiv", akt);
        if (this.a11yEl) this.a11yEl.textContent = akt ? "Hoher Kontrast aktiv" : "ARIA & Screenreader bereit";
      });
    }

    if (this.srKnopf && this.srPanel) {
      this.srKnopf.addEventListener("click", () => {
        const istSichtbar = this.srPanel.style.display === "block";
        this.srPanel.style.display = istSichtbar ? "none" : "block";
        this.srKnopf.classList.toggle("aktiv", !istSichtbar);
        if (!istSichtbar && this.pipeline) this.pipeline.aktualisiereRegistryPanel();
      });
    }

    if (this.hotBadge && this.pipeline) {
      this.pipeline._aktualisiereBadges?.();
      this.hotBadge.addEventListener("click", () => {
        const n = this.pipeline.hotReload();
        this.hotBadge.classList.remove("interaktion-ping");
        void this.hotBadge.offsetWidth;
        this.hotBadge.classList.add("interaktion-ping");
        if (this.a11yEl) this.a11yEl.textContent = `Shader Hot-Reload: ${n} Shader aktualisiert`;
      });
    }

    ["zeitPause", "zeit1x", "zeit10x", "zeit100x"].forEach((id, i) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          const speeds = [0, 1, 10, 100];
          Store.set("zeit.speed", speeds[i]);
          document.querySelectorAll("#zeitSteuerung .hud-knopf").forEach(b => b.classList.remove("aktiv"));
          btn.classList.add("aktiv");
        });
      }
    });

    Store.subscribe(Events.FOKUS_WECHSEL, (p) => {
      if (p?.sternbild) {
        const msg = `Sternbild: ${p.sternbild.name}`;
        if (this.a11yEl) this.a11yEl.textContent = msg;
        if (this.katStatus) this.katStatus.textContent = msg;
      }
    });

    Store.subscribe("ruhe:an", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      });
    });

    Store.subscribe("ruhe:aus", () => {
      document.querySelectorAll(".hud-glas, #hinweisBox, #katalogContainer").forEach(el => {
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
      });
      this.resetHinweis();
    });

    window.addEventListener("keydown", (e) => {
      if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      const actions = {
        "h": () => {
          const a = !Store.get("ruhe.aktiv");
          Store.set("ruhe.aktiv", a);
          Store.emit(a ? "ruhe:an" : "ruhe:aus");
        },
        "r": () => Store.emit("kamera:reset"),
        "0": () => Store.emit("kamera:reset"),
        "+": () => Store.set("zeit.speed", (Store.get("zeit.speed") ?? 1) * 2),
        "-": () => Store.set("zeit.speed", Math.max(0, (Store.get("zeit.speed") ?? 1) * 0.5)),
        "escape": () => {
          if (Store.get("ruhe.aktiv")) {
            Store.set("ruhe.aktiv", false);
            Store.emit("ruhe:aus");
          }
        }
      };
      if (actions[k]) {
        actions[k]();
        this.resetHinweis();
      }
    });
  }

  aktualisierePerf(frameZeitMs, fps, lodFaktor) {
    if (!this.perfEl) return;
    const lodProzent = Math.round(lodFaktor * 100);
    this.perfEl.textContent = `${frameZeitMs.toFixed(1)} ms | ${fps} FPS (${lodProzent}%)`;
    this.perfEl.style.color = fps < 45 ? "#ffaa88" : fps < 55 ? "#ffd066" : "#7fa8ff";
  }

  aktualisiereDatum(basisDatum, simulierteSekunden) {
    if (!this.datumEl) return;
    const aktZeit = new Date(basisDatum + simulierteSekunden * 1000);
    const y = aktZeit.getFullYear();
    const m = String(aktZeit.getMonth() + 1).padStart(2, "0");
    const d = String(aktZeit.getDate()).padStart(2, "0");
    const hh = String(aktZeit.getHours()).padStart(2, "0");
    const mm = String(aktZeit.getMinutes()).padStart(2, "0");
    this.datumEl.textContent = `${y}-${m}-${d} ${hh}:${mm}`;
  }
}

export function initialisiereAtlasExport(sternbilder) {
  const svgKnopf = document.getElementById("atlasSvgKnopf");
  const batchKnopf = document.getElementById("atlasBatchKnopf");
  const statusEl = document.getElementById("atlasStatus");
  const fortschrittBox = document.getElementById("atlasExportFortschritt");

  if (svgKnopf) {
    svgKnopf.addEventListener("click", () => {
      const fokus = Store.get("fokus.sternbild");
      const aktiv = fokus || (sternbilder && sternbilder[0]);
      if (!aktiv) return;
      const svg = erzeugeVektorSternkarteSVG(aktiv);
      if (!svg) return;
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `atlas-vektor-${(aktiv.name || "sternbild").toLowerCase().replace(/\s+/g, "-")}.svg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (statusEl) statusEl.textContent = `SVG: ${aktiv.name}`;
    });
  }

  if (batchKnopf && Array.isArray(sternbilder) && sternbilder.length > 0) {
    let laeuft = false;
    batchKnopf.addEventListener("click", async () => {
      if (laeuft) return;
      laeuft = true;
      batchKnopf.disabled = true;
      if (fortschrittBox) fortschrittBox.style.display = "flex";
      if (statusEl) statusEl.textContent = "Serie läuft…";
      try {
        await exportiereAtlasSerie(sternbilder, {
          breite: 1024,
          hoehe: 1024,
          verzögerung: 180,
          onProgress: (nr, gesamt) => {
            const pct = Math.round((nr / gesamt) * 100);
            const b = document.getElementById("exportBalken");
            const p = document.getElementById("exportProzent");
            document.getElementById("exportAktuell").textContent = `${nr} / ${gesamt}`;
            if (p) p.textContent = `${pct}%`;
            if (b) b.style.width = `${pct}%`;
          }
        });
        if (statusEl) statusEl.textContent = "Serie fertig";
      } finally {
        laeuft = false;
        batchKnopf.disabled = false;
        setTimeout(() => { if (fortschrittBox) fortschrittBox.style.display = "none"; }, 1200);
      }
    });
  }
}