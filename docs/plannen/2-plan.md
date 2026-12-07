# Plan issue #2: goedkeuringsniveau op basis van het bedrag

## Doel

Bepaal voor iedere declaratie het goedkeuringsniveau op basis van het uit te keren bedrag: boven € 250 `manager`, anders `teamleider`.

## Analyse

- `src/vergoeding/tarieven.js` bevat de tarieven en categorieplafonds, maar nog geen goedkeuringsdrempel.
- `berekenVergoeding` in `src/vergoeding/bereken.js` heeft aparte resultaatpaden voor kilometers en de overige categorieën. Beide resultaten bevatten `uitTeKeren` en `opbouw`, maar nog geen goedkeuring.
- Voor andere categorieën wordt het ingediende bedrag eerst beperkt door `MAXIMUM_PER_CATEGORIE` en vervolgens afgerond met `rondAf`. De goedkeuring moet uitgaan van dit uiteindelijke `uitTeKeren`, niet van het ingediende bedrag. Ook bij kilometers is het afgeronde `uitTeKeren` de basis.
- `test/vergoeding.test.js` test de bestaande berekening, maar nog niet het goedkeuringsniveau of de grens van € 250.
- `src/server.js` retourneert het resultaat van `berekenVergoeding` direct via `/vergoeding`; het extra veld wordt daarmee ook onderdeel van de API-uitvoer.

## Stappen

1. Laat een developer dit plan beoordelen en goedkeuren voordat de implementatie begint.
2. Voeg in `src/vergoeding/tarieven.js` een constante voor de goedkeuringsdrempel van € 250 toe.
3. Bepaal in `berekenVergoeding` het niveau op basis van het afgeronde `uitTeKeren` na eventuele aftopping en voeg `goedkeuring` toe aan `opbouw` in beide resultaatpaden.
4. Breid `test/vergoeding.test.js` uit met grens-, aftoppings- en kilometertests, en controleer dat bestaande resultaatvelden behouden blijven.
5. Voer de bestaande controles uit en laat de uiteindelijke pull request door een developer reviewen.

## Tests

- Controleer met een niet-afgetopte categorie zoals `ov` dat € 250,00 `teamleider` en € 250,01 `manager` oplevert.
- Controleer dat een hotelnota van € 300 wordt afgetopt tot € 250 en `teamleider` oplevert.
- Controleer voor een kilometerdeclaratie dat `opbouw.goedkeuring` aanwezig is en `teamleider` is.
- Controleer een bedrag dat bij afronding op € 250,00 uitkomt, zodat het niveau overeenkomt met het daadwerkelijk uit te keren bedrag.
- Voer gericht `node --test test/vergoeding.test.js` uit en daarna `npm run check` voor lint en alle bestaande tests. Vermeld de uitvoer van `npm run check` in de pull request.

## Buiten scope

- Wijzigingen aan bedraginvoer of bestaande fouten in `parseBedrag`.
- Aanpassing van categorieplafonds, kilometertarieven, workflows, `package.json` of dependencies.
- Implementatie van een goedkeuringsproces of wijziging van de declaratie- en serverlogica.

## Risico's

- Een vergelijking met het ingediende bedrag zou afgetopte declaraties, zoals hotelnota's, verkeerd classificeren.
- Een vergeten kilometerpad levert een resultaat zonder `opbouw.goedkeuring` op.
- Vergelijken vóór afronding kan rond de grens een niveau opleveren dat niet overeenkomt met `uitTeKeren`.
- Bestaande beperkingen in de verwerking van bedragtekst kunnen het berekende bedrag en daarmee de goedkeuring beïnvloeden; die worden in dit issue niet opgelost.

## Open vragen

- Geen; de acceptatiecriteria bepalen de grens, het resultaatveld en de vereiste voorbeelden.
