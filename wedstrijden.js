/* Vult de pagina's Programma en Uitslagen uit data/wedstrijden.json.
   Welke van de twee het is, staat in het attribuut data-soort op <body>:
   "programma" of "uitslagen". Hetzelfde bestand voedt ook de blokken
   op de homepage, dus alles blijft vanzelf gelijk. */

const SOORT = document.body.dataset.soort;
const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
const MAAND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

function langeDatum(iso) {
  if (!iso) return "Datum nog niet bekend";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  const dag = DAGEN[d.getDay()];
  return dag.charAt(0).toUpperCase() + dag.slice(1) + " " + d.getDate() + " " + MAAND[d.getMonth()];
}

/* Logo van een team: het clublogo voor De Dijk, anders een rondje met initialen. */
function teamLogo(naam) {
  const wrap = document.createElement("span");
  wrap.className = "team-logo";
  if (/^de dijk\b/i.test(naam)) {
    const img = document.createElement("img");
    img.src = "assets/logos/de-dijk.svg";
    img.alt = "";
    img.addEventListener("error", () => { img.remove(); initialen(wrap, naam); });
    wrap.appendChild(img);
  } else {
    initialen(wrap, naam);
  }
  return wrap;
}
function initialen(wrap, naam) {
  wrap.textContent = naam.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
  wrap.classList.add("team-logo-initialen");
}

function teamCel(naam, uitlijning) {
  const td = document.createElement("td");
  td.className = "wed-team wed-team-" + uitlijning;
  const tekst = document.createElement("span");
  tekst.textContent = naam;
  if (uitlijning === "rechts") td.append(tekst, teamLogo(naam));
  else td.append(teamLogo(naam), tekst);
  if (/^de dijk\b/i.test(naam)) td.classList.add("wed-eigen");
  return td;
}

function middenCel(wedstrijd) {
  const td = document.createElement("td");
  td.className = "wed-midden";
  if (SOORT === "uitslagen") {
    const stand = document.createElement("span");
    stand.className = "wed-stand";
    stand.textContent = wedstrijd.stand && wedstrijd.stand !== "-" ? wedstrijd.stand : "–";
    td.append(stand);
    if (wedstrijd.stand === "Afgelast") { stand.textContent = "Afgelast"; stand.classList.add("wed-afgelast"); }
  } else {
    const tijd = document.createElement("span");
    tijd.className = "wed-tijd";
    tijd.textContent = wedstrijd.tijd || "";
    td.append(tijd);
  }
  const soort = document.createElement("span");
  soort.className = "wed-soort";
  soort.textContent = wedstrijd.soort || "";
  td.append(document.createElement("br"), soort);
  return td;
}

function bouwGroep(datum, wedstrijden, doel) {
  const kop = document.createElement("h2");
  kop.className = "wed-datum";
  kop.textContent = langeDatum(datum);
  const schuif = document.createElement("div");
  schuif.className = "tabel-schuif";
  const tabel = document.createElement("table");
  tabel.className = "pagina-tabel wed-tabel";
  wedstrijden.forEach((w) => {
    const tr = document.createElement("tr");
    tr.append(teamCel(w.thuis, "rechts"), middenCel(w), teamCel(w.uit, "links"));
    tabel.append(tr);
  });
  schuif.append(tabel);
  doel.append(kop, schuif);
}

const doel = document.getElementById("wedstrijden-lijst");

fetch("data/wedstrijden.json", { cache: "no-cache" })
  .then((a) => { if (!a.ok) throw new Error(); return a.json(); })
  .then((doc) => {
    const lijst = (doc[SOORT] || []).slice();
    doel.textContent = "";
    if (!lijst.length) { doel.textContent = "Er zijn op dit moment geen wedstrijden."; return; }
    lijst.sort((a, b) => SOORT === "uitslagen"
      ? String(b.datum).localeCompare(String(a.datum))
      : String(a.datum).localeCompare(String(b.datum)));
    let huidige = null, groep = [];
    lijst.forEach((w) => {
      if (w.datum !== huidige) {
        if (groep.length) bouwGroep(huidige, groep, doel);
        huidige = w.datum; groep = [];
      }
      groep.push(w);
    });
    if (groep.length) bouwGroep(huidige, groep, doel);
    const melding = document.getElementById("data-melding");
    if (melding && doc._uitleg) melding.textContent = doc._uitleg;
  })
  .catch(() => { doel.textContent = "De wedstrijdgegevens konden niet worden geladen."; });
