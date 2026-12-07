const HIGHSCORE_KEY = "sternenzug-highscore";
const ZEIT_LIMIT = 180; // 3 Minuten

function lade_fragen() {
  return [
    {
      frage: "Welches Sternbild dominiert den Dezemberhimmel mit seinem markanten Gürtel aus drei Sternen?",
      optionen: ["Orion", "Großer Bär", "Kassiopeia", "Skorpion"],
      antwort: "Orion"
    },
    {
      frage: "Wie heißt der hellste Stern am Nachthimmel, der im Großen Hund (Canis Major) leuchtet?",
      optionen: ["Sirius", "Beteigeuze", "Rigel", "Prokyon"],
      antwort: "Sirius"
    },
    {
      frage: "Welcher rote Riese markiert die linke Schulter des Orion?",
      optionen: ["Beteigeuze", "Bellatrix", "Rigel", "Saiph"],
      antwort: "Beteigeuze"
    },
    {
      frage: "Welcher blaue Superriese bildet den rechten Fuß des Orion?",
      optionen: ["Rigel", "Beteigeuze", "Bellatrix", "Saiph"],
      antwort: "Rigel"
    },
    {
      frage: "Wie nennt man den offenen Sternhaufen im Stier, der als 'Sieben Schwestern' bekannt ist?",
      optionen: ["Plejaden", "Hyaden", "Kugelsternhaufen M13", "Orionnebel"],
      antwort: "Plejaden"
    },
    {
      frage: "Welches Sternbild bildet ein markantes 'W' am Nordhimmel und ist das ganze Jahr sichtbar?",
      optionen: ["Kassiopeia", "Cepheus", "Drache", "Kleiner Bär"],
      antwort: "Kassiopeia"
    },
    {
      frage: "Welcher Stern ist der hellste im Sternbild Zwillinge (Gemini)?",
      optionen: ["Pollux", "Castor", "Alhena", "Mebsuta"],
      antwort: "Pollux"
    },
    {
      frage: "Welches Sternbild enthält den roten Riesen Aldebaran als hellsten Stern?",
      optionen: ["Stier", "Widder", "Zwillinge", "Krebs"],
      antwort: "Stier"
    },
    {
      frage: "Wie heißt der hellste Stern im Kleinen Hund (Canis Minor)?",
      optionen: ["Prokyon", "Sirius", "Gomeisa", "Aludra"],
      antwort: "Prokyon"
    },
    {
      frage: "Welche gedachte Linie am Himmel trennt den Nord- vom Südhimmel?",
      optionen: ["Himmelsäquator", "Ekliptik", "Milchstraße", "Meridian"],
      antwort: "Himmelsäquator"
    }
  ];
}
// Benutzer-Eingabe per Browser-Dialog (mit Fallback für automatische Tests ohne Benutzer)
async function frage(text, standard) {
  if (navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent)) {
    print(`${text} [${standard}]`);
    return standard;
  }
  const antwort = window.prompt(text, standard);
  if (antwort === null || antwort.trim() === "") {
    return standard;
  }
  return antwort.trim();
}
// Spielt eine Quiz-Runde, prüft Antworten und bricht bei Zeitlimit ab
async function spiele_quiz(fragen, start_zeit, zeit_limit) {
  let punkte = 0;
  if (!Array.isArray(fragen)) {
    return punkte;
  }

  for (let i = 0; i < fragen.length; i++) {
    if ((Date.now() - start_zeit) >= zeit_limit * 1000) {
      print("⏰ Zeit abgelaufen! Das Quiz wird beendet.");
      break;
    }

    const aktuell = fragen[i];
    print(`Frage ${i + 1}/${fragen.length}: ${aktuell.frage}`);
    if (Array.isArray(aktuell.optionen)) {
      aktuell.optionen.forEach((opt, idx) => {
        print(`  ${idx + 1}. ${opt}`);
      });
    }

    const eingabe = (await frage("Deine Antwort (Nummer oder Name):", "1")).trim();
    let gewaehlt = eingabe;
    if (Array.isArray(aktuell.optionen)) {
      const nummer = Number.parseInt(eingabe, 10);
      if (!Number.isNaN(nummer) && String(nummer) === eingabe && nummer >= 1 && nummer <= aktuell.optionen.length) {
        gewaehlt = aktuell.optionen[nummer - 1];
      }
    }

    if (gewaehlt.toLowerCase() === aktuell.antwort.toLowerCase()) {
      punkte++;
      print("✓ Richtig!");
    } else {
      print(`✗ Falsch! Richtige Antwort: ${aktuell.antwort}`);
    }
    print("");
  }

  return punkte;
}
// Zeigt am Ende Punkte, benötigte Zeit und eine Bewertung im Terminal an
function zeige_ergebnis(punkte, gesamt, dauer, zeit_abgelaufen) {
  const prozent = gesamt > 0 ? Math.round((punkte / gesamt) * 100) : 0;
  const sekunden = Math.max(0, Math.round(dauer));
  const minuten = Math.floor(sekunden / 60);
  const restSekunden = sekunden % 60;
  const zeitText = minuten > 0 ? `${minuten} Min ${restSekunden} Sek` : `${restSekunden} Sek`;

  let bewertung = "Anfänger";
  if (prozent >= 80) {
    bewertung = "Meister";
  } else if (prozent >= 50) {
    bewertung = "Kenner";
  }

  print("=== ERGEBNIS ===");
  print(`Punkte: ${punkte} von ${gesamt} (${prozent}%)`);
  print(`Zeit: ${zeitText}`);
  if (zeit_abgelaufen) {
    print("Status: Zeit abgelaufen");
  }
  print(`Bewertung: ${bewertung}`);
}
// Speichert den neuen Highscore sicher im localStorage des Browsers
function speichere_highscore(wert) {
  if (typeof wert !== "number" || !Number.isFinite(wert) || wert < 0) {
    return;
  }
  try {
    localStorage.setItem(HIGHSCORE_KEY, String(Math.floor(wert)));
  } catch (fehler) {
    // Falls localStorage gesperrt oder voll ist, läuft das Quiz trotzdem weiter
  }
}

// Lädt den gespeicherten Highscore aus dem localStorage (oder 0 als Standard)
function lade_highscore() {
  try {
    const gespeichert = localStorage.getItem(HIGHSCORE_KEY);
    if (gespeichert === null) {
      return 0;
    }
    const zahl = Number.parseInt(gespeichert, 10);
    return Number.isNaN(zahl) || zahl < 0 ? 0 : zahl;
  } catch (fehler) {
    return 0;
  }
}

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

  let highscore = lade_highscore();
  let hochscoreGemerkt = highscore;

  while (true) {
    const fragen = lade_fragen();
    const start = Date.now();
    const punkte = await spiele_quiz(fragen, start, ZEIT_LIMIT);
    const ende = Date.now();
    const zeit_abgelaufen = (ende - start) >= ZEIT_LIMIT * 1000;
    zeige_ergebnis(punkte, fragen.length, (ende - start) / 1000, zeit_abgelaufen);

    if (punkte > hochscoreGemerkt) {
      speichere_highscore(punkte);
      hochscoreGemerkt = punkte;
      print(`\n🎉 NEUER HIGHSCORE: ${punkte} Punkte!`);
    } else {
      print(`\nHighscore: ${hochscoreGemerkt} Punkte`);
    }

    print("");
    const nochmal = (await frage("Noch eine Runde? (j/n)", "n")).toLowerCase();
    if (nochmal !== "j" && nochmal !== "ja" && nochmal !== "y" && nochmal !== "yes") {
      print("Danke fürs Spielen! Bis zum nächsten Mal.");
      break;
    }
    print("\n--- NEUE RUNDE ---\n");
  }
}

export { main };