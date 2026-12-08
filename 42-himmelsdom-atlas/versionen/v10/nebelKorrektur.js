// Korrigiert übergroße weiße Nebel-Blobs und ersetzt sie durch dezenten Sternenstaub

export function bereinigeNebelschwaden(szene, erzeugeNebelFn) {
  const vorher = new Set(szene.children);
  erzeugeNebelFn(szene);

  for (const objekt of [...szene.children]) {
    if (vorher.has(objekt)) continue;

    let hatShaderNebel = false;
    objekt.traverse((kind) => {
      const mat = kind.material;
      if (!mat) return;

      if (mat.isShaderMaterial) {
        hatShaderNebel = true;
        return;
      }

      mat.transparent = true;
      mat.depthWrite = false;
      mat.blending = THREE.NormalBlending;
      if (typeof mat.opacity === "number") {
        mat.opacity = Math.min(mat.opacity, 0.14);
      }
      if (typeof mat.size === "number") {
        mat.size = Math.min(mat.size, 3.0);
      }
      if (mat.color && mat.color.isColor) {
        mat.color.lerp(new THREE.Color(0x2a3d7a), 0.75);
      }
    });

    if (hatShaderNebel) {
      objekt.visible = false;
    }
  }

  return erzeugeDezentenNebel(szene);
}

function erzeugeDezentenNebel(szene) {
  const anzahl = 280;
  const positionen = new Float32Array(anzahl * 3);
  const farben = new Float32Array(anzahl * 3);
  const palette = [
    new THREE.Color(0x3a4f99),
    new THREE.Color(0x554488),
    new THREE.Color(0x2b4b7e)
  ];

  for (let i = 0; i < anzahl; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = 85 + Math.random() * 30;

    positionen[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positionen[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positionen[i * 3 + 2] = radius * Math.cos(phi);

    const farbe = palette[i % palette.length];
    farben[i * 3] = farbe.r;
    farben[i * 3 + 1] = farbe.g;
    farben[i * 3 + 2] = farbe.b;
  }

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute("position", new THREE.Float32BufferAttribute(positionen, 3));
  geometrie.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));

  const material = new THREE.PointsMaterial({
    size: 1.2,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.25,
    depthWrite: false
  });

  const staub = new THREE.Points(geometrie, material);
  szene.add(staub);
  return staub;
}

export function aktualisiereDezentenNebel(staub) {
  if (!staub) return;
  staub.rotation.y += 0.00025;
}