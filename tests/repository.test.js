/* tests untuk repository.js (M5) — contract suite pada adapter local
 * dengan storage & blob backend palsu (node --test, tanpa IndexedDB). */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { createRepository, createMemoryBackend } = require('../repository.js');

function fakeStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
    _map: m
  };
}

function makeRepo() {
  return createRepository({ storage: fakeStorage(), blobBackend: createMemoryBackend() });
}

test('collection: get null untuk key kosong; set/get roundtrip', () => {
  const r = makeRepo();
  assert.strictEqual(r.get('state'), null);
  r.set('state', { a: 1, b: [2, 3] });
  assert.deepStrictEqual(r.get('state'), { a: 1, b: [2, 3] });
});

test('collection: subscribe menerima nilai baru; unsubscribe berhenti', () => {
  const r = makeRepo();
  const seen = [];
  const off = r.subscribe('c', v => seen.push(v));
  r.set('c', 1);
  r.set('c', 2);
  off();
  r.set('c', 3);
  assert.deepStrictEqual(seen, [1, 2]);
});

test('collection: subscriber gagal tidak menghentikan yang lain', () => {
  const r = makeRepo();
  const ok = [];
  r.subscribe('x', () => { throw new Error('boom'); });
  r.subscribe('x', v => ok.push(v));
  r.set('x', 'y');
  assert.deepStrictEqual(ok, ['y']);
});

test('blob: put/url/has/remove roundtrip', async () => {
  const r = makeRepo();
  const id = await r.blob.put('b1', new Blob(['halo'], { type: 'text/plain' }));
  assert.strictEqual(id, 'b1');
  assert.strictEqual(await r.blob.has('b1'), true);
  const url = await r.blob.url('b1');
  assert.ok(typeof url === 'string' && url.length > 0);
  assert.strictEqual(await r.blob.url('b1'), url); // cache
  await r.blob.remove('b1');
  assert.strictEqual(await r.blob.has('b1'), false);
  assert.strictEqual(await r.blob.url('b1'), null);
});

test('blob: put menerima dataUrl dan Uint8Array', async () => {
  const r = makeRepo();
  await r.blob.put('d1', { dataUrl: 'data:text/plain;base64,aGVsbG8=' });
  assert.strictEqual(await r.blob.has('d1'), true);
  await r.blob.put('u1', new TextEncoder().encode('abc'));
  assert.strictEqual(await r.blob.has('u1'), true);
});

test('blob: url untuk id tak dikenal -> null, has -> false', async () => {
  const r = makeRepo();
  assert.strictEqual(await r.blob.url('tidak-ada'), null);
  assert.strictEqual(await r.blob.has('tidak-ada'), false);
});
