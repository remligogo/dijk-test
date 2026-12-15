/* ============================================================
   VERSTUREN — dit is het enige bestand dat moet veranderen
   zodra de site op een eigen server staat.
   ------------------------------------------------------------
   Nu: TESTMODUS. Het formulier verstuurt niets en laat op het
   scherm zien wat er verstuurd zou worden. Dat is bewust: op
   GitHub Pages kan een statische site geen e-mail versturen,
   en we willen geen gegevens van echte kinderen rondsturen
   zolang dit een proef is.

   Straks op een eigen host (route 2):
   1. Zet MODUS hieronder op "server".
   2. Zet het bestand verstuur-proeftraining.php in de hoofdmap
      van de website.
   3. Vul in formulier-instellingen.js de e-mailadressen in.
   Verder verandert er niets aan het formulier of de pagina.
   ============================================================ */

const MODUS = "test"; // "test" of "server"
const SERVER_ADRES = "verstuur-proeftraining.php";

/* Verstuurt de aanvraag. Geeft een belofte terug die slaagt
   bij succes en faalt met een leesbare melding bij een fout. */
async function verstuurAanvraag(gegevens) {
  if (MODUS === "test") {
    // Niets versturen. Even wachten zodat het gedrag klopt met
    // hoe het straks echt werkt.
    await new Promise((r) => setTimeout(r, 400));
    return { test: true };
  }

  const antwoord = await fetch(SERVER_ADRES, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(gegevens)
  });
  if (!antwoord.ok) {
    throw new Error("De aanvraag kon niet worden verstuurd (code " + antwoord.status + ").");
  }
  const uitkomst = await antwoord.json();
  if (!uitkomst.ok) throw new Error(uitkomst.fout || "De aanvraag kon niet worden verstuurd.");
  return uitkomst;
}
