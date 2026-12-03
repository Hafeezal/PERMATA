/* tests untuk evidence.js (M4) — node --test */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../evidence.js');
const { createRepository, createMemoryBackend } = require('../repository.js');

function fakeStorage() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}
function makeRepo() {
  return createRepository({ storage: fakeStorage(), blobBackend: createMemoryBackend() });
}

test('validateFile: MIME aneh ditolak, ukuran dibatasi per jenis', () => {
  assert.strictEqual(E.validateFile({ name: 'a.exe', size: 100, type: 'application/x-msdownload' }).ok, false);
  assert.strictEqual(E.validateFile({ name: 'big.pdf', size: E.LIMITS.pdf + 1, type: 'application/pdf' }).ok, false);
  assert.strictEqual(E.validateFile({ name: 'big.jpg', size: E.LIMITS.image + 1, type: 'image/jpeg' }).ok, false);
  assert.strictEqual(E.validateFile({ name: 'ok.pdf', size: 1000, type: 'application/pdf' }).ok, true);
  assert.strictEqual(E.validateFile({ name: 'ok.png', size: 1000, type: 'image/png' }).ok, true);
});

test('ingestFiles: accepted punya blobId & blob tersimpan; rejected beralasan', async () => {
  const repo = makeRepo();
  const res = await E.ingestFiles([
    new File(['img'], 'foto.png', { type: 'image/png' }),
    { name: 'virus.exe', size: 10, type: 'application/x-msdownload' }
  ], repo);
  assert.strictEqual(res.accepted.length, 1);
  assert.strictEqual(res.rejected.length, 1);
  assert.ok(res.rejected[0].reason.length > 0);
  const acc = res.accepted[0];
  assert.ok(acc.blobId);
  assert.strictEqual(await repo.blob.has(acc.blobId), true);
});

test('recordBlobIds + deleteRecordBlobs melepas semua blob', async () => {
  const repo = makeRepo();
  const res = await E.ingestFiles([
    new File(['a'], 'a.png', { type: 'image/png' }),
    new File(['b'], 'b.pdf', { type: 'application/pdf' })
  ], repo);
  const rec = { photos: [res.accepted[0]], documents: [res.accepted[1]] };
  const ids = E.recordBlobIds(rec);
  assert.strictEqual(ids.length, 2);
  await E.deleteRecordBlobs(rec, repo);
  for (const id of ids) assert.strictEqual(await repo.blob.has(id), false);
});

test('migrateInlineData: dataUrl -> blobId, dataUrl dihapus', async () => {
  const repo = makeRepo();
  const stateObj = {
    evidenceRecords: [{
      id: 'r1',
      photos: [{ id: 'p1', name: 'a.png', size: 3, dataUrl: 'data:image/png;base64,aGk=' }],
      documents: []
    }]
  };
  const res = await E.migrateInlineData(stateObj, repo);
  assert.strictEqual(res.converted, 1);
  const f = stateObj.evidenceRecords[0].photos[0];
  assert.ok(!f.dataUrl);
  assert.ok(f.blobId);
  assert.strictEqual(await repo.blob.has(f.blobId), true);
});

test('fileUrl: dataUrl warisan didahulukan, blobId pakai cache', async () => {
  assert.strictEqual(E.fileUrl({ dataUrl: 'data:x' }), 'data:x');
  assert.strictEqual(E.fileUrl({ name: 'a' }), '');
  E._urlCache['b-test'] = 'blob:fake/1';
  assert.strictEqual(E.fileUrl({ blobId: 'b-test' }), 'blob:fake/1');
  delete E._urlCache['b-test'];
});
