/* PERMATA - ISO 14001:2015 Monitoring (Sistem Manajemen Lingkungan) */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const data = P.data;
  const ui = P.ui;

  const TARGET = 90;

  const CLAUSES = [
    {
      id: 'iso-4', no: '04', code: 'K-4',
      name: 'Konteks Organisasi',
      icon: 'compass',
      tagline: 'Isu internal/eksternal, kebutuhan pihak berkepentingan, dan ruang lingkup SML',
      pic: 'Sari Wulandari',
      baseScore: 100,
      description: 'Organisasi menetapkan isu internal dan eksternal yang relevan dengan tujuan serta kemampuan mencapai hasil yang diharapkan dari Sistem Manajemen Lingkungan (SML), termasuk kebutuhan pihak berkepentingan dan batasan ruang lingkup SML.',
      objective: 'Memastikan seluruh aspek lingkungan strategis dan harapan pemangku kepentingan teridentifikasi serta menjadi dasar penerapan SML fasilitas.',
      examples: [
        { title: 'Identifikasi isu lingkungan & pemangku kepentingan', text: 'Menyusun matriks isu internal/eksternal (perubahan regulasi KLH, kondisi lingkungan sekitar terminal BBM, aspirasi masyarakat) yang ditinjau setiap tahun.' },
        { title: 'Penetapan ruang lingkup SML', text: 'Mendokumentasikan batas fisik dan aktivitas yang masuk ruang lingkup ISO 14001: penerimaan, penimbunan, dan penyaluran BBM.' }
      ]
    },
    {
      id: 'iso-5', no: '05', code: 'K-5',
      name: 'Kepemimpinan',
      icon: 'award',
      tagline: 'Komitmen manajemen puncak, kebijakan lingkungan, peran dan tanggung jawab',
      pic: 'Rangga Aditya',
      baseScore: 95,
      description: 'Manajemen puncak menunjukkan kepemimpinan dan komitmen terhadap SML dengan menetapkan kebijakan lingkungan, memastikan integrasi ke proses bisnis, serta menetapkan peran, tanggung jawab, dan wewenang organisasi.',
      objective: 'Memastikan komitmen nyata pimpinan fasilitas dalam mendukung pengendalian dampak lingkungan dan pencapaian sasaran SML.',
      examples: [
        { title: 'Kebijakan HSSE & Lingkungan', text: 'Kebijakan lingkungan ditandatangani pimpinan tertinggi, dikomunikasikan ke pekerja dan kontraktor, serta tersedia di area operasional.' },
        { title: 'Struktur organisasi & matriks tanggung jawab', text: 'Penunjukan resmi Management Representative, Environmental Officer, serta operator bersertifikat PPPA/PLB3.' }
      ]
    },
    {
      id: 'iso-6', no: '06', code: 'K-6',
      name: 'Perencanaan',
      icon: 'clipboard-list',
      tagline: 'Aspek dampak lingkungan, kewajiban penaatan, risiko/peluang, dan sasaran lingkungan',
      pic: 'Sari Wulandari',
      baseScore: 92,
      description: 'Organisasi mengidentifikasi aspek dan dampak lingkungan penting dari aktivitas, produk, dan jasa; menetapkan daftar kewajiban penaatan (regulasi); serta menyusun sasaran lingkungan dan rencana pencapaiannya.',
      objective: 'Memastikan seluruh risiko pencemaran dan kewajiban regulasi terpetakan dengan program kerja yang terukur.',
      examples: [
        { title: 'Register Aspek & Dampak Lingkungan (HIRADC / IADL)', text: 'Pemutakhiran berkala IADL untuk aktivitas bongkar muat BBM, tangki timbun, IPAL/OWS, genset, dan TPS Limbah B3.' },
        { title: 'Daftar peraturan & evaluasi penaatan', text: 'Matriks peraturan lingkungan (PP 22/2021, Permen LH 7/2025, Permenaker 5/2018) yang diperbarui secara berkala.' }
      ]
    },
    {
      id: 'iso-7', no: '07', code: 'K-7',
      name: 'Dukungan',
      icon: 'users',
      tagline: 'Sumber daya, kompetensi, kepedulian, komunikasi, dan informasi terdokumentasi',
      pic: 'Dimas Prakoso',
      baseScore: 90,
      description: 'Organisasi menyediakan sumber daya yang diperlukan, memastikan kompetensi personel yang berpengaruh pada kinerja lingkungan, meningkatkan kepedulian, serta mengelola komunikasi dan pengendalian dokumen SML.',
      objective: 'Menjamin personel kompeten, sarana pemantauan memadai, dan seluruh dokumen/rekaman SML terkendali.',
      examples: [
        { title: 'Pelatihan & sertifikasi kompetensi lingkungan', text: 'Pelatihan operator IPAL (POPAL/PPPA), pengelolaan Limbah B3 (PLB3), dan sosialisasi kepedulian lingkungan bagi pekerja dan sopir mobil tangki.' },
        { title: 'Pengendalian dokumen & rekaman', text: 'Sistem penomoran, revisi, dan pengarsipan SOP serta rekaman uji laboratorium yang mudah ditelusuri.' }
      ]
    },
    {
      id: 'iso-8', no: '08', code: 'K-8',
      name: 'Operasi',
      icon: 'settings',
      tagline: 'Perencanaan & pengendalian operasional serta kesiapsiagaan tanggap darurat',
      pic: 'Nabila Putri',
      baseScore: 88,
      description: 'Organisasi menetapkan, menerapkan, mengendalikan, dan memelihara proses operasional untuk memenuhi persyaratan SML termasuk kesiapsiagaan dan tanggap darurat lingkungan (tumpahan BBM/kebakaran).',
      objective: 'Memastikan aktivitas operasional harian berjalan terkendali sehingga mencegah terjadinya pencemaran dan insiden lingkungan.',
      examples: [
        { title: 'Pengendalian operasional IPAL, TPS B3, & genset', text: 'Inspeksi rutin bundwall tangki, pengoperasian OWS sesuai SOP, dan pengendalian kontraktor pemeliharaan.' },
        { title: 'Simulasi tanggap darurat tumpahan minyak', text: 'Pelaksanaan oil spill drill berkala, pemeriksaan kelengkapan oil spill kit, dan evaluasi hasil simulasi.' }
      ]
    },
    {
      id: 'iso-9', no: '09', code: 'K-9',
      name: 'Evaluasi Kinerja',
      icon: 'bar-chart-3',
      tagline: 'Pemantauan, pengukuran, evaluasi penaatan, audit internal, dan tinjauan manajemen',
      pic: 'Rangga Aditya',
      baseScore: 95,
      description: 'Organisasi memantau, mengukur, menganalisis, dan mengevaluasi kinerja lingkungan, melaksanakan evaluasi penaatan regulasi, audit internal SML terjadwal, serta tinjauan manajemen.',
      objective: 'Memverifikasi efektivitas SML dan tingkat pemenuhan seluruh kewajiban lingkungan secara objektif.',
      examples: [
        { title: 'Audit internal ISO 14001 terjadwal', text: 'Pelaksanaan audit internal minimal satu kali per tahun oleh auditor internal terlatih lengkap dengan laporan temuan.' },
        { title: 'Tinjauan manajemen (Management Review)', text: 'Rapat tinjauan manajemen yang membahas kinerja pemantauan lingkungan, status temuan audit, dan kecukupan sumber daya.' }
      ]
    },
    {
      id: 'iso-10', no: '10', code: 'K-10',
      name: 'Peningkatan',
      icon: 'trending-up',
      tagline: 'Ketidaksesuaian, tindakan korektif, dan peningkatan berkelanjutan SML',
      pic: 'Rangga Aditya',
      baseScore: 92,
      description: 'Organisasi menentukan peluang peningkatan, menangani ketidaksesuaian dengan tindakan korektif yang menyasar akar masalah, serta meningkatkan kesesuaian, kecukupan, dan efektivitas SML secara berkelanjutan.',
      objective: 'Memastikan setiap temuan ketidaksesuaian ditutup secara efektif agar tidak terulang dan kinerja lingkungan terus meningkat.',
      examples: [
        { title: 'Penanganan ketidaksesuaian & CAR (Corrective Action Request)', text: 'Analisis akar masalah (5-Why / Fishbone) atas temuan audit atau pelampauan baku mutu beserta bukti verifikasi penutupan.' },
        { title: 'Program peningkatan berkelanjutan', text: 'Inisiatif penghematan energi, pengurangan timbulan limbah B3, dan optimalisasi pengelolaan air.' }
      ]
    }
  ];

  function clause(id) { return CLAUSES.find(c => c.id === id); }

  function scoreFor(c) {
    const recs = P.state && P.state.evidenceForCriterion ? P.state.evidenceForCriterion('ISO14001', c.id) : [];
    const done = recs.filter(r => r.status === 'Selesai').length;
    return Math.min(100, c.baseScore + Math.min(8, done * 2));
  }

  function rows() {
    return CLAUSES.map(c => ({ clause: c, score: scoreFor(c) }));
  }

  function index() {
    const r = rows();
    return Math.round(r.reduce((s, x) => s + x.score, 0) / r.length);
  }

  function renderList(ctx) {
    const list = rows();
    const avg = index();
    const atTarget = list.filter(x => x.score >= TARGET).length;
    const totalEv = P.state && P.state.evidenceRecords
      ? P.state.evidenceRecords().filter(r => r.program === 'ISO14001').length : 0;

    return `
      <div class="achievement-grid">
        <div class="ach-card ach-rank">
          <div class="rank-mini">
            <canvas id="isoDonut" aria-label="Indeks ISO 14001"></canvas>
            <div class="donut-center">
              <span class="donut-rank" style="font-size:22px">${avg}<small style="font-size:12px;font-weight:700">%</small></span>
              <span class="donut-period">${ctx.scope.period}</span>
            </div>
          </div>
          <div class="ach-rank-copy">
            <div class="ach-label">${ui.icon('shield-check')}Kesiapan ISO 14001:2015</div>
            <h3>${avg}% terpenuhi</h3>
            <p>7 klausul utama SML · target internal ${TARGET}%</p>
          </div>
        </div>
        <div class="ach-card">
          <div class="ach-label">${ui.icon('check-circle-2')}Klausul ≥ Target</div>
          <div class="ach-value">${atTarget}/${list.length}</div>
          <div class="ach-sub">Klausul memenuhi target kesiapan ${TARGET}%</div>
          ${ui.progress(Math.round((atTarget / list.length) * 100), '', 'progress--lg')}
        </div>
        <div class="ach-card">
          <div class="ach-label">${ui.icon('folder-open')}Evidence Tercatat</div>
          <div class="ach-value">${totalEv}</div>
          <div class="ach-sub">Rekaman penerapan & dokumen SML terhubung</div>
        </div>
        <div class="ach-card ach-target-card">
          <h3>Integrasi Evidence Center</h3>
          <p>Klik salah satu klausul untuk melihat panduan contoh penerapan, mencatat bentuk penerapan, dan mengunggah bukti audit ISO 14001.</p>
        </div>
      </div>

      <div class="proper-layout">
        <div class="proper-main">
          <div class="tab-bar">
            <div class="tabs"><span class="tab active">${ui.icon('shield-check')}Klausul ISO 14001:2015 (K-4 s.d. K-10)</span></div>
            <div class="tab-actions">
              <button class="btn btn--primary btn--sm" type="button" id="btnIsoAddEvidence">${ui.icon('plus')} Tambah Evidence</button>
            </div>
          </div>

          <section class="panel criteria-card">
            <div class="criteria-card-head">
              <div class="row">
                <div>
                  <h3>Daftar Klausul Sistem Manajemen Lingkungan</h3>
                  <p>${list.length} klausul penilaian · ${data.facilityName(ctx.scope.facility)}</p>
                </div>
                <span class="criteria-pct">${avg}%</span>
              </div>
              ${ui.progress(avg)}
            </div>
            <div class="criteria-list">
              ${list.map(item => {
                const evCount = P.state && P.state.evidenceForCriterion
                  ? P.state.evidenceForCriterion('ISO14001', item.clause.id).length : 0;
                return `
                  <button class="criteria-row" type="button" data-iso-clause="${item.clause.id}">
                    <span class="crit-num">${item.clause.code}</span>
                    <span class="crit-ico">${ui.icon(item.clause.icon)}</span>
                    <span class="crit-name">${ui.escapeHtml(item.clause.name)} <small class="muted">(${evCount} evidence)</small></span>
                    <div class="crit-bar">${ui.progress(item.score)}</div>
                    <span class="crit-val">${item.score}%</span>
                    <span class="crit-chevron">${ui.icon('chevron-right')}</span>
                  </button>`;
              }).join('')}
            </div>
          </section>
        </div>

        <aside class="proper-aside">
          <section class="panel">
            <div class="panel-title">${ui.icon('info')}Tentang ISO 14001:2015</div>
            <p class="panel-sub" style="margin-top:8px;line-height:1.55">
              Standar internasional Sistem Manajemen Lingkungan berbasis siklus PDCA (Plan–Do–Check–Act) mulai dari Klausul 4 (Konteks Organisasi) hingga Klausul 10 (Peningkatan).
            </p>
            <a class="btn btn--ghost btn--sm" href="#/evidence" style="margin-top:12px">${ui.icon('folder-open')} Buka Evidence Center Terpusat</a>
          </section>
        </aside>
      </div>`;
  }

  function renderDetail(ctx) {
    const c = clause(ctx.id);
    if (!c) {
      return `<div class="card">${ui.empty('file-question', 'Klausul tidak ditemukan', 'Klausul ISO 14001 yang dituju tidak tersedia.')}
        <div style="display:flex;justify-content:center;margin-top:12px"><a class="btn btn--primary" href="#/iso14001">Kembali ke ISO 14001</a></div></div>`;
    }
    const pct = scoreFor(c);
    const lastDate = P.evidenceCenter ? P.evidenceCenter.latestExecutionDate('ISO14001', c.id) : null;

    return `
      <div class="breadcrumb">
        <a href="#/dashboard">Overview</a>${ui.icon('chevron-right')}
        <a href="#/iso14001">ISO 14001 Monitoring</a>${ui.icon('chevron-right')}
        <span class="active">${c.code} · ${ui.escapeHtml(c.name)}</span>
      </div>

      <section class="crit-hero">
        <div class="crit-hero-top">
          <div>
            <div class="crit-eyebrow">ISO 14001:2015 · KLAUSUL ${c.no}</div>
            <h1>${c.code} — ${ui.escapeHtml(c.name)}</h1>
            <p class="crit-tagline">${ui.escapeHtml(c.tagline)}</p>
            <div class="meta" style="margin-top:10px">
              ${ui.metaChip('map-pin', data.facilityName(ctx.scope.facility))}
              ${ui.metaChip('calendar-days', 'Periode ' + ctx.scope.period)}
              ${ui.metaChip('user', 'PIC: ' + c.pic)}
              ${ui.metaChip('clock', lastDate ? 'Terakhir Dilakukan: ' + ui.formatDate(lastDate) : 'Belum ada penerapan yang tercatat.')}
            </div>
          </div>
          <div class="hero-actions">
            ${ui.badge(pct >= TARGET ? 'Memenuhi Target' : 'Perlu Penguatan', pct >= TARGET ? 'green' : 'amber', true)}
            <a class="btn btn--ghost" href="#/iso14001">${ui.icon('arrow-left')} Kembali</a>
          </div>
        </div>
      </section>

      <div class="crit-content-grid">
        <section class="card">
          <div class="card-head">
            <div class="card-title">${ui.icon('book-open')}Informasi Klausul</div>
            ${ui.badge(c.code, 'gray')}
          </div>
          <p class="section-sub" style="font-size:13.5px;line-height:1.65;color:var(--dark)">${ui.escapeHtml(c.description)}</p>
          <div style="margin-top:12px;padding:10px 12px;background:var(--green-50);border-radius:10px;font-size:12.5px;color:var(--dark-soft)">
            <strong style="color:var(--forest)">Tujuan Klausul:</strong> ${ui.escapeHtml(c.objective)}
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <div class="card-title">${ui.icon('lightbulb')}Contoh Penerapan</div>
            <span class="badge badge--green">Referensi Implementasi</span>
          </div>
          <p class="section-sub" style="margin-bottom:12px">Contoh referensi aktivitas pemenuhan klausul (bukan klaim bukti pelaksanaan perusahaan):</p>
          <div class="practice-list">
            ${c.examples.map(ex => `
              <div class="practice-item">
                <div class="practice-icon">${ui.icon('check-circle-2')}</div>
                <div class="practice-content">
                  <strong>${ui.escapeHtml(ex.title)}</strong>
                  <p>${ui.escapeHtml(ex.text)}</p>
                </div>
              </div>`).join('')}
          </div>
        </section>
      </div>

      ${P.evidenceCenter ? P.evidenceCenter.renderSection('ISO14001', c.id) : ''}
    `;
  }

  function render(ctx) {
    return ctx.id ? renderDetail(ctx) : renderList(ctx);
  }

  function mount(root, ctx) {
    if (!ctx.id) {
      if (P.charts && P.charts.ready()) {
        const c = root.querySelector('#isoDonut');
        if (c) P.charts.readinessDonut(c, index());
      }
      root.querySelectorAll('[data-iso-clause]').forEach(btn => {
        btn.addEventListener('click', () => P.nav.navigate('#/iso14001/' + btn.getAttribute('data-iso-clause')));
      });
      const addBtn = root.querySelector('#btnIsoAddEvidence');
      if (addBtn && P.evidenceCenter) {
        addBtn.addEventListener('click', () => P.evidenceCenter.openFormModal({ program: 'ISO14001' }));
      }
    } else if (P.evidenceCenter) {
      P.evidenceCenter.mountSection(root, 'ISO14001', ctx.id);
    }
  }

  P.iso14001Calc = { clauses: CLAUSES, clause, rows, index, scoreFor, TARGET };
  P.views = P.views || {};
  P.views.iso14001 = { render, mount };
})(window);
