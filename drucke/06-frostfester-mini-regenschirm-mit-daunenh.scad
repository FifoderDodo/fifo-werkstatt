// Frostfester Mini-Regenschirm mit Daunenhalterung für stürmische Schneetage
union() {
    // Stabile Unterseite für gute Druckbett-Haftung
    cylinder(h=4, r=30, $fn=32);
    
    // Durchgehender Schirmstock (festabgestützt von Z=2 bis Z=82)
    translate([0, 0, 2])
        cylinder(h=80, r=5, $fn=24);
    
    // Schirmdach mit druckbarem Winkel (ca. 38° zur Vertikalen)
    translate([0, 0, 48]) {
        difference() {
            cylinder(h=35, r1=32, r2=5, $fn=32);
            translate([0, 0, -1])
                cylinder(h=30, r1=29, r2=2, $fn=32);
        }
    }
    
    // Drei Köcher als Daunenhalterung auf der Basisplatte
    for (a = [0, 120, 240]) {
        rotate([0, 0, a]) {
            translate([18, 0, 2]) {
                difference() {
                    cylinder(h=18, r=6, $fn=24);
                    translate([0, 0, 2])
                        cylinder(h=18, r=4.2, $fn=24);
                }
            }
        }
    }
}