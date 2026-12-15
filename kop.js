/* ============================================================
   KOP EN VOET van de site van ASV De Dijk
   --------------------------------------------------------
   Dit bestand bevat HET MENU van de hele site, op één plek.
   Elke pagina (index.html, pagina.html, nieuws.html,
   lid-worden.html, jaaragenda.html) laadt dit bestand en
   krijgt daardoor automatisch dezelfde kop en voet.

   Wil je het menu aanpassen? Pas dan alleen de lijst MENU
   hieronder aan. Je hoeft geen enkele HTML-pagina te openen.

   Een link die begint met "#" verwijst naar een blok op de
   homepage. Die wordt op een subpagina automatisch
   "index.html#...".
   ============================================================ */

const MENU = [
  {
    titel: "Wedstrijden",
    items: [
      { tekst: "Programma", link: "programma.html" },
      { tekst: "Afgelastingen", link: "pagina.html?p=wedstrijden/afgelastingen" },
      { tekst: "Uitslagen", link: "uitslagen.html" },
      { tekst: "Trainingsschema 2026/2027", link: "pagina.html?p=wedstrijden/trainingsschema" },
      { tekst: "Toernooiagenda", link: "pagina.html?p=wedstrijden/toernooiagenda" },
      { tekst: "Voetbalkampen", link: "pagina.html?p=wedstrijden/voetbalkampen" },
      { tekst: "Jaar Agenda", link: "jaaragenda.html" }
    ]
  },
  {
    titel: "Leden",
    items: [
      { tekst: "Proeftraining aanvragen", link: "proeftraining.html" },
      { tekst: "Lid worden!", link: "lid-worden.html" },
      { tekst: "Contributie", link: "pagina.html?p=leden/contributie" },
      { tekst: "Stadspas", link: "pagina.html?p=leden/stadspas" },
      { tekst: "Uitschrijven/overschrijven", link: "pagina.html?p=leden/uitschrijven-overschrijven" }
    ]
  },
  {
    titel: "Meiden",
    items: [
      { tekst: "Kom kennismaken", link: "pagina.html?p=meiden/kom-kennismaken" },
      { tekst: "Meidenteams (jeugd)", link: "pagina.html?p=meiden/meidenteams-jeugd" },
      { tekst: "Vrouwen 30+", link: "pagina.html?p=meiden/vrouwen-30plus" },
      { tekst: "Meidenhub", link: "pagina.html?p=meiden/meidenhub" },
      { tekst: "Meiden van 't IJ toernooi", link: "pagina.html?p=meiden/meiden-van-het-ij-toernooi" }
    ]
  },
  { knop: true, tekst: "Lid worden", link: "lid-worden.html" },
  {
    titel: "Clubinfo",
    items: [
      { tekst: "Historie", link: "pagina.html?p=clubinfo/historie" },
      { tekst: "Missie en Visie", link: "pagina.html?p=clubinfo/missie-en-visie" },
      { tekst: "Opleidingsvisie", link: "pagina.html?p=clubinfo/opleidingsvisie" },
      { tekst: "Sportiviteit en Respect", link: "pagina.html?p=clubinfo/sportiviteit-en-respect" },
      { tekst: "Sponsors", link: "pagina.html?p=clubinfo/sponsors" },
      { tekst: "Het Dijkgilde", link: "pagina.html?p=clubinfo/het-dijkgilde" }
    ]
  },
  {
    titel: "Overig",
    items: [
      { tekst: "Inschrijven voor de nieuwsbrief", link: "pagina.html?p=overig/inschrijven-nieuwsbrief" },
      { tekst: "Formulieren", link: "pagina.html?p=overig/formulieren" },
      { tekst: "Veldindeling", link: "pagina.html?p=overig/veldindeling" },
      { tekst: "Protocol scouts", link: "https://www.asvdedijk.nl/965/protocol-scouts/" },
      { tekst: "Documenten", link: "pagina.html?p=overig/documenten" },
      { tekst: "Gedragscodes", link: "pagina.html?p=overig/gedragscodes" }
    ]
  }
];

/* Is dit de homepage? Dan blijven de #-links staan. */
const OP_HOME = /(^|\/)(index\.html)?$/.test(location.pathname);
function maakLink(link) {
  if (link.startsWith("#") && !OP_HOME) return "index.html" + link;
  return link;
}


/* Balk bovenaan: dit is een ontwerpvoorbeeld, niet de echte clubsite.
   Weghalen zodra de site officieel wordt: haal deze functie en de aanroep
   onderaan dit bestand weg, plus het blok .proefbalk in style.css. */
function bouwProefbalk() {
  if (document.querySelector(".proefbalk")) return;
  const balk = document.createElement("p");
  balk.className = "proefbalk";
  balk.setAttribute("role", "note");
  const sterk = document.createElement("strong");
  sterk.textContent = "Niet-officieel ontwerpvoorbeeld.";
  balk.append(sterk, document.createTextNode(" Dit is niet de website van asv De Dijk."));
  document.body.prepend(balk);
}

function bouwKop(doel) {
  const header = document.createElement("header");
  header.className = "kop";
  header.id = "kop";
  const binnen = document.createElement("div");
  binnen.className = "kop-binnen";

  const nav = document.createElement("nav");
  nav.className = "menu";
  nav.id = "menu";
  nav.setAttribute("aria-label", "Hoofdmenu");
  const lijst = document.createElement("ul");
  lijst.className = "nav-list";

  MENU.forEach((groep, i) => {
    const li = document.createElement("li");
    if (groep.knop) {
      li.className = "nav-action";
      const a = document.createElement("a");
      a.className = "knop knop-rood kop-knop";
      a.href = maakLink(groep.link);
      a.textContent = groep.tekst;
      li.append(a);
      lijst.append(li);
      return;
    }
    li.className = "nav-dropdown";
    const knop = document.createElement("button");
    knop.className = "nav-trigger";
    knop.type = "button";
    knop.setAttribute("aria-controls", "nav-sub-" + i);
    knop.setAttribute("aria-expanded", "false");
    knop.append(groep.titel);
    const pijl = document.createElement("span");
    pijl.className = "nav-arrow";
    pijl.setAttribute("aria-hidden", "true");
    knop.append(pijl);

    const sub = document.createElement("div");
    sub.className = "nav-sub";
    sub.id = "nav-sub-" + i;
    sub.hidden = true;
    const groepvak = document.createElement("div");
    groepvak.className = "nav-group";
    const subLijst = document.createElement("ul");
    groep.items.forEach((item) => {
      const subLi = document.createElement("li");
      const a = document.createElement("a");
      a.href = maakLink(item.link);
      a.textContent = item.tekst;
      subLi.append(a);
      subLijst.append(subLi);
    });
    groepvak.append(subLijst);
    sub.append(groepvak);
    li.append(knop, sub);
    lijst.append(li);
  });

  nav.append(lijst);

  const logo = document.createElement("a");
  logo.className = "logo";
  logo.href = "index.html";
  logo.setAttribute("aria-label", "ASV De Dijk homepage");
  const img = document.createElement("img");
  img.className = "clublogo";
  img.src = "assets/clublogo.png";
  img.alt = "ASV De Dijk 1921";
  logo.append(img);

  const menuKnop = document.createElement("button");
  menuKnop.className = "menu-knop";
  menuKnop.id = "menu-knop";
  menuKnop.setAttribute("aria-controls", "menu");
  menuKnop.setAttribute("aria-label", "Menu openen");
  menuKnop.setAttribute("aria-expanded", "false");
  menuKnop.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));

  binnen.append(nav, logo, menuKnop);
  header.append(binnen);
  doel.replaceWith(header);
}

function bouwVoet(doel) {
  const voet = document.createElement("footer");
  voet.className = "voet";
  voet.id = "contact";
  const rij = document.createElement("div");
  rij.className = "binnen voet-rij";

  const kolommen = [
    { kop: "ASV De Dijk", regels: [["Schellingwouderdijk 220", ""], ["1023 NL Amsterdam", ""]] },
    { kop: "Snelle links", regels: [["Nieuws", "#nieuws"], ["Programma", "programma.html"], ["Uitslagen", "uitslagen.html"], ["Lid worden", "lid-worden.html"], ["Jaaragenda", "jaaragenda.html"]] },
    { kop: "Informatie", regels: [["Contributie", "pagina.html?p=leden/contributie"], ["Gedragscodes", "pagina.html?p=overig/gedragscodes"], ["Sportiviteit en Respect", "pagina.html?p=clubinfo/sportiviteit-en-respect"]] }
  ];
  kolommen.forEach((kol) => {
    const vak = document.createElement("div");
    const sterk = document.createElement("strong");
    sterk.textContent = kol.kop;
    const p = document.createElement("p");
    kol.regels.forEach(([tekst, link], n) => {
      if (n) p.append(document.createElement("br"));
      if (link) {
        const a = document.createElement("a");
        a.href = maakLink(link);
        a.textContent = tekst;
        p.append(a);
      } else {
        p.append(tekst);
      }
    });
    vak.append(sterk, p);
    rij.append(vak);
  });

  const onder = document.createElement("p");
  onder.className = "voet-onder";
  onder.textContent = "ASV De Dijk · Ontwerpconcept — voorbeeldgegevens";
  voet.append(rij, onder);
  doel.replaceWith(voet);
}

/* ---------- Het menu bedienen (muis, toetsenbord en telefoon) ---------- */
function startMenu() {
  const menuKnop = document.getElementById("menu-knop");
  const menu = document.getElementById("menu");
  if (!menuKnop || !menu) return;
  const mobile = matchMedia("(width < 900px)");
  const dropdowns = [...menu.querySelectorAll(".nav-dropdown")];
  let active = null, timer = null, suppressFocus = false;
  const trigger = (d) => d.querySelector(".nav-trigger");
  const panel = (d) => d.querySelector(".nav-sub");
  const cancelClose = () => clearTimeout(timer);
  function closeDropdown() { cancelClose(); if (active) { trigger(active).setAttribute("aria-expanded", "false"); panel(active).hidden = true; active = null; } }
  function openDropdown(d) { cancelClose(); if (active === d) return; closeDropdown(); active = d; trigger(d).setAttribute("aria-expanded", "true"); panel(d).hidden = false; if (window.planRaster) planRaster(); }
  function delayedClose(d) { cancelClose(); timer = setTimeout(() => { if (active === d && !d.matches(":hover") && !d.contains(document.activeElement)) closeDropdown(); }, 180); }
  function closeMenu() { closeDropdown(); menu.classList.remove("open"); menuKnop.setAttribute("aria-expanded", "false"); menuKnop.setAttribute("aria-label", "Menu openen"); }
  function restore(d) { closeDropdown(); suppressFocus = true; trigger(d).focus(); suppressFocus = false; }

  menuKnop.addEventListener("click", () => {
    if (menu.classList.contains("open")) closeMenu();
    else { menu.classList.add("open"); menuKnop.setAttribute("aria-expanded", "true"); menuKnop.setAttribute("aria-label", "Menu sluiten"); menu.querySelector(".nav-trigger").focus(); }
  });
  dropdowns.forEach((d) => {
    const btn = trigger(d);
    d.addEventListener("pointerenter", (e) => { if (!mobile.matches && e.pointerType !== "touch") openDropdown(d); });
    d.addEventListener("pointerleave", () => { if (!mobile.matches) delayedClose(d); });
    d.addEventListener("focusin", () => { if (!mobile.matches && !suppressFocus) openDropdown(d); });
    d.addEventListener("focusout", (e) => { if (!d.contains(e.relatedTarget) && active === d) closeDropdown(); });
    btn.addEventListener("click", () => { if (mobile.matches && active === d) closeDropdown(); else openDropdown(d); });
    d.addEventListener("keydown", (e) => {
      const links = [...panel(d).querySelectorAll("a")], idx = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openDropdown(d); const next = idx < 0 ? (e.key === "ArrowDown" ? 0 : links.length - 1) : (idx + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length; links[next].focus(); }
      if (!mobile.matches && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); const controls = [...menu.querySelectorAll(".nav-trigger,.kop-knop")]; const pos = controls.indexOf(btn); controls[(pos + (e.key === "ArrowRight" ? 1 : -1) + controls.length) % controls.length].focus(); }
    });
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    if (a.hash && a.pathname === location.pathname) { const target = document.querySelector(a.hash); if (target) { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); } }
    closeMenu();
  }));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".kop")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (active) { e.preventDefault(); restore(active); } else if (menu.classList.contains("open")) { closeMenu(); menuKnop.focus(); } } });
  mobile.addEventListener("change", closeMenu);
}

/* De pagina's zetten <div id="kop-plek"></div> en <div id="voet-plek"></div> neer. */
/* De kop krijgt een witte ondergrond zodra de pagina gescrold is,
   anders loopt het menu door de tekst eronder. */
function volgScrollen() {
  const kop = document.querySelector(".kop");
  if (!kop) return;
  const bijwerken = () => kop.classList.toggle("kop-vast", window.scrollY > 24);
  bijwerken();
  addEventListener("scroll", bijwerken, { passive: true });
}

bouwProefbalk();
const kopPlek = document.getElementById("kop-plek");
if (kopPlek) bouwKop(kopPlek);
const voetPlek = document.getElementById("voet-plek");
if (voetPlek) bouwVoet(voetPlek);
startMenu();
volgScrollen();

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
