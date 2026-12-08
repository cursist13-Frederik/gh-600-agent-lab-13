# US-103: implementatie

De registratie vergelijkt personeelsnummer, omschrijving en bedrag met de bestaande inzendingen in hetzelfde proces. Tot en met 24 uur geeft een match een `DubbeleDeclaratieFout` en HTTP 409, zonder nieuwe opslag of logregel. Bij succes bevat de logregel uitsluitend personeelsnummer en declaratieId.

## Reproductie (voor de PR)

Voor de wijziging gaf `npm test` 22 geslaagde en 3 falende tests: de log kreeg twee argumenten in plaats van alleen de toegestane velden, de domeintest meldde `Missing expected exception.` en de tweede POST gaf `201 !== 409`.

## Security en privacy

De registratie logt geen ruwe invoer. De IBAN-validatiefout en de melding voor ongeldige JSON bij declaraties geven geen rekeningnummer of invoerfragment terug. Eerdere logs zijn niet gewijzigd. De duplicaatcontrole deelt de levensduur van de bestaande opslag: een herstart wist deze, en afzonderlijke processen delen geen declaraties.
