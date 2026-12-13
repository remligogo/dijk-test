/* Toont een pagina uit content/paginas/<naam>.md  ->  pagina.html?p=<naam>
   De tekst komt uit Markdown-bestanden die vrijwilligers aanpassen via het beheerscherm.
   Alles wordt met textContent opgebouwd, dus een tekst kan nooit code bevatten. */

const titelEl = document.getElementById("pagina-titel");
const inhoudEl = document.getElementById("pagina-inhoud");

function toonFout(tekst) {
  titelEl.textContent = "Pagina niet gevonden";
  inhoudEl.textContent = tekst;
}

/* Alleen veilige links: http(s), mailto of een adres binnen de site */
function veiligeLink(url) {
  const u = url.trim();
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null; /* andere soorten, zoals javascript: */
  return u.replace(/^\/+/, "");
}

/* **vet**, *cursief*, [tekst](link) en ![alt](plaatje) binnen één regel */
function maakInline(tekst, ouder) {
  const patroon = /!\[([^\]]*)\]\(([^)]+)\)|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let positie = 0, m;
  while ((m = patroon.exec(tekst))) {
    if (m.index > positie) ouder.append(tekst.slice(positie, m.index));
    if (m[2] !== undefined) {
      const src = veiligeLink(m[2]);
      if (src && !/^mailto:/i.test(src)) {
        const img = document.createElement("img");
        img.src = encodeURI(src); img.alt = m[1]; img.loading = "lazy";
        ouder.append(img);
      }
    } else if (m[4] !== undefined) {
      const href = veiligeLink(m[4]);
      if (href) {
        const a = document.createElement("a");
        a.href = href; maakInline(m[3], a); ouder.append(a);
      } else ouder.append(m[3]);
    } else if (m[5] !== undefined) {
      const b = document.createElement("strong"); b.textContent = m[5]; ouder.append(b);
    } else {
      const i = document.createElement("em"); i.textContent = m[6]; ouder.append(i);
    }
    positie = patroon.lastIndex;
  }
  if (positie < tekst.length) ouder.append(tekst.slice(positie));
}

function maakMarkdown(tekst, doel) {
  const regels = tekst.replace(/\r\n?/g, "\n").split("\n");
  let alinea = [], lijst = null;
  const sluitAlinea = () => {
    if (!alinea.length) return;
    const p = document.createElement("p");
    maakInline(alinea.join(" "), p);
    doel.append(p); alinea = [];
  };
  const sluitLijst = () => { lijst = null; };
  for (const regel of regels) {
    let m;
    if (!regel.trim()) { sluitAlinea(); sluitLijst(); continue; }
    if ((m = regel.match(/^(#{1,4})\s+(.*)$/))) {
      sluitAlinea(); sluitLijst();
      const niveau = Math.min(m[1].length + 1, 4); /* # wordt h2: de paginatitel is al de h1 */
      const h = document.createElement("h" + niveau);
      maakInline(m[2], h); doel.append(h); continue;
    }
    if ((m = regel.match(/^\s*([-*+]|\d+\.)\s+(.*)$/))) {
      sluitAlinea();
      const soort = /\d/.test(m[1]) ? "ol" : "ul";
      if (!lijst || lijst.tagName.toLowerCase() !== soort) {
        lijst = document.createElement(soort); doel.append(lijst);
      }
      const li = document.createElement("li");
      maakInline(m[2], li); lijst.append(li); continue;
    }
    sluitLijst(); alinea.push(regel.trim());
  }
  sluitAlinea();
}

/* Splitst "--- titel: ... ---" van de tekst eronder */
function leesBestand(ruw) {
  const m = ruw.replace(/\r\n?/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { titel: "", tekst: ruw };
  const t = m[1].match(/^title:\s*(.*)$/m);
  let titel = t ? t[1].trim() : "";
  titel = titel.replace(/^(["'])(.*)\1$/, "$2");
  return { titel, tekst: m[2] };
}

const naam = new URLSearchParams(location.search).get("p") || "";
if (!/^[a-z0-9-]+$/.test(naam)) {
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
    })
    .catch(() => toonFout("Deze pagina bestaat niet of kon niet worden geladen."));
}
