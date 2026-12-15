/* ============================================================
   INSTELLINGEN VOOR DE FORMULIEREN
   ------------------------------------------------------------
   Dit is het enige bestand dat de club zelf hoeft aan te passen
   als er een coördinator wisselt of een adres verandert.

   LET OP: vul hieronder clubadressen in, geen privé-adressen van
   vrijwilligers. Dan hoeft er niets te veranderen als er iemand
   stopt. Vraag de beheerder van asvdedijk.nl om adressen als
   onderbouw@asvdedijk.nl aan te maken en door te laten sturen.
   ============================================================ */

/* Het seizoen waar de indeling op gebaseerd is.
   De leeftijd wordt berekend op 1 januari van dit jaar,
   zoals de KNVB de leeftijdsgroepen bepaalt.
   Elk jaar één keer ophogen. */
const SEIZOEN_EINDJAAR = 2027;

/* De coördinatoren. Vul bij "email" het clubadres in.
   Zolang een adres leeg is, laat het formulier zien dat het
   nog ingevuld moet worden en verstuurt het niets. */
const COORDINATOREN = {
  onderbouw: {
    naam: "Coördinator onderbouw",
    email: "",
    uitleg: "Instuif, Minileague en de teams O8 t/m O12"
  },
  bovenbouw: {
    naam: "Coördinator bovenbouw",
    email: "",
    uitleg: "De teams O13 t/m O19"
  },
  meiden: {
    naam: "Meidencommissie",
    email: "meidencommissie@asvdedijk.nl",
    uitleg: "Alle meiden- en vrouwenteams, van MO8 tot Vrouwen 30+"
  },
  senioren: {
    naam: "Coördinator senioren",
    email: "",
    uitleg: "Senioren, jong senioren, veteranen en zaalvoetbal"
  }
};

/* Deze adressen krijgen altijd een kopie. */
const ALTIJD_KOPIE = ["ledenadministratie@asvdedijk.nl"];

/* ------------------------------------------------------------
   Welke coördinator hoort bij deze aanvraag?
   De aanvrager kiest dit niet zelf: het volgt uit de
   geboortedatum en of het om meiden- of jongensvoetbal gaat.
   ------------------------------------------------------------ */
function leeftijdInSeizoen(geboortedatum) {
  const d = new Date(geboortedatum + "T00:00:00");
  if (isNaN(d)) return null;
  // Leeftijd op 1 januari van het eindjaar van het seizoen.
  const peildatum = new Date(SEIZOEN_EINDJAAR, 0, 1);
  let leeftijd = peildatum.getFullYear() - d.getFullYear();
  const verjaardagGehad =
    peildatum.getMonth() > d.getMonth() ||
    (peildatum.getMonth() === d.getMonth() && peildatum.getDate() >= d.getDate());
  if (!verjaardagGehad) leeftijd -= 1;
  return leeftijd;
}

function kiesCoordinator(geboortedatum, geslacht) {
  const leeftijd = leeftijdInSeizoen(geboortedatum);
  if (leeftijd === null) return null;

  // Meiden en vrouwen gaan altijd naar de meidencommissie:
  // die verzorgt de hele afdeling, van MO8 tot Vrouwen 30+.
  if (geslacht === "vrouw") {
    return { sleutel: "meiden", leeftijd, groep: groepsnaam(leeftijd, true) };
  }
  if (leeftijd <= 12) return { sleutel: "onderbouw", leeftijd, groep: groepsnaam(leeftijd, false) };
  if (leeftijd <= 18) return { sleutel: "bovenbouw", leeftijd, groep: groepsnaam(leeftijd, false) };
  return { sleutel: "senioren", leeftijd, groep: groepsnaam(leeftijd, false) };
}

function groepsnaam(leeftijd, isMeisje) {
  const M = isMeisje ? "M" : "";
  if (leeftijd < 5) return "Nog te jong voor een lidmaatschap";
  if (leeftijd === 5) return "Instuif";
  if (leeftijd <= 7) return "Minileague (" + M + "O6 / " + M + "O7)";
  if (leeftijd <= 18) return M + "O" + leeftijd;
  if (leeftijd <= 22) return "Jong senioren";
  if (isMeisje && leeftijd >= 30) return "Vrouwen 30+";
  if (leeftijd >= 35) return "Veteranen of senioren";
  return "Senioren";
}
