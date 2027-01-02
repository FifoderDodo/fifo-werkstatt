// Fifos Baukasten fürs Browser-Spiel. Einbinden: in index.html ein script-Tag mit src="baukasten.js" VOR deinem eigenen Skript.
// Nicht ändern, nur benutzen (das Programm legt die Datei bei jedem Schritt frisch hin).

// spielschleife(update, zeichnen): ruft jedes Bild update(dt in Sekunden) und dann zeichnen() auf
function spielschleife(update, zeichnen) {
  let alt = 0;
  function bild(t) {
    update(Math.min(0.05, alt ? (t - alt) / 1000 : 0));   // nie riesige Sprünge, wenn der Tab schlief
    alt = t;
    zeichnen();
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}

// tastatur.gedrueckt('ArrowLeft'): ist die Taste gerade unten?
const tastatur = { unten: new Set(), gedrueckt(k) { return this.unten.has(k); } };
addEventListener('keydown', e => tastatur.unten.add(e.key));
addEventListener('keyup', e => tastatur.unten.delete(e.key));

// kollision(a, b): berühren sich zwei Kästen {x, y, b, h} (x/y = linke obere Ecke)?
function kollision(a, b) {
  return a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h;
}

// zufall(min, max): ganze Zufallszahl von min bis max (beide drin)
function zufall(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// textMittig(g, text, x, y, groesse, farbe): Text mittig um (x, y) auf den Canvas-Pinsel g
function textMittig(g, text, x, y, groesse = 20, farbe = '#fff') {
  g.font = `${groesse}px sans-serif`;
  g.fillStyle = farbe;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}


// rums: Lässt das Bild nach einem Rums kurz wackeln. (aus „Spiele bauen mit Canvas“)
// Bildschirm wackeln lassen, wenn es kracht
let wackel = 0;
function rums(staerke = 8) { wackel = Math.max(wackel, staerke); }
function wackelnUpdate(dt) { wackel = Math.max(0, wackel - 30 * dt); }
function mitWackeln(g, zeichne) {
  g.save();
  g.translate((Math.random() - 0.5) * wackel, (Math.random() - 0.5) * wackel);
  zeichne(g);
  g.restore();
}
