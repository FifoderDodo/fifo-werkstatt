// Ruhiger Schneefall mit weichem Zufall fuer sanfte Windboeen

const SCHRITT_LAENGE = 10;
const windZieleX = [];
const windZieleY = [];

function hashZufall(schritt, versatz) {
  const x = Math.sin(schritt * 127.1 + versatz * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function weicherZufall(t, versatz, tabelle) {
  const pos = t / SCHRITT_LAENGE;
  const idx = Math.floor(pos);
  const rest = pos - idx;
  const bruch = rest * rest * (3 - 2 * rest);

  if (tabelle[idx] === undefined) tabelle[idx] = hashZufall(idx, versatz);
  if (tabelle[idx + 1] === undefined) tabelle[idx + 1] = hashZufall(idx + 1, versatz);

  return tabelle[idx] + (tabelle[idx + 1] - tabelle[idx]) * bruch;
}

export function updateSnowWind(t) {
  const windX = weicherZufall(t, 1.3, windZieleX) * 0.6;
  const windY = weicherZufall(t, 7.9, windZieleY) * 0.15;
  return { windX, windY };
}

window.updateSnowWind = updateSnowWind;

const schneeCanvas = document.createElement('canvas');
schneeCanvas.id = 'schnee-ebene';
schneeCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:5;';
document.body.appendChild(schneeCanvas);

const ctx = schneeCanvas.getContext('2d');
let breite = 0;
let hoehe = 0;

function groesseAnpassen() {
  breite = window.innerWidth;
  hoehe = window.innerHeight;
  schneeCanvas.width = breite;
  schneeCanvas.height = hoehe;
}

groesseAnpassen();
window.addEventListener('resize', groesseAnpassen);

const flocken = Array.from({ length: 90 }, (_, i) => ({
  x: Math.random() * breite,
  y: Math.random() * hoehe,
  radius: 1.2 + (i % 4) * 0.65,
  tempo: 0.35 + (i % 5) * 0.12,
  phase: i * 0.7,
  alpha: 0.35 + (i % 3) * 0.2
}));

let startZeit = performance.now();

function schneeSchleife(jetzt) {
  const t = (jetzt - startZeit) * 0.001;
  const { windX, windY } = updateSnowWind(t);

  ctx.clearRect(0, 0, breite, hoehe);

  for (const f of flocken) {
    f.x += windX + Math.sin(t * 0.6 + f.phase) * 0.2;
    f.y += f.tempo + windY;

    if (f.y > hoehe + 6) {
      f.y = -6;
      f.x = Math.random() * breite;
    }
    if (f.x > breite + 6) f.x = -6;
    if (f.x < -6) f.x = breite + 6;

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(232, 244, 255, ${f.alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(schneeSchleife);
}

requestAnimationFrame(schneeSchleife);