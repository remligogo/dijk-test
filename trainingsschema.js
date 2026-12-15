/* ============================================================
   TRAININGSSCHEMA
   ------------------------------------------------------------
   Leest data/trainingsschema.json en toont het schema per dag.
   Je kunt op een dag klikken, of een team intypen: dan zie je
   alle trainingen van dat team, op alle dagen tegelijk.
   ============================================================ */

const DAGEN = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"];

const lijstVak = document.getElementById("ts-lijst");
const dagenVak = document.getElementById("ts-dagen");
const zoekVeld = document.getElementById("ts-veld");
const telling = document.getElementById("ts-telling");
const hint = document.getElementById("ts-hint");

let alles = [];
let dagKeuze = vandaagOfMaandag();
let zoekterm = "";

function vandaagOfMaandag() {
  const d = new Date().getDay(); // 0 = zondag
  return d >= 1 && d <= 5 ? DAGEN[d - 1] : "Maandag";
}

/* ---------- Dagknoppen ---------- */
function bouwDagen() {
  dagenVak.textContent = "";
  DAGEN.forEach((dag) => {
    const knop = document.createElement("button");
    knop.type = "button";
    knop.className = "ts-dag";
    knop.textContent = dag;
    knop.setAttribute("role", "tab");
    if (dag === vandaagOfMaandag()) {
      const nu = document.createElement("span");
      nu.className = "ts-vandaag";
      nu.textContent = "vandaag";
      knop.append(" ", nu);
    }
    knop.addEventListener("click", () => {
      dagKeuze = dag;
      zoekterm = "";
      zoekVeld.value = "";
      teken();
    });
    dagenVak.append(knop);
  });
}

function markeerDag() {
  [...dagenVak.children].forEach((k) => {
    const actief = !zoekterm && k.textContent.startsWith(dagKeuze);
    k.classList.toggle("ts-dag-actief", actief);
    k.setAttribute("aria-selected", actief ? "true" : "false");
  });
}

/* ---------- Eén regel in het schema ---------- */
function maakRegel(t, metDag) {
  const rij = document.createElement("div");
  rij.className = "ts-regel";

  const tijd = document.createElement("span");
  tijd.className = "ts-tijd";
  tijd.textContent = t.van + "–" + t.tot;

  const wie = document.createElement("span");
  wie.className = "ts-wie";
  wie.textContent = t.wie;

  const plek = document.createElement("span");
  plek.className = "ts-plek";
  plek.textContent = metDag ? t.dag + " · " + t.veld + " · " + t.velddeel : t.velddeel;

  rij.append(tijd, wie, plek);
  return rij;
}

/* ---------- Tekenen ---------- */
function teken() {
  markeerDag();
  lijstVak.textContent = "";

  if (zoekterm) {
    const gevonden = alles.filter((t) =>
      (t.wie + " " + t.dag + " " + t.veld).toLowerCase().includes(zoekterm)
    );
    telling.textContent = gevonden.length === 0
      ? "Geen training gevonden voor “" + zoekterm + "”."
      : gevonden.length === 1
        ? "1 training gevonden."
        : gevonden.length + " trainingen gevonden.";
    if (!gevonden.length) {
      const p = document.createElement("p");
      p.className = "ts-leeg";
      p.textContent = "Probeer een kortere zoekterm, bijvoorbeeld O13 in plaats van O13-2.";
      lijstVak.append(p);
      return;
    }
    const vak = document.createElement("div");
    vak.className = "ts-veldvak";
    const kop = document.createElement("h2");
    kop.className = "ts-veldkop";
    kop.textContent = "Alle dagen";
    vak.append(kop);
    DAGEN.forEach((dag) => {
      gevonden.filter((t) => t.dag === dag)
        .sort((a, b) => a.van.localeCompare(b.van))
        .forEach((t) => vak.append(maakRegel(t, true)));
    });
    lijstVak.append(vak);
    return;
  }

  const vanDeDag = alles.filter((t) => t.dag === dagKeuze);
  telling.textContent = vanDeDag.length + " trainingen op " + dagKeuze.toLowerCase() + ".";

  const velden = [...new Set(alles.map((t) => t.veld))].sort();
  velden.forEach((veld) => {
    const vak = document.createElement("div");
    vak.className = "ts-veldvak";
    const kop = document.createElement("h2");
    kop.className = "ts-veldkop";
    kop.textContent = veld;
    vak.append(kop);

    const regels = vanDeDag.filter((t) => t.veld === veld)
      .sort((a, b) => a.van.localeCompare(b.van));
    if (!regels.length) {
      const p = document.createElement("p");
      p.className = "ts-leeg";
      p.textContent = "Geen training ingeroosterd.";
      vak.append(p);
    } else {
      regels.forEach((t) => vak.append(maakRegel(t, false)));
    }
    lijstVak.append(vak);
  });
}

/* ---------- Zoeken ---------- */
zoekVeld.addEventListener("input", () => {
  zoekterm = zoekVeld.value.trim().toLowerCase();
  hint.textContent = zoekterm
    ? "Je ziet nu alle dagen. Maak het veld leeg om terug te gaan naar één dag."
    : "Typ een team om alle trainingen van dat team te zien, op alle dagen.";
  teken();
});

/* ---------- Ophalen ---------- */
fetch("data/trainingsschema.json", { cache: "no-cache" })
  .then((a) => { if (!a.ok) throw new Error(); return a.json(); })
  .then((doc) => {
    alles = doc.trainingen || [];
    const seizoen = document.getElementById("ts-seizoen");
    if (seizoen && doc.seizoen) seizoen.textContent = doc.seizoen;
    const voet = document.getElementById("ts-voet");
    if (voet) voet.textContent = [doc.velddelen, doc.versie].filter(Boolean).join(" — ");
    bouwDagen();
    teken();
  })
  .catch(() => { lijstVak.textContent = "Het trainingsschema kon niet worden geladen."; });
