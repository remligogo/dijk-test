/* ============================================================
   HULPMIDDELEN BIJ DE TEKSTPAGINA'S
   ------------------------------------------------------------
   Sommige pagina's zijn lang en mensen komen er met één
   concrete vraag: wat kost het, wat moet ik doen, geldt dit
   voor mij? Dit bestand zet boven zulke pagina's een klein
   hulpmiddel dat die vraag beantwoordt.

   De tekst van de pagina blijft gewoon in Pages CMS staan en
   blijft volledig zichtbaar onder het hulpmiddel. Het
   hulpmiddel vervangt de tekst niet, het vat hem samen.

   LET OP: de bedragen en regels hieronder staan ook in de
   tekst van de pagina's. Verandert de club iets, dan moet het
   op BEIDE plekken worden aangepast. De bedragen staan
   daarom bij elkaar bovenaan, in TARIEVEN en DATA.
   ============================================================ */

/* ---------- De cijfers en datums op één plek ---------- */
const TARIEVEN = {
  seizoen: "2026-2027",
  inschrijfgeld: 25,
  voorschot: 125,          // nieuwe leden zonder Stadspas of JFS
  servicekostenDeel: 0.10, // bij betalen in termijnen
  servicekostenMax: 19,
  lidmaatschappen: [
    { id: "instuif",     naam: "Instuif (alleen trainen, vanaf 5 jaar)",            bedrag: 105, jeugd: true,  let: "Bij inschrijving betaal je € 50,-, daarna het restant van € 55,- per factuur." },
    { id: "minileague",  naam: "Minileague (O6 en O7)",                             bedrag: 205, jeugd: true },
    { id: "selectie",    naam: "Jeugd selectieteam (O23, O19-1, O15-1 za, O15-2 za, O14-1 za, O14-2 za, O13-1, O13-2)", bedrag: 375, jeugd: true },
    { id: "jeugd",       naam: "Jeugd overige teams (O8 t/m O16)",                  bedrag: 345, jeugd: true },
    { id: "zeven",       naam: "7 tegen 7 op vrijdagavond (vrouwen 30+, heren 35+ en 45+)", bedrag: 180, let: "Dit lidmaatschap wordt per half jaar gefactureerd." },
    { id: "senioren",    naam: "Senioren en jongsenioren",                          bedrag: 310 },
    { id: "veteranen",   naam: "Veteranen (11 tegen 11)",                           bedrag: 295 },
    { id: "nietspelend", naam: "Niet-spelend senioren- of veteranenlid (alleen trainen)", bedrag: 150 },
    { id: "zaal",        naam: "Zaalvoetbal",                                       bedrag: 210 },
    { id: "donateur",    naam: "Vriend of donateur",                                bedrag: 100, geenLid: true }
  ]
};

const DATA = {
  opzeggenVoor: "15 mei",
  overschrijvenVoor: "15 juni",
  kostenNaMei: 50,
  kostenNaJuni: 100
};

/* ---------- Kleine bouwstenen ---------- */
function maakEl(tag, klasse, tekst) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}
function euro(bedrag) {
  return "€ " + bedrag.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function maakVraag(label, opties, bijWijziging) {
  const veld = maakEl("div", "hm-vraag");
  const id = "hm-" + Math.random().toString(36).slice(2, 8);
  const l = maakEl("label", null, label);
  l.htmlFor = id;
  const sel = maakEl("select");
  sel.id = id;
  opties.forEach((o) => {
    const op = maakEl("option", null, o.tekst);
    op.value = o.waarde;
    sel.append(op);
  });
  sel.addEventListener("change", bijWijziging);
  veld.append(l, sel);
  return { veld, sel };
}
function maakKader(titel, inleiding) {
  const vak = maakEl("section", "hulpmiddel");
  vak.append(maakEl("h2", "hm-titel", titel));
  if (inleiding) vak.append(maakEl("p", "hm-inleiding", inleiding));
  return vak;
}
function maakVoetnoot(tekst) {
  return maakEl("p", "hm-voetnoot", tekst);
}
function zetBoven(vak, inhoudEl) {
  inhoudEl.parentNode.insertBefore(vak, inhoudEl);
}

/* ============================================================
   1. CONTRIBUTIE: rekenhulp
   ============================================================ */
function contributieRekenhulp(inhoudEl) {
  const vak = maakKader(
    "Wat ga ik betalen?",
    "Vul in wat op jou van toepassing is. Je ziet dan het bedrag voor seizoen " + TARIEVEN.seizoen + ". De volledige voorwaarden staan in de tekst hieronder."
  );
  const vragen = maakEl("div", "hm-vragen");

  const lid = maakVraag("Welk lidmaatschap?",
    TARIEVEN.lidmaatschappen.map((l) => ({ waarde: l.id, tekst: l.naam })), reken);
  const nieuw = maakVraag("Ben je een nieuw lid?", [
    { waarde: "nieuw", tekst: "Ja, ik schrijf me nu in" },
    { waarde: "bestaand", tekst: "Nee, ik ben al lid" }
  ], reken);
  const moment = maakVraag("Wanneer word je lid?", [
    { waarde: "start", tekst: "Voor 1 januari 2027" },
    { waarde: "januari", tekst: "Vanaf 1 januari 2027" },
    { waarde: "april", tekst: "Vanaf 1 april 2027" }
  ], reken);
  const regeling = maakVraag("Stadspas of Jeugdfonds Sport & Cultuur?", [
    { waarde: "nee", tekst: "Nee" },
    { waarde: "ja", tekst: "Ja" }
  ], reken);
  const termijn = maakVraag("Hoe wil je betalen?", [
    { waarde: "eens", tekst: "In één keer" },
    { waarde: "termijnen", tekst: "In maandelijkse termijnen" }
  ], reken);

  [lid, nieuw, moment, regeling, termijn].forEach((v) => vragen.append(v.veld));
  const uitkomst = maakEl("div", "hm-uitkomst");
  uitkomst.setAttribute("role", "status");
  vak.append(vragen, uitkomst);
  vak.append(maakVoetnoot("Dit is een hulpmiddel, geen factuur. Je ontvangt de rekening van contributiebedrijf NIKKI. Kloppen de bedragen niet met wat je krijgt? Mail dan de ledenadministratie."));
  zetBoven(vak, inhoudEl);

  function reken() {
    const keuze = TARIEVEN.lidmaatschappen.find((l) => l.id === lid.sel.value);
    uitkomst.textContent = "";

    const regels = [];
    let basis = keuze.bedrag;
    let totaalLabel = "Contributie voor het hele seizoen";

    if (moment.sel.value === "januari") {
      basis = keuze.bedrag / 2;
      totaalLabel = "Contributie met 50% korting";
      regels.push(["Contributie " + TARIEVEN.seizoen, euro(keuze.bedrag)]);
      regels.push(["Korting omdat je vanaf 1 januari instapt", "− " + euro(keuze.bedrag / 2)]);
    } else {
      regels.push(["Contributie " + TARIEVEN.seizoen, euro(keuze.bedrag)]);
    }

    let totaal = basis;
    if (nieuw.sel.value === "nieuw" && !keuze.geenLid) {
      regels.push(["Eenmalig inschrijfgeld", euro(TARIEVEN.inschrijfgeld)]);
      totaal += TARIEVEN.inschrijfgeld;
    }
    if (termijn.sel.value === "termijnen") {
      const service = Math.min(basis * TARIEVEN.servicekostenDeel, TARIEVEN.servicekostenMax);
      regels.push(["Servicekosten termijnbetaling (10%, max " + euro(TARIEVEN.servicekostenMax) + ")", euro(service)]);
      totaal += service;
    }

    const tabelSchuif = maakEl("div", "tabel-schuif");
    const tabel = maakEl("table", "pagina-tabel hm-tabel");
    regels.forEach(([k, v]) => {
      const tr = maakEl("tr");
      const th = maakEl("th", null, k);
      th.scope = "row";
      tr.append(th, maakEl("td", "hm-bedrag", v));
      tabel.append(tr);
    });
    const slot = maakEl("tr", "hm-totaalrij");
    const slotKop = maakEl("th", null, "Totaal");
    slotKop.scope = "row";
    slot.append(slotKop, maakEl("td", "hm-bedrag", euro(totaal)));
    tabel.append(slot);
    tabelSchuif.append(tabel);
    uitkomst.append(maakEl("h3", "hm-uitkomst-kop", totaalLabel), tabelSchuif);

    /* Wat betaal je nu, bij de inschrijving zelf? */
    if (nieuw.sel.value === "nieuw" && !keuze.geenLid) {
      let nu, rest;
      if (regeling.sel.value === "ja") {
        nu = TARIEVEN.inschrijfgeld;
        rest = "De contributie wordt vergoed via de Stadspas of het Jeugdfonds, tot maximaal € 350,-. Is je Stadspas geblokkeerd, verlopen of al gebruikt, dan krijg je alsnog een factuur van NIKKI.";
      } else if (keuze.id === "instuif") {
        nu = 50;
        rest = "Het restant van € 55,- volgt per factuur.";
      } else {
        nu = TARIEVEN.voorschot + TARIEVEN.inschrijfgeld;
        rest = "Voor het restant ontvang je een factuur van NIKKI.";
      }
      uitkomst.append(maakEl("p", "hm-accent", "Bij de inschrijving betaal je " + euro(nu) + ". " + rest));
    }

    if (moment.sel.value === "april") {
      uitkomst.append(maakEl("p", "hm-let", "Stap je in vanaf 1 april 2027? Dan wordt een deel van de contributie voor seizoen 2027-2028 gevraagd en kun je tot het einde van dit seizoen gratis meetrainen. Word je in april of mei alsnog in een team ingedeeld, dan betaal je de maanden dat je speelt en gaat dat van het inschrijfbedrag voor 2027-2028 af. Het bedrag hierboven klopt dan niet; neem contact op met de ledenadministratie."));
    }
    if (keuze.let) uitkomst.append(maakEl("p", "hm-let", keuze.let));
    if (keuze.geenLid) uitkomst.append(maakEl("p", "hm-let", "Een gift maakt je donateur, geen spelend lid. Er is geen inschrijfgeld."));
    if (regeling.sel.value === "ja" && !keuze.jeugd) {
      uitkomst.append(maakEl("p", "hm-let", "De Stadspasregeling voor sporten geldt voor kinderen onder de 18 jaar. Voor volwassenen gelden andere regelingen."));
    }
  }
  reken();
}

/* ============================================================
   2. UITSCHRIJVEN EN OVERSCHRIJVEN: wijzer
   ============================================================ */
function opzegWijzer(inhoudEl) {
  const vak = maakKader(
    "Wat geldt er voor mij?",
    "De regels hangen af van wat je wilt en wanneer je het doorgeeft. Beantwoord twee vragen, dan zie je alleen het deel dat op jou van toepassing is."
  );
  const vragen = maakEl("div", "hm-vragen");
  const wat = maakVraag("Wat wil je doen?", [
    { waarde: "opzeggen", tekst: "Mijn lidmaatschap opzeggen" },
    { waarde: "overschrijven", tekst: "Overschrijven naar een andere vereniging" }
  ], toon);
  const wanneer = maakVraag("Wanneer geef je het door?", [
    { waarde: "voor-mei", tekst: "Voor 15 mei" },
    { waarde: "mei-juni", tekst: "Tussen 15 mei en 15 juni" },
    { waarde: "na-juni", tekst: "Na 15 juni, maar voor het nieuwe seizoen begint" },
    { waarde: "seizoen", tekst: "Als het nieuwe seizoen al begonnen is" }
  ], toon);
  vragen.append(wat.veld, wanneer.veld);
  const uitkomst = maakEl("div", "hm-uitkomst");
  uitkomst.setAttribute("role", "status");
  vak.append(vragen, uitkomst);
  vak.append(maakVoetnoot("Dit hulpmiddel vat de regels samen. De volledige tekst staat hieronder en is leidend."));
  zetBoven(vak, inhoudEl);

  function toon() {
    uitkomst.textContent = "";
    const opzeggen = wat.sel.value === "opzeggen";
    const w = wanneer.sel.value;
    let kop, kosten, uitleg;

    if (opzeggen) {
      if (w === "voor-mei") {
        kop = "Geen kosten";
        kosten = null;
        uitleg = "Je zegt op tijd op. Vul het opzegformulier voor seizoen " + TARIEVEN.seizoen + " in op de site, voor " + DATA.opzeggenVoor + ".";
      } else if (w === "mei-juni") {
        kop = "Kosten: " + euro(DATA.kostenNaMei);
        kosten = DATA.kostenNaMei;
        uitleg = "Je hebt niet voor " + DATA.opzeggenVoor + " opgezegd, maar nog wel voor de uiterste overschrijvingsdatum van " + DATA.overschrijvenVoor + ".";
      } else if (w === "na-juni") {
        kop = "Kosten: " + euro(DATA.kostenNaJuni);
        kosten = DATA.kostenNaJuni;
        uitleg = "Je zegt op na de overschrijvingsperiode, maar voor het nieuwe seizoen begint.";
      } else {
        kop = "Je blijft lid voor dit seizoen";
        kosten = null;
        uitleg = "Is er niet opgezegd volgens de regels, dan blijft de speler lid van asv De Dijk en moet de volledige contributie voor het nieuwe seizoen worden betaald.";
      }
    } else {
      if (w === "voor-mei") {
        kop = "Geen kosten voor het opzeggen";
        kosten = null;
        uitleg = "Bij overschrijven moet je ook gewoon opzeggen. Doe je dat voor " + DATA.opzeggenVoor + ", dan zijn er geen kosten aan de opzegging verbonden.";
      } else if (w === "mei-juni") {
        kop = "Kosten: " + euro(DATA.kostenNaMei);
        kosten = DATA.kostenNaMei;
        uitleg = "De overschrijving wordt aangevraagd voor de uiterste datum van " + DATA.overschrijvenVoor + ". Na die datum kan er geen overschrijving meer plaatsvinden in de A-categorie, dus de hogere selectieteams.";
      } else if (w === "na-juni") {
        kop = "Kosten: " + euro(DATA.kostenNaJuni);
        kosten = DATA.kostenNaJuni;
        uitleg = "Na de uiterste datum kan overschrijving alleen nog voor de B-categorie, dus alle teams die geen hoger selectieteam zijn. Gebeurt dat voor de nieuwe competitie, dan zijn de kosten " + euro(DATA.kostenNaJuni) + ".";
      } else {
        kop = "Volledige contributie";
        kosten = null;
        uitleg = "Wordt de overschrijving pas bij aanvang van het nieuwe seizoen ingediend, dan moet de volledige contributie betaald worden.";
      }
    }

    uitkomst.append(maakEl("h3", "hm-uitkomst-kop", kop));
    uitkomst.append(maakEl("p", null, uitleg));
    if (kosten) uitkomst.append(maakEl("p", "hm-accent", "Te betalen: " + euro(kosten)));

    const altijd = maakEl("div", "hm-altijd");
    altijd.append(maakEl("h4", null, "Dit geldt altijd"));
    const ul = maakEl("ul");
    [
      "Opzeggen gaat met het opzegformulier op de site. Een appje of mailtje aan de trainer of de ledenadministratie telt niet.",
      "Openstaande contributie en boetes moeten betaald zijn.",
      "De kleding in bruikleen moet volledig, intact en schoon ingeleverd zijn bij de teambegeleider of de kledingcommissie.",
      "Elke speler heeft kleding in bruikleen, dus staat er standaard een financiële blokkade op het account in Sportlink. Die wordt pas opgeheven als alles in orde is."
    ].forEach((t) => ul.append(maakEl("li", null, t)));
    altijd.append(ul);
    uitkomst.append(altijd);
  }
  toon();
}

/* ============================================================
   3. GEDRAGSCODES: tabbladen per rol
   Werkt op elke pagina met kopjes van niveau 2: elk kopje
   wordt een tabblad. Voegt de club een kopje toe in Pages CMS,
   dan komt er vanzelf een tabblad bij.
   ============================================================ */
function maakTabbladen(inhoudEl, inleiding) {
  /* markdown.js maakt van ## een h3, van ### een h4. We nemen het
     hoogste niveau dat minstens twee keer voorkomt. */
  let niveau = null, koppen = [];
  for (const tag of ["H2", "H3", "H4"]) {
    const gevonden = [...inhoudEl.querySelectorAll(tag.toLowerCase())];
    if (gevonden.length >= 2) { niveau = tag; koppen = gevonden; break; }
  }
  if (!niveau) return;

  const secties = koppen.map((kop, i) => {
    const inhoud = [];
    let n = kop.nextSibling;
    while (n && !(n.nodeType === 1 && n.tagName === niveau)) {
      const volgende = n.nextSibling;
      inhoud.push(n);
      n = volgende;
    }
    return { titel: kop.textContent.trim(), kop, inhoud, i };
  });

  const balk = maakEl("div", "hm-tabs");
  balk.setAttribute("role", "tablist");
  const houder = maakEl("div", "hm-tabinhoud");

  if (inleiding) {
    const p = maakEl("p", "hm-inleiding hm-inleiding-los", inleiding);
    inhoudEl.parentNode.insertBefore(p, inhoudEl);
  }
  inhoudEl.parentNode.insertBefore(balk, inhoudEl);

  const panelen = secties.map((s) => {
    const paneel = maakEl("div", "hm-paneel");
    paneel.id = "hm-paneel-" + s.i;
    paneel.setAttribute("role", "tabpanel");
    paneel.hidden = true;
    s.kop.remove();
    s.inhoud.forEach((n) => paneel.append(n));
    houder.append(paneel);

    const knop = maakEl("button", "hm-tab", kortTitel(s.titel));
    knop.type = "button";
    knop.setAttribute("role", "tab");
    knop.setAttribute("aria-controls", paneel.id);
    knop.title = s.titel;
    knop.addEventListener("click", () => kies(s.i));
    balk.append(knop);
    return paneel;
  });

  inhoudEl.append(houder);

  function kies(n) {
    panelen.forEach((p, i) => { p.hidden = i !== n; });
    [...balk.children].forEach((k, i) => {
      k.classList.toggle("hm-tab-actief", i === n);
      k.setAttribute("aria-selected", i === n ? "true" : "false");
    });
  }
  kies(0);
}

/* "Gedragscode voor trainers/coaches en begeleiders" -> "Trainers en begeleiders"
   De volledige titel blijft als tooltip op de knop staan. */
function kortTitel(t) {
  let s = t.replace(/^Gedragscodes?\s+voor\s+/i, "");
  s = s.replace(/\/\S+/g, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  s = s.replace(/^./, (c) => c.toUpperCase());
  if (s.length <= 30) return s;
  const kort = s.slice(0, 30);
  const spatie = kort.lastIndexOf(" ");
  return (spatie > 12 ? kort.slice(0, spatie) : kort).trim() + "…";
}

/* ============================================================
   4. SPORTIVITEIT EN RESPECT: de sanctietabel doorzoekbaar
   ============================================================ */
function doorzoekbareTabel(inhoudEl, label) {
  const tabel = inhoudEl.querySelector(".pagina-tabel");
  if (!tabel) return;
  const rijen = [...tabel.querySelectorAll("tr")];
  if (rijen.length < 4) return;
  const kopRij = rijen[0];
  const dataRijen = rijen.slice(1);

  const vak = maakEl("div", "hm-tabelzoek");
  const id = "hm-tabelzoek-veld";
  const l = maakEl("label", null, label);
  l.htmlFor = id;
  const invoer = maakEl("input");
  invoer.type = "search";
  invoer.id = id;
  invoer.placeholder = "Bijvoorbeeld pesten, te laat of schorsing";
  invoer.autocomplete = "off";
  const telling = maakEl("p", "hm-tabeltelling");
  telling.setAttribute("role", "status");
  vak.append(l, invoer, telling);
  tabel.closest(".tabel-schuif").before(vak);

  invoer.addEventListener("input", () => {
    const t = invoer.value.trim().toLowerCase();
    let zichtbaar = 0;
    dataRijen.forEach((rij) => {
      const treffer = !t || rij.textContent.toLowerCase().includes(t);
      rij.hidden = !treffer;
      if (treffer) zichtbaar++;
    });
    kopRij.hidden = zichtbaar === 0;
    telling.textContent = !t
      ? ""
      : zichtbaar === 0
        ? "Niets gevonden. De volledige tabel staat er nog, maak het zoekveld leeg."
        : zichtbaar === 1 ? "1 regel gevonden." : zichtbaar + " regels gevonden.";
  });
}

/* ============================================================
   5. STADSPAS: komt mijn kind in aanmerking?
   ============================================================ */
function stadspasCheck(inhoudEl) {
  const vak = maakKader(
    "Kom ik in aanmerking?",
    "Drie vragen, en je weet of de Stadspas gebruikt kan worden en welk inschrijfformulier je nodig hebt."
  );
  const vragen = maakEl("div", "hm-vragen");
  const leeftijd = maakVraag("Is het lid jonger dan 18 jaar?", [
    { waarde: "ja", tekst: "Ja" },
    { waarde: "nee", tekst: "Nee, 18 jaar of ouder" }
  ], toon);
  const pas = maakVraag("Is er een geldige Stadspas?", [
    { waarde: "ja", tekst: "Ja" },
    { waarde: "nee", tekst: "Nee" },
    { waarde: "weet-niet", tekst: "Dat weet ik niet" }
  ], toon);
  const andere = maakVraag("Wordt de Stadspas al voor een andere sport gebruikt?", [
    { waarde: "nee", tekst: "Nee" },
    { waarde: "zwemles", tekst: "Alleen voor zwemles" },
    { waarde: "ja", tekst: "Ja, voor een andere sport of sportschool" }
  ], toon);
  vragen.append(leeftijd.veld, pas.veld, andere.veld);
  const uitkomst = maakEl("div", "hm-uitkomst");
  uitkomst.setAttribute("role", "status");
  vak.append(vragen, uitkomst);
  vak.append(maakVoetnoot("Twijfel je? De club heeft een financieel contactpersoon bij wie je vertrouwelijk terecht kunt. Zie de tekst hieronder."));
  zetBoven(vak, inhoudEl);

  function toon() {
    uitkomst.textContent = "";
    let kop, tekst, extra = [];

    if (leeftijd.sel.value === "nee") {
      kop = "De Stadspasregeling geldt hier niet";
      tekst = "Met de Stadspas kan een kind onder de 18 een jaar gratis sporten. Ben je 18 of ouder, dan geldt die regeling niet, maar er is wel meer mogelijk.";
      extra.push("Kijk bij de informatie van ING over voetbal voor iedereen, verderop op deze pagina.");
      extra.push("Neem contact op met de financieel contactpersoon van de club. Dat kan vertrouwelijk.");
    } else if (andere.sel.value === "ja") {
      kop = "Waarschijnlijk niet";
      tekst = "Een kind mag met de Stadspas één sport kiezen, naast zwemles, en mag gedurende het jaar niet overstappen naar een andere vereniging of sportschool.";
      extra.push("Wordt de pas al voor een andere sport gebruikt, dan kan hij dit jaar niet ook voor voetbal worden ingezet.");
      extra.push("Vraag het na bij de financieel contactpersoon van de club voordat je je inschrijft.");
    } else if (pas.sel.value === "nee") {
      kop = "Geen Stadspas, maar er is meer mogelijk";
      tekst = "Zonder Stadspas betaal je de gewone contributie. Er zijn wel andere regelingen.";
      extra.push("Het Jeugdfonds Sport & Cultuur kan de contributie betalen.");
      extra.push("De gemeente Amsterdam heeft meerdere regelingen voor kinderen tot 18 jaar; die staan hieronder op een rij.");
    } else if (pas.sel.value === "weet-niet") {
      kop = "Zoek dit eerst uit";
      tekst = "Of de pas geldig is, maakt veel uit voor wat je betaalt.";
      extra.push("Kijk op de achterkant van de pas: daar staat het nummer van 19 cijfers.");
      extra.push("Is de pas geblokkeerd, verlopen of al verbruikt, dan krijg je alsnog een factuur van NIKKI.");
    } else {
      kop = "Ja, dit kan";
      tekst = "Je kind kan met de Stadspas een jaar gratis voetballen bij asv De Dijk.";
      extra.push("Kies bij het inschrijven het speciale formulier voor leden met een Stadspas of Jeugdfonds.");
      extra.push("Vul het Stadspasnummer van 19 cijfers in; dat staat op de achterkant van de pas.");
      extra.push("Upload een foto van de achterkant van de pas.");
      extra.push("Je betaalt bij de inschrijving alleen " + euro(TARIEVEN.inschrijfgeld) + " inschrijfgeld. Dat wordt niet vergoed door het Jeugdfonds of de Stadspas.");
    }

    uitkomst.append(maakEl("h3", "hm-uitkomst-kop", kop));
    uitkomst.append(maakEl("p", null, tekst));
    if (extra.length) {
      const ul = maakEl("ul", "hm-lijst");
      extra.forEach((t) => ul.append(maakEl("li", null, t)));
      uitkomst.append(ul);
    }
  }
  toon();
}

/* ============================================================
   Welke pagina krijgt welk hulpmiddel
   ============================================================ */
const HULPMIDDELEN = {
  "leden/contributie": contributieRekenhulp,
  "leden/uitschrijven-overschrijven": opzegWijzer,
  "leden/stadspas": stadspasCheck,
  "overig/gedragscodes": (inhoudEl) => maakTabbladen(inhoudEl,
    "Er zijn vier gedragscodes, voor vier verschillende rollen. Kies hieronder welke op jou van toepassing is."),
  "clubinfo/sportiviteit-en-respect": (inhoudEl) => doorzoekbareTabel(inhoudEl,
    "Zoek in de richtlijn voor het sanctiebeleid")
};

const alGedaan = new WeakSet();

function zetHulpmiddelNeer(slug, inhoudEl) {
  if (!inhoudEl || alGedaan.has(inhoudEl)) return;
  const maak = HULPMIDDELEN[slug];
  if (!maak) return;
  alGedaan.add(inhoudEl);
  try {
    maak(inhoudEl);
  } catch (fout) {
    // Gaat er iets mis in een hulpmiddel, dan blijft de tekst gewoon staan.
    console.error("Hulpmiddel mislukt voor " + slug, fout);
  }
}

/* pagina.js meldt op twee manieren dat de tekst klaar is. Welke van de
   twee bestanden het eerst wordt ingeladen, verschilt per bezoek, dus
   luisteren we naar allebei. */
document.addEventListener("pagina-geladen", (e) => {
  zetHulpmiddelNeer(e.detail.slug, e.detail.element);
});
if (window.paginaKlaar) {
  zetHulpmiddelNeer(window.paginaKlaar.slug, window.paginaKlaar.element);
}
window.naPaginaGeladen = zetHulpmiddelNeer;
