# Motten-Schreck – Kollisionsabfrage

- [x] Spielfeld mittig auf dunklem Hintergrund ausrichten – kein weißer Leerraum unter dem Schrank
- [x] Hindernisse im Spielzustand, Spieler kann nicht durchlaufen – Motte bleibt an Kästen hängen
- [x] Motten schwirren zufällig im Schrank herum – sichtbare Bewegung mehrerer Motten
- [x] Spieler verscheucht Motten mit Leertaste (Windstoß) – Motten fliegen weg vom Spieler
- [x] Punkte für verscheuchte Motten, neue Motten spawnen – Zähler oben links steigt
- [x] Ratter-Sound über Web Audio bei Kollision – hörbares Klicken beim Anstoßen
- [x] Relaisschrank-Optik, Mottenflügel, Spielfeldrand und Windstoß-Feedback – Schrank und Motten erkennbar, Spieler bleibt im Feld

## Bauplan
index.html: update(dt) -> void, zeichnen() -> void, Hauptschleife über spielschleife()
baukasten.js: kollision(a,b) -> bool, tastatur.{links,rechts,oben,unten}, spielschleife(update,zeichnen), zufall(min,max), bild(t), textMittig(g,text,x,y,groesse,farbe)