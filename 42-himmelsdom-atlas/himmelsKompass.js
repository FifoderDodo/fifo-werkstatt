import { Store, Events } from "./SceneBootstrap.js";
import { aktiviereSektorHighlight, deaktiviereSektorHighlights, gibSternPositionen } from "./himmel.js";
import { STERNBILDER } from "./katalogDaten.js";

const RICHTUNGEN = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
const EKLIPTIK_NEIGUNG = 23.44 * (Math.PI / 180);
const EKLIPTIK_RADIUS = 98.5;
const AEQUATOR_RADIUS = 98.8;

const TIERKREIS_DATEN = [
  { symbol: "♈", name: "Widder", grad: "0°" }, { symbol: "♉", name: "Stier", grad: "30°" },
  { symbol: "♊", name: "Zwillinge", grad: "60°" }, { symbol: "♋", name: "Krebs", grad: "90°" },
  { symbol: "♌", name: "Löwe", grad: "120°" }, { symbol: "♍", name: "Jungfrau", grad: "150°" },
  { symbol: "♎", name: "Waage", grad: "180°" }, { symbol: "♏", name: "Skorpion", grad: "210°" },
  { symbol: "♐", name: "Schütze", grad: "240°" }, { symbol: "♑", name: "Steinbock", grad: "270°" },
  { symbol: "♒", name: "Wassermann", grad: "300°" }, { symbol: "♓", name: "Fische", grad: "330°" }
];

let _anzeigeEl, _ringeGruppe, _meridianGruppe, _lokaleGruppe;
let _tierkreisKnoten = [], _aequinoktialKnoten = [], _sonnenMarker = null, _meridianSkalen = [];
let _sonnenWinkel = THREE.MathUtils.degToRad(258), _letzteAnimZeit = performance.now() * 0.001;
let _radarCanvas = null, _radarCtx = null, _radarInfoEl = null, _radarPunkte = [];
let _radarHoverIdx = -1, _radarAktivesSb = null, _radarLetzterWinkel = 0;
let _sternKnotenGruppe = null, _fokusRahmenGruppe = null;
const _blickrichtung = new THREE.Vector3();

function aktualisiereFokusKnotenUndRahmen(sb) {
  if (!_sternKnotenGruppe || !_fokusRahmenGruppe) return;
  _sternKnotenGruppe.clear();
  _fokusRahmenGruppe.clear();
  if (!sb || !sb.indices) return;

  const sternPos = gibSternPositionen();
  if (!sternPos) return;

  const benutzteIndices = new Set();
  const zentrum = new THREE.Vector3();
  let anzahl = 0;

  sb.indices.forEach(([a, b]) => {
    if (sternPos[a]) { benutzteIndices.add(a); zentrum.add(sternPos[a]); anzahl++; }
    if (sternPos[b]) { benutzteIndices.add(b); zentrum.add(sternPos[b]); anzahl++; }
  });
  if (!anzahl) return;
  zentrum.divideScalar(anzahl);

  let maxRadius = 2.0;
  benutzteIndices.forEach(idx => {
    const p = sternPos[idx];
    const dist = p.distanceTo(zentrum);
    if (dist > maxRadius) maxRadius = dist;
  });

  const nodeGeo = new THREE.SphereGeometry(0.12, 8, 8);
  const nodeHaloGeo = new THREE.RingGeometry(0.14, 0.32, 16);
  const colHex = sb.farbe || 0x7fd4ff;

  benutzteIndices.forEach(idx => {
    const pos = sternPos[idx];
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: colHex,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const nodeKnoten = new THREE.Group();
    nodeKnoten.add(new THREE.Mesh(nodeGeo, nodeMat));
    nodeKnoten.add(new THREE.Mesh(nodeHaloGeo, haloMat));
    nodeKnoten.position.copy(pos);
    nodeKnoten.userData = { basisPos: pos.clone(), phase: idx * 0.4 };
    _sternKnotenGruppe.add(nodeKnoten);
  });

  const rahmenRadius = maxRadius * 1.22;
  const ringGeo = new THREE.TorusGeometry(rahmenRadius, 0.045, 8, 96);
  const innenRingGeo = new THREE.TorusGeometry(rahmenRadius * 0.94, 0.02, 6, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: colHex,
    transparent: true,
    opacity: 0.40,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const innenRingMat = new THREE.MeshBasicMaterial({
    color: 0x90dbff,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.add(new THREE.Mesh(innenRingGeo, innenRingMat));

  // Filigrane Partikel-Ebene entlang des Fokus-Umfangs
  const partikelPunkte = [];
  const partikelAnzahl = 48;
  for (let p = 0; p < partikelAnzahl; p++) {
    const w = (p / partikelAnzahl) * Math.PI * 2;
    const rVar = rahmenRadius + ((p % 3) - 1) * 0.22;
    partikelPunkte.push(Math.cos(w) * rVar, Math.sin(w) * rVar, (Math.sin(p * 2.7)) * 0.18);
  }
  const partikelGeo = new THREE.BufferGeometry();
  partikelGeo.setAttribute("position", new THREE.Float32BufferAttribute(partikelPunkte, 3));
  const partikelMat = new THREE.PointsMaterial({
    color: colHex,
    size: 0.32,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  ringMesh.add(new THREE.Points(partikelGeo, partikelMat));

  // Feine, elegante Quadranten-Marker statt klobiger Klötze
  const diamantGeo = new THREE.OctahedronGeometry(0.24, 0);
  const diamantMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending
  });

  for (let i = 0; i < 4; i++) {
    const w = (i * Math.PI) / 2;
    const dm = new THREE.Mesh(diamantGeo, diamantMat);
    dm.position.set(Math.cos(w) * rahmenRadius, Math.sin(w) * rahmenRadius, 0);
    ringMesh.add(dm);
  }

  ringMesh.position.copy(zentrum);
  _fokusRahmenGruppe.add(ringMesh);
}

function erzeugeMedaillonTextur(symbol, name, gradText) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 256, 128);
  ctx.fillStyle = "rgba(8, 18, 44, 0.94)";
  ctx.strokeStyle = "rgba(255, 214, 120, 0.92)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(12, 16, 232, 96, 48);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffe596";
  ctx.font = "bold 44px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, 56, 64);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 27px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(name, 92, 50);

  ctx.fillStyle = "#b0e8ff";
  ctx.font = "600 21px monospace";
  ctx.fillText(gradText, 92, 84);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function erzeugeSonnenTextur() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, "rgba(255, 252, 220, 1.0)");
  grad.addColorStop(0.22, "rgba(255, 210, 105, 0.92)");
  grad.addColorStop(0.55, "rgba(255, 155, 45, 0.35)");
  grad.addColorStop(1.0, "rgba(255, 120, 20, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function erzeugeRingSkala(radius, hauptSchritt, gesamtSchritte, farbe, opazitaet, hoeheKlein, hoeheGross) {
  const punkte = [];
  for (let i = 0; i < gesamtSchritte; i++) {
    const th = (i / gesamtSchritte) * Math.PI * 2;
    const istHaupt = i % hauptSchritt === 0;
    const h = istHaupt ? hoeheGross : hoeheKlein;
    const x = Math.cos(th) * radius;
    const z = Math.sin(th) * radius;
    punkte.push(x, -h, z, x, h, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(punkte, 3));
  const mat = new THREE.LineBasicMaterial({
    color: farbe,
    transparent: true,
    opacity: opazitaet,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  return new THREE.LineSegments(geo, mat);
}

export function initialisiereHimmelsKompass() {
  if (document.getElementById("himmels-kompass-hud")) return;
  const container = document.createElement("div");
  container.id = "himmels-kompass-hud";
  container.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:950;display:flex;flex-direction:column;align-items:center;gap:0.24rem;pointer-events:none;";
  document.body.appendChild(container);
  _anzeigeEl = document.createElement("div");
  _anzeigeEl.style.cssText = "background:rgba(8,16,38,0.34);border:1px solid rgba(145,205,255,0.18);color:#e2efff;padding:0.18rem 0.62rem;font-size:0.70rem;font-weight:500;border-radius:999px;backdrop-filter:blur(6px);pointer-events:auto;box-shadow:none;";
  container.appendChild(_anzeigeEl);
}

function erzeugeStundenwinkelTextur(stundenText) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 128, 64);

  ctx.fillStyle = "rgba(6, 16, 40, 0.72)";
  ctx.strokeStyle = "rgba(110, 195, 255, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 44, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#b8e4ff";
  ctx.font = "700 24px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(stundenText, 64, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function erzeugeMeridianSkalen() {
  _meridianGruppe = new THREE.Group();
  _meridianGruppe.name = "MeridianSkalenGruppe";
  _meridianSkalen = [];
  const R = 96.4;

  // 24 Stundenwinkel-Meridiane (alle 1h = 15°), davon 12 Hauptmeridiane (alle 2h) mit Skalen-Ticks & Labels
  for (let i = 0; i < 24; i++) {
    const istHaupt = i % 2 === 0;
    const w = (i / 24) * Math.PI * 2;
    const cosW = Math.cos(w);
    const sinW = Math.sin(w);

    const pts = [];
    for (let j = 0; j <= 48; j++) {
      const lat = (j / 48) * Math.PI;
      const r = Math.sin(lat) * R;
      pts.push(new THREE.Vector3(cosW * r, Math.cos(lat) * R, sinW * r));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: istHaupt ? 0x6ab8ff : 0x457bb5,
      transparent: true,
      opacity: istHaupt ? 0.28 : 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geo, mat);
    _meridianGruppe.add(line);

    let ticks = null;
    let label = null;

    if (istHaupt) {
      // Feine Deklinations-Teilstriche (alle 15° Breite) quer zum Meridian
      const tickPts = [];
      const tx = -sinW;
      const tz = cosW;
      for (let deg = -75; deg <= 75; deg += 15) {
        if (deg === 0) continue;
        const lat = THREE.MathUtils.degToRad(90 - deg);
        const r = Math.sin(lat) * R;
        const y = Math.cos(lat) * R;
        const cx = cosW * r;
        const cz = sinW * r;
        const len = deg % 30 === 0 ? 1.55 : 0.85;
        tickPts.push(cx - tx * len, y, cz - tz * len, cx + tx * len, y, cz + tz * len);
      }
      const tickGeo = new THREE.BufferGeometry();
      tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickPts, 3));
      const tickMat = new THREE.LineBasicMaterial({
        color: 0x8fd4ff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      ticks = new THREE.LineSegments(tickGeo, tickMat);
      _meridianGruppe.add(ticks);

      // Stundenwinkel-Label (0h, 2h, ..., 22h) bei -52° Deklination (im polnahen Sichtfeld gut ablesbar)
      const latLabel = THREE.MathUtils.degToRad(90 - (-52));
      const rL = Math.sin(latLabel) * (R - 0.5);
      const yL = Math.cos(latLabel) * (R - 0.5);
      const spriteMat = new THREE.SpriteMaterial({
        map: erzeugeStundenwinkelTextur(`${i}h`),
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      });
      label = new THREE.Sprite(spriteMat);
      label.position.set(cosW * rL, yL, sinW * rL);
      label.scale.set(3.2, 1.6, 1);
      _meridianGruppe.add(label);
    }

    _meridianSkalen.push({
      line,
      ticks,
      label,
      istHaupt,
      winkel: w,
      normal: new THREE.Vector3(-sinW, 0, cosW),
      richtung: label ? label.position.clone().normalize() : new THREE.Vector3(cosW * 0.6, -0.8, sinW * 0.6)
    });
  }

  // Deklinations-Breitenkreise bei ±30° und ±60° für astronomische Orientierung
  [-60, -30, 30, 60].forEach(deg => {
    const rad = THREE.MathUtils.degToRad(deg);
    const r = Math.cos(rad) * R;
    const y = Math.sin(rad) * R;
    const pts = [];
    for (let s = 0; s <= 96; s++) {
      const th = (s / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: 0x4f90cc,
      transparent: true,
      opacity: Math.abs(deg) === 30 ? 0.22 : 0.15,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    _meridianGruppe.add(new THREE.Line(geo, mat));
  });

  return _meridianGruppe;
}

export function erzeugeHimmelsRinge(szene) {
  _ringeGruppe = new THREE.Group();
  _ringeGruppe.name = "HimmelsRingeGruppe";
  _ringeGruppe.add(erzeugeMeridianSkalen());
  _lokaleGruppe = new THREE.Group();
  _tierkreisKnoten = [];
  _aequinoktialKnoten = [];

  // 1. Himmelsäquator (kühles Cyan, y = 0)
  const aequatorGeo = new THREE.TorusGeometry(AEQUATOR_RADIUS, 0.12, 8, 180);
  const aequatorMat = new THREE.MeshBasicMaterial({ color: 0x5cc4ff, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false });
  const aequatorRing = new THREE.Mesh(aequatorGeo, aequatorMat);
  aequatorRing.rotation.x = Math.PI / 2;
  _ringeGruppe.add(aequatorRing, erzeugeRingSkala(AEQUATOR_RADIUS, 3, 72, 0x7fd4ff, 0.38, 0.65, 1.45));

  // Äquinoktial-Knoten (Schnittpunkte von Ekliptik und Himmelsäquator bei 0° und 180°)
  const aeqRingGeo = new THREE.RingGeometry(0.85, 1.3, 24);
  const aeqKernGeo = new THREE.SphereGeometry(0.38, 12, 12);
  [0, Math.PI].forEach((winkel, idx) => {
    const knoten = new THREE.Group();
    knoten.position.set(Math.cos(winkel) * AEQUATOR_RADIUS, 0, Math.sin(winkel) * AEQUATOR_RADIUS);
    knoten.lookAt(0, 0, 0);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x8be2ff, transparent: true, opacity: 0.72, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const kernMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2, transparent: true, opacity: 0.9 });
    knoten.add(new THREE.Mesh(aeqRingGeo, ringMat), new THREE.Mesh(aeqKernGeo, kernMat));
    knoten.userData = { ringMat, phase: idx * Math.PI };
    _aequinoktialKnoten.push(knoten);
    _ringeGruppe.add(knoten);
  });

  // 2. Lebendige Ekliptik (23.44° geneigt, warmes Gold-Bernstein)
  const ekliptikGruppe = new THREE.Group();
  ekliptikGruppe.rotation.z = EKLIPTIK_NEIGUNG;

  const eklKernRing = new THREE.Mesh(new THREE.TorusGeometry(EKLIPTIK_RADIUS, 0.16, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0xffc055, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }));
  eklKernRing.rotation.x = Math.PI / 2;
  const eklAuraRing = new THREE.Mesh(new THREE.TorusGeometry(EKLIPTIK_RADIUS, 0.48, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0xff9b38, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
  eklAuraRing.rotation.x = Math.PI / 2;
  ekliptikGruppe.add(eklKernRing, eklAuraRing, erzeugeRingSkala(EKLIPTIK_RADIUS, 6, 72, 0xffcc70, 0.42, 0.75, 1.85));

  // 3. 12 Tierkreis-Knoten (alle 30°) & Medaillons (jeweils im 30°-Sektor)
  const knotenRingGeo = new THREE.RingGeometry(0.65, 1.0, 24);
  const knotenPunktGeo = new THREE.SphereGeometry(0.32, 12, 12);

  TIERKREIS_DATEN.forEach((zodiak, i) => {
    const knotenWinkel = THREE.MathUtils.degToRad(i * 30);
    const knoten = new THREE.Group();
    knoten.position.set(Math.cos(knotenWinkel) * EKLIPTIK_RADIUS, 0, Math.sin(knotenWinkel) * EKLIPTIK_RADIUS);
    knoten.lookAt(0, 0, 0);

    const kRingMat = new THREE.MeshBasicMaterial({
      color: 0xffcf70,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const kPunktMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc, transparent: true, opacity: 0.88 });
    knoten.add(new THREE.Mesh(knotenRingGeo, kRingMat), new THREE.Mesh(knotenPunktGeo, kPunktMat));
    knoten.userData = { mat: kRingMat, phase: i * 0.52 };
    _tierkreisKnoten.push(knoten);
    ekliptikGruppe.add(knoten);

    // Tierkreis-Medaillon mit Symbol, Namen und Gradzahl
    const medWinkel = THREE.MathUtils.degToRad(i * 30 + 15);
    const tex = erzeugeMedaillonTextur(zodiak.symbol, zodiak.name, zodiak.grad);
    const spriteMat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(Math.cos(medWinkel) * (EKLIPTIK_RADIUS - 0.8), 2.5, Math.sin(medWinkel) * (EKLIPTIK_RADIUS - 0.8));
    sprite.scale.set(7.8, 3.9, 1);
    ekliptikGruppe.add(sprite);
  });

  // 4. Wandernde Sonnen-Markierung auf der Ekliptik
  _sonnenMarker = new THREE.Group();
  const sonnenSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: erzeugeSonnenTextur(),
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  sonnenSprite.scale.set(5.4, 5.4, 1);
  const sonnenKern = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff7d6 })
  );
  _sonnenMarker.add(sonnenSprite, sonnenKern);
  _sonnenMarker.position.set(Math.cos(_sonnenWinkel) * EKLIPTIK_RADIUS, 0, Math.sin(_sonnenWinkel) * EKLIPTIK_RADIUS);
  ekliptikGruppe.add(_sonnenMarker);

  _sternKnotenGruppe = new THREE.Group();
  _sternKnotenGruppe.name = "SternKnotenGruppe";
  _fokusRahmenGruppe = new THREE.Group();
  _fokusRahmenGruppe.name = "FokusRahmenGruppe";

  _ringeGruppe.add(ekliptikGruppe);
  szene.add(_ringeGruppe, _lokaleGruppe, _sternKnotenGruppe, _fokusRahmenGruppe);
  return _ringeGruppe;
}

const _meridianWeltQuat = new THREE.Quaternion();
const _tmpMeridianNorm = new THREE.Vector3();
const _tmpMeridianDir = new THREE.Vector3();

export function aktualisiereHimmelsKompass(kamera) {
  const jetzt = performance.now() * 0.001;
  const dt = Math.min(0.1, Math.max(0.001, jetzt - _letzteAnimZeit));
  _letzteAnimZeit = jetzt;

  if (kamera) kamera.getWorldDirection(_blickrichtung);

  for (let i = 0; i < _tierkreisKnoten.length; i++) {
    const k = _tierkreisKnoten[i];
    const puls = 0.5 + 0.5 * Math.sin(jetzt * 2.1 + k.userData.phase);
    const distFading = kamera ? THREE.MathUtils.smoothstep(k.position.distanceTo(kamera.position), 15.0, 220.0) : 1.0;
    k.scale.setScalar((0.92 + puls * 0.24) * (0.75 + distFading * 0.25));
    k.userData.mat.opacity = (0.45 + puls * 0.4) * distFading;
  }

  for (let i = 0; i < _aequinoktialKnoten.length; i++) {
    const ak = _aequinoktialKnoten[i];
    const puls = 0.5 + 0.5 * Math.sin(jetzt * 1.6 + ak.userData.phase);
    ak.scale.setScalar(0.95 + puls * 0.2);
    ak.userData.ringMat.opacity = 0.55 + puls * 0.35;
  }

  if (_sternKnotenGruppe && _sternKnotenGruppe.children.length > 0) {
    _sternKnotenGruppe.children.forEach(node => {
      const puls = 0.88 + 0.22 * Math.sin(jetzt * 3.2 + node.userData.phase);
      node.scale.setScalar(puls);
      if (kamera) node.lookAt(kamera.position);
    });
  }

  if (_fokusRahmenGruppe && _fokusRahmenGruppe.children.length > 0 && kamera) {
    _fokusRahmenGruppe.children.forEach(rahmen => {
      rahmen.lookAt(kamera.position);
      rahmen.rotation.z += dt * 0.12;
    });
  }

  if (_meridianGruppe && _meridianSkalen.length > 0) {
    _meridianGruppe.getWorldQuaternion(_meridianWeltQuat);
    for (let i = 0; i < _meridianSkalen.length; i++) {
      const m = _meridianSkalen[i];
      _tmpMeridianNorm.copy(m.normal).applyQuaternion(_meridianWeltQuat);
      _tmpMeridianDir.copy(m.richtung).applyQuaternion(_meridianWeltQuat);

      const blickNaehe = kamera
        ? 1.0 - THREE.MathUtils.smoothstep(Math.abs(_blickrichtung.dot(_tmpMeridianNorm)), 0.0, 0.72)
        : 0.5;
      const winkelPuls = 0.86 + 0.14 * Math.sin(jetzt * 1.4 - m.winkel * 2.0);
      const basisOp = m.istHaupt ? 0.09 : 0.035;
      const fokusOp = m.istHaupt ? 0.34 : 0.14;

      m.line.material.opacity = (basisOp + blickNaehe * fokusOp) * winkelPuls;
      if (m.ticks) {
        m.ticks.material.opacity = (0.08 + blickNaehe * 0.44) * winkelPuls;
      }
      if (m.label) {
        const vorne = kamera ? THREE.MathUtils.smoothstep(_tmpMeridianDir.dot(_blickrichtung), 0.05, 0.65) : 1.0;
        const labelOp = (0.06 + blickNaehe * 0.78) * vorne;
        m.label.material.opacity = labelOp;
        m.label.visible = labelOp > 0.05;
      }
    }
  }

  if (_sonnenMarker) {
    const zeitSpeed = Store.get("zeit.speed") ?? 1;
    _sonnenWinkel = (_sonnenWinkel + dt * 0.018 * Math.max(0.2, zeitSpeed)) % (Math.PI * 2);
    _sonnenMarker.position.set(Math.cos(_sonnenWinkel) * EKLIPTIK_RADIUS, 0, Math.sin(_sonnenWinkel) * EKLIPTIK_RADIUS);
    const sPuls = 1.0 + 0.1 * Math.sin(jetzt * 3.0);
    _sonnenMarker.scale.setScalar(sPuls);
  }

  if (!kamera || !_anzeigeEl) return;
  const grad = THREE.MathUtils.radToDeg(Math.atan2(_blickrichtung.x, -_blickrichtung.z));
  const azimut = ((grad % 360) + 360) % 360;
  const hoehe = Math.round(THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(_blickrichtung.y, -1, 1))));
  _anzeigeEl.textContent = `${RICHTUNGEN[Math.round(azimut / 45) % 8]} · ${Math.round(azimut)}° (${hoehe >= 0 ? "+" : ""}${hoehe}°)`;
}

function _projiziereRadarPunkt(x, y, z, w, rMax) {
  const cosW = Math.cos(w), sinW = Math.sin(w);
  const rx = x * cosW + z * sinW, rz = -x * sinW + z * cosW;
  const r = (Math.acos(THREE.MathUtils.clamp(y, -1, 1)) / Math.PI) * rMax;
  const a = Math.atan2(rz, rx);
  return { px: 44 + Math.cos(a) * r, py: 44 + Math.sin(a) * r };
}

export function initialisiereSektorRadar(sternbilder = [], sternPositionen = []) {
  document.getElementById("sektor-radar-hud")?.remove();
  const box = document.createElement("div");
  box.id = "sektor-radar-hud";
  box.className = "hud-glas";
  box.style.cssText = "position:fixed;top:20px;left:clamp(168px, calc(15vw + 30px), 252px);z-index:900;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px;background:rgba(4,10,26,0.70);border:1px solid rgba(145,205,255,0.20);border-radius:10px;backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,0.3);pointer-events:auto;user-select:none;";
  _radarCanvas = document.createElement("canvas");
  _radarCanvas.width = _radarCanvas.height = 88;
  _radarCanvas.style.cssText = "position:static;inset:auto;width:88px;height:88px;cursor:pointer;display:block;";
  _radarInfoEl = document.createElement("div");
  _radarInfoEl.style.cssText = "font-size:0.62rem;font-weight:500;color:#d6e9ff;max-width:92px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0.02em;opacity:0.88;";
  _radarInfoEl.textContent = "Sektor-Radar";
  box.append(_radarCanvas, _radarInfoEl);
  document.body.appendChild(box);
  _radarCtx = _radarCanvas.getContext("2d");

  _radarPunkte = sternbilder.map(sb => {
    const dir = new THREE.Vector3();
    let cnt = 0;
    (sb.indices || []).forEach(([a, b]) => {
      if (sternPositionen[a]) { dir.add(sternPositionen[a]); cnt++; }
      if (sternPositionen[b]) { dir.add(sternPositionen[b]); cnt++; }
    });
    if (!cnt) return null;
    dir.normalize();
    return { sb, dir, farbe: "#" + new THREE.Color(sb.farbe || 0x88ccff).getHexString() };
  }).filter(p => p !== null);

  Store.subscribe("fokus:wechsel", p => {
    _radarAktivesSb = p?.sternbild || null;
    aktualisiereFokusKnotenUndRahmen(_radarAktivesSb);
  });
  const findePunkt = (ev) => {
    const rect = _radarCanvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
    let best = -1, bestD = 100;
    _radarPunkte.forEach((p, i) => {
      const { px, py } = _projiziereRadarPunkt(p.dir.x, p.dir.y, p.dir.z, _radarLetzterWinkel, 37);
      const d = (px - mx) ** 2 + (py - my) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };
  _radarCanvas.addEventListener("mousemove", ev => {
    _radarHoverIdx = findePunkt(ev);
    const p = _radarPunkte[_radarHoverIdx];
    _radarInfoEl.textContent = p ? `${p.sb.name} (${p.sb.sektorName || "All"})` : (_radarAktivesSb?.name || "Sektor-Radar");
  });
  _radarCanvas.addEventListener("mouseleave", () => { _radarHoverIdx = -1; _radarInfoEl.textContent = _radarAktivesSb?.name || "Sektor-Radar"; });
  _radarCanvas.addEventListener("click", ev => {
    const idx = findePunkt(ev);
    if (idx >= 0) { const sb = _radarPunkte[idx].sb; Store.emit("fokus:wechsel", { sternbild: sb }); if (sb.sektorName) aktiviereSektorHighlight(sb.sektorName); }
    else deaktiviereSektorHighlights();
  });
}

export function aktualisiereSektorRadar(kamera, w = 0) {
  if (!_radarCtx || !kamera) return;
  _radarLetzterWinkel = w;
  const ctx = _radarCtx, cx = 44, cy = 44, rMax = 37;
  ctx.clearRect(0, 0, 88, 88);
  ctx.fillStyle = "rgba(5, 12, 30, 0.2)";
  ctx.beginPath(); ctx.arc(cx, cy, rMax + 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(130, 190, 255, 0.16)"; ctx.lineWidth = 1;
  [1, 0.5].forEach(f => { ctx.beginPath(); ctx.arc(cx, cy, rMax * f, 0, Math.PI * 2); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(cx - rMax, cy); ctx.lineTo(cx + rMax, cy); ctx.moveTo(cx, cy - rMax); ctx.lineTo(cx, cy + rMax); ctx.stroke();
  ctx.fillStyle = "rgba(180, 215, 255, 0.62)"; ctx.font = "600 7px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  [["N", cx, 4], ["S", cx, 84], ["O", 84, cy], ["W", 4, cy]].forEach(([t, x, y]) => ctx.fillText(t, x, y));

  if (kamera) {
    kamera.getWorldDirection(_blickrichtung);
    const camAz = Math.atan2(_blickrichtung.z, _blickrichtung.x);
    ctx.fillStyle = "rgba(110, 200, 255, 0.15)";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rMax, camAz - 0.36, camAz + 0.36); ctx.closePath(); ctx.fill();
    const cp = _projiziereRadarPunkt(_blickrichtung.x, _blickrichtung.y, _blickrichtung.z, 0, rMax);
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(cp.px, cp.py, 2.0, 0, Math.PI * 2); ctx.fill();
  }
  _radarPunkte.forEach((p, i) => {
    const { px, py } = _projiziereRadarPunkt(p.dir.x, p.dir.y, p.dir.z, w, rMax);
    const aktiv = _radarAktivesSb === p.sb || _radarHoverIdx === i;
    ctx.fillStyle = aktiv ? "#fff5b8" : p.farbe;
    ctx.beginPath(); ctx.arc(px, py, aktiv ? 2.6 : 1.5, 0, Math.PI * 2); ctx.fill();
  });
}
const _labelGruppe = new THREE.Group(), _tmpLabelPos = new THREE.Vector3(), _tmpLabelDir = new THREE.Vector3();
let _sternLabels = [];
const HAUPTSTERNE = [
  ["Polaris", "α UMi", "Kleiner Bär", 0, "#fff2c6"], ["Sirius", "α CMa", "Großer Hund", 0, "#bde2ff"],
  ["Beteigeuze", "α Ori", "Orion", 0, "#ff9e70"], ["Rigel", "β Ori", "Orion", 3, "#a8d2ff"],
  ["Wega", "α Lyr", "Leier", 0, "#d6ecff"], ["Aldebaran", "α Tau", "Stier", 0, "#ffb875"],
  ["Arktur", "α Boo", "Bärenhüter", 0, "#ffc880"], ["Antares", "α Sco", "Skorpion", 0, "#ff8668"],
  ["Spica", "α Vir", "Jungfrau", 0, "#b0d4ff"], ["Atair", "α Aql", "Adler", 0, "#e8f3ff"],
  ["Kapella", "α Aur", "Fuhrmann", 0, "#ffeba8"], ["Prokyon", "α CMi", "Kleiner Hund", 0, "#fff6dc"],
  ["Regulus", "α Leo", "Löwe", 0, "#bddaff"], ["Deneb", "α Cyg", "Schwan", 0, "#dceeff"]
];

function erzeugeSternLabelTextur(name, kuerzel, sternbild, farbe) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const ctx = c.getContext("2d");
  
  // Kontrastreicher, gläserner 3D-Hintergrund-Badge mit scharfem Glow-Rand
  ctx.fillStyle = "rgba(4, 12, 32, 0.72)";
  ctx.strokeStyle = farbe;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(8, 8, 496, 112, 24);
  } else {
    ctx.rect(8, 8, 496, 112);
  }
  ctx.fill();
  ctx.shadowColor = farbe;
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Stern-Marker Punkt mit strahlendem Leuchtkranz
  const grad = ctx.createRadialGradient(56, 64, 3, 56, 64, 22);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.45, farbe);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(56, 64, 22, 0, Math.PI * 2);
  ctx.fill();

  // Hauptstern Name & Sternbild-Herkunft (groß, kontrastreich & perfekt lesbar)
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px 'Inter', system-ui, sans-serif";
  ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
  ctx.shadowBlur = 8;
  ctx.fillText(name, 96, 56);

  ctx.fillStyle = "#b0dcff";
  ctx.font = "600 21px 'Inter', system-ui, sans-serif";
  ctx.shadowBlur = 0;
  ctx.fillText((kuerzel ? kuerzel + " • " : "") + sternbild, 98, 90);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function erzeugeSternbildBadgeTextur(name, kuerzel, farbeHex) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const ctx = c.getContext("2d");

  // Edle Sternbild-Badge (Gold/Smaragd Glow mit dunklem Glas)
  ctx.fillStyle = "rgba(6, 16, 42, 0.72)";
  ctx.strokeStyle = farbeHex;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(10, 10, 492, 108, 28);
  } else {
    ctx.rect(10, 10, 492, 108);
  }
  ctx.fill();
  ctx.shadowColor = farbeHex;
  ctx.shadowBlur = 16;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Sternbild-Raute / Symbol
  ctx.fillStyle = farbeHex;
  ctx.beginPath();
  ctx.moveTo(54, 38); ctx.lineTo(72, 64); ctx.lineTo(54, 90); ctx.lineTo(36, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 36px 'Inter', system-ui, sans-serif";
  ctx.shadowColor = "rgba(0, 0, 0, 0.98)";
  ctx.shadowBlur = 8;
  ctx.fillText(name.toUpperCase(), 92, 58);

  ctx.fillStyle = "#ffd885";
  ctx.font = "700 20px 'Inter', system-ui, sans-serif";
  ctx.shadowBlur = 0;
  ctx.fillText(kuerzel ? `STERNBILD • ${kuerzel}` : "STERNBILD", 94, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function initialisiereSternenLabels(szene) {
  _labelGruppe.clear();
  _labelGruppe.name = "HauptsternLabels";
  _sternLabels = [];
  const sternPos = gibSternPositionen();
  
  // Polarstern-Zenit-Projektionslinie (Lot vom Himmelsnordpol y = 95 zum Zenit/Zentrum)
  const polarisPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 95, 0)];
  const polarisLineGeo = new THREE.BufferGeometry().setFromPoints(polarisPts);
  const polarisLineMat = new THREE.LineBasicMaterial({
    color: 0x8fd4ff,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  _labelGruppe.add(new THREE.Line(polarisLineGeo, polarisLineMat));

  // Zarte ekliptikale Tierkreis-Lotlinien (Verbindung Ekliptik zur Äquatorebene)
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * Math.PI * 2;
    const r = 98.5;
    const eklLotPts = [
      new THREE.Vector3(Math.cos(w) * r * 0.92, 0, Math.sin(w) * r * 0.92),
      new THREE.Vector3(Math.cos(w) * r, Math.sin(w * 0.5) * 8.5, Math.sin(w) * r)
    ];
    const lotGeo = new THREE.BufferGeometry().setFromPoints(eklLotPts);
    const lotMat = new THREE.LineBasicMaterial({
      color: 0xffcc70,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    _labelGruppe.add(new THREE.Line(lotGeo, lotMat));
  }

  // 1. 3D Hauptstern-Labels
  HAUPTSTERNE.forEach(([name, kuerzel, sternbild, idxPos, farbe], i) => {
    const sb = STERNBILDER.find(s => s.name === sternbild);
    const paar = sb?.indices?.[Math.min(idxPos, (sb?.indices?.length || 1) - 1)];
    const basisPos = sternPos?.[paar?.[0]];
    if (!basisPos) return;
    const mat = new THREE.SpriteMaterial({ map: erzeugeSternLabelTextur(name, kuerzel, sternbild, farbe), transparent: true, opacity: 0.85, depthWrite: false, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    const yOffset = 3.2 + (i % 2 === 0 ? 1.0 : -1.0);
    const labelPos = basisPos.clone().add(new THREE.Vector3(0, yOffset, 0));
    sprite.position.copy(labelPos); sprite.renderOrder = 999;
    _labelGruppe.add(sprite);
    _sternLabels.push({ sprite, pos: labelPos, sternbild, typ: "stern" });
  });

  // 2. 3D Sternbild-Labels (über dem Zentrum jedes Sternbildes platziert)
  STERNBILDER.forEach((sb, idx) => {
    if (!sb.indices || sb.indices.length === 0) return;
    const zentrum = new THREE.Vector3();
    let anzahl = 0;
    sb.indices.forEach(([a, b]) => {
      if (sternPos[a]) { zentrum.add(sternPos[a]); anzahl++; }
      if (sternPos[b]) { zentrum.add(sternPos[b]); anzahl++; }
    });
    if (!anzahl) return;
    zentrum.divideScalar(anzahl);
    const farbeHex = "#" + new THREE.Color(sb.farbe || 0xffd875).getHexString();
    const mat = new THREE.SpriteMaterial({ map: erzeugeSternbildBadgeTextur(sb.name, sb.sektorName, farbeHex), transparent: true, opacity: 0.9, depthWrite: false, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    const labelPos = zentrum.clone().add(new THREE.Vector3(0, 5.2 + (idx % 2 === 0 ? 0.8 : -0.8), 0));
    sprite.position.copy(labelPos); sprite.renderOrder = 998;
    _labelGruppe.add(sprite);
    _sternLabels.push({ sprite, pos: labelPos, sternbild: sb.name, typ: "sternbild" });
  });

  szene.add(_labelGruppe);
}

export function aktualisiereSternenLabels(kamera) {
  if (!kamera || _sternLabels.length === 0) return;
  _labelGruppe.visible = true;
  kamera.getWorldDirection(_blickrichtung);
  _labelGruppe.updateMatrixWorld();

  // Intelligentes Distanz-Clustering zur Vermeidung von Label-Überfüllung
  const sichtbareIndices = [];
  for (let i = 0; i < _sternLabels.length; i++) {
    const item = _sternLabels[i];
    _tmpLabelPos.copy(item.pos).applyMatrix4(_labelGruppe.matrixWorld);
    _tmpLabelDir.copy(_tmpLabelPos).sub(kamera.position);
    const dist = _tmpLabelDir.length();
    _tmpLabelDir.divideScalar(Math.max(0.001, dist));
    
    const blickFaktor = THREE.MathUtils.smoothstep(_tmpLabelDir.dot(_blickrichtung), 0.35, 0.88);
    const distFaktor = THREE.MathUtils.smoothstep(dist, 4.0, 35.0) * (1.0 - THREE.MathUtils.smoothstep(dist, 170.0, 260.0));
    const istFokus = _radarAktivesSb?.name === item.sternbild;
    
    const basisOp = item.typ === "sternbild" ? 0.72 : 0.62;
    const op = Math.min(0.92, (blickFaktor * distFaktor * basisOp) + (istFokus ? 0.38 : 0.02));
    
    item.currentOp = op;
    item.currentDist = dist;
    if (op > 0.08) sichtbareIndices.push(i);
  }

  // Kollisionsprüfung und Clustering im Bildschirmraum / Distanzraum
  for (let a = 0; a < sichtbareIndices.length; a++) {
    const itemA = _sternLabels[sichtbareIndices[a]];
    for (let b = a + 1; b < sichtbareIndices.length; b++) {
      const itemB = _sternLabels[sichtbareIndices[b]];
      const dSpa = itemA.pos.distanceTo(itemB.pos);
      if (dSpa < 9.5) {
        // Bei zu geringem Abstand das weniger wichtige Label (Stern statt Sternbild oder weiter entfernt) dimmen
        if (itemA.typ === "stern" && itemB.typ === "sternbild") {
          itemA.currentOp *= 0.3;
        } else if (itemA.currentDist > itemB.currentDist) {
          itemA.currentOp *= 0.4;
        } else {
          itemB.currentOp *= 0.4;
        }
      }
    }
  }

  for (let i = 0; i < _sternLabels.length; i++) {
    const item = _sternLabels[i];
    const op = item.currentOp || 0;
    item.sprite.visible = op > 0.08;
    item.sprite.material.opacity = op;
    const skaBase = item.typ === "sternbild" ? 0.050 : 0.040;
    const s = THREE.MathUtils.clamp(item.currentDist * skaBase, 2.4, 6.8);
    item.sprite.scale.set(s, s * 0.25, 1);
  }
}