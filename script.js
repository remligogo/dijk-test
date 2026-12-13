/* ============================================================
   SCRIPT voor de voorbeeldsite van ASV De Dijk
   Doet drie dingen:
   1. Opent en sluit het menu op de telefoon.
   2. Zet nieuwskaarten en sponsors op de pagina.
   3. Laadt wedstrijden uit data/wedstrijden.json.
   ============================================================ */

/* ---------- 1. Menu op de telefoon ---------- */
const menuKnop = document.getElementById('menu-knop');
const menu = document.getElementById('menu');
const mobile = matchMedia('(width < 900px)');
const dropdowns = [...menu.querySelectorAll('.nav-dropdown')];
let active = null, timer = null, suppressFocus = false;
const trigger = d => d.querySelector('.nav-trigger');
const panel = d => d.querySelector('.nav-sub');
function cancelClose(){clearTimeout(timer);}
function closeDropdown(){cancelClose();if(active){trigger(active).setAttribute('aria-expanded','false');panel(active).hidden=true;active=null;}}
function openDropdown(d){cancelClose();if(active===d)return;closeDropdown();active=d;trigger(d).setAttribute('aria-expanded','true');panel(d).hidden=false;planRaster();}
function delayedClose(d){cancelClose();timer=setTimeout(()=>{if(active===d&&!d.matches(':hover')&&!d.contains(document.activeElement))closeDropdown();},180);}
function closeMenu(){closeDropdown();menu.classList.remove('open');menuKnop.setAttribute('aria-expanded','false');menuKnop.setAttribute('aria-label','Menu openen');}
function restore(d){closeDropdown();suppressFocus=true;trigger(d).focus();suppressFocus=false;}
menuKnop.addEventListener('click',()=>{if(menu.classList.contains('open'))closeMenu();else{menu.classList.add('open');menuKnop.setAttribute('aria-expanded','true');menuKnop.setAttribute('aria-label','Menu sluiten');menu.querySelector('.nav-trigger').focus();}});
dropdowns.forEach(d=>{
 const btn=trigger(d);
 d.addEventListener('pointerenter',e=>{if(!mobile.matches&&e.pointerType!=='touch')openDropdown(d);});
 d.addEventListener('pointerleave',()=>{if(!mobile.matches)delayedClose(d);});
 d.addEventListener('focusin',()=>{if(!mobile.matches&&!suppressFocus)openDropdown(d);});
 d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget)&&active===d)closeDropdown();});
 btn.addEventListener('click',()=>{if(mobile.matches&&active===d)closeDropdown();else openDropdown(d);});
 d.addEventListener('keydown',e=>{
  const links=[...panel(d).querySelectorAll('a')], idx=links.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openDropdown(d);const next=idx<0?(e.key==='ArrowDown'?0:links.length-1):(idx+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;links[next].focus();}
  if(!mobile.matches&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const controls=[...menu.querySelectorAll('.nav-trigger,.kop-knop')];const pos=controls.indexOf(btn);controls[(pos+(e.key==='ArrowRight'?1:-1)+controls.length)%controls.length].focus();}
 });
});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(a.hash&&a.pathname===location.pathname){const target=document.querySelector(a.hash);if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}closeMenu();}));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.kop'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(active){e.preventDefault();restore(active);}else if(menu.classList.contains('open')){closeMenu();menuKnop.focus();}}});
mobile.addEventListener('change',closeMenu);

/* ---------- 2. Nieuws en sponsors ---------- */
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

fetch("data/nieuws.json", { cache: "no-cache" })
  .then((antwoord) => {
    if (!antwoord.ok) throw new Error("Bestand niet gevonden");
    return antwoord.json();
  })
  .then(toonNieuws)
  .catch(() => toonNieuws(reserveNieuws));

const sponsorLijst = document.getElementById("sponsor-onder");
sponsors.forEach((naam) => {
  const vak = document.createElement("div");
  vak.className = "sponsor";
  vak.textContent = naam;
  sponsorLijst.appendChild(vak);
});

/* ---------- 3. Wedstrijden ---------- */
const melding = document.getElementById("data-melding");
melding.textContent = "Voorbeeldgegevens: momentopname van asvdedijk.nl op 13 december 2026. De agenda is verzonnen.";

fetch("data/wedstrijden.json", { cache: "no-cache" })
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

  const agenda = document.getElementById("agenda-lijst");
  agenda.textContent = "";
  data.agenda.forEach((a) => {
    const li = document.createElement("li");
    const tijd = document.createElement("span");
    tijd.className = "tijd";
    tijd.textContent = a.tijd;
    const tekst = document.createElement("span");
    const titel = document.createElement("strong");
    titel.textContent = a.titel;
    tekst.append(titel, document.createElement("br"), document.createTextNode(a.tekst));
    li.append(tijd, tekst);
    agenda.appendChild(li);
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
  ],
  agenda: [
    { tijd: "16:00", titel: "Training", tekst: "Balcontrole, passeren en positiespel." },
    { tijd: "14:00", titel: "Evaluatie", tekst: "Opbouwen van achteruit en drukmomenten." }
  ]
};
/* Rasterfase: alle gekleurde vlakken delen dezelfde documentcoördinaten. */
let rasterFrame=0;
function planRaster(){if(!rasterFrame)rasterFrame=requestAnimationFrame(lijnRasterUit);}
function lijnRasterUit(){
 rasterFrame=0;
 const origin=document.body.getBoundingClientRect();
 const elementen=[document.body,...document.body.querySelectorAll('*')];
 const vlakken=elementen.filter(el=>getComputedStyle(el).backgroundImage.includes('grid-'));
 vlakken.push(document.querySelector('.kop-binnen'));
 for(const el of new Set(vlakken)){
  if(!el)continue;
  const r=el.getBoundingClientRect(), c=getComputedStyle(el);
  const x=r.left-origin.left+parseFloat(c.borderLeftWidth||0);
  const y=r.top-origin.top+parseFloat(c.borderTopWidth||0);
  el.style.setProperty('--grid-x',`${-x}px`);
  el.style.setProperty('--grid-y',`${-y}px`);
  if(c.backgroundImage.includes('grid-'))el.classList.add('grid-doorlopend');
 }
}
window.addEventListener('resize',planRaster);
window.addEventListener('scroll',planRaster,{passive:true});
window.addEventListener('load',planRaster);
new ResizeObserver(planRaster).observe(document.body);
new MutationObserver(planRaster).observe(document.querySelector('main'),{childList:true,subtree:true});
if(document.fonts)document.fonts.ready.then(planRaster);
planRaster();
