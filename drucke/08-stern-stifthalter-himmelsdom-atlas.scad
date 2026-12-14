// Stern-Stifthalter fuer Himmelsdom-Atlas
// Groesse ca. 80x80x80 mm, Wand 1.5 mm, Basis 3 mm
// Keine Ueberhaenge, eine zusammenhaengende Huehle

$fn = 32;

// Parameter
R_aussen = 40;      // Aussenradius der Zacken
R_innen  = 18;      // Innenradius der Zacken (Kerben)
H_gesamt = 80;      // Gesamthoehe
H_basis  = 3;       // Dicke Bodenplatte
W_wand   = 1.5;     // Wandstaerke
U_overlap = 0.5;    // Ueberlappung Basis/Wand

// Anzahl Zacken (5 = klassischer Stern)
N_zacken = 5;

// Hilfsfunktion: 2D-Punkte fuer Stern-Polygon
function stern_punkte(ra, ri, n) = 
    [for (i = [0 : 2*n - 1])
        let (
            winkel = i * 180 / n - 90,
            r = (i % 2 == 0) ? ra : ri
        )
        [r * cos(winkel), r * sin(winkel)]
    ];

// Modul: Stern-Koerper extrudiert
module stern_koerper(ra, ri, h, z_start) {
    translate([0, 0, z_start])
    linear_extrude(height = h)
    polygon(points = stern_punkte(ra, ri, N_zacken));
}

// Differenz bildet den Halter
difference() {
    union() {
        // Basisplatte (etwas dicker fuer Standfestigkeit)
        stern_koerper(R_aussen, R_innen, H_basis, 0);
        // Wandsockel (ueberlappt Basis um U_overlap)
        stern_koerper(R_aussen, R_innen, H_gesamt - H_basis + U_overlap, H_basis - U_overlap);
    }
    // Hohlraum abziehen
    stern_koerper(R_aussen - W_wand, R_innen - W_wand, H_gesamt - H_basis + U_overlap, H_basis - U_overlap);
}