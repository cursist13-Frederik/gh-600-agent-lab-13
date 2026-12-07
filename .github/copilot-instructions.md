# Instructies voor Copilot: Veilig Verzekerd declaratiedesk

## Project
- Node.js 22, ES modules, **geen dependencies**. Voeg geen npm-pakketten toe.
- Tests met `node:test` en `node:assert/strict` in `test/`.
- Controleer altijd met `npm run check` (lint + tests) voordat je een pull request voorstelt.

## Werkwijze
- Begin bij een bug met een **falende test** die de bug reproduceert. Pas daarna de code aan.
- Houd wijzigingen klein en binnen de scope van het issue.
- Schrijf een plan in `docs/plannen/<issuenummer>-plan.md` als de taak meer dan één bestand in `src/` raakt.
- Beschrijf in elke pull request: wat veranderd is, waarom, hoe je het getest hebt (uitvoer `npm run check`), en risico's.

## Code
- Domeintermen in het Nederlands (`declaratie`, `vergoeding`, `categorie`), zoals bestaande code.
- Tarieven en constanten in `src/vergoeding/tarieven.js`, nooit los in rekencode.
- Fouten als `VergoedingFout` of `DeclaratieFout`; de server maakt daar een 4xx van.

## Grenzen
- Wijzig nooit `.github/workflows/`, `.github/hooks/`, `.github/agents/` of `package.json` tenzij het issue daar expliciet om vraagt.
- Push nooit rechtstreeks naar `main`.
- Log nooit persoonsgegevens zoals IBAN, en zet geen geheimen in code/logs/comments.
