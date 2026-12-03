/* Tests untuk snapshot.js (M1) — jalankan: node --test tests/ */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createSnapshot } = require('../snapshot.js');

const SCOPE = { period: '2025/2026', facility: 'tbbm-a' };

function fakeDeps(over) {
  const findings = [
    { id: 'a', status: 'open', severity: 'kritis', pic: 'Budi', due: '2026-06-20' },
    { id: 'b', status: 'in_process', severity: 'mayor', pic: 'Budi', due: '2026-07-01' },
    { id: 'c', status: 'closed', severity: 'minor', pic: 'Ani', due: '2026-06-01' }
  ];
  const listeners = [];
  const state = {
    findings: () => findings,
    evidenceRecords: () => [
      { program: 'PROPER', status: 'Selesai' },
      { program: 'PERCA', status: 'Sedang Berjalan' },
      { program: 'ISO 14001', status: 'Selesai' }
    ],
    subscribe: fn => { listeners.push(fn); return () => {}; },
    _emit: () => listeners.forEach(fn => fn())
  };
  const deps = Object.assign({
    state,
    data: { TODAY: '2026-06-24' },
    findings: require('../findings.js'),
    readiness: {
      properSnapshot: s => ({ scope: s, overall: 98, rank: 'Hijau', rankTone: 'green', compliance: { score: 100 }, beyond: { score: 96 }, evidence: { pct: 80 } }),
      criteriaRows: g => [{ criterion: { id: g + '-1' }, score: 100 }]
    },
    percaCalc: { index: () => 77, TARGET: 90, rows: () => [{ aspect: { id: 'pc-01' }, score: 75 }] },
    iso14001Calc: { index: () => 92, TARGET: 90, rows: () => [{ clause: { id: 'k-4' }, score: 95 }] },
    monitoringCalc: {
      params: [{ name: 'Kebisingan', id: 'p1' }],
      status: () => ({ key: 'over' }),
      summary: () => ({ total: 24, ok: 16, over: 1 }),
      categorySummary: () => ({ fisik: 5 })
    },
    b3Inventory: { summary: () => ({ totalCount: 7, storedCount: 4, overdueCount: 0, nearCount: 0, alerts: [] }) }
  }, over || {});
  return { deps, state, findings };
}

test('buildSnapshot: state sama -> snapshot identik (memoised)', () => {
  const { deps } = fakeDeps();
  const snap = createSnapshot(deps);
  const a = snap.build(SCOPE);
  const b = snap.build(SCOPE);
  assert.equal(a, b, 'cache harus mengembalikan objek yang sama');
  assert.equal(a.proper.overall, 98);
  assert.equal(a.perca.index, 77);
  assert.equal(a.iso14001.index, 92);
  assert.equal(a.monitoring.summary.total, 24);
  assert.deepEqual(a.monitoring.overParams, ['Kebisingan']);
  assert.equal(a.b3.storedCount, 4);
});

test('findings roll-up cocok dengan daftar input', () => {
  const { deps, findings } = fakeDeps();
  const snap = createSnapshot(deps).build(SCOPE);
  assert.equal(snap.findings.total, findings.length);
  assert.equal(snap.findings.open, 1);
  assert.equal(snap.findings.inProcess, 1);
  assert.equal(snap.findings.closed, 1);
  assert.equal(snap.findings.overdue, 1, 'due 2026-06-20 < today 2026-06-24');
  assert.equal(snap.findings.criticalActive, 1);
  assert.deepEqual(snap.findings.picLoad, { Budi: 2 });
});

test('evidence coverage hanya menghitung verified/Selesai', () => {
  const { deps } = fakeDeps();
  const snap = createSnapshot(deps).build(SCOPE);
  assert.equal(snap.evidence.total, 3);
  assert.equal(snap.evidence.verified, 2);
  assert.deepEqual(snap.evidence.byProgram, { PROPER: 1, PERCA: 1, ISO14001: 1, other: 0 });
});

test('emit state -> versi naik, cache basi, snapshot baru', () => {
  const { deps, state } = fakeDeps();
  const snap = createSnapshot(deps);
  const a = snap.build(SCOPE);
  state._emit();
  const b = snap.build(SCOPE);
  assert.notEqual(a, b);
  assert.ok(snap.version() >= 1);
});

test('subscribe dipanggil saat state emit', () => {
  const { deps, state } = fakeDeps();
  const snap = createSnapshot(deps);
  let called = 0;
  snap.subscribe(() => { called += 1; });
  state._emit();
  assert.equal(called, 1);
});

test('scope berbeda -> cache terpisah', () => {
  const { deps } = fakeDeps();
  const snap = createSnapshot(deps);
  const a = snap.build(SCOPE);
  const b = snap.build({ period: '2024/2025', facility: 'tbbm-b' });
  assert.notEqual(a, b);
  assert.equal(b.scope.facility, 'tbbm-b');
});
