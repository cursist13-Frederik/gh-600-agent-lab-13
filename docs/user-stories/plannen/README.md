# Plannen

Dit is de verzameling van **plannen** die door de agent `planner` worden geschreven.

## Naamgeving

Plannen heten `<issuenummer>-plan.md`, bijv: `101-plan.md`, `102-plan.md`

## Plan opzet

Elk plan bevat deze kopjes in deze volgorde:

- **Doel**: Wat moet bereikt worden
- **Analyse**: Welke code, problemen, relevante files
- **Stappen**: Wat te doen (niet hoe)
- **Tests**: Welke tests zijn nodig
- **Buiten scope**: Wat wordt niet opgelost
- **Risico's**: Wat kan fout gaan
- **Open vragen**: Nog te beantwoorden vragen

## Voorbeelden uit praktijk

Uit user stories zie je terug:
- **Input**: Welke bestanden aanpassen (`src/vergoeding/`, `src/declaraties/`)
- **Acceptatiecriteria**: Edge cases (€250.00 vs €250.01, dubbele declaraties)
- **Tests**: Unit tests per edge case, security-tests (IBAN niet loggen)
- **Grenzen**: Nooit `package.json`, `.github/workflows/` wijzigen

