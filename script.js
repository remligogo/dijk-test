/* ============================================================
   SCRIPT voor de voorbeeldsite van ASV De Dijk
   Doet drie dingen:
   1. Zet nieuwskaarten en sponsors op de pagina.
   2. Laadt wedstrijden uit data/wedstrijden.json.
   3. Vult het blok Kalender met de eerstvolgende items uit de jaaragenda.
   Het menu, de kop en de voet staan in kop.js.
   ============================================================ */

/* ---------- 1. Nieuws en sponsors ---------- */
/* Het nieuws staat in data/nieuws.json. Vrijwilligers passen dat bestand aan
   via het beheerscherm (Pages CMS). Je hoeft dit script daarvoor niet te wijzigen. */

const sponsors = ["Sponsor 1", "Sponsor 2", "Sponsor 3", "Sponsor 4", "Sponsor 5"];

const nieuwsLijst = document.getElementById("nieuws-lijst");
const AANTAL_NIEUWS_OP_HOME = 6;

/* Reserve voor als het bestand niet kan laden (bijvoorbeeld bij dubbelklikken op index.html) */
const reserveNieuws = [
  { datum: "2026-12-12", label: "Nieuws", titel: "Winterstop en kerstagenda (voorbeeld)", tekst: "Alle data rond de winterstop op een rij.", afbeelding: "" },
  { datum: "2026-12-08", label: "Actie", titel: "Clubactiviteit (voorbeeld)", tekst: "Ruimte voor een bericht over een clubactiviteit.", afbeelding: "" }
];

function formatteerDatum(tekst) {
  const d = new Date(tekst);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}

function maakNieuwsKaart(n) {
  /* We gebruiken textContent in plaats van innerHTML, zodat een bericht nooit code kan bevatten. */
  /* Alleen een kaart met uitgebreide tekst is een link naar nieuws.html */
  const metLink = Boolean(n.uitgebreid && n.slug);
  const kaart = document.createElement(metLink ? "a" : "div");
  kaart.className = metLink ? "kaart" : "kaart kaart-zonder-link";
  if (metLink) kaart.href = "nieuws.html?n=" + encodeURIComponent(n.slug);

  const beeld = document.createElement("div");
  beeld.className = "kaart-beeld";
  if (n.afbeelding) {
    const pad = String(n.afbeelding).replace(/^\/+/, ""); /* werkt met en zonder schuine streep voorop */
    beeld.classList.add("heeft-foto");
    beeld.style.backgroundImage = `url("${encodeURI(pad)}")`;
    beeld.style.backgroundSize = "cover";
    beeld.style.backgroundPosition = "center";
    beeld.setAttribute("role", "img");
    beeld.setAttribute("aria-label", n.titel || "Foto bij het bericht");
  }

  const tekstblok = document.createElement("div");
  tekstblok.className = "kaart-tekst";

  const label = document.createElement("span");
  label.className = "label";
  const datum = formatteerDatum(n.datum);
  label.textContent = datum ? `${n.label || "Nieuws"} · ${datum}` : (n.label || "Nieuws");

  const titel = document.createElement("h3");
  titel.textContent = n.titel || "";

  const tekst = document.createElement("p");
  tekst.textContent = n.tekst || "";

  tekstblok.append(label, titel, tekst);
  kaart.append(beeld, tekstblok);
  return kaart;
}

function toonNieuws(lijst) {
  const gesorteerd = [...lijst].sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
  nieuwsLijst.innerHTML = "";
  gesorteerd.slice(0, AANTAL_NIEUWS_OP_HOME).forEach((n) => nieuwsLijst.appendChild(maakNieuwsKaart(n)));
}

if (nieuwsLijst) fetch("data/nieuws.json", { cache: "no-cache" })
  .then((antwoord) => {
    if (!antwoord.ok) throw new Error("Bestand niet gevonden");
    return antwoord.json();
  })
  .then(toonNieuws)
  .catch(() => toonNieuws(reserveNieuws));

const sponsorLijst = document.getElementById("sponsor-onder");
if (sponsorLijst) {
  sponsors.forEach((naam) => {
    const vak = document.createElement("div");
    vak.className = "sponsor";
    vak.textContent = naam;
    sponsorLijst.appendChild(vak);
  });
}

/* ---------- 2. Wedstrijden ---------- */
const melding = document.getElementById("data-melding");
if (melding) melding.textContent = "Voorbeeldgegevens: momentopname van asvdedijk.nl op 13 december 2026. De agenda is verzonnen.";

if (document.getElementById("volgende-wedstrijd")) fetch("data/wedstrijden.json", { cache: "no-cache" })
  .then((antwoord) => {
    if (!antwoord.ok) throw new Error("Bestand niet gevonden");
    return antwoord.json();
  })
  .then(toonWedstrijden)
  .catch(() => {
    /* Als je het bestand dubbelklikt, blokkeert de browser het laden van losse bestanden.
       Start dan een klein lokaal servertje (zie README) of gebruik de reserve hieronder. */
    toonWedstrijden(reserveData);
    melding.textContent = "Let op: voorbeeldgegevens uit de reserve. Zie de README om het echte bestand te laden.";
  });

/* Logo van een team: eerst het opgegeven logo, anders het De Dijk-logo, anders een rondje met initialen */
function maakTeamLogo(naam, logo) {
  const bestand = logo || (/^de dijk\b/i.test(naam) ? "assets/logos/de-dijk.svg" : "");
  const wrap = document.createElement("span");
  wrap.className = "team-logo";
  const initialen = () => {
    wrap.textContent = naam.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
    wrap.classList.add("team-logo-initialen");
  };
  if (bestand) {
    const img = document.createElement("img");
    img.src = bestand;
    img.alt = "";
    img.addEventListener("error", () => { img.remove(); initialen(); });
    wrap.appendChild(img);
  } else {
    initialen();
  }
  return wrap;
}

function maakTeam(naam, logo, klasse) {
  const el = document.createElement("div");
  el.className = klasse;
  const tekst = document.createElement("span");
  tekst.className = "team-naam";
  tekst.textContent = naam;
  el.append(maakTeamLogo(naam, logo), tekst);
  return el;
}

function toonWedstrijden(data) {
  const v = data.volgende;
  const blok = document.getElementById("volgende-wedstrijd");
  blok.textContent = "";
  const midden = document.createElement("div");
  midden.className = "midden-blok";
  const datum = document.createElement("strong");
  datum.textContent = v.datum;
  midden.append(datum, document.createTextNode(v.tijd + " uur"), document.createElement("br"), document.createTextNode(v.locatie));
  blok.append(maakTeam(v.thuis, v.thuis_logo, "ploeg"), midden, maakTeam(v.uit, v.uit_logo, "ploeg"));

  const lijst = document.getElementById("uitslagen-lijst");
  lijst.textContent = "";
  data.uitslagen.forEach((u) => {
    const rij = document.createElement("div");
    rij.className = "uitslag";
    const stand = document.createElement("span");
    stand.className = "stand";
    stand.textContent = u.stand;
    rij.append(maakTeam(u.thuis, u.thuis_logo, "thuis"), stand, maakTeam(u.uit, u.uit_logo, "uit"));
    lijst.appendChild(rij);
  });

}

/* Reserve voor als het JSON-bestand niet kan laden */
const reserveData = {
  volgende: { thuis: "De Dijk O13-3", uit: "AFC Voorbeeld O13-6", datum: "19-12-2026", tijd: "10:00", locatie: "Sportpark Voorbeeld" },
  uitslagen: [
    { thuis: "De Dijk O14-2", uit: "Kadoelen MO15-2", stand: "2-13" },
    { thuis: "De Dijk O17-1", uit: "Breukelen O17-3", stand: "6-2" },
    { thuis: "De Dijk 1", uit: "FC Medemblik 1", stand: "0-5" },
    { thuis: "Purmersteijn O14-3", uit: "De Dijk O14-1", stand: "2-1" }
  ]
};

/* ---------- 3. Kalender: de eerstvolgende items uit de jaaragenda ----------
   Eén bestand voedt zowel dit blok als de pagina jaaragenda.html.
   Pas je data/jaaragenda.json aan, dan verandert allebei mee. */
const MAANDEN = ["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const AANTAL_AGENDA = 3;

function korteDatum(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.getDate() + " " + MAANDEN[d.getMonth()].slice(0, 3);
}

/* De eerstvolgende items vanaf vandaag; is het seizoen voorbij, dan de laatste items. */
function kiesKomend(items, aantal) {
  const vandaag = new Date().toISOString().slice(0, 10);
  const gesorteerd = [...items].sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
  const komend = gesorteerd.filter((i) => String(i.datum) >= vandaag);
  return (komend.length ? komend : gesorteerd.slice(-aantal)).slice(0, aantal);
}

function agendaRegel(item) {
  const li = document.createElement("li");
  const tijd = document.createElement("span");
  tijd.className = "tijd";
  tijd.textContent = korteDatum(item.datum);
  const tekst = document.createElement("span");
  const titel = document.createElement("strong");
  titel.textContent = item.bijzonderheden || item.wedstrijddag || item.training;
  const onder = "Week " + item.week + " · training: " + item.training + " · " + item.wedstrijddag;
  tekst.append(titel, document.createElement("br"), document.createTextNode(onder));
  li.append(tijd, tekst);
  return li;
}

const agendaLijst = document.getElementById("agenda-lijst");
if (agendaLijst) {
  fetch("data/jaaragenda.json", { cache: "no-cache" })
    .then((a) => { if (!a.ok) throw new Error(); return a.json(); })
    .then((doc) => {
      const items = Array.isArray(doc) ? doc : (doc.items || []);
      agendaLijst.textContent = "";
      kiesKomend(items, AANTAL_AGENDA).forEach((i) => agendaLijst.appendChild(agendaRegel(i)));
    })
    .catch(() => {
      agendaLijst.textContent = "";
      const li = document.createElement("li");
      li.textContent = "De jaaragenda kon niet worden geladen.";
      agendaLijst.appendChild(li);
    });
}

/* ---------- 4. Sponsors: doorlopende carrousel ----------
   De lijst wordt verdubbeld zodat hij naadloos kan rondlopen. */
function maakCarrousel(vak) {
  const origineel = [...vak.children];
  if (!origineel.length) return;
  const spoor = document.createElement("div");
  spoor.className = "sponsor-spoor";
  origineel.forEach((el) => spoor.appendChild(el));
  const kopie = spoor.cloneNode(true);
  kopie.setAttribute("aria-hidden", "true");
  vak.classList.add("sponsors-carrousel");
  vak.append(spoor, kopie);
}
if (sponsorLijst) maakCarrousel(sponsorLijst);
