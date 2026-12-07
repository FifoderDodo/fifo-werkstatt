from main import finde_sternbild_per_klick, berechne_zentrum, STERNBILDER

treffer_orion = finde_sternbild_per_klick(2.0, 3.0, STERNBILDER)
assert treffer_orion is not None and treffer_orion["name"] == "Orion"

treffer_nah = finde_sternbild_per_klick(-3.1, 5.5, STERNBILDER, radius=1.0)
assert treffer_nah is not None and treffer_nah["name"] == "Kassiopeia"

treffer_leer = finde_sternbild_per_klick(0.0, 0.0, STERNBILDER, radius=1.5)
assert treffer_leer is None

zentrum_einfach = berechne_zentrum({"name": "Test", "sterne": [(0.0, 0.0), (4.0, 2.0)]})
assert zentrum_einfach == (2.0, 1.0)

zx, zy = berechne_zentrum(STERNBILDER[0])
assert abs(zx - 8.0 / 3) < 1e-6 and abs(zy - 3.0) < 1e-6

assert berechne_zentrum({"name": "Leer", "sterne": []}) == (0.0, 0.0)

print("tests ok")