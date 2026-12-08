// Declaraties van medewerkers van Veilig Verzekerd.
// Opslag in het geheugen: genoeg voor de oefening.
import { BON_VERPLICHT_BOVEN } from '../vergoeding/tarieven.js';

const declaraties = new Map();
let volgnummer = 1000;

export class DeclaratieFout extends Error {
  constructor(message) {
    super(message);
    this.name = 'DeclaratieFout';
  }

}

export class DubbeleDeclaratieFout extends DeclaratieFout {
  constructor() {
    super('Deze declaratie is al ingediend');
    this.name = 'DubbeleDeclaratieFout';
  }
}

/**
 * Registreert een nieuwe declaratie.
 *
 * @param {object} declaratie
 * @param {string} declaratie.personeelsnummer  bv. "P-123456"
 * @param {string} declaratie.iban              rekeningnummer voor de uitbetaling
 * @param {string} declaratie.omschrijving      waarvoor de kosten zijn gemaakt
 * @param {number} declaratie.bedrag            uit te keren bedrag in euro's
 * @param {boolean} [declaratie.bon]            is er een bon bijgevoegd?
 * @returns {{ declaratieId: string, status: string }}
 */
export function registreerDeclaratie(declaratie) {
  valideer(declaratie);

  const ontvangenOp = new Date();
  const vensterStart = ontvangenOp.getTime() - 24 * 60 * 60 * 1000;
  for (const eerdere of declaraties.values()) {
    if (eerdere.personeelsnummer === declaratie.personeelsnummer &&
        eerdere.omschrijving === declaratie.omschrijving &&
        eerdere.bedrag === declaratie.bedrag &&
        Date.parse(eerdere.ontvangenOp) >= vensterStart) {
      throw new DubbeleDeclaratieFout();
    }
  }

  const declaratieId = `DC-${++volgnummer}`;
  const status = !declaratie.bon && declaratie.bedrag > BON_VERPLICHT_BOVEN ? 'bon-nodig' : 'ingediend';
  declaraties.set(declaratieId, {
    ...declaratie,
    declaratieId,
    status,
    ontvangenOp: ontvangenOp.toISOString(),
  });

  console.log({ personeelsnummer: declaratie.personeelsnummer, declaratieId });
  return { declaratieId, status };
}

export function haalDeclaratie(declaratieId) {
  return declaraties.get(declaratieId) ?? null;
}

export function _resetVoorTests() {
  declaraties.clear();
  volgnummer = 1000;
}

function valideer(declaratie) {
  if (!declaratie || typeof declaratie !== 'object') {
    throw new DeclaratieFout('Declaratie ontbreekt.');
  }
  if (typeof declaratie.personeelsnummer !== 'string' || !/^P-\d{6}$/.test(declaratie.personeelsnummer)) {
    throw new DeclaratieFout('Personeelsnummer heeft niet het formaat P-123456.');
  }
  if (!/^NL\d{2}[A-Z]{4}\d{10}$/.test(declaratie.iban ?? '')) {
    throw new DeclaratieFout('IBAN moet bestaan uit NL, twee cijfers, vier hoofdletters en tien cijfers.');
  }
  if (typeof declaratie.omschrijving !== 'string' || declaratie.omschrijving.trim().length < 10) {
    throw new DeclaratieFout('Omschrijving moet minimaal 10 tekens zijn.');
  }
  if (typeof declaratie.bedrag !== 'number' || declaratie.bedrag <= 0) {
    throw new DeclaratieFout('Bedrag moet een positief getal zijn.');
  }
}
