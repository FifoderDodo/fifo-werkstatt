// Fifos Himmelsmodul - Hier entstehen die Sterne
export function initialisiereHimmel(szene) {
    // Ein sehr schwaches Umgebungslicht, damit man später auch feste Objekte sieht
    const licht = new THREE.AmbientLight(0xffffff, 0.2);
    szene.add(licht);
    
    // Die Szene bekommt eine tiefe, schwarze Farbe für den Weltraum
    szene.background = new THREE.Color(0x000005);
}

export function erzeugeSternenfeld(szene, anzahl) {
    const sternGruppe = new THREE.Group();
    
    // Wir nehmen eine einfache Kugel-Geometrie für jeden Stern, 
    // damit wir sie später einzeln anklicken können.
    const sternGeo = new THREE.SphereGeometry(0.5, 8, 8);
    
    for (let i = 0; i < anzahl; i++) {
        const material = new THREE.MeshBasicMaterial({ 
            color: waehleSternFarbe() 
        });
        
        const stern = new THREE.Mesh(sternGeo, material);
        
        // Sterne auf einer riesigen Himmelskugel verteilen (Radius ca. 200 bis 400)
        const radius = 300 + Math.random() * 100;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = 2 * Math.PI * Math.random();
        
        stern.position.set(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.sin(phi) * Math.sin(theta),
            radius * Math.cos(phi)
        );
        
        // Zufällige Größe für mehr Natürlichkeit
        const skale = 0.5 + Math.random() * 1.5;
        stern.scale.set(skale, skale, skale);
        
        sternGruppe.add(stern);
    }
    
    szene.add(sternGruppe);
}

function waehleSternFarbe() {
    const farben = [0xffffff, 0xfffaee, 0xdaeef2, 0xffd1a1]; // Weiß, Gelblich, Bläulich, Orange
    return farben[Math.floor(Math.random() * farben.length)];
}