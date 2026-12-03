/* tests/state-reset.test.js — mode kosong & muat ulang demo (state.js) */
'use strict';
const test = require('node:test');
const assert = require('node:assert');

global.window = global;
require('../state.js');
const S = global.PERMATA.state;

test('default state = seed: findings & settings terisi', () => {
  assert.ok(S.findings().length >= 3);
  assert.strictEqual(S.demoCleared(), false);
});

test('reset({empty:true}) mengosongkan semua record user', () => {
  S.ensureEvidenceSeed([{ id: 'evr-x', program: 'PROPER' }]);
  S.ensureMeasurementsSeed([{ id: 'm1' }]);
  S.ensureB3Seed([{ id: 't1' }], [{ id: 'r1' }]);
  S.reset({ empty: true });
  assert.deepStrictEqual(S.findings(), []);
  assert.deepStrictEqual(S.evidenceRecords(), []);
  assert.deepStrictEqual(S.measurements(), []);
  assert.deepStrictEqual(S.b3Records(), []);
  assert.strictEqual(S.demoCleared(), true);
});

test('lazy-seed tidak membangkitkan data setelah clear', () => {
  S.ensureEvidenceSeed([{ id: 'evr-seed' }]);
  S.ensureMeasurementsSeed([{ id: 'm-seed' }]);
  S.ensureB3Seed([{ id: 't' }], [{ id: 'r' }]);
  assert.strictEqual(S.evidenceRecords().length, 0);
  assert.strictEqual(S.measurements().length, 0);
  assert.strictEqual(S.b3Records().length, 0);
});

test('reset() biasa mengembalikan seed penuh', () => {
  S.reset();
  assert.ok(S.findings().length >= 3);
  assert.strictEqual(S.demoCleared(), false);
  S.ensureEvidenceSeed([{ id: 'evr-back' }]);
  assert.ok(S.evidenceRecords().length > 0);
});
