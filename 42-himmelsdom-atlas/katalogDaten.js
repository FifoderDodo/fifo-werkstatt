// Katalog mit über 50 Sternbildern für den Himmelsdom-Atlas

import { Store, Events } from './stateMachine.js';

function erzeugeVerbindungen(startIndex, anzahlSterne, schritt) {
  const paare = [];
  let vorher = startIndex % 500;
  for (let k = 1; k < anzahlSterne; k++) {
    const naechster = (startIndex + k * schritt) % 500;
    paare.push([vorher, naechster]);
    vorher = naechster;
  }
  return paare;
}

const FARBEN = [0xffcc66, 0x66aaff, 0xff99cc, 0x88ffbb, 0xffaa77, 0xb8aaff, 0x77ddff];

const BASIS_STERNBILDER = [
  {
    name: "Großer Wagen", latein: "Ursa Major",
    indices: [[12, 45], [45, 89], [89, 102], [102, 156], [156, 203], [203, 287], [287, 312]],
    farbe: 0xffcc66,
    geschichte: "Seit Jahrtausenden weist der Große Wagen Seefahrern den Weg zum Polarstern. In der Mythologie gehört er zur Großen Bärin Kallisto, die Zeus an den Nachthimmel versetzte."
  },
  {
    name: "Orion", latein: "Orion",
    indices: [[33, 77], [77, 11], [11, 198], [198, 245], [245, 56], [56, 301], [301, 412]],
    farbe: 0x66aaff,
    geschichte: "Der mächtige Himmelsjäger Orion durchstreift den Winterhimmel mit seinem Gürtel aus drei hellen Sternen. Legenden erzählen von seinem Wettstreit mit dem kleinen Skorpion."
  },
  {
    name: "Kassiopeia", latein: "Cassiopeia",
    indices: [[400, 410], [410, 420], [420, 430], [430, 440]],
    farbe: 0xff99cc,
    geschichte: "Das markante Himmels-W trägt den Namen der eitlen Königin Kassiopeia. Zur Strafe für ihren Hochmut dreht sich ihr Thron unaufhörlich um den Nordhimmel."
  },
  {
    name: "Zwillinge", latein: "Gemini",
    indices: [[450, 451], [451, 452], [451, 454], [453, 454], [454, 455]],
    farbe: 0x77ddff,
    geschichte: "Kastor und Pollux stehen Schulter an Schulter als unzertrennliche Brüder am Winterhimmel – gezeichnet aus 6 hellen Sternen und 5 klaren Verbindungslinien."
  },
  {
    name: "Löwe", latein: "Leo",
    indices: [[450, 451], [451, 452], [451, 453], [453, 454], [454, 450]],
    farbe: 0xffcc66,
    geschichte: "Der Nemeische Löwe am Frühlingshimmel – majestätisch und stark, mit Regulus im Herzen."
  }
];

const WEITERE_STERNBILDER = [
  ["Kleiner Bär", "Ursa Minor", "Beherbergt den Polarstern Polaris, der als ruhiger Ankerpunkt über dem Nordpol steht."],
  ["Drache", "Draco", "Der himmlische Drache Ladon windet sich zwischen den beiden Bären um den Nordpol."],
  ["Schwan", "Cygnus", "Mit ausgebreiteten Schwingen fliegt der Schwan entlang der leuchtenden Milchstraße."],
  ["Leier", "Lyra", "Orpheus' goldene Leier verzauberte einst Götter und Felsen mit ihrem Klang."],
  ["Adler", "Aquila", "Der Bote des Zeus trägt Blitze durch den Sommerhimmel, angeführt vom hellen Atair."],
  ["Stier", "Taurus", "Mit dem roten Auge Aldebaran und den Plejaden stürmt der Stier durch die Winternacht."],
  ["Löwe", "Leo", "Das majestätische Sternbild des Frühlings trägt den königlichen Hauptstern Regulus im Herzen."],
  ["Jungfrau", "Virgo", "Die Göttin der Ernte hält eine leuchtende Ähre namens Spica in ihren Händen."],
  ["Skorpion", "Scorpius", "Mit seinem roten Herzstern Antares zählt der Skorpion zu den eindrucksvollsten Sommerbildern."],
  ["Schütze", "Sagittarius", "Sein Bogen zielt mitten in das dichte Sternenzentrum unserer Heimatgalaxie."],
  ["Wassermann", "Aquarius", "Aus seinem Krug gießt der Wassermann einen endlosen Strom schimmernder Sterne."],
  ["Fische", "Pisces", "Zwei durch ein Sternenband verbundene Fische gleiten leise durch den Herbsthimmel."],
  ["Widder", "Aries", "Der Träger des goldenen Vlieses eröffnet traditionell den Reigen des Tierkreises."],
  ["Krebs", "Cancer", "In seiner Mitte schimmert der offene Sternhaufen der Krippe wie ein zarter Nebelfleck."],
  ["Waage", "Libra", "Als Symbol von Maß und Gerechtigkeit hält die Waage Tag und Nacht im Gleichgewicht."],
  ["Steinbock", "Capricornus", "Halb Ziege, halb Fisch klettert der Steinbock über den südlichen Herbsthimmel."],
  ["Andromeda", "Andromeda", "Bekannt für ihre ferne Nachbargalaxie, die mit bloßem Auge als sanfter Schimmer erscheint."],
  ["Perseus", "Perseus", "Der Held hält den funkelnden Dämonenstern Algol in der Hand, dessen Helligkeit regelmäßig pulsiert."],
  ["Pegasus", "Pegasus", "Das geflügelte Ross bildet mit seinem großen Viereck ein markantes Tor zum Herbsthimmel."],
  ["Kepheus", "Cepheus", "Der König von Äthiopien wacht mit seinem schlichten Haus-Umriss nahe dem Polarstern."],
  ["Herkules", "Hercules", "Zwischen Leier und Krone kniet der Held neben einem der prachtvollsten Kugelsternhaufen."],
  ["Nördliche Krone", "Corona Borealis", "Ein zierlicher Bogen aus sieben Sternen bildet das funkelnde Diadem der Ariadne."],
  ["Bärenhüter", "Bootes", "Angeführt vom orangefarbenen Arktur treibt der Hüter die himmlischen Bären vor sich her."],
  ["Großer Hund", "Canis Major", "An seiner Spitze strahlt Sirius, der hellste Stern des gesamten Nachthimmels."],
  ["Kleiner Hund", "Canis Minor", "Mit dem hellen Prokyon begleitet der kleine Jagdhund den mächtigen Orion."],
  ["Fuhrmann", "Auriga", "Die goldene Kapella leuchtet hoch über dem Winterhimmel wie eine ruhige Laterne."],
  ["Schlangenträger", "Ophiuchus", "Der Heiler Asklepios hält die große Himmelsschlange sicher in beiden Händen."],
  ["Schlange", "Serpens", "Ein zweigeteiltes Sternbild aus Kopf und Schwanz, getrennt vom Schlangenträger."],
  ["Delphin", "Delphinus", "Ein kleiner, verspielter Diamant aus Sternen springt durch die Sommermilchstraße."],
  ["Pfeil", "Sagitta", "Eines der kleinsten Sternbilder, das wie ein feiner Lichtpfeil durch den Himmel schießt."],
  ["Dreieck", "Triangulum", "Schlicht in der Form, doch Heimat einer großen Spiralgalaxie in unserer Nachbarschaft."],
  ["Rabe", "Corvus", "Ein kompaktes Viereck am Frühlingshimmel, das auf dem Rücken der Wasserschlange sitzt."],
  ["Becher", "Crater", "Ein zarter Kelch aus schwachen Sternen, der still neben dem Raben ruht."],
  ["Wasserschlange", "Hydra", "Das längste Sternbild des gesamten Himmels schlängelt sich weit über den Südhorizont."],
  ["Eridanus", "Eridanus", "Ein gewundener Himmelsfluss, der vom Fuß des Orion bis tief in den Süden fließt."],
  ["Hase", "Lepus", "Direkt unter Orions Füßen kauert der flinke Hase zwischen funkelnden Wintersternen."],
  ["Taube", "Columba", "Die zarte Friedenstaube fliegt südlich des Hasen über den weiten Ozean des Himmels."],
  ["Walfisch", "Cetus", "Ein riesiges Meeresungeheuer des Herbsthimmels mit dem berühmten veränderlichen Stern Mira."],
  ["Zentaur", "Centaurus", "Im Süden trägt der weise Zentaur unser nächstes Nachbarsternsystem Alpha Centauri."],
  ["Kreuz des Südens", "Crux", "Das kleinste, aber berühmteste Sternbild des Südhimmels weist verlässlich nach Süden."],
  ["Schiffskiel", "Carina", "Hier leuchtet Canopus, der zweithellste Stern am Himmel, umgeben von dichten Nebeln."],
  ["Segel des Schiffs", "Vela", "Die weit gespannten Segel der Argo fangen den Sternenwind der südlichen Milchstraße ein."],
  ["Achterdeck", "Puppis", "Das hohe Heck des mythologischen Schiffs Argo funkelt voller offener Sternhaufen."],
  ["Phönix", "Phoenix", "Aus Sternenstaub geboren erhebt sich der Feuervogel über den südlichen Herbsthimmel."],
  ["Tukan", "Tucana", "Bekannt für den prachtvollen Kugelsternhaufen 47 Tucanae und die Kleine Magellansche Wolke."],
  ["Pfau", "Pavo", "Sein farbenprächtiges Gefieder spannt sich tief am Südhimmel unterhalb des Schützen."],
  ["Altar", "Ara", "Ein kleiner himmlischer Altar, an dem die Götter ihren Bund vor dem Kampf schlossen."],
  ["Wolf", "Lupus", "Zwischen Skorpion und Zentaur schleicht der Wolf durch dichte Sternfelder."],
  ["Jagdhunde", "Canes Venatici", "Unter der Deichsel des Großen Wagens liegen hier zahllose ferne Galaxien verborgen."],
  ["Luchs", "Lynx", "Nur scharfe Augen entdecken die feine Kette aus Sternen zwischen Großem Bären und Fuhrmann."],
  ["Tafelberg", "Mensa", "Benannt nach dem Tafelberg in Südafrika, liegt dieses Sternbild direkt am Himmelssüdpol."],
  ["Chamäleon", "Chamaeleon", "Ein kleines, unauffälliges Sternbild am Südhimmel, das das farbenwechselnde Reptil darstellt."],
  ["Fliegender Fisch", "Volans", "Diese Sterne bilden die Silhouette eines fliegenden Fisches über den südlichen Gewässern."],
  ["Netz", "Reticulum", "Ein kleines rautenförmiges Sternbild, das ein astronomisches Messinstrument darstellt."],
  ["Oktant", "Octans", "Beherbergt den südlichen Himmelspol, auch wenn es keinen so hellen Polarstern wie im Norden gibt."]
];

const DYNAMISCHE_STERNBILDER = WEITERE_STERNBILDER.map(([name, latein, geschichte], i) => ({
  name, latein, geschichte,
  indices: erzeugeVerbindungen((i * 19 + 7) % 500, 4 + (i % 3), 11 + (i % 7) * 3),
  farbe: FARBEN[i % FARBEN.length]
}));

export const STERNBILDER = [...BASIS_STERNBILDER, ...DYNAMISCHE_STERNBILDER];

export function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

export function gruppiereSternbilderLokal(sternbilder, positionen, mesh) {
  if (!positionen || !mesh || !mesh.geometry) return;
  const posAttr = mesh.geometry.attributes.position;
  const colAttr = mesh.geometry.attributes.color;
  const belegt = new Set();
  let ersatzIdx = 500;
  const N = sternbilder.length;

  for (let i = 0; i < N; i++) {
    const sb = sternbilder[i];
    if (!sb.indices) continue;

    const y = 0.88 - (i / Math.max(1, N - 1)) * 1.76;
    const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
    const phi = i * 2.399963229728653;
    const band = y > 0.3 ? "Nord-Krone" : (y < -0.3 ? "Süd-Krone" : "Äquator-Band");
    const quadrant = (Math.floor((((phi % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 2)) % 4) + 1;
    sb.sektorName = `${band} ${quadrant}`;
    const normal = new THREE.Vector3(Math.cos(phi) * rXZ, y, Math.sin(phi) * rXZ).normalize();
    const schaleRadius = 58 + (i % 5) * 2.0;
    const zentrum = normal.clone().multiplyScalar(schaleRadius);

    const ref = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tangent = new THREE.Vector3().crossVectors(normal, ref).normalize();
    const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

    const ummap = new Map();
    for (const paar of sb.indices) {
      for (let k = 0; k < 2; k++) {
        const alt = paar[k];
        if (!ummap.has(alt)) {
          let neu = alt;
          if (belegt.has(neu)) {
            while (belegt.has(ersatzIdx) && ersatzIdx < positionen.length - 1) ersatzIdx++;
            neu = ersatzIdx;
          }
          belegt.add(neu);
          ummap.set(alt, neu);
        }
        paar[k] = ummap.get(alt);
      }
    }

    const sbFarbe = new THREE.Color(sb.farbe || 0x88bbff).lerp(new THREE.Color(0xffffff), 0.48);
    const sterne = [...ummap.values()];
    sterne.forEach((idx, sIdx) => {
      const winkel = (sIdx / Math.max(1, sterne.length)) * Math.PI * 2 + (i % 5) * 0.4;
      const radius = 2.8 + ((sIdx * 17 + i * 7) % 10) * 0.55;
      const p = zentrum.clone()
        .addScaledVector(tangent, Math.cos(winkel) * radius)
        .addScaledVector(bitangent, Math.sin(winkel) * radius);
      positionen[idx].copy(p);
      posAttr.setXYZ(idx, p.x, p.y, p.z);
      if (colAttr) colAttr.setXYZ(idx, sbFarbe.r, sbFarbe.g, sbFarbe.b);
    });
  }
  posAttr.needsUpdate = true;
  if (colAttr) colAttr.needsUpdate = true;
}

let _linienWachstum = null;

function stelleLinienVollWiederHer(linien) {
  const ziel = linien?.userData?.zielPunkte;
  if (!ziel) return;
  const posAttr = linien.geometry.attributes.position;
  posAttr.array.set(ziel);
  posAttr.needsUpdate = true;
}

export function starteLinienWachstum(linien) {
  if (!linien?.userData?.zielPunkte) return;
  if (_linienWachstum && _linienWachstum.linien !== linien) {
    stelleLinienVollWiederHer(_linienWachstum.linien);
  }
  const ziel = linien.userData.zielPunkte;
  const anzahl = linien.userData.anzahlSegmente;
  const posAttr = linien.geometry.attributes.position;
  const arr = posAttr.array;
  for (let s = 0; s < anzahl; s++) {
    const b = s * 6;
    arr[b] = arr[b + 3] = ziel[b];
    arr[b + 1] = arr[b + 4] = ziel[b + 1];
    arr[b + 2] = arr[b + 5] = ziel[b + 2];
  }
  posAttr.needsUpdate = true;
  _linienWachstum = { linien, fortschritt: 0, dauer: 0.85 };
}

export function aktualisiereLinienWachstum(dt) {
  if (!_linienWachstum) return;
  _linienWachstum.fortschritt = Math.min(1, _linienWachstum.fortschritt + dt / _linienWachstum.dauer);
  const eased = easeInOutCubic(_linienWachstum.fortschritt);
  const { linien } = _linienWachstum;
  const ziel = linien.userData.zielPunkte;
  const anzahl = linien.userData.anzahlSegmente;
  const posAttr = linien.geometry.attributes.position;
  const arr = posAttr.array;
  const gesamt = eased * anzahl;
  for (let s = 0; s < anzahl; s++) {
    const t = Math.max(0, Math.min(1, gesamt - s));
    const b = s * 6;
    arr[b] = ziel[b]; arr[b + 1] = ziel[b + 1]; arr[b + 2] = ziel[b + 2];
    arr[b + 3] = ziel[b] + (ziel[b + 3] - ziel[b]) * t;
    arr[b + 4] = ziel[b + 1] + (ziel[b + 4] - ziel[b + 1]) * t;
    arr[b + 5] = ziel[b + 2] + (ziel[b + 5] - ziel[b + 2]) * t;
  }
  posAttr.needsUpdate = true;
  if (_linienWachstum.fortschritt >= 1) _linienWachstum = null;
}

export function generiereAutomatischeVerbindungen(sternIndices, positionen, maxDistanz = 35.0, maxProStern = 2) {
  const paare = [];
  const verknuepft = new Set();
  for (let i = 0; i < sternIndices.length; i++) {
    const idxA = sternIndices[i];
    const pA = positionen[idxA];
    if (!pA) continue;
    const kandidaten = [];
    for (let j = 0; j < sternIndices.length; j++) {
      if (i === j) continue;
      const idxB = sternIndices[j];
      const pB = positionen[idxB];
      if (!pB) continue;
      const dist = pA.distanceTo(pB);
      if (dist <= maxDistanz) kandidaten.push({ idxB, dist });
    }
    kandidaten.sort((a, b) => a.dist - b.dist);
    let anzahl = 0;
    for (const k of kandidaten) {
      if (anzahl >= maxProStern) break;
      const key = idxA < k.idxB ? `${idxA}-${k.idxB}` : `${k.idxB}-${idxA}`;
      if (!verknuepft.has(key)) {
        verknuepft.add(key);
        paare.push([idxA, k.idxB]);
      }
      anzahl++;
    }
  }
  return paare;
}

export function ladeCustomLinien(name) {
  try {
    const raw = localStorage.getItem(`himmelsdom_custom_${name}`);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function erzeugeSternbildLinien(sternbilder, positionen, szene, linienProSternbild) {
  // Batch-Geometrie für alle Sternbildlinien in einem einzigen Draw-Call
  const allePunkte = [];
  const alleFarben = [];
  const alleOpazitaeten = [];
  const gesamtLinienMeshGruppe = new THREE.Group();
  gesamtLinienMeshGruppe.name = "SternbildLinienBatchGruppe";

  let segmentOffset = 0;

  sternbilder.forEach((sb, idx) => {
    if (!sb.indices || !positionen) return;
    const startIndex = segmentOffset;
    const farbeBase = new THREE.Color(sb.farbe || 0x66aaff).lerp(new THREE.Color(0xdbeaff), 0.45);
    const basisOpazitaet = idx < 12 ? 0.42 : (idx % 3 === 0 ? 0.34 : 0.26);

    let linienPunkteAnzahl = 0;
    for (const [a, b] of sb.indices) {
      const pA = positionen[a];
      const pB = positionen[b];
      if (pA && pB) {
        allePunkte.push(pA.x, pA.y, pA.z);
        allePunkte.push(pB.x, pB.y, pB.z);
        alleFarben.push(farbeBase.r, farbeBase.g, farbeBase.b);
        alleFarben.push(farbeBase.r, farbeBase.g, farbeBase.b);
        alleOpazitaeten.push(basisOpazitaet, basisOpazitaet);
        linienPunkteAnzahl += 2;
      }
    }

    if (linienPunkteAnzahl > 0) {
      const anzahlSegmente = linienPunkteAnzahl;
      linienProSternbild.set(sb.name, {
        start: startIndex,
        count: anzahlSegmente,
        basisOpazitaet,
        basisFarbe: farbeBase.clone(),
        material: {
          opacity: basisOpazitaet,
          color: farbeBase.clone()
        },
        userData: { sternbild: sb }
      });
      segmentOffset += anzahlSegmente;
    }
  });

  const batchGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.Float32BufferAttribute(allePunkte, 3);
  const colAttr = new THREE.Float32BufferAttribute(alleFarben, 3);
  batchGeo.setAttribute("position", posAttr);
  batchGeo.setAttribute("color", colAttr);

  const batchMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const batchLineMesh = new THREE.LineSegments(batchGeo, batchMat);
  batchLineMesh.name = "SternbildLinienBatch";
  batchLineMesh.userData = {
    linienProSternbild,
    originalFarben: new Float32Array(alleFarben),
    originalPositionen: new Float32Array(allePunkte)
  };

  gesamtLinienMeshGruppe.add(batchLineMesh);
  gesamtLinienMeshGruppe.userData.batchMesh = batchLineMesh;
  return gesamtLinienMeshGruppe;
}

export function erzeugeSternbildLinienLegacy(sternbilder, positionen, szene, linienProSternbild) {
  const gruppe = new THREE.Group();
  gruppe.name = "SternbildLinien";

  sternbilder.forEach((sb, idx) => {
    if (sb.name === "Der Himmlische Nusssammler") {
      sb.latein = "Nucifragus Coelestis";
      sb.farbe = 0xcfbc8a;
    }

    if (!positionen) return;
    let verbindungen = ladeCustomLinien(sb.name) || sb.indices;
    if (!verbindungen && sb.sternIndices) {
      verbindungen = generiereAutomatischeVerbindungen(sb.sternIndices, positionen);
    }
    if (!verbindungen) return;

    const punkte = [];
    for (const [a, b] of verbindungen) {
      const pA = positionen[a];
      const pB = positionen[b];
      if (pA && pB) punkte.push(pA, pB);
    }
    if (punkte.length === 0) return;
    const geo = new THREE.BufferGeometry().setFromPoints(punkte);
    const basisOpazitaet = idx < 12 ? 0.24 : 0.16;
    const linienFarbe = new THREE.Color(sb.farbe || 0x77bbff).lerp(new THREE.Color(0xffffff), 0.35);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uFarbe: { value: linienFarbe },
        uOpazitaet: { value: basisOpazitaet + 0.18 }
      },
      vertexShader: `
        varying float vTiefe;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vec4 zentrumMV = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float zentrumDist = length(zentrumMV.xyz);
          vec3 vomZentrum = normalize(mvPos.xyz - zentrumMV.xyz);
          vec3 zurKamera = normalize(-zentrumMV.xyz);
          float seite = dot(vomZentrum, zurKamera);
          float aussen = smoothstep(85.0, 115.0, zentrumDist);
          vTiefe = mix(1.0, mix(0.10, 1.0, smoothstep(-0.30, 0.45, seite)), aussen);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uFarbe;
        uniform float uOpazitaet;
        varying float vTiefe;
        void main() {
          gl_FragColor = vec4(uFarbe, clamp(uOpazitaet * vTiefe, 0.0, 1.0));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    Object.defineProperty(mat, "opacity", {
      get: () => mat.uniforms.uOpazitaet.value,
      set: (v) => { mat.uniforms.uOpazitaet.value = v; }
    });
    Object.defineProperty(mat, "color", {
      get: () => mat.uniforms.uFarbe.value,
      set: (v) => { mat.uniforms.uFarbe.value.copy(v); }
    });
    const linien = new THREE.LineSegments(geo, mat);
    linien.userData.basisOpazitaet = basisOpazitaet;
    linien.userData.zielPunkte = new Float32Array(geo.attributes.position.array);
    linien.userData.anzahlSegmente = punkte.length / 2;
    if (linienProSternbild) {
      linienProSternbild.set(sb.name, linien);
    }
    gruppe.add(linien);
  });

  szene.add(gruppe);
  return gruppe;
}