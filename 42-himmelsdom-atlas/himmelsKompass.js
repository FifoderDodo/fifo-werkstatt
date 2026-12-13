// Leichtes Orientierungs-HUD mit Himmelsrichtungen, das sich mit der Kamera mitdreht

const _blickrichtung = new THREE.Vector3();
const RICHTUNGEN = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];

let _kompassRingEl = null;
let _anzeigeEl = null;
let _richtungsLabels = [];
let _letzterAzimutGrad = 0;
let _ringeGruppe = null;
let _meridianGruppe = null;
let _lokaleGruppe = null;
let _ringeSichtbar = true;

/**
 * Ordnet einem Azimut-Winkel (0-360 Grad) die passende Himmelsrichtung zu.
 */
function bestimmeHimmelsrichtung(grad) {
  const normiert = ((grad % 360) + 360) % 360;
  const index = Math.round(normiert / 45) % RICHTUNGEN.length;
  return RICHTUNGEN[index];
}

/**
 * Erzeugt die feinen Teilstriche der Kompassrose als SVG.
 */
function erzeugeKompassSkala() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "64");
  svg.setAttribute("height", "64");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.style.display = "block";

  for (let i = 0; i < 8; i++) {
    const winkel = (i * 45 * Math.PI) / 180;
    const istHaupt = i % 2 === 0;
    const innen = istHaupt ? 25.5 : 27.5;
    const aussen = 30.5;

    const x1 = 32 + Math.sin(winkel) * innen;
    const y1 = 32 - Math.cos(winkel) * innen;
    const x2 = 32 + Math.sin(winkel) * aussen;
    const y2 = 32 - Math.cos(winkel) * aussen;

    const strich = document.createElementNS(svgNS, "line");
    strich.setAttribute("x1", x1.toFixed(2));
    strich.setAttribute("y1", y1.toFixed(2));
    strich.setAttribute("x2", x2.toFixed(2));
    strich.setAttribute("y2", y2.toFixed(2));
    strich.setAttribute(
      "stroke",
      i === 0 ? "rgba(255, 204, 102, 0.85)" : "rgba(136, 204, 255, 0.45)"
    );
    strich.setAttribute("stroke-width", istHaupt ? "1.5" : "1");
    svg.appendChild(strich);
  }

  return svg;
}

/**
 * Erstellt das schwebende Kompass-Overlay oben mittig ohne Eingaben zu blockieren.
 */
export function initialisiereHimmelsKompass() {
  if (document.getElementById("himmels-kompass-hud")) return;

  const container = document.createElement("div");
  container.id = "himmels-kompass-hud";
  Object.assign(container.style, {
    position: "fixed",
    top: "14px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: "950",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.24rem",
    fontFamily: "monospace",
    opacity: "0.88",
    pointerEvents: "none",
    userSelect: "none"
  });

  const gehaeuse = document.createElement("div");
  Object.assign(gehaeuse.style, {
    position: "relative",
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    background: "rgba(8, 15, 36, 0.58)",
    border: "1px solid rgba(140, 185, 255, 0.22)",
    backdropFilter: "blur(10px)",
    boxShadow: "0 4px 18px rgba(0, 0, 0, 0.3)"
  });

  const zeiger = document.createElement("div");
  Object.assign(zeiger.style, {
    position: "absolute",
    top: "-4px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "0",
    height: "0",
    borderLeft: "4px solid transparent",
    borderRight: "4px solid transparent",
    borderBottom: "6px solid #ffcc66"
  });

  const mittelpunkt = document.createElement("div");
  Object.assign(mittelpunkt.style, {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "3px",
    height: "3px",
    borderRadius: "50%",
    background: "rgba(136, 204, 255, 0.55)"
  });

  const ring = document.createElement("div");
  Object.assign(ring.style, {
    position: "absolute",
    inset: "0",
    borderRadius: "50%"
  });
  ring.appendChild(erzeugeKompassSkala());

  const kardinale = [
    { text: "N", x: "50%", y: "10px", farbe: "#ffcc66" },
    { text: "O", x: "54px", y: "50%", farbe: "#cfe4ff" },
    { text: "S", x: "50%", y: "54px", farbe: "#cfe4ff" },
    { text: "W", x: "10px", y: "50%", farbe: "#cfe4ff" }
  ];

  _richtungsLabels = [];
  for (const punkt of kardinale) {
    const label = document.createElement("span");
    label.textContent = punkt.text;
    Object.assign(label.style, {
      position: "absolute",
      left: punkt.x,
      top: punkt.y,
      transform: "translate(-50%, -50%)",
      color: punkt.farbe,
      fontSize: "0.65rem",
      fontWeight: "700",
      lineHeight: "1"
    });
    ring.appendChild(label);
    _richtungsLabels.push(label);
  }

  gehaeuse.appendChild(ring);
  gehaeuse.appendChild(mittelpunkt);
  gehaeuse.appendChild(zeiger);

  const infoZeile = document.createElement("div");
  Object.assign(infoZeile.style, {
    display: "flex",
    alignItems: "center",
    gap: "0.28rem"
  });

  const anzeige = document.createElement("div");
  anzeige.textContent = "N · 0° (+0°)";
  Object.assign(anzeige.style, {
    background: "rgba(8, 15, 36, 0.58)",
    color: "#cfe4ff",
    border: "1px solid rgba(140, 185, 255, 0.22)",
    borderRadius: "999px",
    backdropFilter: "blur(10px)",
    padding: "0.12rem 0.5rem",
    fontSize: "0.64rem",
    letterSpacing: "0.03em",
    whiteSpace: "nowrap"
  });

  const schalter = document.createElement("button");
  schalter.type = "button";
  schalter.id = "gradnetz-schalter";
  schalter.textContent = "Gradnetz: An";
  Object.assign(schalter.style, {
    background: "rgba(8, 15, 36, 0.58)",
    color: "#9ec4ff",
    border: "1px solid rgba(140, 185, 255, 0.22)",
    borderRadius: "999px",
    backdropFilter: "blur(10px)",
    padding: "0.12rem 0.5rem",
    fontSize: "0.62rem",
    fontFamily: "monospace",
    letterSpacing: "0.03em",
    cursor: "pointer",
    pointerEvents: "auto"
  });
  schalter.addEventListener("click", (e) => {
    e.stopPropagation();
    _ringeSichtbar = !_ringeSichtbar;
    if (_ringeGruppe) _ringeGruppe.visible = _ringeSichtbar;
    if (_meridianGruppe) _meridianGruppe.visible = _ringeSichtbar;
    if (_lokaleGruppe) _lokaleGruppe.visible = _ringeSichtbar;
    schalter.textContent = _ringeSichtbar ? "Gradnetz: An" : "Gradnetz: Aus";
    schalter.style.color = _ringeSichtbar ? "#9ec4ff" : "#6f82a3";
  });

  infoZeile.appendChild(anzeige);
  infoZeile.appendChild(schalter);
  container.appendChild(gehaeuse);
  container.appendChild(infoZeile);
  document.body.appendChild(container);

  _kompassRingEl = ring;
  _anzeigeEl = anzeige;
}

/**
 * Erzeugt feine 3D-Koordinatenringe (Himmelsäquator, 23,4°-Ekliptik, Meridian)
 * um die Sternenkuppel und gibt die drehbare Himmels-Gruppe zurück.
 */
export function erzeugeHimmelsRinge(szene) {
  if (!szene) return null;

  const kreisPunkte = (radius, segmente = 128) => {
    const pts = [];
    for (let i = 0; i <= segmente; i++) {
      const w = (i / segmente) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(w) * radius, 0, Math.sin(w) * radius));
    }
    return pts;
  };

  const teilstriche = (radius, anzahl, laenge, farbe, opazitaet) => {
    const pts = [];
    for (let i = 0; i < anzahl; i++) {
      const w = (i / anzahl) * Math.PI * 2;
      const c = Math.cos(w), s = Math.sin(w);
      pts.push(
        new THREE.Vector3(c * radius, -laenge * 0.5, s * radius),
        new THREE.Vector3(c * radius, laenge * 0.5, s * radius)
      );
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: opazitaet, depthWrite: false });
    return new THREE.LineSegments(geo, mat);
  };

  _ringeGruppe = new THREE.Group();
  _ringeGruppe.name = "HimmelsRinge";

  // 1. Himmelsäquator (XZ-Ebene, kühles Blau) – dezenter
  const aequatorGeo = new THREE.BufferGeometry().setFromPoints(kreisPunkte(58.0));
  const aequatorMat = new THREE.LineBasicMaterial({ color: 0x5a8ccc, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
  _ringeGruppe.add(new THREE.Line(aequatorGeo, aequatorMat));
  _ringeGruppe.add(teilstriche(58.0, 24, 1.1, 0x5a8ccc, 0.13));

  // 2. Ekliptik (23.44° Neigung, warmes Gold) – dezenter
  const ekliptikGruppe = new THREE.Group();
  ekliptikGruppe.rotation.z = THREE.MathUtils.degToRad(23.44);
  const ekliptikGeo = new THREE.BufferGeometry().setFromPoints(kreisPunkte(58.4));
  const ekliptikMat = new THREE.LineBasicMaterial({ color: 0xc4964a, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
  ekliptikGruppe.add(new THREE.Line(ekliptikGeo, ekliptikMat));
  ekliptikGruppe.add(teilstriche(58.4, 12, 1.3, 0xc4964a, 0.15));
  _ringeGruppe.add(ekliptikGruppe);

  // 3. Koordinatengitter (Rektaszension/Deklination-Struktur) – feiner
  _meridianGruppe = new THREE.Group();
  _meridianGruppe.name = "HimmelsMeridian";
  for (let i = 1; i < 6; i++) {
    const r = 58.0 * Math.sin((i * Math.PI) / 6);
    const h = 58.0 * Math.cos((i * Math.PI) / 6);
    const geo = new THREE.BufferGeometry().setFromPoints(kreisPunkte(r));
    const mat = new THREE.LineBasicMaterial({ color: 0x3d5a8a, transparent: true, opacity: 0.05, depthWrite: false });
    const ring = new THREE.Line(geo, mat);
    ring.position.y = h;
    _meridianGruppe.add(ring);
  }

  _ringeGruppe.visible = _ringeSichtbar;
  _meridianGruppe.visible = _ringeSichtbar;
  szene.add(_ringeGruppe);
  szene.add(_meridianGruppe);
  erzeugeLokalOrientierung(szene);
  return _ringeGruppe;
}

/**
 * M132: Erzeugt lokale Horizon-Ebene und den galaktischen Meridian-Bogen.
 */
function erzeugeLokalOrientierung(szene) {
  _lokaleGruppe = new THREE.Group();
  _lokaleGruppe.name = "LokalOrientierung";

  const kreisPunkte = (radius, segmente = 128) => {
    const pts = [];
    for (let i = 0; i <= segmente; i++) {
      const w = (i / segmente) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(w) * radius, 0, Math.sin(w) * radius));
    }
    return pts;
  };

  // 1. Horizon-Ebene (lokal, tiefes Blaugrün)
  const horizonGeo = new THREE.BufferGeometry().setFromPoints(kreisPunkte(56.5));
  const horizonMat = new THREE.LineBasicMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.22, depthWrite: false });
  const horizon = new THREE.Line(horizonGeo, horizonMat);
  horizon.position.y = -2.0; // Leicht unter Augenhöhe für 3D-Effekt
  _lokaleGruppe.add(horizon);

  // 2. Galaktischer Meridian (Ring-Projektion, geneigt, warmes Goldweiß)
  const galMeridianGeo = new THREE.BufferGeometry().setFromPoints(kreisPunkte(59.5));
  const galMeridianMat = new THREE.LineBasicMaterial({ color: 0xffe4b5, transparent: true, opacity: 0.08, depthWrite: false });
  const galMeridian = new THREE.Line(galMeridianGeo, galMeridianMat);
  galMeridian.rotation.set(0.52, 0.25, -0.38); // Galaktische Neigung (nach himmel.js)
  _lokaleGruppe.add(galMeridian);

  _lokaleGruppe.visible = _ringeSichtbar;
  szene.add(_lokaleGruppe);
}

/**
 * Aktualisiert den Himmelskompass basierend auf der aktuellen Kameraausrichtung.
 */
export function aktualisiereHimmelsKompass(kamera) {
  if (!kamera || !_kompassRingEl || !_anzeigeEl) return;

  kamera.getWorldDirection(_blickrichtung);
  const horizontalLaenge = Math.hypot(_blickrichtung.x, _blickrichtung.z);

  if (horizontalLaenge > 0.001) {
    let grad = THREE.MathUtils.radToDeg(
      Math.atan2(_blickrichtung.x, -_blickrichtung.z)
    );
    grad = ((grad % 360) + 360) % 360;
    _letzterAzimutGrad = grad;
  }

  const winkelGerundet = Math.round(_letzterAzimutGrad * 10) / 10;
  _kompassRingEl.style.transform = `rotate(${-winkelGerundet}deg)`;

  for (const label of _richtungsLabels) {
    label.style.transform = `translate(-50%, -50%) rotate(${winkelGerundet}deg)`;
  }

  const azimutAnzeige = Math.round(_letzterAzimutGrad) % 360;
  const hoehenGrad = Math.round(
    THREE.MathUtils.radToDeg(
      Math.asin(THREE.MathUtils.clamp(_blickrichtung.y, -1, 1))
    )
  );
  const hoeheText = hoehenGrad >= 0 ? `+${hoehenGrad}°` : `${hoehenGrad}°`;
  const kuerzel = bestimmeHimmelsrichtung(azimutAnzeige);

  _anzeigeEl.textContent = `${kuerzel} · ${azimutAnzeige}° (${hoeheText})`;
}