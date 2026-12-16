/* Gedeeld door pagina.js en nieuws.js: leest een Markdown-bestand met kop (--- ... ---)
   en zet de tekst om naar veilige HTML-elementen (alleen via textContent). */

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
  let alinea = [], lijst = null, tabel = null, tabelRegels = 0, tabelKop = false;
  const sluitTabel = () => { tabel = null; tabelRegels = 0; tabelKop = false; };
  const sluitAlinea = () => {
    if (!alinea.length) return;
    const p = document.createElement("p");
    maakInline(alinea.join(" "), p);
    doel.append(p); alinea = [];
  };
  const sluitLijst = () => { lijst = null; };
  for (let i = 0; i < regels.length; i++) {
    const regel = regels[i];
    let m;
    /* Lege regel. Staat er na de lege regel nog een punt van dezelfde
       lijst, dan laten we de lijst open: anders begint de nummering
       bij elk punt opnieuw bij 1. */
    if (!regel.trim()) {
      sluitAlinea(); sluitTabel();
      if (lijst) {
        let k = i + 1;
        while (k < regels.length && !regels[k].trim()) k++;
        const volgt = k < regels.length && regels[k].match(/^\s*([-*+]|\d+\.)\s+/);
        const zelfdeSoort = volgt && (/\d/.test(volgt[1]) ? "ol" : "ul") === lijst.tagName.toLowerCase();
        if (!zelfdeSoort) sluitLijst();
      }
      continue;
    }
    if ((m = regel.match(/^(#{1,4})\s+(.*)$/))) {
      sluitAlinea(); sluitLijst(); sluitTabel();
      const niveau = Math.min(m[1].length + 1, 4); /* # wordt h2: de paginatitel is al de h1 */
      const h = document.createElement("h" + niveau);
      maakInline(m[2], h); doel.append(h); continue;
    }
    /* Tabel: regels die met | beginnen en eindigen. Een regel met alleen
       streepjes (| --- | --- |) is de scheiding onder de kop. */
    if (/^\s*\|.*\|\s*$/.test(regel)) {
      sluitAlinea(); sluitLijst();
      const cellen = regel.trim().slice(1, -1).split("|").map((c) => c.trim());
      if (cellen.every((c) => /^:?-{2,}:?$/.test(c))) { if (tabel) tabelKop = true; continue; }
      if (!tabel) {
        tabel = document.createElement("table");
        tabel.className = "pagina-tabel";
        const omhulsel = document.createElement("div");
        omhulsel.className = "tabel-schuif";
        omhulsel.append(tabel);
        doel.append(omhulsel);
        tabelRegels = 0; tabelKop = false;
      }
      const tr = document.createElement("tr");
      cellen.forEach((c) => {
        const td = document.createElement(tabelRegels === 0 ? "th" : "td");
        maakInline(c, td);
        tr.append(td);
      });
      tabel.append(tr);
      tabelRegels++;
      continue;
    }
    sluitTabel();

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

/* Splitst de kop (--- sleutel: waarde ---) van de tekst eronder.
   Ondersteunt enkele regels en lange waarden over meer regels (> of |). */
function leesBestand(ruw) {
  const m = ruw.replace(/\r\n?/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { kop: {}, titel: "", tekst: ruw };
  const kop = {};
  const regels = m[1].split("\n");
  for (let i = 0; i < regels.length; i++) {
    const r = regels[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!r) continue;
    let waarde = r[2].trim();
    if (/^[>|][+-]?$/.test(waarde)) {
      const stuk = [];
      while (i + 1 < regels.length && /^\s+/.test(regels[i + 1])) stuk.push(regels[++i].trim());
      waarde = stuk.join(" ");
    }
    kop[r[1]] = waarde.replace(/^(["'])(.*)\1$/, "$2");
  }
  return { kop, titel: kop.title || "", tekst: m[2] };
}
