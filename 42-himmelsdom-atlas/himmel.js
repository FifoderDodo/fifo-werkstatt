// Fifos Himmelsmodul - Sternenfeld (Points & BufferGeometry) und Highlight-Steuerung

let _sternPositionen = null; // Interner Speicher für Sternpositionen (Vector3[])
let _sternbilderDaten = null; // Speichern der Sternbild-Definitionen für Zuordnung Stern -> Sternbild

let _sternMeshRef = null; // Referenz auf den Points-Mesh für Highlight-Zugriff
let _highlightIndices = null;
let _highlightZeit = 0;
let _originalFarben = null;

export function setzeSternMeshRef(mesh) {
  _sternMeshRef = mesh;
  
  // Original-Farben speichern für Reset
  if (mesh && mesh.geometry && mesh.geometry.attributes.color) {
    const colors = mesh.geometry.attributes.color;
    _originalFarben = new Float32Array(colors.array.length);
    _originalFarben.set(colors.array);
  }
}

export function highlightSternbilderIn3D(sternbilder) {
  if (!_sternMeshRef || !_sternPositionen) return;

  if (!sternbilder || sternbilder.length === 0 || (_sternbilderDaten && sternbilder.length >= _sternbilderDaten.length)) {
    stoppeHighlightAnimation();
    return;
  }

  const colors = _sternMeshRef.geometry.attributes.color;
  if (_originalFarben) {
    colors.array.set(_originalFarben);
  }

  const highlightIndices = new Set();
  for (const sb of sternbilder) {
    if (!sb.indices) continue;
    for (const [a, b] of sb.indices) {
      highlightIndices.add(a);
      highlightIndices.add(b);
    }
  }

  _highlightIndices = highlightIndices;
  _highlightZeit = 0;
}

export function aktualisiereHimmelHighlight(deltaZeit = 0.016) {
  if (!_highlightIndices || !_sternMeshRef || !_sternMeshRef.geometry) return;
  _highlightZeit += deltaZeit * 3.0;
  const pulse = 0.7 + 0.3 * Math.sin(_highlightZeit * 2);
  const colors = _sternMeshRef.geometry.attributes.color;

  for (const idx of _highlightIndices) {
    const baseIdx = idx * 3;
    colors.array[baseIdx] = 1.0;
    colors.array[baseIdx + 1] = 0.8 * pulse + 0.2;
    colors.array[baseIdx + 2] = 0.0;
  }
  colors.needsUpdate = true;
}

function stoppeHighlightAnimation() {
  _highlightIndices = null;
  // Farben zurücksetzen
  if (_sternMeshRef && _sternMeshRef.geometry && _originalFarben) {
    _sternMeshRef.geometry.attributes.color.array.set(_originalFarben);
    _sternMeshRef.geometry.attributes.color.needsUpdate = true;
  }
}

export function erzeugeSternenfeld(szene, anzahl) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(anzahl * 3);
    const col = new Float32Array(anzahl * 3);
    _sternPositionen = new Array(anzahl);

    for (let i = 0; i < anzahl; i++) {
        const r = 40 + Math.random() * 60;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        pos.set([x, y, z], i * 3);
        _sternPositionen[i] = new THREE.Vector3(x, y, z);
        const w = (i * 37) % 10;
        if (w < 2) col.set([1.0, 0.88, 0.68], i * 3);
        else if (w < 6) col.set([0.94, 0.96, 1.0], i * 3);
        else col.set([0.72, 0.86, 1.0], i * 3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 3.2, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    szene.add(points);
    return points;
}

/**
 * Gibt die gespeicherten Sternpositionen zurück (für Sternbild-Linien, Raycasting, etc.)
 * @returns {THREE.Vector3[]} Array der Sternpositionen
 */
export function gibSternPositionen() {
    return _sternPositionen;
}

/**
 * Speichert die Sternbild-Daten für spätere Zuordnung (Stern-Index -> Sternbild)
 * @param {Object[]} sternbilder - Array von Sternbild-Definitionen
 */
export function setzeSternbilderDaten(sternbilder) {
    _sternbilderDaten = sternbilder;
}

let _nebelSchichten = [];

/**
 * Rotiert ein Objekt (Gruppe oder Mesh) um die Y-Achse.
 * @param {THREE.Object3D} objekt 
 * @param {number} rotation 
 */
export function rotiereHimmel(objekt, rotation) {
    if (objekt) {
        objekt.rotation.y = rotation;
    }
}

let _staubMesh = null;
let _staubHeimat = null;
let _staubTempo = null;
let _staubPhase = null;
let _staubUniforms = { uZeit: { value: 0 }, uTurbulenz: { value: 0 } };
let _letzteKameraPos = null;
let _letzteKameraDir = null;
let _staubTurbulenz = 0;

export function erzeugeSternenstaub(szene, anzahl = 360) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(anzahl * 3);
    const col = new Float32Array(anzahl * 3);
    _staubHeimat = new Float32Array(anzahl * 3);
    _staubTempo = new Float32Array(anzahl * 3);
    _staubPhase = new Float32Array(anzahl);

    for (let i = 0; i < anzahl; i++) {
        const r = 24 + Math.random() * 68;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        pos.set([x, y, z], i * 3);
        _staubHeimat.set([x, y, z], i * 3);
        _staubPhase[i] = Math.random() * Math.PI * 2;

        const typ = i % 3;
        if (typ === 0) col.set([0.55, 0.82, 1.0], i * 3);
        else if (typ === 1) col.set([1.0, 0.86, 0.62], i * 3);
        else col.set([0.74, 0.70, 1.0], i * 3);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.ShaderMaterial({
        uniforms: _staubUniforms,
        vertexShader: `
            uniform float uTurbulenz;
            attribute vec3 color;
            varying vec3 vFarbe;
            void main() {
                vFarbe = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                float groesse = (380.0 / max(8.0, -mvPosition.z)) * (1.0 + uTurbulenz * 0.35);
                gl_PointSize = clamp(groesse, 2.8, 10.0);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform float uTurbulenz;
            varying vec3 vFarbe;
            void main() {
                float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
                if (d > 1.0) discard;
                float weich = exp(-d * d * 4.5) * (1.0 - d);
                float alpha = weich * (0.45 + 0.35 * min(uTurbulenz, 1.0));
                gl_FragColor = vec4(vFarbe * (1.0 + uTurbulenz * 0.3), alpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    _staubMesh = new THREE.Points(geo, mat);
    _staubMesh.frustumCulled = false;
    szene.add(_staubMesh);
    return _staubMesh;
}

export function aktualisiereSternenstaub(kamera) {
    if (!_staubMesh || !kamera) return;
    const zeit = performance.now() * 0.001;
    _staubUniforms.uZeit.value = zeit;

    const aktDir = new THREE.Vector3();
    kamera.getWorldDirection(aktDir);
    if (!_letzteKameraPos) {
        _letzteKameraPos = kamera.position.clone();
        _letzteKameraDir = aktDir.clone();
    }

    const dx = kamera.position.x - _letzteKameraPos.x;
    const dy = kamera.position.y - _letzteKameraPos.y;
    const dz = kamera.position.z - _letzteKameraPos.z;
    const dirDelta = aktDir.distanceTo(_letzteKameraDir);
    const rohTurb = Math.min(3.0, Math.hypot(dx, dy, dz) * 0.6 + dirDelta * 12.0);
    _staubTurbulenz = _staubTurbulenz * 0.88 + rohTurb * 0.12;
    _staubUniforms.uTurbulenz.value = _staubTurbulenz;

    _letzteKameraPos.copy(kamera.position);
    _letzteKameraDir.copy(aktDir);

    const posAttr = _staubMesh.geometry.attributes.position;
    const pos = posAttr.array;
    const anzahl = _staubPhase.length;

    for (let i = 0; i < anzahl; i++) {
        const idx = i * 3;
        const ph = _staubPhase[i];
        if (rohTurb > 0.005) {
            const wirbel = 0.04 * rohTurb;
            _staubTempo[idx] += (-dz * 0.08 + Math.sin(zeit * 2.0 + ph) * wirbel);
            _staubTempo[idx + 1] += (dy * 0.05 + Math.cos(zeit * 1.7 + ph) * wirbel);
            _staubTempo[idx + 2] += (dx * 0.08 + Math.sin(zeit * 2.3 + ph * 1.3) * wirbel);
        }

        _staubTempo[idx] += Math.sin(zeit * 0.45 + ph) * 0.002 + (_staubHeimat[idx] - pos[idx]) * 0.015;
        _staubTempo[idx + 1] += Math.cos(zeit * 0.38 + ph) * 0.002 + (_staubHeimat[idx + 1] - pos[idx + 1]) * 0.015;
        _staubTempo[idx + 2] += Math.sin(zeit * 0.52 + ph * 1.4) * 0.002 + (_staubHeimat[idx + 2] - pos[idx + 2]) * 0.015;

        _staubTempo[idx] *= 0.93;
        _staubTempo[idx + 1] *= 0.93;
        _staubTempo[idx + 2] *= 0.93;

        pos[idx] += _staubTempo[idx];
        pos[idx + 1] += _staubTempo[idx + 1];
        pos[idx + 2] += _staubTempo[idx + 2];
    }
    posAttr.needsUpdate = true;
}

export function erzeugeDeepSpaceNebel(szene) {
  const schichtKonfig = [
    { anzahl: 160, radius: 135, farbe: new THREE.Color(0x162954), pf: 0.06, groesse: 48.0, opazitaet: 0.24 },
    { anzahl: 120, radius: 175, farbe: new THREE.Color(0x2a1444), pf: 0.14, groesse: 68.0, opazitaet: 0.19 },
    { anzahl: 90,  radius: 215, farbe: new THREE.Color(0x0c3048), pf: 0.24, groesse: 88.0, opazitaet: 0.15 }
  ];

  const gruppe = new THREE.Group();
  gruppe.name = "deepSpaceNebel";

  _nebelSchichten = schichtKonfig.map(cfg => {
    const pos = new Float32Array(cfg.anzahl * 3);
    const scal = new Float32Array(cfg.anzahl);
    for (let i = 0; i < cfg.anzahl; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = cfg.radius + (Math.random() - 0.5) * 28;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      scal[i] = 0.7 + Math.random() * 0.7;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSkalierung', new THREE.BufferAttribute(scal, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uFarbe: { value: cfg.farbe },
        uOpazitaet: { value: cfg.opazitaet },
        uGroesse: { value: cfg.groesse },
        uZeit: { value: 0 }
      },
      vertexShader: `
        attribute float aSkalierung;
        uniform float uGroesse;
        uniform float uZeit;
        varying float vAlpha;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = uGroesse * aSkalierung * (180.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
          vAlpha = 0.55 + 0.45 * sin(uZeit * 0.7 + position.x * 0.04);
        }
      `,
      fragmentShader: `
        uniform vec3 uFarbe;
        uniform float uOpazitaet;
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float halo = smoothstep(0.5, 0.0, dist);
          float dichte = pow(halo, 2.2);
          gl_FragColor = vec4(uFarbe, dichte * uOpazitaet * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const mesh = new THREE.Points(geo, mat);
    mesh.userData = { parallaxFaktor: cfg.pf, basisRotY: Math.random() * Math.PI };
    gruppe.add(mesh);
    return mesh;
  });

  szene.add(gruppe);
  return gruppe;
}

export function aktualisiereDeepSpaceNebel(kamera, mausOffset = { x: 0, y: 0 }, dt = 0.016) {
  if (!_nebelSchichten || _nebelSchichten.length === 0) return;
  const zeit = performance.now() / 1000;
  
  _nebelSchichten.forEach((mesh) => {
    if (mesh.material.uniforms && mesh.material.uniforms.uZeit) {
      mesh.material.uniforms.uZeit.value = zeit;
    }
    const pf = mesh.userData.parallaxFaktor || 0.1;
    const zielRotX = (mausOffset.y || 0) * pf * 0.12 + (kamera.position.y * 0.0004 * pf);
    const zielRotY = (mausOffset.x || 0) * pf * 0.12 + (kamera.position.x * 0.0004 * pf);
    
    mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, zielRotX, 0.04);
    mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, mesh.userData.basisRotY + zielRotY + zeit * 0.0015 * pf, 0.04);
  });
}

export function erzeugeSternschnuppen(szene) {
    const gruppe = new THREE.Group();
    gruppe.name = "SternschnuppenUndZenit";
    const zenitMat = new THREE.ShaderMaterial({
        uniforms: { uZeit: { value: 0 } },
        vertexShader: `void main(){ gl_PointSize = 360.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uZeit; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if(d > 1.0) discard; float g = exp(-d * d * 4.5) * (1.0 - d) * (0.08 + 0.025 * sin(uZeit * 0.45)); gl_FragColor = vec4(0.20, 0.42, 0.82, g); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const zenitGeo = new THREE.BufferGeometry();
    zenitGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 88, 0, 18, 82, -28], 3));
    const zenit = new THREE.Points(zenitGeo, zenitMat);
    zenit.frustumCulled = false;
    gruppe.add(zenit);

    const spuren = [];
    const segmente = 10;
    for (let i = 0; i < 3; i++) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((segmente + 1) * 3), 3));
        geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array((segmente + 1) * 3), 3));
        const linie = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        linie.frustumCulled = false;
        linie.visible = false;
        gruppe.add(linie);
        spuren.push({ linie, segmente, aktiv: false, warte: i === 0 ? 0.6 : 4.0 + i * 5.0, fortschritt: 0, tempo: 0.8, radius: 84, bogen: 0.3, schweiLen: 0.22, start: new THREE.Vector3(), dir: new THREE.Vector3() });
    }
    szene.add(gruppe);
    return { gruppe, zenitMat, spuren };
}

export function aktualisiereSternschnuppen(sys, dt = 0.016) {
    if (!sys) return;
    sys.zenitMat.uniforms.uZeit.value = performance.now() * 0.001;
    const hilfs = new THREE.Vector3();
    for (const s of sys.spuren) {
        if (!s.aktiv) {
            if ((s.warte -= dt) <= 0) {
                s.aktiv = true; s.fortschritt = 0; s.tempo = 0.72 + Math.random() * 0.38;
                s.radius = 78 + Math.random() * 14; s.bogen = 0.25 + Math.random() * 0.16; s.schweiLen = 0.18 + Math.random() * 0.08;
                const theta = Math.random() * Math.PI * 2, phi = 0.25 + Math.random() * 0.95;
                s.start.set(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)).normalize();
                hilfs.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
                s.dir.crossVectors(s.start, hilfs).normalize();
                s.linie.visible = true;
            }
            continue;
        }
        s.fortschritt += dt * s.tempo;
        if (s.fortschritt >= 1.0 + s.schweiLen) { s.aktiv = false; s.linie.visible = false; s.warte = 5.0 + Math.random() * 10.0; continue; }
        const glanz = Math.sin(Math.min(1, s.fortschritt / (1.0 + s.schweiLen)) * Math.PI);
        const pos = s.linie.geometry.attributes.position.array, col = s.linie.geometry.attributes.color.array;
        for (let j = 0; j <= s.segmente; j++) {
            const u = j / s.segmente, t = Math.max(0, Math.min(1, s.fortschritt - (1 - u) * s.schweiLen)), w = t * s.bogen;
            const c = Math.cos(w) * s.radius, sn = Math.sin(w) * s.radius, idx = j * 3;
            pos[idx] = s.start.x * c + s.dir.x * sn; pos[idx + 1] = s.start.y * c + s.dir.y * sn; pos[idx + 2] = s.start.z * c + s.dir.z * sn;
            const h = u * u * glanz;
            col[idx] = 0.88 * h; col[idx + 1] = 0.95 * h; col[idx + 2] = 1.0 * h;
        }
        s.linie.geometry.attributes.position.needsUpdate = true;
        s.linie.geometry.attributes.color.needsUpdate = true;
    }
}