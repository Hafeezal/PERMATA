/* PERMATA - AI Predictive Audit (PROPER, PERCA, & Asesmen Kesiapan ISO 14001)
 * Membaca data aktual dari seluruh modul PERMATA (kriteria, Evidence Center,
 * Status Lingkungan Kerja, Limbah B3, & Tracking Temuan) tanpa slider simulasi.
 */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const data = P.data;
  const ui = P.ui;

  let activeTab = 'proper'; // proper | perca | iso14001
  let todayDate = '2026-10-20';
  // Mode Skenario: override lokal, TIDAK PERNAH dipersistenkan.
  let scenarioResult = null;

  const RANK_COLORS = { Emas: '#D4A72C', Hijau: '#087B50', Biru: '#2563EB', Merah: '#D9534F' };
  const RANK_TONES = { Emas: 'emas', Hijau: 'hijau', Biru: 'biru', Merah: 'merah' };

  function configuredDates() {
    const s = P.state && P.state.settings ? P.state.settings() : {};
    return {
      proper: s.auditDateProper || '2026-11-20',
      perca: s.auditDatePerca || '2026-11-25'
    };
  }

  function daysDiff(fromISO, toISO) {
    const a = new Date(fromISO + 'T00:00:00').getTime();
    const b = new Date(toISO + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return 30;
    return Math.round((b - a) / 86400000);
  }

  function liveSignals(scope) {
    const snap = P.snapshot ? P.snapshot.build(scope) : null;
    if (snap) {
      const mon = snap.monitoring || {};
      const b3 = snap.b3 || {};
      const fr = snap.findings || {};
      return {
        openFindings: fr.open || 0,
        overParams: (mon.overParams || []).map(name => ({ name })),
        b3Sum: { nearCount: b3.nearCount || 0, overdueCount: b3.overdueCount || 0, alerts: b3.alerts || [] }
      };
    }
    const findings = P.state ? P.state.findings() : [];
    const overParams = P.monitoringCalc
      ? P.monitoringCalc.params.filter(p => P.monitoringCalc.status(p).key === 'over')
      : [];
    const b3Sum = P.b3Inventory ? P.b3Inventory.summary() : { nearCount: 0, overdueCount: 0, alerts: [] };
    return { openFindings: findings.filter(f => f.status === 'open').length, overParams, b3Sum };
  }

  /* ---------------- Blok proyeksi M2 ---------------- */
  function renderMonteCarlo(sim) {
    const probs = sim.probabilities;
    const pct = k => Math.round(probs[k] * 100);
    const maxCount = Math.max.apply(null, sim.histogram.concat([1]));
    return `
      <section class="panel pa-mc">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('bar-chart-3')} Distribusi Proyeksi — ${sim.runs} simulasi</div>
            <div class="panel-sub">Proyeksi aturan + ketidakpastian (noise pengukuran, penutupan temuan, resolusi B3/NAB, lag verifikasi evidence). Bukan prediksi akurat — p50 hanya median aturan.</div>
          </div>
          <div class="pa-mc-percentiles">
            <span class="badge badge--gray">p10 ${sim.p10}</span>
            <span class="badge badge--blue">p50 ${sim.p50}</span>
            <span class="badge badge--gray">p90 ${sim.p90}</span>
          </div>
        </div>
        <div class="pa-mc-grid">
          ${['merah', 'biru', 'hijau', 'emas'].map((k, i) => `
            <div class="pa-mc-col">
              <div class="pa-mc-bar" style="height:${Math.max(4, Math.round(sim.histogram[i] / maxCount * 90))}px;background:${RANK_COLORS[['Merah','Biru','Hijau','Emas'][i]]}"></div>
              <strong>${pct(k)}%</strong>
              <span>${['Merah','Biru','Hijau','Emas'][i]}</span>
            </div>`).join('')}
        </div>
      </section>`;
  }

  function renderDrivers(drivers) {
    return `
      <section class="panel" style="margin-top:16px">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('git-branch')} Driver Proyeksi (leave-one-out)</div>
            <div class="panel-sub">Input yang, bila diperbaiki ke kondisi terbaik, menaikkan peringkat proyeksi.</div>
          </div>
        </div>
        <div class="pa-list">
          ${drivers.map(d => `
            <div class="pa-list-item is-warn">
              <div>
                <strong>${ui.escapeHtml(d.label)}: ${d.current}${d.unit || ''} → ${d.best}${d.unit || ''}</strong>
                <span>Berpotensi menaikkan proyeksi ${d.contribution} tingkat peringkat.</span>
              </div>
              <span class="badge badge--amber">+${d.contribution}</span>
            </div>`).join('')}
        </div>
      </section>`;
  }

  function scenarioField(id, label, placeholder) {
    return `<label class="mon-filter-item">${label}: <input type="number" id="${id}" min="0" placeholder="${placeholder}"></label>`;
  }

  function renderScenarioPanel(appSnap) {
    const cur = appSnap && appSnap.proper ? appSnap.proper : {};
    const comp = cur.compliance ? cur.compliance.score : '';
    const beyond = cur.beyond ? cur.beyond.score : '';
    const openF = appSnap && appSnap.findings ? appSnap.findings.open : '';
    const res = scenarioResult;
    let resultHtml = '';
    if (res) {
      const d = res.delta;
      const arrow = d.rankChange > 0 ? `Naik ${d.rankChange} tingkat` : d.rankChange < 0 ? `Turun ${Math.abs(d.rankChange)} tingkat` : 'Tidak berubah';
      resultHtml = `
        <div class="pa-scenario-result">
          <div class="pa-meta-chips">
            <span class="badge badge--blue">Skenario: ${res.scenario.rank.toUpperCase()}</span>
            <span class="badge ${d.rankChange > 0 ? 'badge--green' : d.rankChange < 0 ? 'badge--red' : 'badge--gray'}">${arrow}</span>
            <span class="badge badge--gray">Peluang capai target: ${(d.probabilityShift >= 0 ? '+' : '') + Math.round(d.probabilityShift * 100)} pts</span>
          </div>
          ${d.driversChanged.length ? `<p class="panel-sub">Driver berubah: ${d.driversChanged.map(ui.escapeHtml).join(', ')}</p>` : ''}
        </div>`;
    }
    return `
      <section class="panel pa-scenario">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('flask-conical')} Mode: Skenario <span class="badge badge--amber">Mode: Skenario</span></div>
            <div class="panel-sub">Uji dampak perubahan input terhadap proyeksi. Override bersifat sementara — tidak mengubah data live dan tidak disimpan.</div>
          </div>
        </div>
        <div class="pa-scenario-grid">
          ${scenarioField('paScComp', 'Ketaatan %', 'live: ' + comp)}
          ${scenarioField('paScBeyond', 'Beyond %', 'live: ' + beyond)}
          ${scenarioField('paScOpen', 'Temuan OPEN', 'live: ' + openF)}
          ${scenarioField('paScDays', 'Sisa hari', 'live: ' + daysDiff(todayDate, configuredDates().proper))}
        </div>
        <div class="set-actions">
          <button class="btn btn--primary btn--sm" type="button" id="paRunScenario">${ui.icon('play')} Jalankan Skenario</button>
          <button class="btn btn--soft btn--sm" type="button" id="paResetScenario">Reset</button>
        </div>
        ${resultHtml}
      </section>`;
  }

  /* ---------------- 1. TAB PROPER ---------------- */
  function renderProperTab(ctx) {
    const scope = ctx.scope;
    const dates = configuredDates();
    const properAuditDate = dates.proper;
    const daysLeft = daysDiff(todayDate, properAuditDate);
    const sig = liveSignals(ctx.scope);
    const appSnap = P.snapshot ? P.snapshot.build(scope) : null;
    const snap = (appSnap && appSnap.proper) ? appSnap.proper : (P.readiness ? P.readiness.properSnapshot(scope) : {
      overall: 85, compliance: { score: 88, target: 95 }, beyond: { score: 72, target: 75 }
    });

    const snapRows = appSnap && appSnap.proper && appSnap.proper.criteriaRows;
    const compRows = snapRows ? snapRows.compliance : (P.readiness ? P.readiness.criteriaRows('compliance', scope) : []);
    const beyondRows = snapRows ? snapRows.beyond : (P.readiness ? P.readiness.criteriaRows('beyond', scope) : []);
    const allRows = compRows.concat(beyondRows);
    const evProper = appSnap && appSnap.evidence
      ? appSnap.evidence.byProgram.PROPER
      : (P.state && P.state.evidenceRecords
        ? P.state.evidenceRecords().filter(r => r.program === 'PROPER').length : 0);

    // Prediction engine M2: proyeksi aturan + Monte Carlo ketidakpastian.
    const proj = (P.prediction && appSnap)
      ? P.prediction.project(appSnap, { today: todayDate, auditDate: properAuditDate })
      : null;
    const sim = (P.prediction && appSnap)
      ? P.prediction.simulate(appSnap, { today: todayDate, auditDate: properAuditDate, runs: 2000, seed: 42 })
      : null;

    const predicted = proj ? proj.rank : 'Biru';
    const nextTarget = proj ? proj.nextTarget : 'Hijau';
    const rankColor = RANK_COLORS[predicted] || '#2563EB';
    const rationale = proj ? proj.rationale : 'Mode proyeksi tidak tersedia — muat ulang halaman.';
    const drivers = proj ? proj.drivers : [];
    const orbTone = RANK_TONES[predicted] || 'biru';

    const strengths = allRows.slice().sort((a, b) => b.score - a.score).slice(0, 3);
    const pushTargets = (nextTarget === 'Biru' ? compRows : (nextTarget === 'Hijau' ? compRows.concat(beyondRows) : beyondRows))
      .slice()
      .sort((a, b) => a.score - b.score)
      .slice(0, 3);

    return `
      <!-- BAR TANGGAL AUDIT PEMERINTAH -->
      <div class="pa-date-bar">
        <div class="pa-date-copy">
          <strong>${ui.icon('calendar-days')} Jadwal Audit PROPER Pemerintah</strong>
          <span>Tanggal verifikasi diatur di <a href="#/settings">Pengaturan</a>; proyeksi dihitung ulang otomatis saat data berubah.</span>
        </div>
        <div class="pa-date-inputs">
          <label class="mon-filter-item">Hari Ini: <input type="date" id="paTodayDate" value="${todayDate}"></label>
          <span class="pa-days-pill">Audit: ${properAuditDate} · ${daysLeft >= 0 ? `Sisa ${daysLeft} hari` : `Lewat ${Math.abs(daysLeft)} hari`}</span>
        </div>
      </div>

      <!-- HERO PREDIKSI PROPER -->
      <section class="pa-hero">
        <div class="pa-hero-left">
          <span class="pa-eyebrow">PROYEKSI ATURAN + KETIDAKPASTIAN · PROPER (PERMEN LH/BPLH 7/2025)</span>
          <h2>Proyeksi Peringkat Hari-H: <span style="color:${rankColor}">${predicted.toUpperCase()}</span></h2>
          <p>${ui.escapeHtml(rationale)}</p>
          <div class="pa-meta-chips">
            <span class="badge badge--green">Ketaatan: ${snap.compliance.score}%</span>
            <span class="badge badge--blue">Beyond Compliance: ${snap.beyond.score}%</span>
            <span class="badge badge--gray">Evidence PROPER: ${evProper} rekaman</span>
            <span class="badge ${sig.openFindings ? 'badge--red' : 'badge--green'}">Temuan OPEN: ${sig.openFindings}</span>
            ${sig.b3Sum.overdueCount ? `<span class="badge badge--red">Limbah B3 Terlambat: ${sig.b3Sum.overdueCount} batch</span>` : ''}
            ${proj ? `<span class="badge badge--gray">Keyakinan: ${proj.confidence}</span>` : ''}
          </div>
        </div>
        <div class="pa-rank-orb pa-orb--${orbTone}">
          <span>PROYEKSI</span>
          <strong>${predicted.toUpperCase()}</strong>
          <small>Target: ${nextTarget}</small>
        </div>
      </section>

      ${sim ? renderMonteCarlo(sim) : ''}
      ${drivers.length ? renderDrivers(drivers) : ''}

      <!-- KELEBIHAN VS KEKURANGAN -->
      <div class="pa-two-col">
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">${ui.icon('check-circle-2')} Kelebihan &amp; Kekuatan Saat Ini</div>
          </div>
          <div class="pa-list">
            ${strengths.map(r => `
              <div class="pa-list-item is-good">
                <div>
                  <strong>${r.criterion.code} · ${ui.escapeHtml(r.criterion.name)}</strong>
                  <span>Kesiapan ${r.score}% · Siap menjadi poin kekuatan saat verifikasi lapangan.</span>
                </div>
                <span class="badge badge--green">${r.score}%</span>
              </div>`).join('')}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">${ui.icon('alert-triangle')} Kekurangan &amp; Penghambat Utama</div>
          </div>
          <div class="pa-list">
            ${sig.b3Sum.overdueCount ? `
              <div class="pa-list-item is-bad">
                <div>
                  <strong>${sig.b3Sum.overdueCount} Batch Limbah B3 Melewati Batas Simpan</strong>
                  <span>Pelanggaran masa simpan PP 22/2021 Ps. 296 berisiko menjatuhkan ketaatan.</span>
                </div>
                <a class="btn btn--soft btn--sm" href="#/monitoring">Cek B3</a>
              </div>` : ''}
            ${sig.overParams.map(p => `
              <div class="pa-list-item is-bad">
                <div>
                  <strong>Parameter Melebihi Batas: ${ui.escapeHtml(p.name)}</strong>
                  <span>Perlu perbaikan teknis &amp; uji ulang sebelum verifikasi.</span>
                </div>
                <a class="btn btn--soft btn--sm" href="#/monitoring">Lihat</a>
              </div>`).join('')}
            ${sig.openFindings ? `
              <div class="pa-list-item is-warn">
                <div>
                  <strong>${sig.openFindings} Temuan Lingkungan Masih Berstatus OPEN</strong>
                  <span>Tutup temuan di Tracking Temuan agar tidak menjadi catatan auditor.</span>
                </div>
                <a class="btn btn--soft btn--sm" href="#/audit/tracking">Tutup</a>
              </div>` : ''}
            ${!sig.b3Sum.overdueCount && !sig.overParams.length && !sig.openFindings ? `
              <div class="pa-list-item is-good">
                <div><strong>Tidak ada penghambat kritis</strong><span>Seluruh parameter pemantauan, limbah B3, dan temuan terkendali.</span></div>
              </div>` : ''}
          </div>
        </section>
      </div>

      <!-- REKOMENDASI PUSH KRITERIA + CONTOH PENERAPAN -->
      <section class="panel" style="margin-top:16px">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('sparkles')} Rekomendasi Push Kriteria Menuju Peringkat ${ui.escapeHtml(nextTarget.toUpperCase())}</div>
            <div class="panel-sub">Berdasarkan analisis gap data asli fasilitas Anda, fokuskan perbaikan pada kriteria berikut beserta contoh penerapannya:</div>
          </div>
        </div>
        <div class="pa-rec-grid">
          ${pushTargets.map(r => {
            const example = (r.criterion.practicalGuide && r.criterion.practicalGuide[0])
              ? `${r.criterion.practicalGuide[0].title}: ${r.criterion.practicalGuide[0].text}`
              : (r.criterion.tagline || 'Lengkapi dokumen bukti dan implementasi operasional sesuai standar.');
            return `
              <article class="pa-rec-card">
                <div class="pa-rec-head">
                  <span class="badge badge--amber">Push Prioritas · Skor ${r.score}%</span>
                  <strong>${r.criterion.code} · ${ui.escapeHtml(r.criterion.name)}</strong>
                </div>
                <p class="pa-rec-why">Skor saat ini <strong>${r.score}%</strong> (masih ada ruang peningkatan <strong>+${100 - r.score}%</strong> untuk mendorong peringkat ke <strong>${ui.escapeHtml(nextTarget)}</strong>).</p>
                <div class="pa-rec-example">
                  <strong>${ui.icon('lightbulb')} Contoh Penerapan yang Disarankan:</strong>
                  <p>${ui.escapeHtml(example)}</p>
                </div>
                <div class="pa-rec-foot">
                  <a class="btn btn--primary btn--sm" href="#/criteria/${r.criterion.id}">Buka Kriteria &amp; Evidence ${ui.icon('arrow-right')}</a>
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>

      ${renderScenarioPanel(appSnap)}`;
  }

  /* ---------------- 2. TAB PERCA ---------------- */
  function renderPercaTab(ctx) {
    const percaAuditDate = configuredDates().perca;
    const daysLeft = daysDiff(todayDate, percaAuditDate);
    const appSnap = P.snapshot ? P.snapshot.build(ctx.scope) : null;
    const percaSnap = appSnap && appSnap.perca;
    const rows = percaSnap ? percaSnap.rows : (P.percaCalc ? P.percaCalc.rows() : []);
    const idx = percaSnap ? percaSnap.index : (P.percaCalc ? P.percaCalc.index() : 80);
    const target = percaSnap ? percaSnap.target : (P.percaCalc ? P.percaCalc.TARGET : 90);
    const evPerca = appSnap && appSnap.evidence
      ? appSnap.evidence.byProgram.PERCA
      : (P.state && P.state.evidenceRecords
        ? P.state.evidenceRecords().filter(r => r.program === 'PERCA').length : 0);

    const grade = idx >= 90 ? 'Utama (Memenuhi Target ≥ 90%)' : idx >= 80 ? 'Madya (Mendekati Target)' : 'Perlu Percepatan';
    const color = idx >= 90 ? '#087B50' : idx >= 80 ? '#2563EB' : '#D9534F';
    const strong = rows.filter(r => r.score >= target);
    const weak = rows.filter(r => r.score < target).sort((a, b) => a.score - b.score);

    return `
      <div class="pa-date-bar">
        <div class="pa-date-copy">
          <strong>${ui.icon('calendar-days')} Jadwal Evaluasi / Verifikasi PERCA</strong>
          <span>Hitung kesiapan 5 aspek penilaian lingkungan internal Pertamina menuju tanggal verifikasi.</span>
        </div>
        <div class="pa-date-inputs">
          <label class="mon-filter-item">Hari Ini: <input type="date" id="paTodayDate" value="${todayDate}"></label>
          <span class="pa-days-pill">Verifikasi: ${percaAuditDate} · ${daysLeft >= 0 ? `Sisa ${daysLeft} hari` : `Lewat ${Math.abs(daysLeft)} hari`}</span>
        </div>
      </div>

      <section class="pa-hero">
        <div class="pa-hero-left">
          <span class="pa-eyebrow">PROYEKSI AI PREDICTIVE AUDIT · PERCA PERTAMINA</span>
          <h2>Indeks Kesiapan PERCA: <span style="color:${color}">${idx}%</span> (${grade})</h2>
          <p>${weak.length
            ? `Masih terdapat ${weak.length} aspek PERCA di bawah target internal ${target}% yang perlu didorong sebelum verifikasi.`
            : `Seluruh 5 aspek PERCA telah memenuhi target internal ${target}%. Pertahankan konsistensi evidence.`}</p>
          <div class="pa-meta-chips">
            <span class="badge badge--green">Aspek ≥ Target: ${strong.length}/${rows.length}</span>
            <span class="badge badge--blue">Evidence PERCA: ${evPerca} rekaman</span>
          </div>
        </div>
        <div class="pa-rank-orb pa-orb--${idx >= 90 ? 'hijau' : idx >= 80 ? 'biru' : 'merah'}">
          <span>INDEKS</span>
          <strong>${idx}%</strong>
          <small>Target ${target}%</small>
        </div>
      </section>

      <section class="panel" style="margin-top:16px">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('sparkles')} Aspek PERCA yang Perlu Didorong &amp; Contoh Penerapan</div>
            <div class="panel-sub">Urutan aspek dengan skor terendah hingga tertinggi berdasarkan data aktual PERCA:</div>
          </div>
        </div>
        <div class="pa-rec-grid">
          ${(weak.length ? weak : rows).map(r => {
            const ex = (r.aspect.examples && r.aspect.examples[0])
              ? `${r.aspect.examples[0].title}: ${r.aspect.examples[0].text}`
              : r.aspect.tagline;
            return `
              <article class="pa-rec-card">
                <div class="pa-rec-head">
                  <span class="badge ${r.score >= target ? 'badge--green' : 'badge--amber'}">Skor ${r.score}% (Target ${target}%)</span>
                  <strong>${r.aspect.code} · ${ui.escapeHtml(r.aspect.name)}</strong>
                </div>
                <p class="pa-rec-why">${r.score < target ? `Kekurangan <strong>${target - r.score} poin</strong> dari target internal.` : 'Sudah mencapai target internal — pertahankan bukti berkala.'}</p>
                <div class="pa-rec-example">
                  <strong>${ui.icon('lightbulb')} Contoh Penerapan:</strong>
                  <p>${ui.escapeHtml(ex)}</p>
                </div>
                <div class="pa-rec-foot">
                  <a class="btn btn--primary btn--sm" href="#/perca/${r.aspect.id}">Buka Aspek &amp; Evidence ${ui.icon('arrow-right')}</a>
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>`;
  }

  /* ---------------- 3. TAB ISO 14001 (TANPA AUDIT WAJIB PEMERINTAH) ---------------- */
  function renderIsoTab(ctx) {
    const appSnap = P.snapshot ? P.snapshot.build(ctx.scope) : null;
    const isoSnap = appSnap && appSnap.iso14001;
    const rows = isoSnap ? isoSnap.rows : (P.iso14001Calc ? P.iso14001Calc.rows() : []);
    const idx = isoSnap ? isoSnap.index : (P.iso14001Calc ? P.iso14001Calc.index() : 92);
    const target = isoSnap ? isoSnap.target : (P.iso14001Calc ? P.iso14001Calc.TARGET : 90);
    const sig = liveSignals(ctx.scope);
    const evIso = appSnap && appSnap.evidence
      ? appSnap.evidence.byProgram.ISO14001
      : (P.state && P.state.evidenceRecords
        ? P.state.evidenceRecords().filter(r => r.program === 'ISO14001' || r.program === 'ISO 14001').length : 0);

    const weakClauses = rows.filter(r => {
      const evCnt = P.state && P.state.evidenceForCriterion ? P.state.evidenceForCriterion('ISO14001', r.clause.id).length : 0;
      return r.score < 95 || evCnt === 0;
    }).sort((a, b) => a.score - b.score);

    const readyLabel = idx >= 92 && sig.openFindings === 0 ? 'Siap Mengajukan Audit Sertifikasi' : 'Perlu Penguatan Sebelum Pengajuan Audit';
    const color = idx >= 92 && sig.openFindings === 0 ? '#087B50' : '#E39B2D';

    return `
      <div class="pa-date-bar" style="background:#FAFDFB">
        <div class="pa-date-copy">
          <strong>${ui.icon('shield-check')} Asesmen Kesiapan Pengajuan Audit ISO 14001:2015 (Sukarela / Non-Wajib Pemerintah)</strong>
          <span>ISO 14001 tidak memiliki jadwal audit wajib pemerintah. Analisis ini menilai kesiapan fasilitas Anda apabila berencana mengajukan audit sertifikasi atau surveillance berdasarkan evidence &amp; penerapan SML saat ini.</span>
        </div>
      </div>

      <section class="pa-hero">
        <div class="pa-hero-left">
          <span class="pa-eyebrow">ASESMEN KESIAPAN SERTIFIKASI · ISO 14001:2015</span>
          <h2>Kesiapan SML Saat Ini: <span style="color:${color}">${idx}%</span> — ${readyLabel}</h2>
          <p>Berdasarkan 7 klausul (K-4 s.d. K-10), ${evIso} rekaman bukti di Evidence Center ISO 14001, dan ${sig.openFindings} temuan audit berstatus OPEN, terdapat <strong>${weakClauses.length} klausul</strong> yang disarankan untuk dimaksimalkan terlebih dahulu sebelum mengajukan audit eksternal.</p>
          <div class="pa-meta-chips">
            <span class="badge badge--green">Rata-rata Klausul: ${idx}%</span>
            <span class="badge badge--blue">Evidence ISO 14001: ${evIso} rekaman</span>
            <span class="badge ${sig.openFindings ? 'badge--amber' : 'badge--green'}">Temuan OPEN: ${sig.openFindings}</span>
          </div>
        </div>
        <div class="pa-rank-orb pa-orb--${idx >= 92 && sig.openFindings === 0 ? 'hijau' : 'emas'}">
          <span>ISO 14001</span>
          <strong>${idx}%</strong>
          <small>Klausul 4–10</small>
        </div>
      </section>

      <section class="panel" style="margin-top:16px">
        <div class="panel-head">
          <div>
            <div class="panel-title">${ui.icon('sparkles')} Klausul ISO 14001 yang Perlu Dimaksimalkan &amp; Contoh Penerapannya</div>
            <div class="panel-sub">Lengkapi bukti penerapan pada klausul berikut sebelum menjadwalkan audit lembaga sertifikasi:</div>
          </div>
        </div>
        <div class="pa-rec-grid">
          ${(weakClauses.length ? weakClauses : rows).slice(0, 4).map(r => {
            const evCnt = P.state && P.state.evidenceForCriterion ? P.state.evidenceForCriterion('ISO14001', r.clause.id).length : 0;
            const ex = (r.clause.examples && r.clause.examples[0])
              ? `${r.clause.examples[0].title}: ${r.clause.examples[0].text}`
              : r.clause.tagline;
            return `
              <article class="pa-rec-card">
                <div class="pa-rec-head">
                  <span class="badge ${evCnt === 0 ? 'badge--amber' : 'badge--green'}">Skor ${r.score}% · ${evCnt} Evidence</span>
                  <strong>${r.clause.code} · ${ui.escapeHtml(r.clause.name)}</strong>
                </div>
                <p class="pa-rec-why">${evCnt === 0
                  ? 'Belum ada rekaman bukti penerapan di Evidence Center untuk klausul ini.'
                  : `Skor ${r.score}% — tambahkan bukti implementasi agar siap diverifikasi auditor eksternal.`}</p>
                <div class="pa-rec-example">
                  <strong>${ui.icon('lightbulb')} Contoh Penerapan yang Disarankan:</strong>
                  <p>${ui.escapeHtml(ex)}</p>
                </div>
                <div class="pa-rec-foot">
                  <a class="btn btn--primary btn--sm" href="#/iso14001/${r.clause.id}">Buka Klausul &amp; Evidence ${ui.icon('arrow-right')}</a>
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>`;
  }

  /* ---------------- RENDER UTAMA ---------------- */
  function render(ctx) {
    return `
      <div class="pa-wrap">
        <div class="pa-reg-tabs" role="tablist">
          <button class="pa-reg-tab${activeTab === 'proper' ? ' active' : ''}" type="button" data-pa-tab="proper">
            ${ui.icon('award')} PROPER
          </button>
          <button class="pa-reg-tab${activeTab === 'perca' ? ' active' : ''}" type="button" data-pa-tab="perca">
            ${ui.icon('scale')} PERCA
          </button>
          <button class="pa-reg-tab${activeTab === 'iso14001' ? ' active' : ''}" type="button" data-pa-tab="iso14001">
            ${ui.icon('shield-check')} ISO 14001
          </button>
        </div>

        ${activeTab === 'proper' ? renderProperTab(ctx) : activeTab === 'perca' ? renderPercaTab(ctx) : renderIsoTab(ctx)}
      </div>`;
  }

  function mount(root) {
    root.querySelectorAll('[data-pa-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-pa-tab');
        P.nav.renderView();
      });
    });

    const tEl = root.querySelector('#paTodayDate');
    if (tEl) tEl.addEventListener('change', () => { todayDate = tEl.value; P.nav.renderView(); });

    const runBtn = root.querySelector('#paRunScenario');
    if (runBtn) runBtn.addEventListener('click', () => {
      const appSnap = P.snapshot ? P.snapshot.build(P.state.scope()) : null;
      if (!appSnap || !P.prediction) { ui.toast('Mesin proyeksi belum siap.', 'error'); return; }
      const dates = configuredDates();
      const overrides = {};
      const fields = [
        ['#paScComp', 'compliancePct', 0, 100],
        ['#paScBeyond', 'beyondPct', 0, 100],
        ['#paScOpen', 'openFindings', 0, 999],
        ['#paScDays', 'daysLeft', 0, 3650]
      ];
      fields.forEach(([sel, key, lo, hi]) => {
        const el = root.querySelector(sel);
        if (!el || el.value === '') return;
        let n = Number(el.value);
        if (isNaN(n)) return;
        n = Math.min(hi, Math.max(lo, n));
        overrides[key] = key === 'compliancePct' || key === 'beyondPct' ? n : Math.round(n);
      });
      scenarioResult = P.prediction.whatIf(appSnap, overrides, {
        today: todayDate,
        auditDate: dates.proper,
        runs: 1000,
        seed: 42
      });
      P.nav.renderView();
    });

    const resetBtn = root.querySelector('#paResetScenario');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      scenarioResult = null;
      P.nav.renderView();
    });
  }

  P.views = P.views || {};
  P.views.predictive = { render, mount };
})(window);
