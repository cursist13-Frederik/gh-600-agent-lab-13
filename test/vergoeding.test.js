import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berekenVergoeding, vergoedeKilometers, parseBedrag, VergoedingFout } from '../src/vergoeding/bereken.js';
import { GOEDKEURINGSNIVEAU_MANAGER, GOEDKEURINGSNIVEAU_TEAMLEIDER } from '../src/vergoeding/tarieven.js';

test('goedkeuringsniveaus zijn vastgelegd als constanten', () => {
  assert.equal(GOEDKEURINGSNIVEAU_MANAGER, 'manager');
  assert.equal(GOEDKEURINGSNIVEAU_TEAMLEIDER, 'teamleider');
});

test('maaltijd onder het maximum wordt volledig vergoed', () => {
  const { uitTeKeren } = berekenVergoeding({ categorie: 'maaltijd', bedrag: 18.5 });
  assert.equal(uitTeKeren, 18.5);
});

test('nul kilometer geeft geen vergoeding', () => {
  assert.equal(vergoedeKilometers(0), 0);
});

test('maximaal 150 kilometer per declaratie', () => {
  assert.equal(vergoedeKilometers(200), 150);
});

test('bedrag met een komma wordt goed gelezen', () => {
  assert.equal(parseBedrag('12,50'), 12.5);
});

test('euroteken en spaties worden genegeerd', () => {
  assert.equal(parseBedrag(' € 7,95'), 7.95);
});

test('maaltijd boven het maximum wordt afgetopt, ov niet', () => {
  const maaltijd = berekenVergoeding({ categorie: 'maaltijd', bedrag: 45 });
  assert.equal(maaltijd.uitTeKeren, 30);
  assert.equal(maaltijd.opbouw.afgetopt, true);
  assert.equal(berekenVergoeding({ categorie: 'ov', bedrag: 45 }).uitTeKeren, 45);
});

test('goedkeuring van ov volgt de grens van het uit te keren bedrag', () => {
  for (const [bedrag, goedkeuring] of [[250, 'teamleider'], [250.01, 'manager']]) {
    assert.deepEqual(berekenVergoeding({ categorie: 'ov', bedrag }), {
      uitTeKeren: bedrag,
      opbouw: { categorie: 'ov', ingediend: bedrag, maximum: null, afgetopt: false, goedkeuring },
    });
  }
});

test('goedkeuring van hotel volgt het afgetopte bedrag', () => {
  assert.deepEqual(berekenVergoeding({ categorie: 'hotel', bedrag: 300 }), {
    uitTeKeren: 250,
    opbouw: { categorie: 'hotel', ingediend: 300, maximum: 250, afgetopt: true, goedkeuring: 'teamleider' },
  });
});

test('goedkeuring volgt het afgeronde uit te keren bedrag', () => {
  const resultaat = berekenVergoeding({ categorie: 'ov', bedrag: 250.004 });
  assert.equal(resultaat.uitTeKeren, 250);
  assert.equal(resultaat.opbouw.goedkeuring, 'teamleider');
});

test('kilometervergoeding bevat goedkeuring en bestaande opbouw', () => {
  assert.deepEqual(berekenVergoeding({ categorie: 'kilometers', kilometers: 151 }), {
    uitTeKeren: 34.5,
    opbouw: { categorie: 'kilometers', kilometers: 151, vergoedeKilometers: 150, tarief: 0.23, goedkeuring: 'teamleider' },
  });
});

test('onbekende categorie wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'cadeau', bedrag: 20 }), VergoedingFout);
});

test('bedrag van nul wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'hotel', bedrag: '0,00' }), VergoedingFout);
});
