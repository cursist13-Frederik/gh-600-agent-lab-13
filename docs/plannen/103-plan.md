# Plan US-103: dubbele declaraties weigeren en geen IBAN loggen

## Uitgangspunt

[De user story](../user-stories/US-103-declaraties-privacy.md) vraagt om twee wijzigingen. In [de registratie](../../src/declaraties/declaratie.js) wordt na validatie de volledige invoer gelogd, nog voordat er een declaratieId is. De bestaande `Map` bewaart al het ontvangsttijdstip (`ontvangenOp`), maar registratie controleert eerdere inzendingen niet. [De server](../../src/server.js) vertaalt alle declaratiefouten naar HTTP 400.

## Stappen na goedkeuring

1. Schrijf eerst falende regressietests. Vang de registratie-uitvoer af voordat de eerste testdeclaratie wordt ingediend, zodat ook de falende test geen rekeningnummer afdrukt. Vergelijk alleen de toegestane veldnamen en controleer de verwachte personeels- en declaratienummers zonder de ruwe logregel in een assertion te tonen.
2. Controleer na validatie, maar voor ID-toekenning, opslag en logging, de bestaande declaraties. Vergelijk personeelsnummer, omschrijving en numeriek bedrag exact; IBAN en bon tellen niet mee. Gebruik voor vergelijking en opslag hetzelfde ontvangsttijdstip. Voorgestelde grens op basis van [de requirements](../../state/requirements.md): tot en met precies 24 uur na ontvangst is het een duplicaat; daarna mag de declaratie opnieuw worden ingediend. Een geweigerde poging verschuift dit venster niet.
3. Gooi bij een duplicaat een herkenbaar subtype van `DeclaratieFout` met de melding `Deze declaratie is al ingediend`. Geef alleen dit type HTTP 409; behoud HTTP 400 voor validatiefouten. Log na succesvolle registratie expliciet alleen personeelsnummer en declaratieId, niet het invoerobject. Houd het succesantwoord beperkt tot declaratieId en status.

## Verificatie en overdracht

- [Domeintests](../../test/declaraties.test.js): gebruik een vaste klok. Test een duplicaat met gewijzigde bon of IBAN, precies 24 uur en 24 uur plus 1 ms na de eerste registratie. Controleer dat een verschil in elk van de drie sleutelvelden afzonderlijk een nieuwe registratie toestaat.
- [API-tests](../../test/server.test.js): dien tweemaal dezelfde declaratie in. Verwacht eerst 201, daarna 409 met de afgesproken melding; controleer ook dat een ongeldige declaratie 400 blijft.
- Draai de twee gerichte testbestanden en daarna `npm run check`. Neem het resultaat en de paragraaf **Security en privacy** op in de PR; vraag review van een developer en de security-auditor-agent.
- De controle geldt, net als de huidige opslag, binnen een draaiend proces. Historische logs vallen niet onder de codewijziging: laat de logbeheerder eventuele blootstelling en opschoning volgens het bewaarbeleid beoordelen.
