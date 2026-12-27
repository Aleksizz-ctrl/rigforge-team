import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../app.js';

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
