// Maakt data/nieuws.json uit alle bestanden in content/nieuws/.
// Draait automatisch bij elke wijziging (zie .github/workflows/site-online-zetten.yml).
// Lokaal proberen:  npm install --no-save js-yaml  en daarna  node scripts/maak-nieuws-index.js

const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const map = path.join(__dirname, "..", "content", "nieuws");
const uit = path.join(__dirname, "..", "data", "nieuws.json");

function datumTekst(v) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v || "").slice(0, 10);
}

const items = [];
for (const naam of fs.readdirSync(map)) {
  if (!naam.endsWith(".md")) continue;
  const ruw = fs.readFileSync(path.join(map, naam), "utf8").replace(/\r\n?/g, "\n");
  const m = ruw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.warn("Overgeslagen (geen kop):", naam); continue; }
  let kop;
  try { kop = yaml.load(m[1], { schema: yaml.CORE_SCHEMA }) || {}; }
  catch (e) { console.warn("Overgeslagen (kop onleesbaar):", naam, e.message); continue; }
  items.push({
    slug: naam.replace(/\.md$/, ""),
    datum: datumTekst(kop.date),
    label: String(kop.label || "Nieuws"),
    titel: String(kop.title || ""),
    tekst: String(kop.summary || "").trim(),
    afbeelding: String(kop.image || ""),
    uitgebreid: m[2].trim().length > 0
  });
}

items.sort((a, b) => b.datum.localeCompare(a.datum));
fs.writeFileSync(uit, JSON.stringify(items, null, 2) + "\n");
console.log(items.length + " berichten in data/nieuws.json");
