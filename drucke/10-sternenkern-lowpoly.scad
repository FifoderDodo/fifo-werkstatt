// Sternenkern - Low-Poly Hohlkegel (Sechseckpyramide) für Vitrine
// Druckbar ohne Support, dünnwandig, ca. 16 g PLA

wand = 1.5;        // Wandstärke in mm
r_basis = 35;      // Basisradius (Umkreis Sechseck) in mm
hoehe = 40;        // Gesamthöhe in mm
spitze_hoehe = 5;  // Höhe der massiven Spitze in mm

difference() {
    // Aussenschale: Sechseckpyramide bis zur Spitze
    linear_extrude(height = hoehe, scale = 0)
        circle(r = r_basis, $fn = 6);

    // Innenschale: Versetzt, endet vor der Spitze -> massive Kappe
    linear_extrude(height = hoehe - spitze_hoehe, scale = 0)
        offset(r = -wand)
            circle(r = r_basis, $fn = 6);
}