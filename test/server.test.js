import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { maakServer } from '../src/server.js';

let server;
let basis;

before(async () => {
  server = maakServer();
  await new Promise((resolve) => server.listen(0, resolve));
  basis = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /health geeft status ok', async () => {
  const res = await fetch(`${basis}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('POST /vergoeding met ongeldige invoer geeft 400', async () => {
  const res = await fetch(`${basis}/vergoeding`, { method: 'POST', body: '{"categorie":"maaltijd"}' });
  assert.equal(res.status, 400);
});

test('onbekende route geeft 404', async () => {
  const res = await fetch(`${basis}/bestaat-niet`);
  assert.equal(res.status, 404);
});

test('POST /declaraties onderscheidt registratie, duplicaat en ongeldige invoer', async (t) => {
  t.mock.method(console, 'log', () => {});
  const invoer = { personeelsnummer: 'P-123456', iban: 'NL00TEST0000000000', omschrijving: 'Zakelijke lunch', bedrag: 20 };
  const post = (body) => fetch(`${basis}/declaraties`, { method: 'POST', body: JSON.stringify(body) });
  const eerste = await post(invoer);
  assert.equal(eerste.status, 201);
  assert.deepEqual(Object.keys(await eerste.json()).sort(), ['declaratieId', 'status']);
  const tweede = await post(invoer);
  assert.equal(tweede.status, 409);
  assert.deepEqual(await tweede.json(), { fout: 'Deze declaratie is al ingediend' });
  assert.equal((await post({ ...invoer, bedrag: 0 })).status, 400);
});

test('fout bij ongeldige declaratie-JSON geeft geen invoerfragment terug', async () => {
  const res = await fetch(`${basis}/declaraties`, { method: 'POST', body: 'NL00TEST0000000000' });
  assert.equal(res.status, 400);
  assert.ok(!(await res.text()).includes('NL00TEST0000000000'));
});
