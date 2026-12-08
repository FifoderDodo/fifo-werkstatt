import contextlib
import io

from main import finde_sternbild_per_klick, berechne_zentrum, animiere_schwenk, baue_info_karte, main, STERNBILDER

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

schwenk = animiere_schwenk((0.0, 0.0), (10.0, 5.0), schritte=5)
assert len(schwenk) == 5 and schwenk[-1] == (10.0, 5.0)
assert schwenk[0][0] > 2.0 and (schwenk[1][0] - schwenk[0][0]) > (schwenk[-1][0] - schwenk[-2][0])
assert animiere_schwenk((0.0, 0.0), (10.0, 5.0), schritte=0) == []

karte = baue_info_karte(STERNBILDER[0], (2.67, 3.0))
assert isinstance(karte, str) and "Orion" in karte and "Himmelsjaeger" in karte
assert "(2.0, 3.0)" in karte and karte.startswith("+") and karte.endswith("+")
assert "Kein Sternbild" in baue_info_karte(None, (0.0, 0.0))

puffer = io.StringIO()
with contextlib.redirect_stdout(puffer):
    rueckgabe = main()
ausgabe = puffer.getvalue()
assert rueckgabe is None
assert "Orion" in ausgabe and "Kassiopeia" in ausgabe and "Grosser Wagen" in ausgabe
assert "Abschlussbericht" in ausgabe and "Treffer: 3" in ausgabe

print("tests ok")