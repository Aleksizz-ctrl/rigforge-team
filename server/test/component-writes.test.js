import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';

const part = { name: 'Test CPU', category: 'cpu', price: 42000 };

async function start(t) {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/api/components';
  return (method, path = '', body) => fetch(url + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

test('POST creates a component, trims its name and assigns its own ID', async t => {
  const request = await start(t);
  const response = await request('POST', '', { ...part, name: ' Test CPU ', id: 1, price: 0 });
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.ok(Number.isSafeInteger(created.id) && created.id > 0 && created.id !== 1);
  assert.deepEqual(created, { ...part, price: 0, id: created.id });
  const saved = await request('GET', '/' + created.id);
  assert.deepEqual(await saved.json(), created);
});

test('PUT replaces all editable fields and preserves the URL ID', async t => {
  const request = await start(t);
  const created = await (await request('POST', '', part)).json();
  const path = '/' + created.id;
  const replacement = { name: 'Test RAM', price: 9200, category: 'ram' };
  const response = await request('PUT', path, { ...replacement, id: 1 });
  assert.equal(response.status, 200);
  const expected = { id: created.id, ...replacement };
  assert.deepEqual(await response.json(), expected);
  assert.deepEqual(await (await request('GET', path)).json(), expected);
  assert.equal((await request('PUT', '/999999', part)).status, 404);
});

test('DELETE returns an empty 204 and subsequent requests see a missing component', async t => {
  const request = await start(t);
  const created = await (await request('POST', '', part)).json();
  const path = '/' + created.id;
  const response = await request('DELETE', path);
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
  assert.equal((await request('GET', path)).status, 404);
  assert.equal((await request('DELETE', path)).status, 404);
});

test('POST and PUT reject invalid bodies without changing the catalog', async t => {
  const request = await start(t);
  const initial = await (await request('GET')).json();
  const invalidBodies = [
    undefined, [], {}, { name: 'CPU', category: 'cpu' },
    { ...part, name: '  ' }, { ...part, name: 42 },
    { ...part, category: 'unknown' }, { ...part, category: 1 },
    { ...part, price: '10' }, { ...part, price: -1 }
  ];

  for (const [method, path] of [['POST', ''], ['PUT', '/1']]) {
    for (const body of invalidBodies) {
      const response = await request(method, path, body);
      assert.equal(response.status, 400);
      assert.ok((await response.json()).message);
    }
  }

  for (const method of ['PUT', 'DELETE']) {
    assert.equal((await request(method, '/abc', part)).status, 400);
  }
  assert.deepEqual(await (await request('GET')).json(), initial);
});
