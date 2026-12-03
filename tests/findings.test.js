/* Tests untuk findings.js (M3) — jalankan: node --test tests/ */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../findings.js');

const TODAY = '2026-06-24';
const AUDIT = '2026-11-20';

function finding(over) {
  return Object.assign({
    id: 'f1', title: 't', aspect: 'lainnya', severity: 'minor',
    status: 'open', due: null, blocksCompliance: false, followups: []
  }, over);
}

test('severityOf: eksplisit menang, aspect jadi fallback', () => {
  assert.equal(F.severityOf(finding({ severity: 'kritis' })), 'kritis');
  assert.equal(F.severityOf(finding({ severity: undefined, aspect: 'kinerja' })), 'kritis');
  assert.equal(F.severityOf(finding({ severity: undefined, aspect: 'dokumen' })), 'mayor');
  assert.equal(F.severityOf(finding({ severity: undefined, aspect: 'lainnya' })), 'minor');
});

test('priorityOf: tabel prioritas severity x urgensi x blocksCompliance', () => {
  const cases = [
    // [overrides, expected]
    [{ severity: 'kritis', blocksCompliance: true, due: '2026-06-30' }, 'kritis'],   // 3+2+1=6
    [{ severity: 'kritis', blocksCompliance: true, due: '2026-08-01' }, 'tinggi'],   // 3+0+1=4
    [{ severity: 'kritis', blocksCompliance: false, due: '2026-08-01' }, 'sedang'],   // 3+0+0=3
    [{ severity: 'mayor', blocksCompliance: true, due: '2026-06-20' }, 'kritis'],     // 2+2+1=5 (lewat tenggat)
    [{ severity: 'mayor', blocksCompliance: false, due: '2026-06-20' }, 'tinggi'],    // 2+2+0=4
    [{ severity: 'minor', blocksCompliance: false, due: '2026-06-20' }, 'sedang'],    // 1+2+0=3
    [{ severity: 'minor', blocksCompliance: false, due: '2026-12-01' }, 'rendah'],    // 1+0+0=1
    [{ severity: 'kritis', blocksCompliance: true, due: null, status: 'closed' }, 'rendah'] // closed selalu rendah
  ];
  for (const [over, expected] of cases) {
    assert.equal(F.priorityOf(finding(over), { today: TODAY, auditDate: AUDIT }), expected,
      JSON.stringify(over));
  }
});

test('priorityOf: due kosong jatuh ke urgensi auditDate', () => {
  const f = finding({ severity: 'minor', due: null });
  // audit 2026-11-20 vs today 2026-06-24 = 149 hari -> urgensi 0 -> skor 1 -> rendah
  assert.equal(F.priorityOf(f, { today: TODAY, auditDate: AUDIT }), 'rendah');
  const near = finding({ severity: 'minor', due: null });
  // auditDate 5 hari lagi -> urgensi 2 -> skor 3 -> sedang
  assert.equal(F.priorityOf(near, { today: TODAY, auditDate: '2026-06-29' }), 'sedang');
});

test('slaOf: batas tanggal tepat', () => {
  assert.equal(F.slaOf(finding({ status: 'closed', due: '2026-06-01' }), TODAY), 'closed');
  assert.equal(F.slaOf(finding({ status: 'open', due: '2026-06-23' }), TODAY), 'overdue'); // kemarin
  assert.equal(F.slaOf(finding({ status: 'open', due: TODAY }), TODAY), 'due_soon');        // hari ini
  assert.equal(F.slaOf(finding({ status: 'open', due: '2026-07-01' }), TODAY), 'due_soon'); // +7
  assert.equal(F.slaOf(finding({ status: 'open', due: '2026-07-02' }), TODAY), 'on_track'); // +8
  assert.equal(F.slaOf(finding({ status: 'open', due: null }), TODAY), 'on_track');
});

test('transition: hanya open->in_process->closed yang legal', () => {
  const open = finding({ status: 'open' });
  const proc = F.transition(open, 'in_process', { by: 'Budi', note: 'mulai', at: 'AT1' });
  assert.ok(proc);
  assert.equal(proc.status, 'in_process');
  assert.equal(proc.followups[0].at, 'AT1');
  assert.equal(proc.followups[0].by, 'Budi');
  assert.equal(proc.followups[0].note, 'mulai');
  assert.equal(open.status, 'open', 'input tidak dimutasi');

  const closed = F.transition(proc, 'closed', { by: 'Budi', note: 'selesai', at: 'AT2' });
  assert.ok(closed);
  assert.equal(closed.status, 'closed');
  assert.equal(closed.followups.length, 2);

  assert.equal(F.transition(open, 'closed', {}), null, 'open->closed ditolak');
  assert.equal(F.transition(closed, 'open', {}), null, 'closed->open ditolak');
  assert.equal(F.transition(open, 'open', {}), null, 'status sama ditolak');
  assert.equal(F.transition(null, 'in_process', {}), null);
});
