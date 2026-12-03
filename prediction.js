/* PERMATA - prediction engine (M2): project / simulate / whatIf
 *
 * Engine proyeksi peringkat PROPER murni — tanpa DOM, tanpa localStorage,
 * tanpa model belajar. Mengonsumsi snapshot (M1) sebagai satu-satunya
 * sumber angka; TIDAK menghitung ulang skor ketaatan.
 *
 * Tabel aturan peringkat (diekstrak verbatim dari cascade lama di
 * predictive.js agar live projection tidak berubah):
 *
 *   blocker = b3Overdue > 0 || overParams >= 2 || compliancePct < 70
 *   if blocker && daysLeft <= 14                      -> 'Merah'
 *   else if comp >= 95 && beyond >= 85 && openFind <= 1
 *        && b3Overdue == 0 && overParams == 0         -> 'Emas'
 *   else if comp >= 90 && beyond >= 70 && b3Overdue == 0
 *        && overParams <= 1                           -> 'Hijau'
 *   else                                              -> 'Biru'
 *
 * project(): peringkat deterministik + drivers (leave-one-out: tiap input
 * yang diperbaiki ke nilai terbaik dihitung ulang; kontribusi = selisih
 * indeks peringkat) + confidence heuristik + rationale.
 *
 * simulate(): Monte Carlo seeded (mulberry32). Ketidakpastian eksplisit:
 *   - noise pengukuran ketaatan   : comp  +/-3, beyond +/-4 (uniform)
 *   - penutupan temuan            : binomial(openFindings, pClose)
 *   - resolusi B3 & over-NAB      : binomial(n, pResolve)
 *   - lag verifikasi evidence     : 20% run, comp dikurangi 0-5
 * pClose/pResolve diskalakan dari daysLeft (makin dekat audit, makin
 * kecil peluang perbaikan). runs default 2000, cap 5000.
 *
 * whatIf(): project() baseline vs skenario override + delta
 * (rankChange, probabilityShift, driversChanged). Overrides yang
 * diizinkan: compliancePct, beyondPct, openFindings, daysLeft.
 * Tidak pernah dipersistenkan.
 *
 * Dual export: window.PERMATA.prediction di browser, module.exports
 * di Node untuk `node --test`.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PERMATA = root.PERMATA || {};
  root.PERMATA.predictionApi = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const RANKS = ['Merah', 'Biru', 'Hijau', 'Emas'];
  const RANK_IDX = { Merah: 0, Biru: 1, Hijau: 2, Emas: 3 };
  const NEXT_TARGET = { Merah: 'Biru', Biru: 'Hijau', Hijau: 'Emas', Emas: 'Emas' };
  const DEFAULT_RUNS = 2000;
  const MAX_RUNS = 5000;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    if (isNaN(v)) return lo;
    return Math.min(hi, Math.max(lo, v));
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return null;
    const a = new Date(isoA + 'T00:00:00').getTime();
    const b = new Date(isoB + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((b - a) / 86400000);
  }

  /* Ekstraksi input dari snapshot (M1). Field hilang -> default aman
   * sehingga snapshot kosong/degenerate tidak melempar error. */
  function inputsOf(snapshot, opts) {
    const o = opts || {};
    const snap = snapshot || {};
    const proper = snap.proper || {};
    const compliance = proper.compliance || {};
    const beyond = proper.beyond || {};
    const findings = snap.findings || {};
    const b3 = snap.b3 || {};
    const monitoring = snap.monitoring || {};
    const over = monitoring.overParams || [];
    const today = o.today || null;
    const auditDate = o.auditDate || null;
    return {
      compliancePct: typeof compliance.score === 'number' ? compliance.score : 0,
      beyondPct: typeof beyond.score === 'number' ? beyond.score : 0,
      openFindings: typeof findings.open === 'number' ? findings.open : 0,
      b3Overdue: typeof b3.overdueCount === 'number' ? b3.overdueCount : 0,
      overParams: Array.isArray(over) ? over.length : 0,
      daysLeft: daysBetween(today, auditDate)
    };
  }

  const OVERRIDE_KEYS = ['compliancePct', 'beyondPct', 'openFindings', 'daysLeft'];

  function applyOverrides(inputs, overrides) {
    const out = Object.assign({}, inputs);
    const ov = overrides || {};
    OVERRIDE_KEYS.forEach(k => {
      if (ov[k] === undefined || ov[k] === null || ov[k] === '') return;
      const n = Number(ov[k]);
      if (isNaN(n)) return;
      if (k === 'compliancePct' || k === 'beyondPct') out[k] = clamp(n, 0, 100);
      else if (k === 'openFindings' || k === 'daysLeft') out[k] = Math.max(0, Math.round(n));
    });
    return out;
  }

  /* Tabel aturan — satu-satunya sumber kebenaran peringkat.
   * daysLeft null (tanggal tak valid) diperlakukan sebagai jauh di
   * masa depan — sama dengan fallback daysDiff=30 di kode lama. */
  function rankRules(i) {
    const daysLeft = (i.daysLeft === null || i.daysLeft === undefined) ? 999 : i.daysLeft;
    const blocker = i.b3Overdue > 0 || i.overParams >= 2 || i.compliancePct < 70;
    if (blocker && daysLeft <= 14) return 'Merah';
    if (i.compliancePct >= 95 && i.beyondPct >= 85 && i.openFindings <= 1
      && i.b3Overdue === 0 && i.overParams === 0) return 'Emas';
    if (i.compliancePct >= 90 && i.beyondPct >= 70 && i.b3Overdue === 0
      && i.overParams <= 1) return 'Hijau';
    return 'Biru';
  }

  /* Drivers: leave-one-out. Setiap input yang bisa ditingkatkan dicoba
   * ke nilai terbaiknya; kontribusi = kenaikan indeks peringkat. */
  const DRIVER_DEFS = [
    { key: 'compliancePct', label: 'Skor Ketaatan', best: 100, unit: '%' },
    { key: 'beyondPct', label: 'Skor Beyond Compliance', best: 100, unit: '%' },
    { key: 'openFindings', label: 'Temuan OPEN', best: 0, unit: '' },
    { key: 'b3Overdue', label: 'Batch Limbah B3 Terlambat', best: 0, unit: '' },
    { key: 'overParams', label: 'Parameter di Atas Baku Mutu', best: 0, unit: '' }
  ];

  function driversOf(inputs, baseIdx) {
    const drivers = [];
    DRIVER_DEFS.forEach(d => {
      const cur = inputs[d.key];
      if (cur === d.best) return;
      const trial = Object.assign({}, inputs, { [d.key]: d.best });
      const gain = RANK_IDX[rankRules(trial)] - baseIdx;
      if (gain > 0) {
        drivers.push({ key: d.key, label: d.label, current: cur, best: d.best, unit: d.unit, contribution: gain });
      }
    });
    drivers.sort((a, b) => b.contribution - a.contribution);
    return drivers;
  }

  /* Confidence heuristik: hitung input yang "borderline" — dalam margin
   * tipis dari ambang aturan sehingga peringkat bisa berbalik oleh
   * noise kecil. */
  function confidenceOf(i, rankIdx) {
    let borderline = 0;
    const near = (v, targets, eps) => targets.some(t => Math.abs(v - t) <= eps);
    if (rankIdx >= 1) {
      if (near(i.compliancePct, [70, 90, 95], 5)) borderline++;
      if (near(i.beyondPct, [70, 85], 5)) borderline++;
      if (i.openFindings === 1 || i.openFindings === 2) borderline++;
      if (i.overParams === 1 || i.overParams === 2) borderline++;
      if (i.daysLeft !== null && Math.abs(i.daysLeft - 14) <= 7) borderline++;
    }
    if (borderline >= 3) return 'rendah';
    if (borderline === 2) return 'sedang';
    return 'tinggi';
  }

  function rationaleOf(rank, drivers, inputs) {
    if (rank === 'Emas') {
      return 'Ketaatan dan Beyond Compliance kuat serta tidak ada penghambat aktif — proyeksi Emas bertahan pada simulasi.';
    }
    if (drivers.length === 0) {
      return 'Peringkat saat ini sudah pada batas maksimal yang dapat dicapai rules engine; perbaikan perlu menunggu input baru.';
    }
    const top = drivers.slice(0, 3).map(d => d.label.toLowerCase() + ' (' + d.current + (d.unit || '') + ')').join(', ');
    return 'Pendorong utama: ' + top + '. Memperbaiki input tersebut berpotensi menaikkan proyeksi peringkat.';
  }

  function projectInputs(inputs) {
    const rank = rankRules(inputs);
    const idx = RANK_IDX[rank];
    const drivers = driversOf(inputs, idx);
    return {
      rank,
      rankIdx: idx,
      nextTarget: NEXT_TARGET[rank],
      confidence: confidenceOf(inputs, idx),
      drivers,
      rationale: rationaleOf(rank, drivers, inputs),
      inputs: Object.assign({}, inputs)
    };
  }

  function project(snapshot, opts) {
    const o = opts || {};
    const inputs = applyOverrides(inputsOf(snapshot, o), o.overrides);
    return projectInputs(inputs);
  }

  function binomial(n, p, rng) {
    let k = 0;
    for (let i = 0; i < n; i++) if (rng() < p) k++;
    return k;
  }

  function percentile(sorted, q) {
    if (!sorted.length) return 0;
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }

  /* opts.inputs: input yang sudah di-resolve (dipakai whatIf untuk
   * mensimulasikan skenario tanpa snapshot baru). */
  function simulate(snapshot, opts) {
    const o = opts || {};
    const base = o.inputs || applyOverrides(inputsOf(snapshot, o), o.overrides);
    const runs = Math.min(MAX_RUNS, Math.max(1, Math.round(o.runs === undefined ? DEFAULT_RUNS : o.runs)));
    const seed = (o.seed === undefined ? 42 : o.seed) >>> 0;
    const rng = mulberry32(seed);
    const counts = [0, 0, 0, 0];
    const samples = [];

    const daysLeft = typeof base.daysLeft === 'number' ? base.daysLeft : 30;
    const pClose = clamp(daysLeft / 90, 0.05, 0.95);
    const pResolve = clamp(daysLeft / 60, 0.05, 0.9);

    for (let r = 0; r < runs; r++) {
      const perturbed = {
        compliancePct: clamp(base.compliancePct + (rng() * 2 - 1) * 3, 0, 100),
        beyondPct: clamp(base.beyondPct + (rng() * 2 - 1) * 4, 0, 100),
        openFindings: binomial(base.openFindings || 0, pClose, rng),
        b3Overdue: binomial(base.b3Overdue || 0, pResolve, rng),
        overParams: binomial(base.overParams || 0, pResolve, rng),
        daysLeft: base.daysLeft
      };
      // Lag verifikasi evidence: sebagian bukti bisa ditolak auditor.
      if (rng() < 0.2) perturbed.compliancePct = clamp(perturbed.compliancePct - rng() * 5, 0, 100);
      const rank = rankRules(perturbed);
      const idx = RANK_IDX[rank];
      counts[idx]++;
      samples.push(idx);
    }

    samples.sort((a, b) => a - b);
    const p10 = RANKS[Math.round(percentile(samples, 0.10))];
    const p50 = RANKS[Math.round(percentile(samples, 0.50))];
    const p90 = RANKS[Math.round(percentile(samples, 0.90))];
    const probabilities = {
      merah: counts[0] / runs,
      biru: counts[1] / runs,
      hijau: counts[2] / runs,
      emas: counts[3] / runs
    };
    return { runs, seed, probabilities, p10, p50, p90, histogram: counts.slice(), samples };
  }

  function whatIf(snapshot, overrides, opts) {
    const o = opts || {};
    const baselineInputs = applyOverrides(inputsOf(snapshot, o), null);
    const scenarioInputs = applyOverrides(inputsOf(snapshot, o), overrides);
    const baseline = projectInputs(baselineInputs);
    const scenario = projectInputs(scenarioInputs);

    const runs = o.runs === undefined ? 1000 : o.runs;
    const seed = o.seed === undefined ? 42 : o.seed;
    const simOpts = { auditDate: o.auditDate, today: o.today, runs, seed };
    const baseSim = simulate(snapshot, Object.assign({}, simOpts, { inputs: baselineInputs }));
    const scenSim = simulate(snapshot, Object.assign({}, simOpts, { inputs: scenarioInputs }));

    const targetIdx = RANK_IDX[baseline.nextTarget] || 3;
    const pBase = baseSim.probabilities;
    const pScen = scenSim.probabilities;
    const keys = ['merah', 'biru', 'hijau', 'emas'];
    const reachBase = keys.slice(targetIdx).reduce((s, k) => s + pBase[k], 0);
    const reachScen = keys.slice(targetIdx).reduce((s, k) => s + pScen[k], 0);

    const baseKeys = baseline.drivers.map(d => d.key);
    const scenKeys = scenario.drivers.map(d => d.key);
    const driversChanged = scenKeys.filter(k => baseKeys.indexOf(k) < 0)
      .concat(baseKeys.filter(k => scenKeys.indexOf(k) < 0));

    return {
      baseline,
      scenario,
      delta: {
        rankChange: scenario.rankIdx - baseline.rankIdx,
        probabilityShift: Math.round((reachScen - reachBase) * 1000) / 1000,
        driversChanged: driversChanged.filter((v, i, a) => a.indexOf(v) === i)
      },
      simulation: { baseline: baseSim, scenario: scenSim }
    };
  }

  return {
    RANKS,
    RANK_IDX,
    mulberry32,
    inputsOf,
    applyOverrides,
    rankRules,
    project,
    simulate,
    whatIf,
    OVERRIDE_KEYS
  };
});

/* Wiring browser. */
(function () {
  if (typeof window === 'undefined') return;
  const P = window.PERMATA = window.PERMATA || {};
  if (!P.prediction) P.prediction = P.predictionApi;
})();
