# Testplan: nieuws als losse berichten (optie 2)

Elk nieuwsbericht is een Markdown-bestand in `content/nieuws/`. Een automatische stap maakt bij elke wijziging de lijst `data/nieuws.json` en zet de site online.

## Eenmalig instellen (jij, ca. 15 min)
1. Upload de inhoud van deze zip naar je testrepository (zelfde plek, bestaande bestanden worden vervangen).
   Het verborgen mapje `.github` valt bij slepen vaak weg. Controleer of `.github/workflows/site-online-zetten.yml` er staat.
   Ontbreekt het: Add file > Create new file, typ als naam `.github/workflows/site-online-zetten.yml` en plak de inhoud.
2. Ga naar Settings > Pages en kies bij Source: **GitHub Actions** (niet meer "Deploy from a branch").
3. Open het tabblad **Actions**. De run "Site online zetten" moet groen worden. Gebeurt er niets, klik dan op de workflow en kies Run workflow.
4. Open de testsite. Bij Nieuws staan drie kaarten. Twee zijn een link, de kaart zonder uitgebreide tekst niet.

## Opdrachten
1. Open in Pages CMS "Nieuwsberichten" en maak een nieuw bericht met alleen een korte tekst. De kaart komt op de homepage, zonder link.
2. Voeg een uitgebreide tekst met kopje, lijstje en foto toe. De kaart wordt een link naar `nieuws.html?n=...`.
3. Probeer een titel met een accent, zoals "Café-avond".
4. Laat een niet-technische vrijwilliger dit doen.

## Beoordeling
- Hoe lang duurt het tot een bericht online staat? (In Actions zie je de duur.)
- Is de bestandsnaam netjes?
- Wat gebeurt er bij een fout in het bericht? (Actions wordt rood; de oude site blijft staan.)
- Begrijpt de vrijwilliger het verschil tussen korte en uitgebreide tekst?

## Let op
- Pas `data/nieuws.json` niet met de hand aan: die wordt automatisch overschreven.
- Verhuis je later naar een andere host, dan vervang je alleen de laatste stap van de workflow (uploaden).
