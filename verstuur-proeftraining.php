<?php
/* ============================================================
   VERSTUUR-PROEFTRAINING.PHP
   ------------------------------------------------------------
   Dit bestand hoort bij route 2: de site op een eigen host met
   PHP (Bluehost, een Europese host, enzovoort). Op GitHub Pages
   doet dit bestand niets, want daar draait geen PHP.

   IN GEBRUIK NEMEN
   1. Zet dit bestand in de hoofdmap van de website.
   2. Vul hieronder bij AFZENDER een adres van het eigen domein in.
   3. Vul in formulier-instellingen.js de adressen van de
      coördinatoren in.
   4. Zet in versturen.js MODUS op "server".
   5. Maak naast de website een map aan die NIET via internet
      bereikbaar is, en zet het pad daarvan bij LOGMAP. Daar komt
      het overzicht van aanvragen in te staan.

   BELANGRIJK OVER E-MAIL
   Stuur altijd vanaf een adres van het eigen domein, en zet het
   adres van de aanvrager alleen in Reply-To. Zet je het adres van
   de aanvrager in de afzender, dan belandt de mail bij veel
   providers in de spam. Zorg dat het domein een SPF- en een
   DKIM-record heeft; de hostingpartij kan daarbij helpen.
   ============================================================ */

declare(strict_types=1);

const AFZENDER       = 'website@asvdedijk.nl';   // moet van het eigen domein zijn
const AFZENDER_NAAM  = 'Website asv De Dijk';
const LOGMAP         = __DIR__ . '/../aanvragen'; // buiten de openbare map
const MAX_PER_UUR    = 20;                        // simpele rem tegen misbruik

header('Content-Type: application/json; charset=utf-8');

function klaar(bool $ok, string $fout = ''): never {
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'fout' => $fout], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    klaar(false, 'Alleen versturen via het formulier is mogelijk.');
}

$ruw = file_get_contents('php://input') ?: '';
if (strlen($ruw) > 20000) klaar(false, 'De aanvraag is te groot.');

$g = json_decode($ruw, true);
if (!is_array($g)) klaar(false, 'De aanvraag kon niet worden gelezen.');

/* ---------- Spamval ---------- */
if (!empty($g['website'])) klaar(true); // bot: doen alsof het goed ging

/* ---------- Eenvoudige rem: niet te veel aanvragen per uur ---------- */
@mkdir(LOGMAP, 0750, true);
$tellerBestand = LOGMAP . '/teller-' . date('Y-m-d-H') . '.txt';
$aantal = (int) @file_get_contents($tellerBestand);
if ($aantal >= MAX_PER_UUR) {
    http_response_code(429);
    klaar(false, 'Er zijn nu veel aanvragen. Probeer het over een uur nog eens.');
}
@file_put_contents($tellerBestand, (string) ($aantal + 1));

/* ---------- Controleren ---------- */
function tekst(array $g, string $sleutel, int $max = 200): string {
    $w = trim((string) ($g[$sleutel] ?? ''));
    $w = str_replace(["\r", "\n"], ' ', $w);          // geen koppen smokkelen
    return mb_substr($w, 0, $max);
}

$naam  = tekst($g, 'naam', 120);
$email = tekst($g, 'email', 120);
$datum = tekst($g, 'geboortedatum', 10);
$telefoon = tekst($g, 'telefoon', 40);

if ($naam === '' || mb_strlen($naam) < 3) klaar(false, 'De naam ontbreekt.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) klaar(false, 'Het e-mailadres klopt niet.');
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $datum)) klaar(false, 'De geboortedatum klopt niet.');
if (strlen(preg_replace('/\D/', '', $telefoon)) < 9) klaar(false, 'Het telefoonnummer klopt niet.');

/* ---------- Waar gaat het heen? ----------
   De keuze is in de browser al gemaakt. We controleren hem hier
   opnieuw tegen een vaste lijst, zodat niemand een eigen adres
   kan meesturen. */
$COORDINATOREN = [
    'onderbouw' => '',                              // vul in
    'bovenbouw' => '',                              // vul in
    'meiden'    => 'meidencommissie@asvdedijk.nl',
    'senioren'  => '',                              // vul in
];
$KOPIE = ['ledenadministratie@asvdedijk.nl'];

$sleutel = tekst($g, 'naarCoordinator', 20);
if (!array_key_exists($sleutel, $COORDINATOREN)) klaar(false, 'Onbekende leeftijdsgroep.');
$ontvanger = $COORDINATOREN[$sleutel];
if ($ontvanger === '') klaar(false, 'Het e-mailadres van deze coördinator is nog niet ingesteld.');

/* ---------- De aanvraag opschrijven ---------- */
$velden = [
    'Naam'                    => $naam,
    'Geboortedatum'           => $datum,
    'Speelt bij'              => tekst($g, 'geslacht', 40),
    'Leeftijdsgroep'          => tekst($g, 'leeftijdsgroep', 60),
    'Telefoon'                => $telefoon,
    'E-mail'                  => $email,
    'Huidige of laatste club' => tekst($g, 'huidigeClub', 120),
    'Vorige club ingelicht'   => tekst($g, 'vorigeClubIngelicht', 40),
    'Gespeeld in team'        => tekst($g, 'team', 60),
    'Positie'                 => tekst($g, 'positie', 40),
    'Voorkeursbeen'           => tekst($g, 'been', 40),
    'Vrijwilligerswerk'       => tekst($g, 'vrijwilliger', 500),
];

$regels = ["Nieuwe aanvraag voor een proeftraining.", ""];
foreach ($velden as $k => $v) {
    $regels[] = str_pad($k . ':', 26) . ($v !== '' ? $v : '-');
}
$regels[] = "";
$regels[] = "Verstuurd via de website op " . date('d-m-Y H:i');
$bericht = implode("\n", $regels);

/* Vastleggen, zodat een aanvraag nooit alleen in een mailbox staat. */
$logregel = array_merge([date('c')], array_values($velden), [$sleutel]);
$fp = @fopen(LOGMAP . '/proeftrainingen-' . date('Y') . '.csv', 'a');
if ($fp) { @fputcsv($fp, $logregel, ',', '"', '\\'); @fclose($fp); }

/* ---------- Versturen ---------- */
$koppen = [
    'From: ' . sprintf('=?UTF-8?B?%s?=', base64_encode(AFZENDER_NAAM)) . ' <' . AFZENDER . '>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: asvdedijk-website',
];
if ($KOPIE) $koppen[] = 'Cc: ' . implode(', ', $KOPIE);

$onderwerp = '=?UTF-8?B?' . base64_encode('Proeftraining: ' . $naam . ' (' . ($velden['Leeftijdsgroep'] ?: 'onbekend') . ')') . '?=';
$verstuurd = @mail($ontvanger, $onderwerp, $bericht, implode("\r\n", $koppen));

/* Bevestiging aan de aanvrager. Mislukt die, dan is dat geen reden
   om de hele aanvraag te laten mislukken. */
@mail(
    $email,
    '=?UTF-8?B?' . base64_encode('Je aanvraag voor een proeftraining bij asv De Dijk') . '?=',
    "Hallo,\n\nWe hebben je aanvraag voor een proeftraining ontvangen. "
    . "De coördinator van je leeftijdsgroep neemt zo snel mogelijk contact met je op.\n\n"
    . "Dit heb je ingevuld:\n\n" . $bericht
    . "\n\nKlopt er iets niet? Mail dan naar " . $KOPIE[0] . ".\n\nMet sportieve groet,\nasv De Dijk",
    implode("\r\n", [
        'From: ' . sprintf('=?UTF-8?B?%s?=', base64_encode(AFZENDER_NAAM)) . ' <' . AFZENDER . '>',
        'Reply-To: ' . $KOPIE[0],
        'Content-Type: text/plain; charset=UTF-8',
    ])
);

if (!$verstuurd) klaar(false, 'De e-mail kon niet worden verstuurd.');
klaar(true);
