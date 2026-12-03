/* PERMATA - snapshot: read-model turunan tunggal (M1)
 * buildSnapshot(state, scope) adalah satu-satunya cara view & modul AI
 * membaca angka turunan untuk scope {period, facility}. Semua view
 * (dashboard, proper, perca, iso14001, audit, predictive, ai-rag)
 * seharusnya membaca dari sini, bukan menghitung ulang sendiri.
 *
 * Memoised pada versi state monotonik: setiap emit() dari P.state
 * menaikkan versi dan membatalkan cache. subscribe(fn) memberi tahu
 * listener saat versi berubah.
 *
 * Modul inti murni (createSnapshot) menerima deps secara eksplisit agar
 * bisa diuji di Node tanpa browser; wiring window.PERMATA terjadi di
 * bagian bawah file.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PERMATA = root.PERMATA || {};
  root.PERMATA.snapshotApi = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function createSnapshot(deps) {
    const d = deps || {};
    let version = 0;
    const listeners = [];
    const cache = new Map(); // scopeKey -> { version, value }

    function scopeKey(scope) {
      return (scope.period || '') + '|' + (scope.facility || '');
    }

    function bump() {
      version += 1;
      listeners.slice().forEach(fn => {
        try { fn(version); } catch (e) { /* listener gagal tidak menghentikan */ }
      });
    }

    function subscribe(fn) {
      listeners.push(fn);
      return function () {
        const i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    }

    function get(dep) {
      const v = d[dep];
      return typeof v === 'function' ? v() : v;
    }

    function findingsRollup(list, findingsMod, today) {
      const out = { total: 0, open: 0, inProcess: 0, closed: 0, overdue: 0, criticalActive: 0, picLoad: {} };
      (list || []).forEach(f => {
        out.total += 1;
        if (f.status === 'open') out.open += 1;
        else if (f.status === 'in_process') out.inProcess += 1;
        else if (f.status === 'closed') out.closed += 1;
        if (findingsMod) {
          if (findingsMod.slaOf(f, today) === 'overdue') out.overdue += 1;
          if (f.status !== 'closed' && findingsMod.severityOf(f) === 'kritis') out.criticalActive += 1;
        }
        if (f.status !== 'closed' && f.pic) {
          out.picLoad[f.pic] = (out.picLoad[f.pic] || 0) + 1;
        }
      });
      return out;
    }

    function evidenceCoverage(stateApi) {
      const recs = stateApi && stateApi.evidenceRecords ? stateApi.evidenceRecords() : [];
      const byProgram = { PROPER: 0, PERCA: 0, ISO14001: 0, other: 0 };
      let verified = 0;
      recs.forEach(r => {
        const p = r.program === 'ISO 14001' || r.program === 'ISO14001' ? 'ISO14001' : (r.program || 'other');
        if (byProgram[p] === undefined) byProgram.other += 1; else byProgram[p] += 1;
        if (r.status === 'Selesai' || r.status === 'verified') verified += 1;
      });
      return { total: recs.length, verified, byProgram };
    }

    function compute(scope) {
      const stateApi = get('state');
      const out = {
        scope: { period: scope.period, facility: scope.facility },
        period: scope.period,
        facility: scope.facility
      };

      const rd = get('readiness');
      if (rd && rd.properSnapshot) {
        const ps = rd.properSnapshot(scope);
        out.proper = {
          overall: ps.overall,
          rank: ps.rank,
          rankTone: ps.rankTone,
          rankDesc: ps.rankDesc,
          compliance: ps.compliance,
          beyond: ps.beyond,
          evidence: ps.evidence
        };
        if (rd.criteriaRows) {
          out.proper.criteriaRows = {
            compliance: rd.criteriaRows('compliance', scope),
            beyond: rd.criteriaRows('beyond', scope)
          };
        }
      }

      const pc = get('percaCalc');
      if (pc && pc.index) {
        out.perca = { index: pc.index(), target: pc.TARGET, rows: pc.rows ? pc.rows() : [] };
      }

      const ic = get('iso14001Calc');
      if (ic && ic.index) {
        out.iso14001 = { index: ic.index(), target: ic.TARGET, rows: ic.rows ? ic.rows() : [] };
      }

      const mc = get('monitoringCalc');
      if (mc && mc.summary) {
        out.monitoring = {
          summary: mc.summary(),
          overParams: (mc.params || [])
            .filter(p => mc.status(p).key === 'over')
            .map(p => p.name),
          categorySummary: mc.categorySummary ? mc.categorySummary() : null
        };
      }

      const b3 = get('b3Inventory');
      if (b3 && b3.summary) out.b3 = b3.summary();

      const fmod = get('findings');
      const dataApi = get('data');
      const today = (dataApi && dataApi.TODAY) || null;
      const list = stateApi && stateApi.findings ? stateApi.findings() : [];
      out.findings = findingsRollup(list, fmod, today);
      out.evidence = evidenceCoverage(stateApi);
      out.builtAtVersion = version;
      return out;
    }

    function build(scope) {
      const key = scopeKey(scope);
      const hit = cache.get(key);
      if (hit && hit.version === version) return hit.value;
      const value = compute(scope);
      cache.set(key, { version, value });
      return value;
    }

    // Naikkan versi setiap kali state emit — cache lalu basi secara alami.
    const stateApi = get('state');
    if (stateApi && stateApi.subscribe) {
      stateApi.subscribe(function () { bump(); });
    }

    return { build, subscribe, version: () => version };
  }

  return { createSnapshot };
});

/* Wiring browser: deps di-resolve lazy lewat P agar urutan loader tidak
 * menentukan — build() baru dipanggil saat render, setelah semua modul
 * termuat. */
(function () {
  if (typeof window === 'undefined') return;
  const P = window.PERMATA = window.PERMATA || {};
  if (!P.snapshot) {
    P.snapshot = P.snapshotApi.createSnapshot({
      state: () => P.state,
      data: () => P.data,
      readiness: () => P.readiness,
      percaCalc: () => P.percaCalc,
      iso14001Calc: () => P.iso14001Calc,
      monitoringCalc: () => P.monitoringCalc,
      b3Inventory: () => P.b3Inventory,
      findings: () => P.findings
    });
  }
})();
