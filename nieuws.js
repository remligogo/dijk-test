/* Toont een uitgebreid nieuwsbericht uit content/nieuws/<naam>.md  ->  nieuws.html?n=<naam> */

const titelEl = document.getElementById("pagina-titel");
const labelEl = document.getElementById("nieuws-label");
const inhoudEl = document.getElementById("pagina-inhoud");

function toonFout(tekst) {
  titelEl.textContent = "Bericht niet gevonden";
  inhoudEl.textContent = tekst;
}

const naam = new URLSearchParams(location.search).get("n") || "";
if (!/^[a-z0-9-]+$/.test(naam)) {
  toonFout("Dit bericht bestaat niet.");
} else {
  fetch("content/nieuws/" + naam + ".md", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(); return r.text(); })
    .then((ruw) => {
      const { kop, titel, tekst } = leesBestand(ruw);
      titelEl.textContent = titel || naam;
      document.title = (titel || naam) + " | ASV De Dijk";
      const d = new Date(kop.date);
      const datum = isNaN(d) ? "" : d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
      labelEl.textContent = [kop.label, datum].filter(Boolean).join(" · ");
      inhoudEl.innerHTML = "";
      if (kop.image) {
        const veilig = veiligeLink(kop.image);
        if (veilig && !/^mailto:/i.test(veilig)) {
          const img = document.createElement("img");
          img.src = encodeURI(veilig); img.alt = titel || ""; img.className = "nieuws-foto";
          inhoudEl.append(img);
        }
      }
      maakMarkdown(tekst, inhoudEl);
    })
    .catch(() => toonFout("Dit bericht bestaat niet of kon niet worden geladen."));
}
