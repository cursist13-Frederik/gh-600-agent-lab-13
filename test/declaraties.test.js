import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registreerDeclaratie, haalDeclaratie, DeclaratieFout, _resetVoorTests } from '../src/declaraties/declaratie.js';

const declaratie = {
  personeelsnummer: 'P-123456',
  iban: 'NL91ABNA0417164300',
  omschrijving: 'Lunch met klant na de workshop in Apeldoorn.',
  bedrag: 27.5,
  bon: true,
};

beforeEach((t) => {
  _resetVoorTests();
  t.mock.method(console, 'log', () => {});
});

test('registratie logt alleen personeelsnummer en declaratieId', () => {
  const { declaratieId } = registreerDeclaratie(declaratie);
  const calls = console.log.mock.calls;
  assert.equal(calls.length, 1);
  const args = calls[0].arguments;
  assert.equal(args.length, 1);
  const [velden] = args;
  assert.equal(typeof velden, 'object');
  assert.deepEqual(Object.keys(velden).sort(), ['declaratieId', 'personeelsnummer']);
  assert.ok(velden.declaratieId === declaratieId);
  assert.ok(velden.personeelsnummer === declaratie.personeelsnummer);
});

test('duplicaat tot en met 24 uur geweigerd zonder het venster te verlengen', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1) });
  registreerDeclaratie(declaratie);
  t.mock.timers.tick(24 * 60 * 60 * 1000);
  assert.throws(() => registreerDeclaratie({ ...declaratie, bon: false, iban: 'NL00TEST0000000000' }),
    (err) => err instanceof DeclaratieFout && err.message === 'Deze declaratie is al ingediend');
  assert.equal(console.log.mock.calls.length, 1);
  t.mock.timers.tick(1);
  assert.equal(registreerDeclaratie(declaratie).declaratieId, 'DC-1002');
});

test('verschil in een van de drie sleutelvelden levert een nieuwe declaratie op', () => {
  registreerDeclaratie(declaratie);
  for (const verschil of [{ personeelsnummer: 'P-123457' }, { omschrijving: 'Andere zakelijke lunch' }, { bedrag: 27.51 }]) {
    assert.doesNotThrow(() => registreerDeclaratie({ ...declaratie, ...verschil }));
  }
});

test('declaratie met bon wordt ingediend', () => {
  const { declaratieId, status } = registreerDeclaratie(declaratie);
  assert.equal(declaratieId, 'DC-1001');
  assert.equal(status, 'ingediend');
});

test('declaratie zonder bon boven 50 euro wacht op de bon', () => {
  const { status } = registreerDeclaratie({ ...declaratie, bedrag: 75, bon: false });
  assert.equal(status, 'bon-nodig');
});

test('ingediende declaratie is op te halen', () => {
  const { declaratieId } = registreerDeclaratie(declaratie);
  assert.equal(haalDeclaratie(declaratieId).personeelsnummer, 'P-123456');
});

test('ongeldig personeelsnummer wordt geweigerd', () => {
  assert.throws(() => registreerDeclaratie({ ...declaratie, personeelsnummer: '123' }), DeclaratieFout);
});

test('te korte omschrijving wordt geweigerd', () => {
  assert.throws(() => registreerDeclaratie({ ...declaratie, omschrijving: 'lunch' }), DeclaratieFout);
});
