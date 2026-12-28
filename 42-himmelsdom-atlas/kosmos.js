export function initialisiereKosmos(szene) {
  const kosmosGruppe = new THREE.Group();
  kosmosGruppe.name = "GalaktischeStruktur";

  // 1. Sternenfeld (Hintergrund-Füllung)
  const sterneAnzahl = 8000;
  const sterneGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(sterneAnzahl * 3);
  const farben = new Float32Array(sterneAnzahl * 3);
  const palette = [0xffffff, 0x88ccff, 0xffddaa, 0xffaaaa];

  for (let i = 0; i < sterneAnzahl; i++) {
    const r = 1200 + Math.random() * 800;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);

    const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    farben[i * 3] = c.r;
    farben[i * 3 + 1] = c.g;
    farben[i * 3 + 2] = c.b;
  }
  sterneGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sterneGeo.setAttribute('color', new THREE.BufferAttribute(farben, 3));
  const sterneMat = new THREE.PointsMaterial({ size: 2.2, vertexColors: true, transparent: true, opacity: 0.9 });
  kosmosGruppe.add(new THREE.Points(sterneGeo, sterneMat));

  // 2. Galaktisches Zentrum (Leuchtender Kern)
  const kernGeo = new THREE.SphereGeometry(120, 32, 32);
  const kernMat = new THREE.MeshBasicMaterial({ 
    color: 0xffcc88, 
    transparent: true, 
    opacity: 0.35, 
    blending: THREE.AdditiveBlending 
  });
  const kern = new THREE.Mesh(kernGeo, kernMat);
  kosmosGruppe.add(kern);

  const kernGlanz = new THREE.Mesh(
    new THREE.SphereGeometry(70, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
  );
  kosmosGruppe.add(kernGlanz);

  // 3. Staubwolken & Nebelfilamente (Volumen-Ersatz)
  const nebelFarben = [0x4422aa, 0xaa2266, 0x2288aa];
  for (let i = 0; i < 60; i++) {
    const nGeo = new THREE.SphereGeometry(Math.random() * 150 + 80, 12, 12);
    const nMat = new THREE.MeshStandardMaterial({
      color: nebelFarben[i % 3],
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      emissive: nebelFarben[i % 3],
      emissiveIntensity: 0.5
    });
    const nebel = new THREE.Mesh(nGeo, nMat);
    const dist = 400 + Math.random() * 400;
    const ang = (i / 60) * Math.PI * 2;
    nebel.position.set(
      Math.cos(ang) * dist + (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 150,
      Math.sin(ang) * dist + (Math.random() - 0.5) * 200
    );
    nebel.scale.set(1.5, 0.6, 1.2);
    kosmosGruppe.add(nebel);
  }

  szene.add(kosmosGruppe);
}