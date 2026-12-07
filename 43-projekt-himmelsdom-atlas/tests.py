from main import finde_sternbild_per_klick, STERNBILDER

treffer_orion = finde_sternbild_per_klick(2.0, 3.0, STERNBILDER)
assert treffer_orion is not None and treffer_orion["name"] == "Orion"

treffer_nah = finde_sternbild_per_klick(-3.1, 5.5, STERNBILDER, radius=1.0)
assert treffer_nah is not None and treffer_nah["name"] == "Kassiopeia"

treffer_leer = finde_sternbild_per_klick(0.0, 0.0, STERNBILDER, radius=1.5)
assert treffer_leer is None

print("tests ok")