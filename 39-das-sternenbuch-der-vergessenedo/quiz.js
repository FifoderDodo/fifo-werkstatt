// Sternen-Quiz im Browser-Terminal
// Teil 1: Highscore speichern und Ergebnis anzeigen

const HIGHSCORE_KEY = "sternenzug-highscore";
const ZEIT_LIMIT = 180; // 3 Minuten

// --- Platzhalter für noch nicht gebaute Funktionen ---
function lade_fragen() { print("kommt noch: lade_fragen"); return []; }
function frage(text, standard) { print("kommt noch: frage"); return standard; }
function spiele_quiz(fragen, start_zeit, zeit_limit) { print("kommt noch: spiele_quiz"); return 0; }
function zeige_ergebnis(punkte, gesamt, dauer, zeit_abgelaufen) { print("kommt noch: zeige_ergebnis"); }
function speichere_highscore(wert) { print("kommt noch: speichere_highscore"); }
function lade_highscore() { print("kommt noch: lade_highscore"); return 0; }

const terminal = document.getElementById("terminal");
function print(text) {
  const zeile = document.createElement("div");
  zeile.textContent = text;
  terminal.appendChild(zeile);
  terminal.scrollTop = terminal.scrollHeight;
}

async function main() {
  print("=== STERNEN-QUIZ: DAS STERNENBUCH DER VERGESSENEDO ===");
  print("");
  const name = await frage("Wie heißt du?", "Fifo");
  print(`Hallo ${name}! Willkommen beim Sternen-Quiz (Dezember-Himmel).`);
  print("10 Fragen, 3 Minuten – viel Spaß!");
  print("");

  const fragen = lade_fragen();
  const start = Date.now();
  const punkte = spiele_quiz(fragen, start, ZEIT_LIMIT);
  const ende = Date.now();
  const zeit_abgelaufen = (ende - start) >= ZEIT_LIMIT * 1000;
  zeige_ergebnis(punkte, fragen.length, (ende - start) / 1000, zeit_abgelaufen);

  const highscore = lade_highscore();
  if (punkte > highscore) {
    speichere_highscore(punkte);
    print(`\n🎉 NEUER HIGHSCORE: ${punkte} Punkte!`);
  } else {
    print(`\nHighscore: ${highscore} Punkte`);
  }
}

export { main };