/* Toont de volledige jaaragenda uit data/jaaragenda.json.
   Hetzelfde bestand voedt het blok Kalender op de homepage (zie script.js),
   dus een wijziging in dat ene bestand verandert allebei tegelijk. */

const rijen = document.getElementById("jaaragenda-rijen");

function vulRij(item, vandaag, eerstVolgende) {
  const tr = document.createElement("tr");
  if (item.datum < vandaag) tr.className = "agenda-geweest";
  else if (item.datum === eerstVolgende) tr.className = "agenda-nu";
  [
    "Week " + item.week,
    item.zaterdag,
    item.training,
    item.wedstrijddag,
    item.bijzonderheden || ""
  ].forEach((waarde, i) => {
    const td = document.createElement("td");
    td.textContent = waarde;
    if (i === 0) td.className = "agenda-week";
    tr.append(td);
  });
  return tr;
}

fetch("data/jaaragenda.json", { cache: "no-cache" })
  .then((a) => { if (!a.ok) throw new Error(); return a.json(); })
  .then((doc) => {
    const items = [...(Array.isArray(doc) ? doc : (doc.items || []))].sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
    const vandaag = new Date().toISOString().slice(0, 10);
    const komend = items.find((i) => i.datum >= vandaag);
    rijen.textContent = "";
    if (!items.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = "De jaaragenda is nog leeg.";
      tr.append(td); rijen.append(tr);
      return;
    }
    items.forEach((i) => rijen.append(vulRij(i, vandaag, komend ? komend.datum : "")));
  })
  .catch(() => {
    rijen.textContent = "";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "De jaaragenda kon niet worden geladen.";
    tr.append(td); rijen.append(tr);
  });
