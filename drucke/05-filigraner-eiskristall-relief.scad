// Eiskristall-Sprenkel als flaches Relief
// Charakteristika: Sechsarmig, Y-förmige Verzweigungen (typisch für Hexagonal), spitz zulaufend
// Keine 'Sonnen'-Optik durch fehlende Kurven oder zu dicke Basis

$fn = 64;

module KisteMasse(x, y, z) {
    hull() {
        cube([x, y, z], center = [true, true, true]);
    }
}

module EiskristallArm() {
    // Ein Hauptarm mit Y-Verzweigung
    // Länge ca. 22mm, Basisbreite 3mm, Spitze scharf
    
    // Hauptstamm
    linear_extrude(height = 1.2) {
        polygon(points = [
            [0, -1.5],
            [8, -1.2],
            [8, 1.2],
            [0, 1.5]
        ], paths = [[0, 1, 2, 3]]);
    }
    
    // Obere Verzweigung (Y-Arm 1)
    rotate(-30) {
        translate([8, 0]) {
            linear_extrude(height = 1.2) {
                polygon(points = [
                    [0, -0.8],
                    [10, -0.3],
                    [18, 0],
                    [10, 0.3],
                    [0, 0.8]
                ], paths = [[0, 1, 2, 3, 4]]);
            }
        }
    }
    
    // Untere Verzweigung (Y-Arm 2)
    rotate(30) {
        translate([8, 0]) {
            linear_extrude(height = 1.2) {
                polygon(points = [
                    [0, -0.8],
                    [10, -0.3],
                    [18, 0],
                    [10, 0.3],
                    [0, 0.8]
                ], paths = [[0, 1, 2, 3, 4]]);
            }
        }
    }
    
    // Zentrale Spitze über den Verzweigungen (optional, für Symmetrie mit den Zwischenarmen)
    // Wir lassen diese hier weg, da die Y-Fahne schon ausreicht.
}

module ZwischenArm() {
    // Schlanker, einfacher Arm zwischen den Y-Armen
    // Kürzer als Hauptarm
    linear_extrude(height = 1.2) {
        polygon(points = [
            [0, -1.0],
            [6, -0.8],
            [14, 0],
            [6, 0.8],
            [0, 1.0]
        ], paths = [[0, 1, 2, 3, 4]]);
    }
}

module Relief() {
    union() {
        // Zentrale Verbindungsscheibe (ein klein, damit die Arme visual dominieren)
        cylinder(h = 1.2, r1 = 3, r2 = 3);
        
        // 6 Hauptarme im 60° Abstand
        for (i = [0:5]) {
            rotate([0, 0, i * 60]) {
                translate([2, 0, 0]) {
                    EiskristallArm();
                }
            }
        }
        
        // 6 Zwischenarme im 60° Offset
        for (i = [0:5]) {
            rotate([0, 0, i * 60 + 30]) {
                translate([2, 0, 0]) {
                    ZwischenArm();
                }
            }
        }
    }
}

// Gesamter Körper: Relief auf einer dünnen Basisplatte zum besseren Drucken?
// Nein, die Regeln sagen: Alles ist EIN Körper. 
// Eine separate Basisplatte würde die 'filigrane' Optik diluieren.
// Die Arme overlappen mit der Zentralscheibe (r=3) und gelten als verbunden.
// Da die Arme bei r=3 (durch translate(2) + Polygon Start bei 0 => eigentlich Start bei x=2 relative to center? 
// Nein, translate([2,0,0]) verschiebt die Lokale Null des Arms um 2mm nach rechts.
// Das Polygon beginnt bei x=0 (lokal). Also global bei x=2.
// Die Zentralscheibe hat Radius 3.
// Der Abstand vom Mittelpunkt zu x=2 ist 2mm. Da 2 < 3, überlappen sie.
// Damit ist die Stabilität gewährleistet.

Relief();