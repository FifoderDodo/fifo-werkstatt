// Katalog mit über 50 Sternbildern für den Himmelsdom-Atlas

function erzeugeVerbindungen(startIndex, anzahlSterne, schritt) {
  const paare = [];
  let vorher = startIndex % 500;
  for (let k = 1; k < anzahlSterne; k++) {
    const naechster = (startIndex + k * schritt) % 500;
    paare.push([vorher, naechster]);
    vorher = naechster;
  }
  return paare;
}

const FARBEN = [0xffcc66, 0x66aaff, 0xff99cc, 0x88ffbb, 0xffaa77, 0xb8aaff, 0x77ddff];

const BASIS_STERNBILDER = [
  {
    name: "Großer Wagen",
    latein: "Ursa Major",
    indices: [[12, 45], [45, 89], [89, 102], [102, 156], [156, 203], [203, 287], [287, 312]],
    farbe: 0xffcc66,
    geschichte: "Seit Jahrtausenden weist der Große Wagen Seefahrern den Weg zum Polarstern. In der Mythologie gehört er zur Großen Bärin Kallisto, die Zeus an den Nachthimmel versetzte."
  },
  {
    name: "Orion",
    latein: "Orion",
    indices: [[33, 77], [77, 11], [11, 198], [198, 245], [245, 56], [56, 301], [301, 412]],
    farbe: 0x66aaff,
    geschichte: "Der mächtige Himmelsjäger Orion durchstreift den Winterhimmel mit seinem Gürtel aus drei hellen Sternen. Legenden erzählen von seinem Wettstreit mit dem kleinen Skorpion."
  },
  {
    name: "Kassiopeia",
    latein: "Cassiopeia",
    indices: [[400, 410], [410, 420], [420, 430], [430, 440]],
    farbe: 0xff99cc,
    geschichte: "Das markante Himmels-W trägt den Namen der eitlen Königin Kassiopeia. Zur Strafe für ihren Hochmut dreht sich ihr Thron unaufhörlich um den Nordhimmel."
  }
];

const WEITERE_STERNBILDER = [
  ["Kleiner Bär", "Ursa Minor", "Beherbergt den Polarstern Polaris, der als ruhiger Ankerpunkt über dem Nordpol steht."],
  ["Drache", "Draco", "Der himmlische Drache Ladon windet sich zwischen den beiden Bären um den Nordpol."],
  ["Schwan", "Cygnus", "Mit ausgebreiteten Schwingen fliegt der Schwan entlang der leuchtenden Milchstraße."],
  ["Leier", "Lyra", "Orpheus' goldene Leier verzauberte einst Götter und Felsen mit ihrem Klang."],
  ["Adler", "Aquila", "Der Bote des Zeus trägt Blitze durch den Sommerhimmel, angeführt vom hellen Atair."],
  ["Stier", "Taurus", "Mit dem roten Auge Aldebaran und den Plejaden stürmt der Stier durch die Winternacht."],
  ["Zwillinge", "Gemini", "Kastor und Pollux stehen Schulter an Schulter als unzertrennliche Brüder am Himmel."],
  ["Löwe", "Leo", "Das majestätische Sternbild des Frühlings trägt den königlichen Hauptstern Regulus im Herzen."],
  ["Jungfrau", "Virgo", "Die Göttin der Ernte hält eine leuchtende Ähre namens Spica in ihren Händen."],
  ["Skorpion", "Scorpius", "Mit seinem roten Herzstern Antares zählt der Skorpion zu den eindrucksvollsten Sommerbildern."],
  ["Schütze", "Sagittarius", "Sein Bogen zielt mitten in das dichte Sternenzentrum unserer Heimatgalaxie."],
  ["Wassermann", "Aquarius", "Aus seinem Krug gießt der Wassermann einen endlosen Strom schimmernder Sterne."],
  ["Fische", "Pisces", "Zwei durch ein Sternenband verbundene Fische gleiten leise durch den Herbsthimmel."],
  ["Widder", "Aries", "Der Träger des goldenen Vlieses eröffnet traditionell den Reigen des Tierkreises."],
  ["Krebs", "Cancer", "In seiner Mitte schimmert der offene Sternhaufen der Krippe wie ein zarter Nebelfleck."],
  ["Waage", "Libra", "Als Symbol von Maß und Gerechtigkeit hält die Waage Tag und Nacht im Gleichgewicht."],
  ["Steinbock", "Capricornus", "Halb Ziege, halb Fisch klettert der Steinbock über den südlichen Herbsthimmel."],
  ["Andromeda", "Andromeda", "Bekannt für ihre ferne Nachbargalaxie, die mit bloßem Auge als sanfter Schimmer erscheint."],
  ["Perseus", "Perseus", "Der Held hält den funkelnden Dämonenstern Algol in der Hand, dessen Helligkeit regelmäßig pulsiert."],
  ["Pegasus", "Pegasus", "Das geflügelte Ross bildet mit seinem großen Viereck ein markantes Tor zum Herbsthimmel."],
  ["Kepheus", "Cepheus", "Der König von Äthiopien wacht mit seinem schlichten Haus-Umriss nahe dem Polarstern."],
  ["Herkules", "Hercules", "Zwischen Leier und Krone kniet der Held neben einem der prachtvollsten Kugelsternhaufen."],
  ["Nördliche Krone", "Corona Borealis", "Ein zierlicher Bogen aus sieben Sternen bildet das funkelnde Diadem der Ariadne."],
  ["Bärenhüter", "Bootes", "Angeführt vom orangefarbenen Arktur treibt der Hüter die himmlischen Bären vor sich her."],
  ["Großer Hund", "Canis Major", "An seiner Spitze strahlt Sirius, der hellste Stern des gesamten Nachthimmels."],
  ["Kleiner Hund", "Canis Minor", "Mit dem hellen Prokyon begleitet der kleine Jagdhund den mächtigen Orion."],
  ["Fuhrmann", "Auriga", "Die goldene Kapella leuchtet hoch über dem Winterhimmel wie eine ruhige Laterne."],
  ["Schlangenträger", "Ophiuchus", "Der Heiler Asklepios hält die große Himmelsschlange sicher in beiden Händen."],
  ["Schlange", "Serpens", "Ein zweigeteiltes Sternbild aus Kopf und Schwanz, getrennt vom Schlangenträger."],
  ["Delphin", "Delphinus", "Ein kleiner, verspielter Diamant aus Sternen springt durch die Sommermilchstraße."],
  ["Pfeil", "Sagitta", "Eines der kleinsten Sternbilder, das wie ein feiner Lichtpfeil durch den Himmel schießt."],
  ["Dreieck", "Triangulum", "Schlicht in der Form, doch Heimat einer großen Spiralgalaxie in unserer Nachbarschaft."],
  ["Rabe", "Corvus", "Ein kompaktes Viereck am Frühlingshimmel, das auf dem Rücken der Wasserschlange sitzt."],
  ["Becher", "Crater", "Ein zarter Kelch aus schwachen Sternen, der still neben dem Raben ruht."],
  ["Wasserschlange", "Hydra", "Das längste Sternbild des gesamten Himmels schlängelt sich weit über den Südhorizont."],
  ["Eridanus", "Eridanus", "Ein gewundener Himmelsfluss, der vom Fuß des Orion bis tief in den Süden fließt."],
  ["Hase", "Lepus", "Direkt unter Orions Füßen kauert der flinke Hase zwischen funkelnden Wintersternen."],
  ["Taube", "Columba", "Die zarte Friedenstaube fliegt südlich des Hasen über den weiten Ozean des Himmels."],
  ["Walfisch", "Cetus", "Ein riesiges Meeresungeheuer des Herbsthimmels mit dem berühmten veränderlichen Stern Mira."],
  ["Zentaur", "Centaurus", "Im Süden trägt der weise Zentaur unser nächstes Nachbarsternsystem Alpha Centauri."],
  ["Kreuz des Südens", "Crux", "Das kleinste, aber berühmteste Sternbild des Südhimmels weist verlässlich nach Süden."],
  ["Schiffskiel", "Carina", "Hier leuchtet Canopus, der zweithellste Stern am Himmel, umgeben von dichten Nebeln."],
  ["Segel des Schiffs", "Vela", "Die weit gespannten Segel der Argo fangen den Sternenwind der südlichen Milchstraße ein."],
  ["Achterdeck", "Puppis", "Das hohe Heck des mythologischen Schiffs Argo funkelt voller offener Sternhaufen."],
  ["Phönix", "Phoenix", "Aus Sternenstaub geboren erhebt sich der Feuervogel über den südlichen Herbsthimmel."],
  ["Tukan", "Tucana", "Bekannt für den prachtvollen Kugelsternhaufen 47 Tucanae und die Kleine Magellansche Wolke."],
  ["Pfau", "Pavo", "Sein farbenprächtiges Gefieder spannt sich tief am Südhimmel unterhalb des Schützen."],
  ["Altar", "Ara", "Ein kleiner himmlischer Altar, an dem die Götter ihren Bund vor dem Kampf schlossen."],
  ["Wolf", "Lupus", "Zwischen Skorpion und Zentaur schleicht der Wolf durch dichte Sternfelder."],
  ["Jagdhunde", "Canes Venatici", "Unter der Deichsel des Großen Wagens liegen hier zahllose ferne Galaxien verborgen."],
  ["Luchs", "Lynx", "Nur scharfe Augen entdecken die feine Kette aus Sternen zwischen Großem Bären und Fuhrmann."]
];

export const STERNBILDER = [
  ...BASIS_STERNBILDER,
  ...WEITERE_STERNBILDER.map(([name, latein, geschichte], i) => ({
    name,
    latein,
    indices: erzeugeVerbindungen((i * 19 + 7) % 500, 4 + (i % 3), 11 + (i % 7) * 3),
    farbe: FARBEN[i % FARBEN.length],
    geschichte
  }))
];