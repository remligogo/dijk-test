/* ============================================================
   HET PROEFTRAININGSFORMULIER
   ------------------------------------------------------------
   Dit bestand controleert de ingevulde velden, bepaalt welke
   coördinator de aanvraag krijgt, en geeft de aanvraag door aan
   versturen.js. De indeling in leeftijdsgroepen en de adressen
   staan in formulier-instellingen.js.
   ============================================================ */

const formulier = document.getElementById("proeftraining-formulier");
const uitkomstVak = document.getElementById("uitkomst");
const formulierFout = document.getElementById("formulier-fout");
const verzendknop = document.getElementById("verzendknop");
const indelingVak = document.getElementById("indeling");

/* ---------- Kleine hulpjes ---------- */
const el = (id) => document.getElementById(id);
const waarde = (naam) => {
  const v = formulier.elements[naam];
  if (!v) return "";
  if (v instanceof RadioNodeList || (v.length && !v.tagName)) {
    const gekozen = [...v].find((x) => x.checked);
    return gekozen ? gekozen.value : "";
  }
  return (v.value || "").trim();
};

function toonFout(veld, melding) {
  const p = el("fout-" + veld);
  const invoer = formulier.elements[veld];
  if (p) { p.textContent = melding; p.hidden = false; }
  const eerste = invoer && invoer.length && !invoer.tagName ? invoer[0] : invoer;
  if (eerste && eerste.setAttribute) eerste.setAttribute("aria-invalid", "true");
}
function wisFouten() {
  formulier.querySelectorAll(".veld-fout").forEach((p) => { p.hidden = true; p.textContent = ""; });
  formulier.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
  formulierFout.hidden = true;
  formulierFout.textContent = "";
}

/* ---------- Meedenken terwijl iemand invult ---------- */
function werkIndelingBij() {
  const datum = waarde("geboortedatum");
  const geslacht = waarde("geslacht");
  const jonger18 = isJongerDan18(datum);

  // De uitleg bij de contactgegevens en de toestemming past zich aan.
  const toestemmingTekst = el("toestemming-tekst");
  if (datum && jonger18) {
    toestemmingTekst.textContent = "Ik ben de ouder of verzorger van deze speler en ga ermee akkoord dat asv De Dijk deze gegevens gebruikt om contact op te nemen over een proeftraining.";
  } else {
    toestemmingTekst.textContent = "Ik ga ermee akkoord dat asv De Dijk deze gegevens gebruikt om contact met mij op te nemen over een proeftraining.";
  }

  if (!datum || !geslacht) { indelingVak.hidden = true; return; }
  const keuze = kiesCoordinator(datum, geslacht);
  if (!keuze) { indelingVak.hidden = true; return; }
  const co = COORDINATOREN[keuze.sleutel];

  indelingVak.textContent = "";
  const kop = document.createElement("strong");
  kop.textContent = "Leeftijdsgroep: " + keuze.groep;
  const regel = document.createElement("span");
  regel.textContent = "Je aanvraag gaat naar de " + co.naam.toLowerCase() + ".";
  indelingVak.append(kop, document.createElement("br"), regel);
  indelingVak.hidden = false;
}

function isJongerDan18(datum) {
  if (!datum) return false;
  const d = new Date(datum + "T00:00:00");
  if (isNaN(d)) return false;
  const nu = new Date();
  let leeftijd = nu.getFullYear() - d.getFullYear();
  const m = nu.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && nu.getDate() < d.getDate())) leeftijd -= 1;
  return leeftijd < 18;
}

["geboortedatum", "geslacht"].forEach((naam) => {
  const v = formulier.elements[naam];
  const lijst = v && v.length && !v.tagName ? [...v] : [v];
  lijst.forEach((i) => i && i.addEventListener("change", werkIndelingBij));
});

/* ---------- Controleren ---------- */
function controleer() {
  wisFouten();
  const fouten = [];
  const naam = waarde("naam");
  const datum = waarde("geboortedatum");
  const geslacht = waarde("geslacht");
  const telefoon = waarde("telefoon");
  const email = waarde("email");

  if (naam.length < 3) { toonFout("naam", "Vul de volledige naam in."); fouten.push("naam"); }

  if (!datum) {
    toonFout("geboortedatum", "Vul de geboortedatum in."); fouten.push("geboortedatum");
  } else {
    const d = new Date(datum + "T00:00:00");
    const leeftijd = leeftijdInSeizoen(datum);
    if (isNaN(d) || d > new Date()) {
      toonFout("geboortedatum", "Deze datum kan niet kloppen."); fouten.push("geboortedatum");
    } else if (leeftijd < 5) {
      toonFout("geboortedatum", "Je kunt vanaf 5 jaar lid worden. Neem gerust contact op als je vragen hebt.");
      fouten.push("geboortedatum");
    }
  }

  if (!geslacht) { toonFout("geslacht", "Maak een keuze."); fouten.push("geslacht"); }

  if (telefoon.replace(/[^0-9]/g, "").length < 9) {
    toonFout("telefoon", "Vul een telefoonnummer in waarop we je kunnen bereiken."); fouten.push("telefoon");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    toonFout("email", "Vul een geldig e-mailadres in."); fouten.push("email");
  }
  if (!waarde("huidige-club")) {
    toonFout("huidige-club", "Vul een club in, of „n.v.t.” als je nog niet hebt gevoetbald."); fouten.push("huidige-club");
  }
  if (!waarde("ingelicht")) { toonFout("ingelicht", "Maak een keuze."); fouten.push("ingelicht"); }
  if (!waarde("positie")) { toonFout("positie", "Kies een positie."); fouten.push("positie"); }
  if (!waarde("been")) { toonFout("been", "Maak een keuze."); fouten.push("been"); }
  if (!formulier.elements["toestemming"].checked) {
    toonFout("toestemming", "We hebben je akkoord nodig om contact op te kunnen nemen."); fouten.push("toestemming");
  }
  return fouten;
}

/* ---------- Versturen ---------- */
formulier.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Spamval: ingevuld betekent een bot. We doen alsof er niets gebeurt.
  if (waarde("website")) return;

  const fouten = controleer();
  if (fouten.length) {
    formulierFout.textContent = fouten.length === 1
      ? "Er is nog één veld dat aandacht nodig heeft."
      : "Er zijn nog " + fouten.length + " velden die aandacht nodig hebben.";
    formulierFout.hidden = false;
    const eerste = formulier.querySelector("[aria-invalid]");
    if (eerste) eerste.focus();
    return;
  }

  const keuze = kiesCoordinator(waarde("geboortedatum"), waarde("geslacht"));
  const co = COORDINATOREN[keuze.sleutel];
  const gegevens = {
    formulier: "proeftraining",
    naam: waarde("naam"),
    geboortedatum: waarde("geboortedatum"),
    geslacht: waarde("geslacht") === "vrouw" ? "Meiden / vrouwen" : "Jongens / heren",
    leeftijdsgroep: keuze.groep,
    telefoon: waarde("telefoon"),
    email: waarde("email"),
    huidigeClub: waarde("huidige-club"),
    vorigeClubIngelicht: waarde("ingelicht"),
    team: waarde("team") || "Niet ingevuld",
    positie: waarde("positie"),
    been: waarde("been"),
    vrijwilliger: waarde("vrijwilliger") || "Niet ingevuld",
    naarCoordinator: keuze.sleutel,
    naarNaam: co.naam,
    naarEmail: co.email,
    kopieNaar: ALTIJD_KOPIE
  };

  verzendknop.disabled = true;
  const oudeTekst = verzendknop.textContent;
  verzendknop.textContent = "Bezig…";
  try {
    const uitkomst = await verstuurAanvraag(gegevens);
    toonUitkomst(gegevens, uitkomst.test === true);
    formulier.hidden = true;
  } catch (fout) {
    formulierFout.textContent = fout.message + " Probeer het later nog eens, of mail naar ledenadministratie@asvdedijk.nl.";
    formulierFout.hidden = false;
    verzendknop.disabled = false;
    verzendknop.textContent = oudeTekst;
  }
});

/* ---------- Wat de bezoeker daarna ziet ---------- */
function toonUitkomst(g, isTest) {
  uitkomstVak.textContent = "";

  const kop = document.createElement("h2");
  kop.textContent = isTest ? "Zo zou de aanvraag eruitzien" : "Je aanvraag is verstuurd";
  uitkomstVak.append(kop);

  if (isTest) {
    const melding = document.createElement("p");
    melding.className = "uitkomst-melding";
    melding.textContent = "Dit is een ontwerpvoorbeeld. Er is niets verstuurd en er zijn geen gegevens opgeslagen. Op de echte site gaat deze aanvraag naar de coördinator hieronder.";
    uitkomstVak.append(melding);
  } else {
    const melding = document.createElement("p");
    melding.textContent = "Bedankt. De " + g.naarNaam.toLowerCase() + " neemt zo snel mogelijk contact met je op. Je krijgt een bevestiging op " + g.email + ".";
    uitkomstVak.append(melding);
  }

  const naar = document.createElement("p");
  naar.className = "uitkomst-naar";
  const sterk = document.createElement("strong");
  sterk.textContent = "Gaat naar: " + g.naarNaam;
  naar.append(sterk);
  if (isTest) {
    naar.append(document.createElement("br"));
    naar.append(document.createTextNode(
      g.naarEmail
        ? g.naarEmail
        : "E-mailadres nog in te vullen in formulier-instellingen.js"
    ));
    naar.append(document.createElement("br"));
    naar.append(document.createTextNode("Kopie naar: " + g.kopieNaar.join(", ")));
  }
  uitkomstVak.append(naar);

  if (isTest) {
    const schuif = document.createElement("div");
    schuif.className = "tabel-schuif";
    const tabel = document.createElement("table");
    tabel.className = "pagina-tabel";
    [
      ["Naam", g.naam],
      ["Geboortedatum", g.geboortedatum],
      ["Speelt bij", g.geslacht],
      ["Leeftijdsgroep", g.leeftijdsgroep],
      ["Telefoon", g.telefoon],
      ["E-mail", g.email],
      ["Huidige of laatste club", g.huidigeClub],
      ["Vorige club ingelicht", g.vorigeClubIngelicht],
      ["Gespeeld in team", g.team],
      ["Positie", g.positie],
      ["Voorkeursbeen", g.been],
      ["Vrijwilligerswerk", g.vrijwilliger]
    ].forEach(([k, v]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = k;
      const td = document.createElement("td");
      td.textContent = v;
      tr.append(th, td);
      tabel.append(tr);
    });
    schuif.append(tabel);
    uitkomstVak.append(schuif);

    const opnieuw = document.createElement("button");
    opnieuw.className = "knop knop-rood";
    opnieuw.type = "button";
    opnieuw.textContent = "Nog een keer proberen";
    opnieuw.addEventListener("click", () => {
      formulier.reset();
      formulier.hidden = false;
      uitkomstVak.hidden = true;
      verzendknop.disabled = false;
      verzendknop.textContent = "Aanvraag versturen";
      indelingVak.hidden = true;
      formulier.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    const p = document.createElement("p");
    p.className = "midden";
    p.append(opnieuw);
    uitkomstVak.append(p);
  }

  uitkomstVak.hidden = false;
  uitkomstVak.focus();
}
