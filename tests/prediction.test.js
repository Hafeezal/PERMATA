/* tests untuk prediction.js (M2) — node --test */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../prediction.js');

function snap(over) {
  return Object.assign({
    proper: { compliance: { score: 92 }, beyond: { score: 75 } },
    findings: { open: 2, inProcess: 1, closed: 1 },
    b3: { overdueCount: 0, nearCount: 0 },
    monitoring: { overParams: [], summary: {} }
  }, over || {});
}

const OPTS = { today: '2026-06-24', auditDate: '2026-11-20' };

test('project: tiap cabang peringkat aturan', () => {
  // Emas: comp>=95, beyond>=85, open<=1, tanpa blocker
  let r = P.project(snap({
    proper: { compliance: { score: 96 }, beyond: { score: 88 } },
    findings: { open: 1 }
  }), OPTS);
  assert.strictEqual(r.rank, 'Emas');

  // Hijau: comp>=90, beyond>=70, tanpa blocker
  r = P.project(snap({
    proper: { compliance: { score: 92 }, beyond: { score: 75 } },
    findings: { open: 3 }
  }), OPTS);
  assert.strictEqual(r.rank, 'Hijau');

  // Merah: blocker + sisa hari <= 14
  r = P.project(snap({
    proper: { compliance: { score: 60 }, beyond: { score: 50 } },
    b3: { overdueCount: 1 }
  }), { today: '2026-06-24', auditDate: '2026-07-01' });
  assert.strictEqual(r.rank, 'Merah');

  // Biru: default (blocker tapi waktu masih longgar / skor menengah)
  r = P.project(snap({
    proper: { compliance: { score: 80 }, beyond: { score: 60 } }
  }), OPTS);
  assert.strictEqual(r.rank, 'Biru');
});

test('project: blocker tanpa deadline dekat tidak langsung Merah', () => {
  const r = P.project(snap({
    proper: { compliance: { score: 60 }, beyond: { score: 50 } },
    b3: { overdueCount: 2 }
  }), OPTS);
  assert.strictEqual(r.rank, 'Biru'); // comp<70 -> blocker, tapi daysLeft ~149 > 14
});

test('project: drivers leave-one-out hanya memuat input yang menaikkan rank', () => {
  const r = P.project(snap({
    proper: { compliance: { score: 91 }, beyond: { score: 60 } },
    findings: { open: 3 },
    monitoring: { overParams: ['Kebisingan'] }
  }), OPTS);
  // baseline Biru (beyond 60 <70, overParams 1 ok? overParams<=1 hijau but beyond<70 -> biru)
  assert.strictEqual(r.rank, 'Biru');
  const keys = r.drivers.map(d => d.key);
  assert.ok(keys.includes('beyondPct'), 'beyondPct harus jadi driver');
  assert.ok(!keys.includes('compliancePct'), 'comp 91->100 tidak mengubah rank, bukan driver');
  assert.ok(r.drivers.every(d => d.contribution > 0));
});

test('whatIf: override menaikkan rank dan probabilityShift positif', () => {
  const base = snap({
    proper: { compliance: { score: 80 }, beyond: { score: 60 } }
  });
  const w = P.whatIf(base, { compliancePct: 96, beyondPct: 88, openFindings: 0 }, OPTS);
  assert.ok(w.scenario.rankIdx > w.baseline.rankIdx, 'skenario harus lebih tinggi');
  assert.strictEqual(w.delta.rankChange, w.scenario.rankIdx - w.baseline.rankIdx);
  assert.ok(w.delta.probabilityShift > 0, 'probabilityShift harus positif');
});

test('whatIf: override tidak memutasi snapshot dan delta driversChanged terisi', () => {
  const base = snap({ proper: { compliance: { score: 80 }, beyond: { score: 60 } } });
  const before = JSON.stringify(base);
  const w = P.whatIf(base, { compliancePct: 50 }, OPTS);
  assert.strictEqual(JSON.stringify(base), before);
  assert.ok(Array.isArray(w.delta.driversChanged));
});

test('simulate: seed sama -> distribusi identik; seed beda -> umumnya beda', () => {
  const s = snap({});
  const a = P.simulate(s, Object.assign({ runs: 500, seed: 7 }, OPTS));
  const b = P.simulate(s, Object.assign({ runs: 500, seed: 7 }, OPTS));
  assert.deepStrictEqual(a.probabilities, b.probabilities);
  assert.deepStrictEqual(a.histogram, b.histogram);
  const c = P.simulate(s, Object.assign({ runs: 500, seed: 8 }, OPTS));
  assert.notDeepStrictEqual(a.samples, c.samples);
  // probabilitas total ~1
  const sum = a.probabilities.merah + a.probabilities.biru + a.probabilities.hijau + a.probabilities.emas;
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test('simulate: runs default & cap; degenerate snapshot tidak throw', () => {
  const deg = P.simulate({}, OPTS);
  assert.strictEqual(deg.runs, 2000);
  assert.ok(deg.p10 && deg.p50 && deg.p90);
  const capped = P.simulate(snap({}), Object.assign({ runs: 99999, seed: 1 }, OPTS));
  assert.strictEqual(capped.runs, 5000);
});

test('inputsOf: override daysLeft null diperlakukan jauh (bukan Merah palsu)', () => {
  const inputs = P.inputsOf(snap({}), { today: null, auditDate: null });
  assert.strictEqual(inputs.daysLeft, null);
  const r = P.project(snap({ proper: { compliance: { score: 50 } } }), { today: null, auditDate: null });
  // comp 50 -> blocker, tapi daysLeft null -> 999 -> bukan Merah
  assert.notStrictEqual(r.rank, 'Merah');
});
