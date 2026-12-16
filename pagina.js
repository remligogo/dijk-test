/* Toont een pagina uit content/paginas/<map>/<naam>.md
   ->  pagina.html?p=<map>/<naam>, bijvoorbeeld pagina.html?p=leden/contributie
   De mappen volgen de menu-onderdelen: wedstrijden, leden, meiden, clubinfo, overig.
   De opbouw van de tekst staat in markdown.js. */

const titelEl = document.getElementById("pagina-titel");
const inhoudEl = document.getElementById("pagina-inhoud");

function toonFout(tekst) {
  titelEl.textContent = "Pagina niet gevonden";
  inhoudEl.textContent = tekst;
}

const naam = new URLSearchParams(location.search).get("p") || "";
if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(naam)) {
  toonFout("Deze pagina bestaat niet.");
} else {
  fetch("content/paginas/" + naam + ".md", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(); return r.text(); })
    .then((ruw) => {
      const { titel, tekst } = leesBestand(ruw);
      titelEl.textContent = titel || naam;
      document.title = (titel || naam) + " | ASV De Dijk";
      inhoudEl.innerHTML = "";
      maakMarkdown(tekst, inhoudEl);
      /* Sommige pagina's krijgen er een hulpmiddel bij: een rekenhulp,
         een wijzer of tabbladen. Die staan in hulpmiddelen.js en worden
         hier aangeroepen. De tekst zelf blijft gewoon in Pages CMS staan.

         We melden het op twee manieren, want de tekst kan al binnen zijn
         voordat hulpmiddelen.js is ingeladen. Wie het eerst klaar is,
         laat een berichtje achter voor de ander. */
      window.paginaKlaar = { slug: naam, element: inhoudEl };
      document.dispatchEvent(new CustomEvent("pagina-geladen", {
        detail: { slug: naam, element: inhoudEl }
      }));
    })
    .catch(() => toonFout("Deze pagina bestaat niet of kon niet worden geladen."));
}
