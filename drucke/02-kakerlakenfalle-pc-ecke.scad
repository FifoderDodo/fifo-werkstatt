// Kakerlakenfalle fuer PC-Ecke: flacher Block mit 4 Eingangsrampen (45 Grad)
// Einteilig, hohl, duennwandig, keine Ueberhaenge > 45 Grad, Auflageflaeche z=0

$fn = 32;

// Groessen
b = 50;        // Block Kantenlaenge
ht = 25;       // Gesamthoehe
w = 1.5;       // Wandstaerke >= 1.2
rw = 12;       // Rampe Breite
rh = 8;        // Rampe Hoehe/Tiefe (45 Grad)

// Berechnete Groessen
wand_hoehe = ht - 2 * w;        // Hoehe der senkrechten Wandelemente
saeule_d = 6;                   // Durchmesser Innensaeulen
saeule_h = wand_hoehe;          // Hoehe Innensaeulen
x1 = b / 2 - rw / 2;            // Rampe Start X
x2 = b / 2 + rw / 2;            // Rampe Ende X
z_boden = w;                    // Z Start Rampe (auf Boden)
z_spitze = w + rh;              // Z Ende Rampe (Spitze)
y_spitze = rh;                  // Y Tiefe Rampe (45 Grad)

// ---- Module fuer Bauteile ----

module boden() {
    cube([b, b, w]);
}

module deckel() {
    translate([0, 0, ht - w])
        cube([b, b, w]);
}

module wand_vorne() {
    // Y = 0
    translate([0, 0, w])
        cube([b, w, wand_hoehe]);
}

module wand_hinten() {
    // Y = b
    translate([0, b - w, w])
        cube([b, w, wand_hoehe]);
}

module wand_links() {
    // X = 0
    translate([0, 0, w])
        cube([w, b, wand_hoehe]);
}

module wand_rechts() {
    // X = b
    translate([b - w, 0, w])
        cube([w, b, wand_hoehe]);
}

module rampe_vorne() {
    // Hull: Unten aussen (Y=-0.1) bis Oben innen (Y=rh)
    hull() {
        translate([x1, -0.1, z_boden]) cube([rw, 0.2, rh]);
        translate([x1, y_spitze, z_spitze]) cube([rw, 0.2, 0.2]);
    }
}

module rampe_hinten() {
    hull() {
        translate([x1, b - 0.1, z_boden]) cube([rw, 0.2, rh]);
        translate([x1, b - y_spitze, z_spitze]) cube([rw, 0.2, 0.2]);
    }
}

module rampe_links() {
    hull() {
        translate([-0.1, x1, z_boden]) cube([0.2, rw, rh]);
        translate([y_spitze, x1, z_spitze]) cube([0.2, rw, 0.2]);
    }
}

module rampe_rechts() {
    hull() {
        translate([b - 0.1, x1, z_boden]) cube([0.2, rw, rh]);
        translate([b - y_spitze, x1, z_spitze]) cube([0.2, rw, 0.2]);
    }
}

module innensaeulen() {
    // 4 Ecken im Innenraum fuer Deckelstuetze
    translate([w, w, w]) cylinder(d=saeule_d, h=saeule_h);
    translate([b - w - saeule_d, w, w]) cylinder(d=saeule_d, h=saeule_h);
    translate([w, b - w - saeule_d, w]) cylinder(d=saeule_d, h=saeule_h);
    translate([b - w - saeule_d, b - w - saeule_d, w]) cylinder(d=saeule_d, h=saeule_h);
}

// ---- Hauptassembly ----
union() {
    boden();
    deckel();
    wand_vorne();
    wand_hinten();
    wand_links();
    wand_rechts();
    rampe_vorne();
    rampe_hinten();
    rampe_links();
    rampe_rechts();
    innensaeulen();
}