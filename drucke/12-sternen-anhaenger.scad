$fn = 32;

// --- Parameter ---
stern_aussendurchmesser = 70;
stern_innendurchmesser = 28;
stern_dicke = 3;
ose_dicke_zusatz = 3;
ose_loch_dm = 3.5;
wand_staerke = 1.5;
boden_dicke = 1.2;

// --- Hilfsfunktion: Stern-Polygon Punkte ---
function stern_punkte(raussen, rinnen, zacken) =
    [for (i = [0 : 2*zacken - 1])
        let (
            winkel = i * 180 / zacken,
            r = (i % 2 == 0) ? raussen : rinnen
        )
        [r * cos(winkel), r * sin(winkel)]
    ];

// --- Hauptmodul ---
module anhaenger() {
    difference() {
        // Positive Geometrie: Stern + Oese-Block
        union() {
            // Basis-Stern, gedreht damit ein Zacken nach oben (Y+) zeigt
            rotate([0, 0, 90])
                linear_extrude(height = stern_dicke)
                    polygon(points = stern_punkte(stern_aussendurchmesser/2, stern_innendurchmesser/2, 5));
            
            // Oese-Block auf dem oberen Zacken
            // Blockmitte bei Y = Aussenradius - 5, damit er gut ueberlappt
            translate([0, stern_aussendurchmesser/2 - 5, stern_dicke])
                cube([12, 10, ose_dicke_zusatz], center = true);
        }

        // Negative Geometrie: Hohlraum + Loch
        union() {
            // Innerer Hohlraum (Boden bleibt boden_dicke dick)
            translate([0, 0, boden_dicke])
                rotate([0, 0, 90])
                    linear_extrude(height = stern_dicke + ose_dicke_zusatz - boden_dicke)
                        polygon(points = stern_punkte(
                            stern_aussendurchmesser/2 - wand_staerke,
                            stern_innendurchmesser/2 + wand_staerke,
                            5
                        ));
            
            // Loch fuer Sprungring (senkrecht durch Block und Zacken-Spitze)
            translate([0, stern_aussendurchmesser/2 - 5, -1])
                cylinder(d = ose_loch_dm, h = stern_dicke + ose_dicke_zusatz + 2, $fn = 24);
        }
    }
}

// Aufruf
anhaenger();