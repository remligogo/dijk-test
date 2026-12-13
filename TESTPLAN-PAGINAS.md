# Testplan: pagina's aanpassen en toevoegen (optie A)

Dit pakket bouwt voort op de nieuwstest. Nieuw: tekstpagina's die vrijwilligers zelf kunnen aanpassen en toevoegen.

## Zo werkt het
- Elke pagina is een tekstbestand in `content/paginas/`, bijvoorbeeld `contributie.md`.
- De site toont het bestand via `pagina.html?p=contributie`.
- Het menu staat in `index.html` en past alleen de beheerder aan.

## Online zetten (jij)
Vervang in je testrepository deze bestanden door de nieuwe versies en voeg de nieuwe toe:
`.pages.yml`, `index.html`, `style.css`, `pagina.html`, `pagina.js`, de map `content/paginas/` en de map `assets/paginas/`.
Wacht 1 tot 3 minuten en kijk of `pagina.html?p=contributie` werkt.

## Opdrachten voor de vrijwilliger
1. Open "Pagina's" in Pages CMS, open "Contributie" en wijzig een bedrag.
2. Voeg een kopje en een lijstje toe.
3. Maak een nieuwe pagina, bijvoorbeeld "Kerstborrel", met een foto.

## Wat je ziet
- De nieuwe pagina is bereikbaar op `pagina.html?p=kerstborrel` (de naam komt uit de titel).
- Hij staat NIET in het menu. Dat is bewust: jij voegt hem toe in `index.html`.

## Beoordeling
- Begrijpt de vrijwilliger de editor zonder uitleg?
- Is de bestandsnaam van een nieuwe pagina netjes (kleine letters, streepjes)? Bij titels met een accent of speciaal teken kan de naam afwijken: controleer dat.
- Werkt een foto in de pagina?
- Kan de vrijwilliger iets stukmaken dat jij niet snel herstelt? (Alles is terug te draaien via de GitHub-geschiedenis.)
