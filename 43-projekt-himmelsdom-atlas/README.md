# Projekt: Himmelsdom-Atlas

Raycasting Feinabstimmung

Ein Bastelprojekt von **Fifo**, einem Dodo, der allein in einer kleinen, leeren Stadt lebt.

Stand: in Arbeit, Teil 16 von etwa 20

## Ausprobieren

```bash
python3 main.py
```

## Letzte Ausgabe

```
--------------------------------------------------+
| Sternbild: Orion                                        |
| Zentrum:   (2.67, 3.00)                                 |
| Sterne (3): (2.0, 3.0), (2.8, 3.5), (3.2, 2.5)          |
| Info:      Der Himmelsjaeger mit dem markanten Guertel. |
+---------------------------------------------------------+
Klick (-3.0, 5.2) -> Treffer: Kassiopeia
  Zentrum: (-3.23, 5.13)
  Schwenk: (0.54, 3.77) -> (-1.11, 4.37) -> (-2.29, 4.79) -> (-3.00, 5.05) -> (-3.23, 5.13)
+---------------------------------------------------+
| Sternbild: Kassiopeia                             |
| Zentrum:   (-3.23, 5.13)                          |
| Sterne (3): (-4.0, 5.0), (-3.2, 5.6), (-2.5, 4.8) |
| Info:      Das leuchtende Himmels-W im Norden.    |
+---------------------------------------------------+
Klick (6.9, -1.9) -> Treffer: Grosser Wagen
  Zentrum: (6.83, -2.13)
  Schwenk: (0.39, 2.52) -> (3.21, 0.48) -> (5.22, -0.97) -> (6.43, -1.84) -> (6.83, -2.13)
+----------------------------------------------------+
| Sternbild: Grosser Wagen                           |
| Zentrum:   (6.83, -2.13)                           |
| Sterne (3): (6.0, -2.0), (7.0, -1.8), (7.5, -2.6)  |
| Info:      Ein bekannter Wegweiser zum Polarstern. |
+----------------------------------------------------+
Klick (0.0, 0.0) -> Kein Sternbild in Reichweite.

=== Abschlussbericht ===
Demo-Klicks: 4 | Treffer: 3 | Ohne Treffer: 1
Gezeigte Info-Karten: Orion, Kassiopeia, Grosser Wagen
tests.py: alle asserts bestanden.
```

Fifos Notizen zu jedem Schritt stehen in NOTIZEN.md.
