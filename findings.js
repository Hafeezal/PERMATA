/* PERMATA - findings: lifecycle & prioritas temuan (modul murni, M3)
 * Berisi severityOf, priorityOf, slaOf, dan transition — tanpa DOM,
 * tanpa localStorage. Diekspor ganda: window.PERMATA.findings di browser
 * dan module.exports di Node agar bisa diuji via `node --test`.
 *
 * Aturan prioritas (terdokumentasi, deterministik):
 *   severity  : kritis=3, mayor=2, minor=1 (dari f.severity, atau inferensi aspect)
 *   urgensi   : daysLeft = due - today (fallback: auditDate - today bila due kosong)
 *               <0 (lewat tenggat) = 2, <=7 hari = 2, <=14 hari = 1, lainnya = 0
 *   blocksCompliance (menghambat kriteria ketaatan) = +1
 *   skor = severity + urgensi + blocks ; label:
 *     >=5 'kritis' · 4 'tinggi' · 3 'sedang' · <=2 'rendah'
 *
 * SLA: closed -> 'closed'; tanpa due -> 'on_track'; daysLeft < 0 -> 'overdue';
 * daysLeft <= 7 -> 'due_soon'; selain itu -> 'on_track'.
 *
 * Transisi legal hanya open -> in_process -> closed (linear, tanpa pintasan
 * dan tanpa kembali). transition() tidak memutasi input; mengembalikan
 * objek temuan baru atau null bila transisi ilegal.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PERMATA = root.PERMATA || {};
  root.PERMATA.findings = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const SEVERITY_WEIGHT = { kritis: 3, mayor: 2, minor: 1 };
  const PRIORITY_ORDER = ['rendah', 'sedang', 'tinggi', 'kritis'];
  const NEXT = { open: ['in_process'], in_process: ['closed'], closed: [] };

  function severityOf(f) {
    if (f && f.severity && SEVERITY_WEIGHT[f.severity] !== undefined) return f.severity;
    if (f && (f.aspect === 'kinerja' || f.aspect === 'penerapan')) return 'kritis';
    if (f && f.aspect === 'dokumen') return 'mayor';
    return 'minor';
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return null;
    const a = new Date(isoA + 'T00:00:00').getTime();
    const b = new Date(isoB + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((b - a) / 86400000);
  }

  function urgencyOf(f, opts) {
    const today = (opts && opts.today) || null;
    const due = f && f.due;
    const auditDate = opts && opts.auditDate;
    let daysLeft = daysBetween(today, due);
    if (daysLeft === null && auditDate && today) daysLeft = daysBetween(today, auditDate);
    if (daysLeft === null) return 0;
    if (daysLeft < 0 || daysLeft <= 7) return 2;
    if (daysLeft <= 14) return 1;
    return 0;
  }

  function priorityOf(f, opts) {
    if (!f) return 'rendah';
    if (f.status === 'closed') return 'rendah';
    const score = (SEVERITY_WEIGHT[severityOf(f)] || 1)
      + urgencyOf(f, opts)
      + (f.blocksCompliance ? 1 : 0);
    if (score >= 5) return 'kritis';
    if (score === 4) return 'tinggi';
    if (score === 3) return 'sedang';
    return 'rendah';
  }

  function priorityRank(label) {
    const i = PRIORITY_ORDER.indexOf(label);
    return i < 0 ? 0 : i;
  }

  function slaOf(f, today) {
    if (!f) return 'on_track';
    if (f.status === 'closed') return 'closed';
    if (!f.due || !today) return 'on_track';
    const daysLeft = daysBetween(today, f.due);
    if (daysLeft === null) return 'on_track';
    if (daysLeft < 0) return 'overdue';
    if (daysLeft <= 7) return 'due_soon';
    return 'on_track';
  }

  function transition(f, nextState, ctx) {
    if (!f || !NEXT[f.status]) return null;
    if (NEXT[f.status].indexOf(nextState) < 0) return null;
    const c = ctx || {};
    const followup = { note: c.note || '', at: c.at || '', by: c.by || '' };
    return Object.assign({}, f, {
      status: nextState,
      followups: [followup].concat(f.followups || [])
    });
  }

  return {
    severityOf,
    priorityOf,
    priorityRank,
    slaOf,
    transition,
    PRIORITY_ORDER
  };
});
