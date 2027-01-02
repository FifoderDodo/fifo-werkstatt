// Katalog mit über 50 Sternbildern für den Himmelsdom-Atlas

const Store = { subscribe: () => {}, emit: () => {}, get: () => null, set: () => {} };
const Events = { FOKUS_WECHSEL: "fokus:wechsel" };
import { getPipe } from './atmosphaere.js';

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
  },
  {
    name: "Dodo-Silhouette", latein: "Raphus Himmelsis",
    indices: [[480, 482], [482, 485], [485, 488], [488, 482], [485, 490], [490, 492], [492, 488]],
    farbe: 0x88ffbb,
    geschichte: "Die Silhouette eines Dodos, stolz am Himmelszelt verewigt. Mein Werk, mein Stolz, meine Form in den Sternen."
  },
  {
    name: "Der Dodo-Wächter", latein: "Custos Raphi",
    indices: [[460, 461], [461, 462], [462, 463], [463, 464], [464, 465], [465, 466], [466, 460]],
    farbe: 0xffd27a,
    geschichte: "Hoch oben am Himmel wacht der stolze Dodo-Wächter (7 Sterne, Seite 44) über die verlorenen Nüsse und funkelnden Beeren der Nacht."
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

/** 
 * Hilfsfunktion für weiche Animationen 
 */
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
    const schaleRadius = 87.5 + (i % 5) * 1.0;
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
      const radius = 3.8 + ((sIdx * 17 + i * 7) % 10) * 0.65;
      const p = zentrum.clone()
        .addScaledVector(tangent, Math.cos(winkel) * radius)
        .addScaledVector(bitangent, Math.sin(winkel) * radius)
        .normalize()
        .multiplyScalar(schaleRadius);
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

export function erzeugeLichtPfad(startStern, zielStern, szene, optionen = {}) {
  const { schwarm = 5, extraStern = true, farbe = new THREE.Color(0x88ccff), dauer = 2.2 } = optionen;
  const gruppe = new THREE.Group();
  gruppe.name = "LichtPfadSchwarm";
  gruppe.userData = { startZeit: performance.now(), dauer, zielStern: zielStern.clone() };

  const richtung = new THREE.Vector3().subVectors(zielStern, startStern);
  const laenge = richtung.length();
  richtung.normalize();

  // Orthogonale Basis für Strahl-Versatz
  const up = Math.abs(richtung.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const rechts = new THREE.Vector3().crossVectors(richtung, up).normalize();
  const oben = new THREE.Vector3().crossVectors(rechts, richtung).normalize();

  const vertexShader = `
    attribute float aOffset;
    attribute float aPhase;
    attribute float aT;
    varying float vOffset;
    varying float vPhase;
    varying float vT;
    void main() {
      vOffset = aOffset;
      vPhase = aPhase;
      vT = aT;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const fragmentShader = `
    uniform float uZeit;
    uniform float uOp;
    uniform vec3 uFarbe;
    uniform float uLaenge;
    varying float vOffset;
    varying float vPhase;
    varying float vT;
    void main() {
      float kopf = fract(uZeit * 0.42 + vPhase * 0.28);
      float welle = exp(-pow((vT - kopf) * 3.2, 2.0));
      float kern = exp(-abs(vOffset) * 2.6);
      float puls = 0.82 + 0.18 * sin(uZeit * 4.2 + vPhase * 24.0);
      float enden = smoothstep(0.0, 0.12, vT) * smoothstep(1.0, 0.88, vT);
      float alpha = uOp * kern * puls * enden * (0.3 + 0.7 * welle);
      if (alpha < 0.012) discard;
      vec3 startTon = mix(vec3(0.38, 0.72, 1.0), uFarbe, 0.42);
      vec3 zielTon = mix(uFarbe, vec3(1.0, 0.95, 0.82), 0.52);
      vec3 mittelTon = mix(vec3(0.55, 0.85, 1.0), uFarbe, 0.65);
      vec3 verlauf = vT < 0.5
        ? mix(startTon, mittelTon, vT * 2.0)
        : mix(mittelTon, zielTon, (vT - 0.5) * 2.0);
      vec3 farbe = mix(verlauf, vec3(1.0, 0.99, 0.94), welle * kern * 0.48);
      gl_FragColor = vec4(farbe, clamp(alpha * 0.95, 0.0, 1.0));
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uZeit: { value: 0 },
      uOp: { value: 1.0 },
      uFarbe: { value: farbe },
      uLaenge: { value: laenge }
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true
  });

  // 5 Strahlen im Schwarm mit organischer Spindel-Hülle (konvergieren sauber in Start & Ziel)
  const segmente = 40;
  const rStart = startStern.length();
  const rZiel = zielStern.length();
  for (let i = 0; i < schwarm; i++) {
    const offset = (i - (schwarm - 1) * 0.5) * 0.18;
    const phase = i * 0.17;

    const punkte = [];
    for (let s = 0; s <= segmente; s++) {
      const t = s / segmente;
      const huellkurve = Math.sin(t * Math.PI);
      const basis = new THREE.Vector3().lerpVectors(startStern, zielStern, t);
      if (rStart > 1 && rZiel > 1) {
        const zielRadius = rStart + (rZiel - rStart) * t;
        basis.normalize().multiplyScalar(zielRadius);
      }
      const welle = Math.sin(t * Math.PI * 3.0 + phase * 6.0) * 0.025 * laenge * huellkurve;
      const spreiz = offset * Math.min(8.5, laenge * 0.12) * huellkurve;
      const punkt = basis
        .addScaledVector(rechts, spreiz + welle)
        .addScaledVector(oben, spreiz * 0.55 - welle * 0.6);
      punkte.push(punkt);
    }

    const geo = new THREE.BufferGeometry().setFromPoints(punkte);
    const offsets = new Float32Array(punkte.length);
    const phases = new Float32Array(punkte.length);
    const ts = new Float32Array(punkte.length);
    for (let s = 0; s <= segmente; s++) {
      offsets[s] = offset;
      phases[s] = phase;
      ts[s] = s / segmente;
    }
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aT', new THREE.BufferAttribute(ts, 1));

    const strahl = new THREE.Line(geo, material);
    strahl.userData = { index: i, offset, phase };
    gruppe.add(strahl);
  }

  // Extra-Stern am Ziel mit harmonischen 4+4 Beugungs-Spikes
  if (extraStern) {
    const sternGeo = new THREE.BufferGeometry();
    sternGeo.setAttribute('position', new THREE.Float32BufferAttribute([zielStern.x, zielStern.y, zielStern.z], 3));
    const sternMat = new THREE.ShaderMaterial({
      uniforms: {
        uZeit: { value: 0 },
        uOp: { value: 1.0 },
        uFarbe: { value: farbe.clone().lerp(new THREE.Color(0xffffee), 0.52) }
      },
      vertexShader: `
        uniform float uZeit;
        varying float vPuls;
        void main() {
          vPuls = 0.92 + 0.08 * sin(uZeit * 3.8);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(2600.0 / max(24.0, length(mvPos.xyz)), 15.0, 40.0) * vPuls;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uZeit;
        uniform vec3 uFarbe;
        uniform float uOp;
        varying float vPuls;
        void main() {
          vec2 uv = (gl_PointCoord - 0.5) * 2.0;
          float r = length(uv);
          float kern = exp(-r * r * 28.0);
          float ring = smoothstep(0.58, 0.42, r) * 0.22;
          float hauptSpikes = max(smoothstep(0.038, 0.007, abs(uv.x)), smoothstep(0.038, 0.007, abs(uv.y))) * exp(-r * 2.4) * 0.58;
          vec2 rotUv = vec2(uv.x * 0.7071 - uv.y * 0.7071, uv.x * 0.7071 + uv.y * 0.7071);
          float nebenSpikes = max(smoothstep(0.030, 0.005, abs(rotUv.x)), smoothstep(0.030, 0.005, abs(rotUv.y))) * exp(-r * 3.6) * 0.32;
          float puls = 0.92 + 0.08 * sin(uZeit * 2.8);
          float alpha = uOp * vPuls * puls * (kern + ring + hauptSpikes + nebenSpikes);
          if (alpha < 0.018) discard;
          vec3 finaleFarbe = mix(uFarbe, vec3(1.0, 0.99, 0.94), clamp(kern * 0.78 + hauptSpikes * 0.32, 0.0, 1.0));
          gl_FragColor = vec4(finaleFarbe, clamp(alpha * 0.95, 0.0, 1.0));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true
    });
    const extraSternMesh = new THREE.Points(sternGeo, sternMat);
    extraSternMesh.renderOrder = 10;
    extraSternMesh.userData = { isExtraStern: true };
    gruppe.add(extraSternMesh);
  }

  szene.add(gruppe);
  return gruppe;
}

export function aktualisiereLichtPfad(pfad, dt) {
  if (!pfad) return;
  pfad.traverse(child => {
    if (child.material?.uniforms?.uZeit) child.material.uniforms.uZeit.value += dt;
  });
}

// Alias für Plural-Import (Kompatibilität)
export { aktualisiereLichtPfad as aktualisiereLichtPfade };

export function erzeugeInteraktiveReiselinie(start, ziel, szene, sternbildFarbe) {
  const farbe = sternbildFarbe ? new THREE.Color(sternbildFarbe) : new THREE.Color(0x88ccff);
  const dauerMs = 3000;
  const pfad = erzeugeLichtPfad(start, ziel, szene, {
    schwarm: 5,
    extraStern: true,
    farbe: farbe,
    dauer: dauerMs / 1000
  });

  const startZeit = performance.now();
  let letzteZeit = startZeit;
  const animiereReise = () => {
    const jetzt = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (jetzt - letzteZeit) / 1000));
    letzteZeit = jetzt;
    const fort = (jetzt - startZeit) / dauerMs;
    if (fort < 1.0) {
      aktualisiereLichtPfad(pfad, dt);
      const einblenden = Math.min(1.0, fort / 0.15);
      const ausblenden = fort > 0.65 ? Math.max(0.0, 1.0 - (fort - 0.65) / 0.35) : 1.0;
      const opacity = einblenden * ausblenden;
      pfad.traverse(child => {
        if (child.material?.uniforms?.uOp) child.material.uniforms.uOp.value = opacity;
      });
      requestAnimationFrame(animiereReise);
    } else {
      szene.remove(pfad);
      pfad.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
    }
  };
  requestAnimationFrame(animiereReise);
  return pfad;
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

let _aktiveKonturGroup = null;

export function zeigeMythologieKontur(sb, positionen, szene) {
  entferneMythologieKontur(szene);
  if (!sb || !sb.indices || !positionen || !szene) return;

  const sterne = [];
  for (const [a, b] of sb.indices) {
    if (positionen[a]) sterne.push(positionen[a]);
    if (positionen[b]) sterne.push(positionen[b]);
  }
  if (sterne.length === 0) return;

  const zentrum = new THREE.Vector3();
  sterne.forEach(p => zentrum.add(p));
  zentrum.divideScalar(sterne.length);

  const normal = zentrum.clone().normalize();
  const ref = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const tangent = new THREE.Vector3().crossVectors(normal, ref).normalize();
  const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

  let maxRadius = 0;
  sterne.forEach(p => {
    const r = p.distanceTo(zentrum);
    if (r > maxRadius) maxRadius = r;
  });
  const R = Math.max(4.2, maxRadius * 1.38);

  const zentrumHintergrund = zentrum.clone().addScaledVector(normal, -1.6);

  const segmente = [];
  if (sb.name === "Orion") {
    segmente.push([[0.0, 1.18], [0.14, 1.05]], [[0.14, 1.05], [0.0, 0.94]], [[0.0, 0.94], [-0.14, 1.05]], [[-0.14, 1.05], [0.0, 1.18]]);
    segmente.push([[0.0, 0.94], [0.0, 0.74]], [[-0.55, 0.74], [0.55, 0.74]]);
    segmente.push([[-0.55, 0.74], [-0.22, 0.12]], [[0.55, 0.74], [0.22, 0.12]], [[-0.22, 0.12], [0.22, 0.12]]);
    segmente.push([[-0.14, 0.12], [0.0, 0.10]], [[0.0, 0.10], [0.14, 0.08]]);
    segmente.push([[0.0, 0.10], [-0.06, -0.32]]);
    segmente.push([[-0.22, 0.12], [-0.48, -0.85]], [[0.22, 0.12], [0.48, -0.85]]);
    segmente.push([[-0.48, -0.85], [-0.65, -0.96]], [[0.48, -0.85], [0.65, -0.96]]);
    segmente.push([[-0.55, 0.74], [-0.92, 0.35]], [[-0.85, 0.92], [-0.98, 0.55]], [[-0.98, 0.55], [-0.98, 0.10]], [[-0.98, 0.10], [-0.85, -0.28]]);
    segmente.push([[0.55, 0.74], [0.78, 1.02]], [[0.78, 1.02], [0.85, 1.25]], [[0.85, 1.25], [0.70, 1.15]]);
  } else if (sb.name === "Großer Wagen" || sb.name === "Kleiner Bär") {
    segmente.push([[-0.9, 0.1], [-0.5, 0.55]], [[-0.5, 0.55], [0.2, 0.55]], [[0.2, 0.55], [0.7, 0.2]], [[0.7, 0.2], [1.15, 0.38]]);
    segmente.push([[0.7, 0.2], [0.55, -0.4]], [[0.55, -0.4], [-0.25, -0.4]], [[-0.25, -0.4], [-0.6, -0.8]], [[-0.25, -0.4], [-0.9, 0.1]]);
    segmente.push([[-0.5, 0.55], [-0.85, 0.75]], [[-0.85, 0.75], [-1.0, 0.4]]);
  } else if (sb.name === "Kassiopeia") {
    segmente.push([[-1.0, 0.45], [-0.6, -0.5]], [[-0.6, -0.5], [0.0, 0.35]], [[0.0, 0.35], [0.6, -0.5]], [[0.6, -0.5], [1.0, 0.45]]);
    segmente.push([[-0.6, -0.5], [0.6, -0.5]], [[-1.0, 0.45], [1.0, 0.45]], [[0.0, 0.35], [0.0, 0.82]], [[-0.4, 0.82], [0.4, 0.82]]);
  } else if (sb.name === "Löwe") {
    segmente.push([[-0.95, -0.35], [-0.8, 0.25]], [[-0.8, 0.25], [-0.45, 0.75]], [[-0.45, 0.75], [0.0, 0.88]], [[0.0, 0.88], [0.4, 0.55]]);
    segmente.push([[0.4, 0.55], [0.85, 0.25]], [[0.85, 0.25], [1.1, -0.2]], [[1.1, -0.2], [0.75, -0.65]], [[0.75, -0.65], [0.1, -0.55]], [[0.1, -0.55], [-0.95, -0.35]]);
    segmente.push([[-0.45, 0.75], [-0.1, 0.25]], [[-0.1, 0.25], [0.4, 0.55]]);
  } else if (sb.name === "Dodo-Silhouette") {
    segmente.push([[-0.55, 0.9], [0.15, 0.82]], [[0.15, 0.82], [0.7, 0.38]], [[0.7, 0.38], [0.85, -0.15]], [[0.85, -0.15], [0.42, -0.82]]);
    segmente.push([[0.42, -0.82], [-0.25, -0.92]], [[-0.25, -0.92], [-0.78, -0.42]], [[-0.78, -0.42], [-0.85, 0.22]], [[-0.85, 0.22], [-0.55, 0.9]]);
    segmente.push([[-0.55, 0.9], [-0.95, 0.75]], [[-0.95, 0.75], [-0.75, 0.45]]);
  } else {
    const N = 16;
    for (let k = 0; k < N; k++) {
      const w1 = (k / N) * Math.PI * 2;
      const w2 = ((k + 1) / N) * Math.PI * 2;
      const r1 = 1.0 + 0.16 * Math.sin(w1 * 3);
      const r2 = 1.0 + 0.16 * Math.sin(w2 * 3);
      segmente.push([[Math.cos(w1) * r1, Math.sin(w1) * r1], [Math.cos(w2) * r2, Math.sin(w2) * r2]]);
    }
    for (let k = 0; k < 8; k++) {
      const w = (k / 8) * Math.PI * 2;
      segmente.push([[0, 0], [Math.cos(w) * 0.7, Math.sin(w) * 0.7]]);
      segmente.push([[Math.cos(w) * 0.7, Math.sin(w) * 0.7], [Math.cos(w + Math.PI / 8) * 0.4, Math.sin(w + Math.PI / 8) * 0.4]]);
    }
  }

  const punkte3D = [];
  for (const [p1, p2] of segmente) {
    const pt1 = zentrumHintergrund.clone()
      .addScaledVector(tangent, p1[0] * R)
      .addScaledVector(bitangent, p1[1] * R);
    const pt2 = zentrumHintergrund.clone()
      .addScaledVector(tangent, p2[0] * R)
      .addScaledVector(bitangent, p2[1] * R);
    punkte3D.push(pt1.x, pt1.y, pt1.z, pt2.x, pt2.y, pt2.z);
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(punkte3D, 3));

    const farbeBase = new THREE.Color(sb.farbe || 0x66aaff).lerp(new THREE.Color(0x9ed0ff), 0.32);
  const lineMat = new THREE.ShaderMaterial({
    uniforms: {
      uFarbe: { value: farbeBase },
      uOpazitaet: { value: 0.0 },
      uZeit: { value: 0.0 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uFarbe;
      uniform float uOpazitaet;
      uniform float uZeit;
      varying vec3 vWorldPos;
      void main() {
        float puls = 0.82 + 0.18 * sin(uZeit * 2.4);
        vec3 leuchtFarbe = mix(uFarbe, vec3(0.92, 0.97, 1.0), 0.42);
        gl_FragColor = vec4(leuchtFarbe, uOpazitaet * 0.82 * puls);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending
  });

  const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
  lineMesh.renderOrder = 3;

  _aktiveKonturGroup = new THREE.Group();
  _aktiveKonturGroup.name = "MythologieKonturGroup";
  _aktiveKonturGroup.add(lineMesh);
  _aktiveKonturGroup.userData = { mat: lineMat, targetOp: 0.9, currentOp: 0.0 };

  const pipe = getPipe();
  pipe?.registriereShader?.("MythologieKontur", lineMat, { typ: "LineSegments", modul: "katalogDaten" });

  szene.add(_aktiveKonturGroup);
}

export const erzeugeMythologieKontur = zeigeMythologieKontur;

export function entferneMythologieKontur(szene) {
  if (_aktiveKonturGroup) {
    if (szene) szene.remove(_aktiveKonturGroup);
    _aktiveKonturGroup.traverse(c => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    });
    _aktiveKonturGroup = null;
  }
}

export function aktualisiereMythologieKontur(dt = 0.016) {
  if (!_aktiveKonturGroup) return;
  const ud = _aktiveKonturGroup.userData;
  if (ud.mat) {
    ud.currentOp += (ud.targetOp - ud.currentOp) * Math.min(1.0, dt * 4.0);
    ud.mat.uniforms.uOpazitaet.value = ud.currentOp;
  }
}

export function erzeugeSternbildLinien(sternbilder, positionen, szene, linienProSternbild) {
  const allePunkte = [], alleFarben = [], alleEnden = [];
  const markerPos = [], markerFarben = [];
  const BOGEN_SEG = 6;
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  sternbilder.forEach((sb) => {
    if (!sb.indices || !positionen) return;
    const farbeBase = new THREE.Color(sb.farbe || 0x66aaff).lerp(new THREE.Color(0x9ec4ef), 0.78);
    const grad = new Map();
    for (const [a, b] of sb.indices) {
      if (positionen[a] && positionen[b]) {
        const pA = positionen[a];
        const pB = positionen[b];
        const rA = pA.length();
        const rB = pB.length();
        for (let s = 0; s < BOGEN_SEG; s++) {
          const t0 = s / BOGEN_SEG;
          const t1 = (s + 1) / BOGEN_SEG;
          tmpA.copy(pA).lerp(pB, t0).normalize().multiplyScalar(rA + (rB - rA) * t0);
          tmpB.copy(pA).lerp(pB, t1).normalize().multiplyScalar(rA + (rB - rA) * t1);
          allePunkte.push(tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z);
          alleFarben.push(farbeBase.r, farbeBase.g, farbeBase.b, farbeBase.r, farbeBase.g, farbeBase.b);
          alleEnden.push(-1.0 + 2.0 * t0, -1.0 + 2.0 * t1);
        }
        grad.set(a, (grad.get(a) || 0) + 1);
        grad.set(b, (grad.get(b) || 0) + 1);
      }
    }
    let hauptIdx = sb.indices[0]?.[0], maxGrad = -1;
    grad.forEach((g, idx) => { if (g > maxGrad) { maxGrad = g; hauptIdx = idx; } });
    if (hauptIdx !== undefined && positionen[hauptIdx]) {
      const p = positionen[hauptIdx];
      markerPos.push(p.x, p.y, p.z);
      markerFarben.push(farbeBase.r, farbeBase.g, farbeBase.b);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(allePunkte, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(alleFarben, 3));
  geo.setAttribute("aEnde", new THREE.Float32BufferAttribute(alleEnden, 1));
  geo.setAttribute("aTiefenFade", new THREE.Float32BufferAttribute(alleEnden.map(() => 0.85 + Math.random() * 0.15), 1));

  const pipe = getPipe();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uOp: { value: 0.92 },
      uZeit: pipe?.holeUniform("uZeit", 0) || { value: 0 }
    },
      vertexShader: `
      attribute float aEnde;
      attribute float aTiefenFade;
      varying vec3 vC;
      varying float vTiefe, vEnde, vTiefenFade;
      void main() {
        vC = color;
        vEnde = aEnde;
        vTiefenFade = aTiefenFade;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mvPos.xyz);
        // Weicherer sphärischer Tiefenverlauf relativ zur Kamera
        vTiefe = mix(0.35, 1.0, smoothstep(260.0, 75.0, dist));
        gl_Position = projectionMatrix * mvPos;
      }`,
      fragmentShader: `
      uniform float uOp;
      uniform float uZeit;
      varying vec3 vC;
      varying float vTiefe, vEnde, vTiefenFade;
      void main() {
        float kantenFade = 1.0 - smoothstep(0.85, 1.0, abs(vEnde));
        float fluss = 0.90 + 0.10 * sin(vEnde * 4.0 - uZeit * 1.0);
        float alpha = uOp * (0.22 + vTiefe * 0.68) * vTiefenFade * kantenFade * fluss;
        gl_FragColor = vec4(vC * 1.12, alpha * 0.72);
      }`,
    transparent: true, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true
  });
  const group = new THREE.Group();
  group.name = "SternbildLinienGruppe";
  group.add(new THREE.LineSegments(geo, mat));
  pipe?.registriereShader?.("SternbildLinien", mat, { typ: "LineSegments", modul: "katalogDaten" });

  if (markerPos.length > 0) {
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.Float32BufferAttribute(markerPos, 3));
    mGeo.setAttribute("color", new THREE.Float32BufferAttribute(markerFarben, 3));
    const mMat = new THREE.ShaderMaterial({
      uniforms: { uZeit: pipe?.holeUniform("uZeit", 0) || { value: 0 } },
      vertexShader: `
        varying vec3 vC;
        varying float vTiefe;
        void main() {
          vC = color;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float dist = length(mvPos.xyz);
          vTiefe = mix(0.35, 1.0, smoothstep(295.0, 105.0, dist));
          gl_PointSize = clamp(820.0 / max(45.0, dist), 4.5, 11.5);
          gl_Position = projectionMatrix * mvPos;
        }`,
      fragmentShader: `
        uniform float uZeit;
        varying vec3 vC;
        varying float vTiefe;
        void main() {
          vec2 uv = (gl_PointCoord - 0.5) * 2.0;
          float r = length(uv);
          float kern = exp(-r * r * 42.0);
          float ring = smoothstep(0.045, 0.012, abs(r - 0.58)) * 0.05;
          float achsen = max(smoothstep(0.038, 0.005, abs(uv.x)), smoothstep(0.038, 0.005, abs(uv.y)));
          float kreuz = achsen * exp(-r * 3.6) * smoothstep(0.92, 0.35, r);
          float puls = 0.93 + 0.07 * sin(uZeit * 2.0);
          float alpha = clamp((kern * 0.95 + ring + kreuz * 0.36) * vTiefe * 0.80 * puls, 0.0, 1.0);
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(mix(vC, vec3(1.0, 0.99, 0.95), clamp(kern * 0.90 + 0.12, 0.0, 1.0)), alpha);
        }`,
      transparent: true, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true
    });
    group.add(new THREE.Points(mGeo, mMat));
    pipe?.registriereShader?.("HauptsternMarker", mMat, { typ: "Points", modul: "katalogDaten" });
  }
  if (szene) szene.add(group);
  return group;
}

const MYTHOS_VIGNETTEN_DATEN = {
  "Zwillinge": "Kastor und Pollux, die unzertrennlichen Dioskuren, teilen sich ein Band aus sechs Sternen und fünf Lichtpfaden – ein Symbol ewiger Bruderschaft am Winterhimmel.",
  "Orion": "Der mächtige Himmelsjäger schreitet mit funkelndem Dreistern-Gürtel durch die Winternacht, stets beobachtet vom Stier und begleitet von seinen Jagdhunden.",
  "Stier": "Mit feurigem Auge Aldebaran und dem zarten Schimmer der Plejaden stürmt der himmlische Stier über die Ekliptik.",
  "Großer Wagen": "Seit Jahrtausenden weist das markante Siebengestirn Seefahrern den Weg zum Polarstern und hütet den Nordhimmel.",
  "Kassiopeia": "Das leuchtende Himmels-W der Königin Kassiopeia umkreist unermüdlich den Himmelspol."
};

export function baueMythologieDaten(sternbilder = STERNBILDER) {
  const daten = {};
  sternbilder.forEach((sb) => {
    const sterne = new Set();
    (sb.indices || []).forEach(([a, b]) => { sterne.add(a); sterne.add(b); });
    const linien = (sb.indices || []).length;
    const mythos = MYTHOS_VIGNETTEN_DATEN[sb.name] || sb.geschichte || "Ein uraltes Sternbild, dessen Legenden tief im Fundament des Himmelsdom-Atlas verwoben sind.";
    const astronomie = `Das System ${sb.name} (${sb.latein || "Siderisches Objekt"}) verknüpft ${sterne.size} Lichtanker durch ${linien} energetische Pfade. Es bildet eine gravitative Einheit innerhalb der galaktischen Sektoren des Atlas.`;
    const beobachtung = `Beobachte das Glühen der ${linien} Pfade. Die interaktive Sternpfad-Hervorhebung zeigt die organische Struktur, während der Zeit-Regler den Tanz des Bildes um den Himmelsnordpol offenbart.`;
    const historie = `Historische Mythologie-Einbettung: In antiken Sternkatalogen verzeichnet als Lichtgestalt, deren siderische Verwurzelung durch ${sterne.size} Hauptanker und ${linien} mythologische Linien im Himmelsdom verewigt ist.`;
    daten[sb.name] = {
      name: sb.name,
      latein: sb.latein || "",
      farbe: sb.farbe || 0x88aaff,
      anzahlSterne: sterne.size,
      anzahlLinien: linien,
      kapitel: [mythos, astronomie, beobachtung, historie]
    };
  });
  return daten;
}

export function bindeSternbildView(store, events, szene, linienProSternbild, positionen, linienGruppe) {
  if (!store || !events) return;
  let letztesSB = null;

  const berechneZentrum = (sb) => {
    const z = new THREE.Vector3();
    let n = 0;
    for (const [a, b] of (sb?.indices || [])) {
      if (positionen?.[a]) { z.add(positionen[a]); n++; }
      if (positionen?.[b]) { z.add(positionen[b]); n++; }
    }
    return n > 0 ? z.divideScalar(n) : z;
  };

  store.subscribe(events.FOKUS_WECHSEL, (payload) => {
    const sb = payload?.sternbild || (payload?.name ? payload : null);
    if (!sb) {
      entferneMythologieKontur(szene);
      letztesSB = null;
      return;
    }

    if (linienProSternbild && linienProSternbild.size > 0) {
      for (const [name, linien] of linienProSternbild.entries()) {
        const basis = linien.userData.basisOpazitaet || 0.42;
        const istZiel = name === sb.name;
        linien.material.opacity = istZiel ? 1.0 : Math.max(0.20, basis * 0.48);
        if (istZiel) starteLinienWachstum(linien);
      }
    }

    if (letztesSB && letztesSB.name !== sb.name && szene && positionen) {
      const rotY = linienGruppe ? linienGruppe.rotation.y : 0;
      const startPos = berechneZentrum(letztesSB).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      const zielPos = berechneZentrum(sb).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      erzeugeInteraktiveReiselinie(startPos, zielPos, szene, sb.farbe);
    }

    zeigeMythologieKontur(sb, positionen, szene);
    letztesSB = sb;
  });

  store.subscribe("kamera:reset", () => {
    entferneMythologieKontur(szene);
    letztesSB = null;
  });
}