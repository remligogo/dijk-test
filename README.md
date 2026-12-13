# Startproject: website voor ASV De Dijk

Dit is een eerste voorbeeld in de stijl en met de opbouw van een moderne clubsite. Alle namen, teksten en wedstrijden zijn verzonnen invulgegevens.

## Wat zit erin?

| Bestand | Waar is het voor? |
|---|---|
| `index.html` | De structuur van de pagina: welke blokken staan er en in welke volgorde. |
| `style.css` | Het uiterlijk: kleuren, lettergroottes, ruimte. De kleuren staan bovenaan. |
| `script.js` | Het menu op de telefoon en het tonen van nieuws en wedstrijden. |
| `data/wedstrijden.json` | Voorbeeld van wedstrijddata. Later komt dit van Sportlink. |

## Zo bekijk je het

**Snelste manier:** dubbelklik op `index.html`. De site opent in je browser. De wedstrijden komen dan uit een reserve in `script.js`, omdat browsers het laden van losse bestanden blokkeren.

**Beter:** start een klein lokaal servertje.

1. Open Terminal (Mac) en ga naar deze map, bijvoorbeeld: `cd ~/Claude-Werk/dijk-website`
2. Typ: `python3 -m http.server 8000`
3. Open in je browser: `http://localhost:8000`
4. Stoppen doe je met `Ctrl + C`.

## Eerste dingen om te proberen

1. Open `style.css` en verander `--kleur-hoofd: #e4002b;` naar een andere kleur. Ververs de pagina.
2. Open `index.html` en verander de tekst bij "Wij zijn ASV De Dijk".
3. Open `data/wedstrijden.json` en verander een uitslag.

## Wat nog moet gebeuren

- Echte foto's, logo en teksten van de club.
- Nieuws dat vrijwilligers zelf kunnen plaatsen (nu staat het in `script.js`).
- Koppeling met Sportlink Club.Dataservice voor echte wedstrijden.
- De knop "Lid worden" koppelen aan het aanmeldformulier van de KNVB.
- Privacyverklaring, contactpagina en losse pagina's voor teams.
- Hosting en domein.

## Over de fonts

De site gebruikt de lettertypen die al op het apparaat van de bezoeker staan. Er worden geen externe diensten geladen, dus je hoeft geen cookie- of privacykeuze te maken voor lettertypen.

## Concept 03
Homepagevolgorde gebaseerd op de referentie De Volewijckers (13 december 2026). Foto's en officiële logo's ontbreken in het bronpakket; grijze beeldvlakken zijn placeholders. Het tenue is een schematische illustratie, geen officieel productbeeld. Nieuws, sponsors en wedstrijdgegevens zijn voorbeelden. Aanmelden, webshop en detailpagina's zijn nog niet aangesloten. Exacte typografie en maten van de referentie zijn niet vastgesteld.

Concept 04: centraal logovak, gesplitst menu, gecentreerde inhoud en rood/blauwe rastertextuur uit aangeleverde PNG. Vervang het logovak door het officiële logo zodra beschikbaar. Help verwijst voorlopig naar contact; zoeken doorzoekt de huidige pagina.

## Concept 05
Origineel logo en tenue zijn byte-identiek opgenomen. Het blauwe raster is het originele bestand; rood, wit, grijs en zwart zijn kleurvarianten op dezelfde pixelstructuur. De overige inhoud is nog een concept.

Concept 06: zwevende header met transparante uiteinden, uitstekend logo en afwisselende rasterkleurvlakken.

Concept 07: blauwe rasterachtergrond bovenaan, zwarte kalendersectie met contrasterende agendakaarten, sponsors uitsluitend onderaan.


Concept 18: Vertrouwenspersoon verwijderd uit Clubinfo; overige gevraagde submenu-items waren al afwezig in concept 17. Trainingsschema onder Wedstrijden en de nieuwssectie blijven behouden.
