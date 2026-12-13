# Testavond: beheerscherm Pages CMS (gratis)

Doel: bewijzen dat een vrijwilliger zonder technische kennis een nieuwsbericht met foto kan plaatsen.

## Voorbereiding (jij, ca. 45 min)
1. Maak een gratis account op github.com en een NIEUWE, lege repository (bijv. `dijk-test`). Zet deze op "Public" voor de test, maar zet er geen ledengegevens of persoonlijke foto's in.
2. Upload de inhoud van deze map (let op: ook het verborgen bestand `.pages.yml`; staat het er niet, maak het aan met de inhoud van `pages-cms-config.yml`).
3. Zet de repository online met een gratis host die automatisch bijwerkt bij elke wijziging, bijvoorbeeld GitHub Pages (Settings > Pages > branch main) of Cloudflare Pages.
4. Ga naar app.pagescms.org, log in met GitHub, installeer de GitHub App op alleen deze repository.
5. Open de repository in Pages CMS: je ziet "Nieuwsberichten". Voeg zelf een bericht met foto toe en kijk of het op de testsite verschijnt.

## De echte test (met een vrijwilliger, ca. 30 min)
6. Nodig die persoon uit via Collaborators (alleen e-mailadres). Zeg niets over hoe het werkt.
7. Opdracht: "Plaats een bericht over de kerstborrel, met een foto."
8. Kijk alleen mee. Noteer waar iemand vastloopt.

## Beoordeling
- Kon de vrijwilliger inloggen zonder GitHub-account? (ja/nee)
- Hoe lang duurde het tot het bericht live stond?
- Werkte de foto (ook een grote foto van een telefoon)?
- Wat ging fout of was onduidelijk?
- Werkt het op een telefoon?
- Wat gebeurt er als iemand een fout maakt? (Elke wijziging is terug te draaien in GitHub.)

## Afbeeldingen
Het script verwijdert een slash aan het begin van het pad, dus `/assets/nieuws/foto.jpg` en `assets/nieuws/foto.jpg` werken allebei, ook als de site in een submap staat.
