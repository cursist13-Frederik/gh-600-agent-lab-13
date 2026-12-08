# User Story 3: US-103 - Dubbele declaraties weigeren en geen IBAN in logs

**Datum**: 2026-12-08  
**Bron**: docs/user-stories/US-103-declaraties-privacy.md  
**Status**: Requirements analyzed

---

## Samenvatting

Als security officer wil ik dat er geen rekeningnummers (IBAN) in de applicatielogs komen en dat dezelfde declaratie niet twee keer wordt ingediend, zodat we voldoen aan de AVG en niets dubbel uitbetalen.

## Achtergrond

Een pentest-bevinding has aangetoond dat bij het indienen van een declaratie de volledige declaratie, inclusief IBAN, in de logs verschijnt. Dit vormt een security en privacy-risico (AVG-compliance).

---

## Requirements

### Functionele Requirements

#### R1: IBAN-logging voorkomen
- Er mag geen IBAN gelogd worden, ongeacht het moment van logging
- De logs mogen alleen personeelsnummer en declaratieId bevatten
- Dit is een privacy-vereiste (AVG)

#### R2: Dubbele declaraties detecteren
- Een declaratie met dezelfde combinatie moet worden geweigerd:
  - Personeelsnummer
  - Omschrijving (description)
  - Bedrag
- Dubbele declaraties mogen niet ouder zijn dan 24 uur
- Indien gedetecteerd: gooien `DeclaratieFout` exception ("Deze declaratie is al ingediend")

#### R3: Juiste HTTP-status code
- Dubbele declaratie: HTTP 409 (Conflict) in plaats van 400 (Bad Request)
- Dit onderscheidt dit fouttype van validatiefouten

### Niet-functionele Requirements

- **Veiligheid**: AVG-compliant (geen PII in logs)
- **Data-integriteit**: Geen dubbeltellingen in vergoedingen
- **Testbaarheid**: Volledig testdekking van beide scenario's
- **Scope**: Wijzigingen alleen in `src/declaraties/` en `src/server.js`

---

## Acceptatiecriteria

1. ✓ Er wordt nergens een IBAN gelogd. Log alleen personeelsnummer en declaratieId.
2. ✓ Een declaratie met hetzelfde personeelsnummer, dezelfde omschrijving en hetzelfde bedrag binnen 24 uur geeft een `DeclaratieFout` ("Deze declaratie is al ingediend").
3. ✓ De API geeft bij een dubbele declaratie status 409 in plaats van 400.
4. ✓ Tests voor beide gevallen.

---

## Betrokken Bestanden

### Input Files (te analyseren/wijzigen)
- `src/declaraties/declaratie.js` - Declaratie-domeinlogica
- `src/server.js` - HTTP API en logging
- `test/` - Bestaande tests

### Output
- Pull request met wijzigingen
- Tests in `test/declaraties.test.js`
- Security-paragraaf in PR-beschrijving

---

## Autonomie & Controle

**Autonomie**: Code- en test-wijzigingen in `src/declaraties/`, `src/server.js` en `test/`.

**Menselijke Controle**:
1. Plan moet worden goedgekeurd
2. Review door een developer
3. Review door security-auditor-agent

---

## Technieken & Overwegingen

### Logging
- Implementatie: Gebruiker `console.log()` of logging-library?
- Sensitiviteit: Alle logs controleren op IBAN-data
- Logs moet opgeschoond worden, niet alleen toekomstige logs

### Dubbele-detectie
- Storage: Hoe persistent worden eerdere declaraties? (Array, database, in-memory?)
- Timing: Exacte definitie van "24 uur"
- Matching-logica: Exact match personeelsnummer + omschrijving + bedrag

### Error Handling
- `DeclaratieFout` exception met juiste message
- HTTP 409 (Conflict) response
- Onderscheid met andere 400 errors

---

## Vragen voor Verheldering

1. Hoe wordt de persistentie van declaraties opgelost? (Huidige implementatie?)
2. Wat is de exacte bereking van "24 uur" - vanaf welke timestamp?
3. Zijn er huidige logs die schoongemaakt moeten worden, of alleen toekomstige logs?
4. Hoe wordt `DeclaratieFout` momenteel gedefinieerd en gegooid?

---

## Volgende Fase

**Planning**: 
- Analyseer huidige code in `src/declaraties/` en `src/server.js`
- Bepaal exact waar IBAN-logging plaatsvindt
- Definieer dubbele-detectie logica
- Maak implementatieplan
