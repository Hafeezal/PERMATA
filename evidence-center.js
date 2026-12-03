/* PERMATA - Integrated Evidence Center (PROPER, PERCA, & ISO 14001)
   Single source of truth untuk pencatatan Bentuk Penerapan, Dokumentasi Foto, dan Dokumen Pendukung.
*/
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const data = P.data;
  const ui = P.ui;

  const PROGRAMS = [
    { id: 'PROPER', label: 'PROPER' },
    { id: 'PERCA', label: 'PERCA' },
    { id: 'ISO14001', label: 'ISO 14001' }
  ];

  /* 6 Kategori Dokumen Terpusat (terinspirasi struktur SIMPEL dengan palet warna PERMATA) */
  const DOC_CATEGORIES = [
    { id: 'lingkungan', label: 'DOKUMEN LINGKUNGAN', short: 'Dok. Lingkungan', sub: 'RKL/RPL · UKL/UPL · Persetujuan Lingkungan', icon: 'file-check-2', tileCls: 'lingkungan', color: '#087B50' },
    { id: 'udara', label: 'UDARA', short: 'Udara', sub: 'Pengendalian Pencemaran Udara & Emisi', icon: 'wind', tileCls: 'udara', color: '#2B6CB0' },
    { id: 'air', label: 'AIR', short: 'Air', sub: 'Pengendalian Pencemaran Air & IPAL', icon: 'droplets', tileCls: 'air', color: '#0D8A82' },
    { id: 'limbah-b3', label: 'LIMBAH B3', short: 'Limbah B3', sub: 'Pengelolaan Limbah B3 & Limbah Non-B3', icon: 'package', tileCls: 'limbah-b3', color: '#1D5B47' },
    { id: 'b3', label: 'B3', short: 'B3', sub: 'Kriteria Pengelolaan Bahan Berbahaya & Beracun', icon: 'flask-conical', tileCls: 'b3', color: '#2E7D60' },
    { id: 'sampah', label: 'SAMPAH', short: 'Sampah', sub: 'Kriteria Pengelolaan Sampah', icon: 'trash-2', tileCls: 'sampah', color: '#5FA834' }
  ];

  function inferDocCategory(rec) {
    if (rec && rec.docCategory && DOC_CATEGORIES.some(c => c.id === rec.docCategory)) return rec.docCategory;
    const cid = String((rec && rec.criterionId) || '').toLowerCase();
    const title = String((rec && rec.title) || '').toLowerCase();
    if (cid === 'c04' || cid === 'p04' || title.includes('emisi') || title.includes('udara') || title.includes('genset')) return 'udara';
    if (cid === 'c02' || cid === 'c03' || cid === 'p02' || title.includes('air limbah') || title.includes('ows') || title.includes('ipal')) return 'air';
    if (cid === 'c05' || cid === 'p03' || title.includes('limbah b3') || title.includes('festronik') || title.includes('sludge')) return 'limbah-b3';
    if (cid === 'c06' || cid === 'c07' || cid === 'iso-8' || title.includes('tumpahan') || title.includes('bahan berbahaya') || title.includes('msds')) return 'b3';
    if (cid === 'c08' || cid === 'b05' || title.includes('sampah') || title.includes('domestik') || title.includes('daur ulang')) return 'sampah';
    return 'lingkungan';
  }

  function docCategoryLabel(catId) {
    const c = DOC_CATEGORIES.find(x => x.id === catId);
    return c ? c.short : 'Dok. Lingkungan';
  }

  const STATUS_OPTIONS = ['Selesai', 'Sedang Berjalan', 'Terjadwal'];

  const SEED_RECORDS = [
    {
      id: 'evr-seed-1',
      program: 'PROPER',
      criterionId: 'c02',
      title: 'Pemeriksaan dan pemantauan kualitas air limbah IPAL / OWS',
      description: 'Pengambilan sampel bulanan outlet OWS oleh laboratorium terakreditasi KAN untuk parameter pH, Minyak & Lemak, dan TOC serta pencatatan debit harian.',
      executionDate: '2026-06-18',
      location: 'Terminal BBM A',
      pic: 'Nabila Putri',
      status: 'Selesai',
      notes: 'Seluruh parameter memenuhi Permen LH 19/2010 Lampiran V (data simulasi).',
      createdAt: '2026-06-19T08:15:00.000Z',
      updatedAt: '2026-06-19T08:15:00.000Z',
      simulated: true,
      photos: [
        { id: 'ph-s1', name: 'Dokumentasi_Sampling_OWS_Juni2026.jpg', format: 'JPG', size: 428000, uploadedAt: '2026-06-19', dataUrl: null }
      ],
      documents: [
        { id: 'doc-s1', name: 'Laporan_Hasil_Uji_Air_Limbah_Juni2026.pdf', format: 'PDF', size: 1240000, uploadedAt: '2026-06-19', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-2',
      program: 'PROPER',
      criterionId: 'c01',
      title: 'Pelaporan Pelaksanaan RKL-RPL Semester I 2026 via SIMPEL',
      description: 'Penyusunan dan penyampaian laporan pelaksanaan pengelolaan dan pemantauan lingkungan (RKL-RPL) semester I ke KLH melalui sistem SIMPEL.',
      executionDate: '2026-06-20',
      location: 'Terminal BBM A',
      pic: 'Sari Wulandari',
      status: 'Selesai',
      notes: 'Tanda terima elektronik SIMPEL telah diarsipkan (data simulasi).',
      createdAt: '2026-06-21T09:00:00.000Z',
      updatedAt: '2026-06-21T09:00:00.000Z',
      simulated: true,
      photos: [],
      documents: [
        { id: 'doc-s2', name: 'Tanda_Terima_SIMPEL_RKLRPL_S1_2026.pdf', format: 'PDF', size: 845000, uploadedAt: '2026-06-21', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-3',
      program: 'PROPER',
      criterionId: 'c05',
      title: 'Pengangkutan Limbah B3 Sludge & Oli Bekas via Manifest FESTRONIK',
      description: 'Penyerahan sludge minyak dan oli bekas dari TPS Limbah B3 kepada transporter dan pengolah berizin KLH menggunakan manifest elektronik FESTRONIK.',
      executionDate: '2026-06-14',
      location: 'Terminal BBM B',
      pic: 'Rangga Aditya',
      status: 'Sedang Berjalan',
      notes: 'Menunggu berita acara pemusnahan akhir dari pihak pengolah (data simulasi).',
      createdAt: '2026-06-15T10:30:00.000Z',
      updatedAt: '2026-06-15T10:30:00.000Z',
      simulated: true,
      photos: [
        { id: 'ph-s3', name: 'Pemuatan_Limbah_B3_TPS.jpg', format: 'JPG', size: 612000, uploadedAt: '2026-06-15', dataUrl: null }
      ],
      documents: [
        { id: 'doc-s3', name: 'Manifest_FESTRONIK_Juni2026.pdf', format: 'PDF', size: 510000, uploadedAt: '2026-06-15', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-4',
      program: 'PERCA',
      criterionId: 'p02',
      title: 'Perawatan Berkala Oil-Water Separator (OWS) & Skimming Minyak',
      description: 'Pembersihan kompartemen OWS, pengerukan lapisan minyak permukaan, dan pengecekan fungsi flowmeter outlet.',
      executionDate: '2026-06-12',
      location: 'Terminal BBM A',
      pic: 'Nabila Putri',
      status: 'Selesai',
      notes: 'Logbook perawatan OWS telah diverifikasi HSSE (data simulasi).',
      createdAt: '2026-06-13T11:00:00.000Z',
      updatedAt: '2026-06-13T11:00:00.000Z',
      simulated: true,
      photos: [
        { id: 'ph-s4', name: 'Inspeksi_OWS_Loading_Bay.jpg', format: 'JPG', size: 515000, uploadedAt: '2026-06-13', dataUrl: null }
      ],
      documents: [
        { id: 'doc-s4', name: 'Checklist_Perawatan_OWS_Juni2026.pdf', format: 'PDF', size: 390000, uploadedAt: '2026-06-13', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-5',
      program: 'ISO14001',
      criterionId: 'iso-8',
      title: 'Simulasi Tanggap Darurat Tumpahan Minyak (Oil Spill Drill Tier 1)',
      description: 'Pelaksanaan drill penanggulangan tumpahan BBM di area loading bay menggunakan oil absorbent, bundwall valve, dan komunikasi tanggap darurat.',
      executionDate: '2026-06-10',
      location: 'Terminal BBM A',
      pic: 'Nabila Putri',
      status: 'Selesai',
      notes: 'Seluruh tim HSSE & operator berpartisipasi sesuai skenario (data simulasi).',
      createdAt: '2026-06-11T14:20:00.000Z',
      updatedAt: '2026-06-11T14:20:00.000Z',
      simulated: true,
      photos: [
        { id: 'ph-s5', name: 'Oil_Spill_Drill_Area_Loading.jpg', format: 'JPG', size: 780000, uploadedAt: '2026-06-11', dataUrl: null }
      ],
      documents: [
        { id: 'doc-s5', name: 'Berita_Acara_Oil_Spill_Drill_2026.pdf', format: 'PDF', size: 920000, uploadedAt: '2026-06-11', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-6',
      program: 'ISO14001',
      criterionId: 'iso-9',
      title: 'Pelaksanaan Audit Internal SML ISO 14001:2015 Semester I',
      description: 'Audit internal terhadap pemenuhan klausul 4–10 ISO 14001 pada seluruh fungsi operasi, pemeliharaan, dan HSSE fasilitas.',
      executionDate: '2026-06-05',
      location: 'Terminal BBM C',
      pic: 'Rangga Aditya',
      status: 'Selesai',
      notes: 'Laporan audit internal & daftar CAR telah diterbitkan (data simulasi).',
      createdAt: '2026-06-06T16:00:00.000Z',
      updatedAt: '2026-06-06T16:00:00.000Z',
      simulated: true,
      photos: [],
      documents: [
        { id: 'doc-s6', name: 'Laporan_Audit_Internal_ISO14001_2026.pdf', format: 'PDF', size: 1450000, uploadedAt: '2026-06-06', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-7',
      program: 'PROPER',
      criterionId: 'c04',
      docCategory: 'udara',
      title: 'Laporan Uji Emisi Cerobong Genset & Udara Ambien Semester I',
      description: 'Pengujian kualitas emisi cerobong genset 500 kVA dan pemantauan udara ambien titik UA-1 & UA-2 oleh laboratorium terakreditasi KAN.',
      executionDate: '2026-05-22',
      location: 'Terminal BBM A',
      pic: 'Dimas Prakoso',
      status: 'Selesai',
      notes: 'Seluruh parameter udara ambien memenuhi PP 22/2021 Lampiran VII (data simulasi).',
      createdAt: '2026-05-24T09:10:00.000Z',
      updatedAt: '2026-05-24T09:10:00.000Z',
      simulated: true,
      photos: [
        { id: 'ph-s7', name: 'Sampling_Emisi_Cerobong_Genset.jpg', format: 'JPG', size: 540000, uploadedAt: '2026-05-24', dataUrl: null }
      ],
      documents: [
        { id: 'doc-s7', name: 'Sertifikat_Uji_Emisi_Udara_S1_2026.pdf', format: 'PDF', size: 1120000, uploadedAt: '2026-05-24', dataUrl: null }
      ]
    },
    {
      id: 'evr-seed-8',
      program: 'PERCA',
      criterionId: 'p01',
      docCategory: 'sampah',
      title: 'Pencatatan & Pemilahan Sampah Domestik Operasional (3R)',
      description: 'Penerapan pemilahan sampah organik, anorganik, dan residu di area kantor serta pencatatan neraca pengurangan sampah bulanan.',
      executionDate: '2026-06-02',
      location: 'Terminal BBM B',
      pic: 'Sari Wulandari',
      status: 'Selesai',
      notes: 'Pengurangan sampah ke TPA sebesar 28% pada semester I (data simulasi).',
      createdAt: '2026-06-03T08:00:00.000Z',
      updatedAt: '2026-06-03T08:00:00.000Z',
      simulated: true,
      photos: [],
      documents: [
        { id: 'doc-s8', name: 'Neraca_Pengelolaan_Sampah_2026.pdf', format: 'PDF', size: 460000, uploadedAt: '2026-06-03', dataUrl: null }
      ]
    }
  ];

  const centralFilter = {
    q: '',
    docCategory: 'all',
    year: 'all',
    program: 'all',
    criterion: 'all',
    location: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: '',
    sort: 'newest'
  };

  function ensureInit() {
    if (P.state && P.state.ensureEvidenceSeed && !(P.state.demoCleared && P.state.demoCleared())) {
      P.state.ensureEvidenceSeed(SEED_RECORDS);
      /* Pastikan seed kategori udara & sampah ikut tersedia bagi user lama */
      const cur = P.state.evidenceRecords();
      const missing = SEED_RECORDS.filter(s => !cur.some(x => x.id === s.id));
      if (missing.length && P.state.upsertEvidenceRecords) {
        P.state.upsertEvidenceRecords(missing);
      }
    }
  }

  /* Daftar kriteria resmi per program (tidak pernah tercampur antar program) */
  function criteriaForProgram(program) {
    if (program === 'PROPER' && P.proper && P.proper.criteria) {
      return P.proper.criteria.map(c => ({ id: c.id, code: c.code, name: c.name, group: c.group }));
    }
    if (program === 'PERCA' && P.percaCalc && P.percaCalc.aspects) {
      return P.percaCalc.aspects.map(a => ({ id: a.id, code: a.code, name: a.name, group: 'perca' }));
    }
    if (program === 'ISO14001' && P.iso14001Calc && P.iso14001Calc.clauses) {
      return P.iso14001Calc.clauses.map(c => ({ id: c.id, code: c.code, name: c.name, group: 'iso14001' }));
    }
    return [];
  }

  function criterionLabel(program, criterionId) {
    const found = criteriaForProgram(program).find(c => c.id === criterionId);
    return found ? `${found.code} · ${found.name}` : criterionId;
  }

  function criterionRoute(program, criterionId) {
    if (program === 'PROPER') return '#/criteria/' + criterionId;
    if (program === 'PERCA') return '#/perca/' + criterionId;
    if (program === 'ISO14001') return '#/iso14001/' + criterionId;
    return '#/evidence';
  }

  function programLabel(program) {
    const p = PROGRAMS.find(x => x.id === program);
    return p ? p.label : program;
  }

  function recordsFor(program, criterionId) {
    ensureInit();
    const list = P.state && P.state.evidenceForCriterion ? P.state.evidenceForCriterion(program, criterionId) : [];
    return list.slice().sort((a, b) => String(b.executionDate || '').localeCompare(String(a.executionDate || '')));
  }

  /* Mengambil tanggal pelaksanaan terbaru (BUKAN tanggal input) */
  function latestExecutionDate(program, criterionId) {
    const list = recordsFor(program, criterionId).filter(r => r.executionDate);
    if (!list.length) return null;
    return list[0].executionDate;
  }

  function formatSize(bytes) {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function fileExt(name) {
    const parts = String(name || '').split('.');
    return parts.length > 1 ? parts.pop().toUpperCase() : 'FILE';
  }

  function statusTone(st) {
    if (st === 'Selesai') return 'green';
    if (st === 'Sedang Berjalan') return 'amber';
    return 'blue';
  }

  /* ---------------- RENDER SECTION EVIDENCE CENTER DI HALAMAN DETAIL KRITERIA ---------------- */
  function renderSection(program, criterionId) {
    const recs = recordsFor(program, criterionId);
    const lastDate = latestExecutionDate(program, criterionId);

    return `
      <section class="evc-section" data-evc-root="${program}|${criterionId}">
        <div class="evc-header">
          <div class="evc-title-group">
            <span class="evc-eyebrow">EVIDENCE CENTER</span>
            <h3 class="evc-title">${ui.icon('folder-check')} Implementation Records &amp; Supporting Documents</h3>
            <span class="evc-subtitle">Catat bentuk penerapan nyata perusahaan, dokumentasi foto, dan dokumen pendukung khusus untuk kriteria ini.</span>
            <div class="evc-last-done${lastDate ? '' : ' empty'}">
              ${ui.icon('calendar-days')}
              ${lastDate
                ? `Terakhir Dilakukan: <strong>${ui.formatDate(lastDate)}</strong>`
                : 'Belum ada penerapan yang tercatat.'}
            </div>
          </div>
          <button class="btn btn--primary btn--sm" type="button" data-evc-add="${program}|${criterionId}">
            ${ui.icon('plus')} Tambah Bentuk Penerapan
          </button>
        </div>

        ${recs.length ? `
          <div class="evc-table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th style="width:44px">No.</th>
                  <th>Bentuk Penerapan</th>
                  <th>Tanggal Pelaksanaan</th>
                  <th>Lokasi</th>
                  <th>PIC</th>
                  <th>Dokumentasi</th>
                  <th>Dokumen</th>
                  <th>Status</th>
                  <th style="width:128px">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${recs.map((rec, idx) => {
                  const pCount = (rec.photos || []).length;
                  const dCount = (rec.documents || []).length;
                  return `
                    <tr>
                      <td>${idx + 1}</td>
                      <td>
                        <span class="cell-strong">${ui.escapeHtml(rec.title)}</span>
                        ${rec.simulated ? '<span class="cell-sub">Data simulasi</span>' : ''}
                      </td>
                      <td>${ui.formatDate(rec.executionDate)}</td>
                      <td>${ui.escapeHtml(rec.location || '-')}</td>
                      <td>${ui.escapeHtml(rec.pic || '-')}</td>
                      <td>
                        <button class="evc-icon-btn${pCount ? '' : ' is-empty'}" type="button" data-evc-photos="${rec.id}" title="Lihat dokumentasi foto">
                          ${ui.icon('image')} ${pCount}
                        </button>
                      </td>
                      <td>
                        <button class="evc-icon-btn${dCount ? '' : ' is-empty'}" type="button" data-evc-docs="${rec.id}" title="Lihat dokumen pendukung">
                          ${ui.icon('file-text')} ${dCount}
                        </button>
                      </td>
                      <td>${ui.badge(rec.status || 'Selesai', statusTone(rec.status))}</td>
                      <td>
                        <div class="evc-actions">
                          <button class="btn btn--ghost btn--sm" type="button" data-evc-detail="${rec.id}" title="Lihat Detail">${ui.icon('eye')}</button>
                          <button class="btn btn--ghost btn--sm" type="button" data-evc-edit="${rec.id}" title="Edit">${ui.icon('pencil')}</button>
                          <button class="btn btn--ghost btn--sm" type="button" data-evc-del="${rec.id}" title="Hapus">${ui.icon('trash-2')}</button>
                        </div>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="evc-empty">
            <div style="color:var(--slate-400)">${ui.icon('folder-open')}</div>
            <p>Belum ada bentuk penerapan yang terdokumentasi pada kriteria ini.</p>
            <button class="btn btn--primary btn--sm" type="button" data-evc-add="${program}|${criterionId}">
              ${ui.icon('plus')} Tambah Bentuk Penerapan
            </button>
          </div>
        `}
      </section>`;
  }

  /* ---------------- MODAL GALERI FOTO (DENGAN ZOOM) ---------------- */
  /* URL berkas tampilan: dataUrl warisan atau objectURL blob (M4). */
  function furl(f) {
    return (P.evidence && P.evidence.fileUrl) ? P.evidence.fileUrl(f) : ((f && f.dataUrl) || '');
  }

  function blobKind(f) {
    return (P.evidence && P.evidence.kindOf) ? P.evidence.kindOf(f && f.type, f && f.name) : 'other';
  }

  /* Setelah modal terbuka, hangatkan objectURL blob lalu tambal
   * placeholder [data-blob] dengan <img>/<iframe> yang sesuai. */
  function warmModalBlobs(root, rec) {
    if (!P.evidence || !P.evidence.warmRecordUrls || !P.repository) return;
    P.evidence.warmRecordUrls(rec, P.repository, added => {
      if (!added) return;
      root.querySelectorAll('[data-blob]').forEach(el => {
        if (el.querySelector('img,iframe')) return;
        const id = el.getAttribute('data-blob');
        const u = P.evidence.fileUrl({ blobId: id });
        if (!u) return;
        const kind = el.getAttribute('data-blob-kind') || 'image';
        el.innerHTML = kind === 'pdf'
          ? `<iframe src="${u}" style="width:100%;height:60vh;border:1px solid var(--line);border-radius:8px"></iframe>`
          : `<img src="${u}" alt="">`;
      });
    });
  }

  function openPhotosModal(recordId) {
    ensureInit();
    const rec = P.state.evidenceRecords().find(x => x.id === recordId);
    if (!rec) return;
    const photos = rec.photos || [];
    if (!photos.length) {
      ui.toast('Belum ada dokumentasi foto pada penerapan ini.');
      return;
    }

    ui.modal({
      title: 'Dokumentasi Foto Kegiatan',
      subtitle: `${rec.title} · ${photos.length} foto`,
      size: 'lg',
      body: `
        <div class="evc-gallery-grid">
          ${photos.map((ph, idx) => `
            <div class="evc-photo-card" data-zoom-idx="${idx}">
              <div class="evc-photo-thumb"${ph.blobId ? ` data-blob="${ph.blobId}" data-blob-kind="image"` : ''}>
                ${furl(ph)
                  ? `<img src="${furl(ph)}" alt="${ui.escapeHtml(ph.name)}">`
                  : `<div style="text-align:center;color:var(--forest);padding:12px">${ui.icon('image')}<div style="font-size:11px;margin-top:6px;color:var(--slate)">${ph.blobId ? 'Memuat…' : (ph.metadataOnly ? 'Tidak tersimpan (metadata saja)' : 'Pratinjau simulasi')}</div></div>`}
              </div>
              <div class="evc-photo-cap" title="${ui.escapeHtml(ph.name)}">${ui.escapeHtml(ph.name)}</div>
            </div>`).join('')}
        </div>
        <p class="tiny muted" style="margin-top:10px">Klik foto untuk memperbesar tampilan.</p>`,
      footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`,
      onMount: overlay => {
        warmModalBlobs(overlay, rec);
        overlay.querySelectorAll('[data-zoom-idx]').forEach(card => {
          card.addEventListener('click', () => {
            const ph = photos[Number(card.getAttribute('data-zoom-idx'))];
            if (!ph) return;
            const phUrl = furl(ph);
            ui.modal({
              title: ph.name,
              subtitle: `${ph.format || fileExt(ph.name)} · ${formatSize(ph.size)}`,
              size: 'lg',
              body: phUrl
                ? `<div class="evc-zoom-box"><img src="${phUrl}" alt="${ui.escapeHtml(ph.name)}"></div>`
                : `<div style="padding:36px;text-align:center;background:var(--bg);border-radius:12px">${ui.icon('image')}<p style="margin-top:10px;font-weight:600">${ui.escapeHtml(ph.name)}</p><p class="tiny muted">${ph.blobId ? 'Berkas sedang dimuat dari penyimpanan blob…' : (ph.metadataOnly ? 'Berkas tidak tersimpan — hanya metadata yang dicatat.' : 'Berkas foto simulasi. Unggah foto asli melalui tombol Edit untuk melihat pratinjau penuh.')}</p></div>`,
              footer: `${phUrl ? `<a class="btn btn--ghost" href="${phUrl}" download="${ui.escapeHtml(ph.name)}">${ui.icon('download')} Unduh Foto</a>` : ''}
                       <button class="btn btn--primary" data-modal-close type="button">Tutup</button>`
            });
          });
        });
      }
    });
  }

  /* ---------------- MODAL DAFTAR DOKUMEN (PREVIEW & DOWNLOAD) ---------------- */
  function openDocsModal(recordId) {
    ensureInit();
    const rec = P.state.evidenceRecords().find(x => x.id === recordId);
    if (!rec) return;
    const docs = rec.documents || [];
    if (!docs.length) {
      ui.toast('Belum ada dokumen pendukung pada penerapan ini.');
      return;
    }

    ui.modal({
      title: 'Dokumen Pendukung Penerapan',
      subtitle: `${rec.title} · ${docs.length} dokumen`,
      size: 'lg',
      body: `
        <div class="evc-upload-list">
          ${docs.map((d, idx) => `
            <div class="evc-upload-item">
              <div class="evc-upload-meta">
                ${ui.icon('file-text')}
                <div>
                  <strong>${ui.escapeHtml(d.name)}</strong>
                  <span style="display:block">${ui.escapeHtml(d.format || fileExt(d.name))} · ${formatSize(d.size)} · Diunggah ${ui.formatDate(d.uploadedAt || rec.executionDate)}${d.metadataOnly ? ' · <strong>hanya metadata, berkas tidak tersimpan</strong>' : ''}</span>
                </div>
              </div>
              <div style="display:flex;gap:6px">
                ${d.metadataOnly
                  ? ui.badge('Metadata saja', 'amber')
                  : `<button class="btn btn--ghost btn--sm" type="button" data-doc-prev="${idx}">${ui.icon('eye')} Preview</button>
                     <button class="btn btn--soft btn--sm" type="button" data-doc-dl="${idx}">${ui.icon('download')} Unduh</button>`}
              </div>
            </div>`).join('')}
        </div>`,
      footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`,
      onMount: overlay => {
        warmModalBlobs(overlay, rec);
        overlay.querySelectorAll('[data-doc-prev]').forEach(btn => {
          btn.addEventListener('click', () => {
            const d = docs[Number(btn.getAttribute('data-doc-prev'))];
            if (!d) return;
            const dUrl = furl(d);
            const isPdf = blobKind(d) === 'pdf';
            const isImg = blobKind(d) === 'image';
            if (dUrl && isPdf) {
              ui.modal({
                title: d.name,
                subtitle: 'Pratinjau Dokumen PDF',
                size: 'lg',
                body: `<iframe src="${dUrl}" style="width:100%;height:65vh;border:1px solid var(--line);border-radius:8px"></iframe>`,
                footer: `<a class="btn btn--ghost" href="${dUrl}" download="${ui.escapeHtml(d.name)}">${ui.icon('download')} Unduh</a>
                         <button class="btn btn--primary" data-modal-close type="button">Tutup</button>`
              });
            } else if (dUrl && isImg) {
              ui.modal({
                title: d.name,
                subtitle: 'Pratinjau Gambar',
                size: 'lg',
                body: `<div class="evc-zoom-box"><img src="${dUrl}" alt="${ui.escapeHtml(d.name)}"></div>`,
                footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`
              });
            } else {
              ui.modal({
                title: d.name,
                subtitle: `${d.format || fileExt(d.name)} · ${formatSize(d.size)}`,
                size: 'md',
                body: `<div style="padding:24px;text-align:center;background:var(--bg);border-radius:12px">
                  ${ui.icon('file-text')}
                  <p style="margin-top:8px;font-weight:700">${ui.escapeHtml(d.name)}</p>
                  <p class="tiny muted" style="margin-top:4px">${dUrl ? 'Format ini dapat langsung diunduh untuk dibuka di aplikasi terkait.' : 'Dokumen contoh pada mode simulasi.'}</p>
                </div>`,
                footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`
              });
            }
          });
        });

        overlay.querySelectorAll('[data-doc-dl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const d = docs[Number(btn.getAttribute('data-doc-dl'))];
            if (!d) return;
            const dUrl = furl(d);
            if (dUrl) {
              const a = document.createElement('a');
              a.href = dUrl;
              a.download = d.name;
              a.click();
            } else {
              // Buat ringkasan teks unduhan untuk dokumen simulasi agar tombol unduh tetap fungsional
              const blob = new Blob([`PERMATA Evidence Record\nDokumen: ${d.name}\nKegiatan: ${rec.title}\nTanggal Pelaksanaan: ${rec.executionDate}\nLokasi: ${rec.location}\nPIC: ${rec.pic}\n`], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = d.name + '.txt';
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
          });
        });
      }
    });
  }

  /* ---------------- MODAL DETAIL PENERAPAN ---------------- */
  function openDetailModal(recordId) {
    ensureInit();
    const rec = P.state.evidenceRecords().find(x => x.id === recordId);
    if (!rec) return;
    const photos = rec.photos || [];
    const docs = rec.documents || [];

    ui.modal({
      title: rec.title,
      subtitle: `${programLabel(rec.program)} · ${criterionLabel(rec.program, rec.criterionId)}`,
      size: 'lg',
      body: `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          <span class="evc-program-badge ${rec.program}">${programLabel(rec.program)}</span>
          ${ui.badge(rec.status || 'Selesai', statusTone(rec.status))}
          ${rec.simulated ? '<span class="badge badge--gray">Data simulasi</span>' : ''}
        </div>

        <p style="font-size:13.5px;line-height:1.6;color:var(--dark);margin-bottom:14px">${ui.escapeHtml(rec.description || '-')}</p>

        <div class="mon-detail-grid">
          <div class="mon-detail-box"><span>Tanggal Pelaksanaan</span><strong>${ui.formatDate(rec.executionDate)}</strong></div>
          <div class="mon-detail-box"><span>Lokasi Pelaksanaan</span><strong>${ui.escapeHtml(rec.location || '-')}</strong></div>
          <div class="mon-detail-box"><span>Penanggung Jawab (PIC)</span><strong>${ui.escapeHtml(rec.pic || '-')}</strong></div>
          <div class="mon-detail-box"><span>Tanggal Input Sistem</span><strong>${rec.createdAt ? ui.formatDate(rec.createdAt.slice(0, 10)) : '-'}</strong></div>
          <div class="mon-detail-box"><span>Terakhir Diperbarui</span><strong>${rec.updatedAt ? ui.formatDate(rec.updatedAt.slice(0, 10)) : '-'}</strong></div>
          <div class="mon-detail-box"><span>Jumlah Lampiran</span><strong>${photos.length} Foto · ${docs.length} Dokumen</strong></div>
        </div>

        ${rec.notes ? `<div style="padding:10px 12px;background:var(--bg);border-radius:10px;font-size:12.5px;color:var(--dark-soft);margin-bottom:12px"><strong>Catatan Tambahan:</strong> ${ui.escapeHtml(rec.notes)}</div>` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button class="btn btn--soft btn--sm" type="button" id="detOpenPhotos">${ui.icon('image')} Lihat Foto (${photos.length})</button>
          <button class="btn btn--soft btn--sm" type="button" id="detOpenDocs">${ui.icon('file-text')} Lihat Dokumen (${docs.length})</button>
          <button class="btn btn--ghost btn--sm" type="button" id="detEditRec">${ui.icon('pencil')} Edit Penerapan</button>
        </div>`,
      footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`,
      onMount: overlay => {
        overlay.querySelector('#detOpenPhotos').addEventListener('click', () => { ui.closeModal(); openPhotosModal(rec.id); });
        overlay.querySelector('#detOpenDocs').addEventListener('click', () => { ui.closeModal(); openDocsModal(rec.id); });
        overlay.querySelector('#detEditRec').addEventListener('click', () => { ui.closeModal(); openFormModal({ mode: 'edit', recordId: rec.id }); });
      }
    });
  }

  /* ---------------- MODAL FORM INPUT / EDIT (GLOBAL & PER-KRITERIA) ---------------- */
  function openFormModal(opts) {
    ensureInit();
    const o = opts || {};
    const existing = o.recordId ? P.state.evidenceRecords().find(x => x.id === o.recordId) : null;
    const isEdit = !!existing;
    const initProgram = isEdit ? existing.program : (o.program || 'PROPER');
    const initCriteriaList = criteriaForProgram(initProgram);
    const initCritId = isEdit ? existing.criterionId : (o.criterionId || (initCriteriaList[0] ? initCriteriaList[0].id : ''));
    const scope = P.state.scope();
    const defaultLoc = isEdit ? (existing.location || '') : data.facilityName(scope.facility);

    let stagedPhotos = isEdit ? (existing.photos || []).map(x => Object.assign({}, x)) : [];
    let stagedDocs = isEdit ? (existing.documents || []).map(x => Object.assign({}, x)) : [];

    ui.modal({
      title: isEdit ? 'Edit Bentuk Penerapan & Evidence' : (o.criterionId ? 'Tambah Bentuk Penerapan' : 'Tambah Evidence'),
      subtitle: 'Data tersimpan langsung pada Evidence Center kriteria yang dipilih dan halaman Evidence Center terpusat.',
      size: 'lg',
      body: `
        <form class="modal-form" style="display:flex;flex-direction:column;gap:12px" onsubmit="return false">
          <div style="display:grid;grid-template-columns:1fr 1.8fr;gap:12px">
            <label class="field"><span>Program *</span>
              <select class="input" id="evcProgram" style="width:100%">
                ${PROGRAMS.map(pr => `<option value="${pr.id}"${pr.id === initProgram ? ' selected' : ''}>${ui.escapeHtml(pr.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Kriteria *</span>
              <select class="input" id="evcCriterion" style="width:100%"></select>
            </label>
          </div>

          <label class="field"><span>Nama Kegiatan / Penerapan *</span>
            <input class="input" id="evcTitle" type="text" value="${isEdit ? ui.escapeHtml(existing.title) : ''}" placeholder="Contoh: Pelaksanaan pemantauan kualitas air limbah IPAL" style="width:100%">
          </label>

          <label class="field"><span>Deskripsi Penerapan *</span>
            <textarea class="input" id="evcDesc" rows="3" placeholder="Jelaskan aktivitas yang telah dilakukan, tujuan, dan hasil pelaksanaannya..." style="width:100%">${isEdit ? ui.escapeHtml(existing.description || '') : ''}</textarea>
          </label>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
            <label class="field"><span>Tanggal Pelaksanaan *</span>
              <input class="input" id="evcExecDate" type="date" value="${isEdit ? (existing.executionDate || '') : (data.TODAY || new Date().toISOString().slice(0, 10))}" style="width:100%">
            </label>
            <label class="field"><span>Lokasi Pelaksanaan *</span>
              <input class="input" id="evcLocation" list="evcFacilityList" type="text" value="${ui.escapeHtml(defaultLoc)}" style="width:100%">
              <datalist id="evcFacilityList">
                ${(data.facilities || []).filter(f => f.id !== 'all').map(f => `<option value="${ui.escapeHtml(f.name)}"></option>`).join('')}
              </datalist>
            </label>
            <label class="field"><span>Penanggung Jawab / PIC *</span>
              <input class="input" id="evcPic" type="text" value="${isEdit ? ui.escapeHtml(existing.pic || '') : ui.escapeHtml(data.profile.name)}" style="width:100%">
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="field"><span>Kategori Dokumen (Evidence Center) *</span>
              <select class="input" id="evcDocCategory" style="width:100%">
                ${DOC_CATEGORIES.map(c => `<option value="${c.id}"${(isEdit ? inferDocCategory(existing) : (o.docCategory || 'lingkungan')) === c.id ? ' selected' : ''}>${c.label}</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Status Penerapan *</span>
              <select class="input" id="evcStatus" style="width:100%">
                ${STATUS_OPTIONS.map(st => `<option value="${st}"${(isEdit ? existing.status : 'Selesai') === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select>
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label class="field"><span>Upload Dokumentasi Foto (JPG / PNG, bisa banyak)</span>
                <input class="input" id="evcPhotoInput" type="file" accept="image/*" multiple style="width:100%">
              </label>
              <div class="evc-upload-list" id="evcPhotoList"></div>
            </div>
            <div>
              <label class="field"><span>Upload Dokumen (PDF / Word / Excel, bisa banyak)</span>
                <input class="input" id="evcDocInput" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" multiple style="width:100%">
              </label>
              <div class="evc-upload-list" id="evcDocList"></div>
            </div>
          </div>

          <label class="field"><span>Catatan Tambahan (Opsional)</span>
            <textarea class="input" id="evcNotes" rows="2" placeholder="Informasi tambahan yang relevan..." style="width:100%">${isEdit ? ui.escapeHtml(existing.notes || '') : ''}</textarea>
          </label>
        </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close type="button">Batal</button>
               <button class="btn btn--primary" type="button" id="evcSaveBtn">${ui.icon('check')} Simpan Penerapan</button>`,
      onMount: overlay => {
        const progSel = overlay.querySelector('#evcProgram');
        const critSel = overlay.querySelector('#evcCriterion');
        const photoListEl = overlay.querySelector('#evcPhotoList');
        const docListEl = overlay.querySelector('#evcDocList');

        function populateCriteria(selectedId) {
          const list = criteriaForProgram(progSel.value);
          critSel.innerHTML = list.map(c => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${c.code} · ${ui.escapeHtml(c.name)}</option>`).join('');
        }
        progSel.addEventListener('change', () => populateCriteria(''));
        populateCriteria(initCritId);

        function renderFileLists() {
          photoListEl.innerHTML = stagedPhotos.map((f, i) => `
            <div class="evc-upload-item">
              <div class="evc-upload-meta">
                ${ui.icon('image')}
                <div><strong>${ui.escapeHtml(f.name)}</strong><span>${ui.escapeHtml(f.format)} · ${formatSize(f.size)} · ${f.metadataOnly ? 'Metadata saja (>1,2 MB)' : 'Siap'}</span></div>
              </div>
              <button class="btn btn--ghost btn--sm" type="button" data-rm-photo="${i}" title="Hapus file">${ui.icon('x')}</button>
            </div>`).join('');

          docListEl.innerHTML = stagedDocs.map((f, i) => `
            <div class="evc-upload-item">
              <div class="evc-upload-meta">
                ${ui.icon('file-text')}
                <div><strong>${ui.escapeHtml(f.name)}</strong><span>${ui.escapeHtml(f.format)} · ${formatSize(f.size)} · ${f.metadataOnly ? 'Metadata saja (>1,2 MB)' : 'Siap'}</span></div>
              </div>
              <button class="btn btn--ghost btn--sm" type="button" data-rm-doc="${i}" title="Hapus file">${ui.icon('x')}</button>
            </div>`).join('');

          ui.refreshIcons();
          photoListEl.querySelectorAll('[data-rm-photo]').forEach(b => {
            b.addEventListener('click', () => {
              stagedPhotos.splice(Number(b.getAttribute('data-rm-photo')), 1);
              renderFileLists();
            });
          });
          docListEl.querySelectorAll('[data-rm-doc]').forEach(b => {
            b.addEventListener('click', () => {
              stagedDocs.splice(Number(b.getAttribute('data-rm-doc')), 1);
              renderFileLists();
            });
          });
        }
        renderFileLists();

        function ingestFiles(fileList, targetArr) {
          const files = Array.from(fileList || []);
          if (!files.length) return;
          const known = new Set(targetArr.map(x => x.name + '|' + x.size));
          const fresh = files.filter(f => !known.has(f.name + '|' + f.size));
          files.filter(f => known.has(f.name + '|' + f.size)).forEach(f => {
            ui.toast(`File "${f.name}" sudah ada dalam daftar.`, 'error');
          });
          if (!fresh.length) return;
          // M4: validasi MIME/ukuran + simpan bytes ke blob store repository.
          P.evidence.ingestFiles(fresh, P.repository).then(res => {
            res.rejected.forEach(r => ui.toast(`File "${r.name}" ditolak: ${r.reason}`, 'error'));
            res.accepted.forEach(entry => targetArr.push(entry));
            renderFileLists();
          });
        }

        overlay.querySelector('#evcPhotoInput').addEventListener('change', e => {
          ingestFiles(e.target.files, stagedPhotos);
          e.target.value = '';
        });
        overlay.querySelector('#evcDocInput').addEventListener('change', e => {
          ingestFiles(e.target.files, stagedDocs);
          e.target.value = '';
        });

        overlay.querySelector('#evcSaveBtn').addEventListener('click', () => {
          const program = progSel.value;
          const criterionId = critSel.value;
          const docCategory = overlay.querySelector('#evcDocCategory').value;
          const title = overlay.querySelector('#evcTitle').value.trim();
          const description = overlay.querySelector('#evcDesc').value.trim();
          const executionDate = overlay.querySelector('#evcExecDate').value;
          const location = overlay.querySelector('#evcLocation').value.trim();
          const pic = overlay.querySelector('#evcPic').value.trim();
          const status = overlay.querySelector('#evcStatus').value;
          const notes = overlay.querySelector('#evcNotes').value.trim();

          if (!program || !criterionId || !title || !description || !executionDate) {
            ui.toast('Mohon lengkapi Program, Kriteria, Nama Kegiatan, Deskripsi, dan Tanggal Pelaksanaan.', 'error');
            return;
          }

          const payload = {
            program,
            criterionId,
            docCategory,
            title,
            description,
            executionDate,
            location: location || data.facilityName(scope.facility),
            pic: pic || data.profile.name,
            status,
            notes,
            photos: stagedPhotos,
            documents: stagedDocs,
            simulated: false
          };

          if (isEdit) {
            P.state.updateEvidenceRecord(existing.id, payload);
            ui.toast('Bentuk penerapan & evidence berhasil diperbarui.');
          } else {
            P.state.addEvidenceRecord(payload);
            ui.toast('Bentuk penerapan tersimpan di Evidence Center.');
          }
          ui.closeModal();
        });
      }
    });
  }

  /* ---------------- MOUNT INTERAKSI SECTION EVIDENCE CENTER ---------------- */
  function mountSection(root) {
    root.querySelectorAll('[data-evc-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-evc-add').split('|');
        openFormModal({ program: parts[0], criterionId: parts[1] });
      });
    });
    root.querySelectorAll('[data-evc-photos]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openPhotosModal(btn.getAttribute('data-evc-photos'));
      });
    });
    root.querySelectorAll('[data-evc-docs]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openDocsModal(btn.getAttribute('data-evc-docs'));
      });
    });
    root.querySelectorAll('[data-evc-detail]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openDetailModal(btn.getAttribute('data-evc-detail'));
      });
    });
    root.querySelectorAll('[data-evc-edit]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openFormModal({ mode: 'edit', recordId: btn.getAttribute('data-evc-edit') });
      });
    });
    root.querySelectorAll('[data-evc-del]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (!global.confirm('Hapus bentuk penerapan beserta seluruh referensi file yang terhubung?')) return;
        const rec = P.state.evidenceRecords().find(x => x.id === btn.getAttribute('data-evc-del'));
        if (rec && P.evidence && P.evidence.deleteRecordBlobs) {
          P.evidence.deleteRecordBlobs(rec, P.repository);
        }
        P.state.deleteEvidenceRecord(btn.getAttribute('data-evc-del'));
        ui.toast('Data penerapan dan referensi dokumen dihapus.');
      });
    });
  }

  /* ---------------- HALAMAN EVIDENCE CENTER TERPUSAT (#/evidence) ---------------- */
  function getFilteredRecords(fixedProgram) {
    ensureInit();
    const prog = fixedProgram || centralFilter.program;
    let list = P.state.evidenceRecords().slice();
    if (!fixedProgram && centralFilter.docCategory && centralFilter.docCategory !== 'all') {
      list = list.filter(r => inferDocCategory(r) === centralFilter.docCategory);
    }
    if (!fixedProgram && centralFilter.year && centralFilter.year !== 'all') {
      list = list.filter(r => String(r.executionDate || '').startsWith(centralFilter.year));
    }
    if (prog && prog !== 'all') list = list.filter(r => r.program === prog);
    if (centralFilter.criterion && centralFilter.criterion !== 'all') list = list.filter(r => r.criterionId === centralFilter.criterion);
    if (centralFilter.location && centralFilter.location !== 'all') list = list.filter(r => r.location === centralFilter.location);
    if (centralFilter.status && centralFilter.status !== 'all') list = list.filter(r => r.status === centralFilter.status);
    if (centralFilter.dateFrom) list = list.filter(r => (r.executionDate || '') >= centralFilter.dateFrom);
    if (centralFilter.dateTo) list = list.filter(r => (r.executionDate || '') <= centralFilter.dateTo);
    if (centralFilter.q && centralFilter.q.trim()) {
      const q = centralFilter.q.trim().toLowerCase();
      list = list.filter(r =>
        String(r.title || '').toLowerCase().includes(q) ||
        String(r.description || '').toLowerCase().includes(q) ||
        String(r.pic || '').toLowerCase().includes(q) ||
        docCategoryLabel(inferDocCategory(r)).toLowerCase().includes(q) ||
        criterionLabel(r.program, r.criterionId).toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const cmp = String(b.executionDate || '').localeCompare(String(a.executionDate || ''));
      return centralFilter.sort === 'oldest' ? -cmp : cmp;
    });
    return list;
  }

  function renderCentralTable(fixedProgram) {
    ensureInit();
    const allRecs = P.state.evidenceRecords();
    const yearScoped = (!fixedProgram && centralFilter.year !== 'all')
      ? allRecs.filter(r => String(r.executionDate || '').startsWith(centralFilter.year))
      : allRecs;
    const list = getFilteredRecords(fixedProgram);
    const activeProg = fixedProgram || centralFilter.program;
    const critOptions = activeProg === 'all'
      ? [].concat(criteriaForProgram('PROPER'), criteriaForProgram('PERCA'), criteriaForProgram('ISO14001'))
      : criteriaForProgram(activeProg);
    const locations = Array.from(new Set(allRecs.map(r => r.location).filter(Boolean)));
    const years = Array.from(new Set(['2026', '2025', '2024'].concat(allRecs.map(r => String(r.executionDate || '').slice(0, 4)).filter(Boolean)))).sort().reverse();

    const activeCatObj = DOC_CATEGORIES.find(c => c.id === centralFilter.docCategory);
    const cntProper = yearScoped.filter(r => r.program === 'PROPER').length;
    const cntPerca = yearScoped.filter(r => r.program === 'PERCA').length;
    const cntIso = yearScoped.filter(r => r.program === 'ISO14001').length;

    return `
      ${!fixedProgram ? `
        <div class="mon-stats" style="grid-template-columns:repeat(4,1fr)">
          <div class="mon-stat"><span>Total Dokumen &amp; Evidence</span><strong>${yearScoped.length}</strong><small>${centralFilter.year === 'all' ? 'Semua tahun' : 'Tahun ' + centralFilter.year} · Gabungan 3 regulasi</small></div>
          <div class="mon-stat"><span>PROPER</span><strong class="green">${cntProper}</strong><small>Terintegrasi di Evidence Center</small></div>
          <div class="mon-stat"><span>PERCA</span><strong class="blue">${cntPerca}</strong><small>Terintegrasi di Evidence Center</small></div>
          <div class="mon-stat"><span>ISO 14001</span><strong class="amber">${cntIso}</strong><small>Terintegrasi di Evidence Center</small></div>
        </div>

        <!-- GRAFIK TERINTEGRASI (JUMLAH, TAHUN, DISTRIBUSI REGULASI) -->
        <div class="evc-top-analytics">
          <section class="evc-chart-card">
            <div class="evc-chart-card-head">
              <div>
                <h4>${ui.icon('bar-chart-3')}Jumlah Dokumen per Kategori</h4>
                <p>Agregasi dokumen lintas PROPER, PERCA, dan ISO 14001 (${centralFilter.year === 'all' ? 'Semua Tahun' : 'Tahun ' + centralFilter.year}).</p>
              </div>
              <label class="mon-filter-item">
                ${ui.icon('calendar-days')} Tahun:
                <select id="evcYearSelect">
                  <option value="all"${centralFilter.year === 'all' ? ' selected' : ''}>Semua Tahun</option>
                  ${years.map(y => `<option value="${y}"${centralFilter.year === y ? ' selected' : ''}>${y}</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="evc-chart-box"><canvas id="evcCatBarChart"></canvas></div>
          </section>

          <section class="evc-chart-card">
            <div class="evc-chart-card-head">
              <div>
                <h4>${ui.icon('pie-chart')}Komposisi Regulasi</h4>
                <p>Proporsi evidence terpusat dari PROPER, PERCA, dan ISO 14001.</p>
              </div>
              <span class="mon-sim-badge">${yearScoped.length} total</span>
            </div>
            <div class="evc-chart-box"><canvas id="evcProgDonutChart"></canvas></div>
          </section>
        </div>

        <!-- 6 KARTU KATEGORI DOKUMEN ALA SIMPEL (PALET WARNA PERMATA) -->
        <section class="evc-cat-section">
          <div class="evc-cat-head">
            <h3>${ui.icon('layers')}Kategori Dokumen Evidence Center</h3>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              ${centralFilter.docCategory !== 'all' ? `<button class="btn btn--soft btn--sm" type="button" data-evc-cat="all">${ui.icon('layout-grid')} Tampilkan Semua Kategori</button>` : ''}
              <button class="btn btn--primary btn--sm" type="button" id="evcGlobalAddBtnTop">${ui.icon('plus')} Tambah Evidence</button>
            </div>
          </div>
          <div class="evc-cat-grid">
            ${DOC_CATEGORIES.map(cat => {
              const catRecs = yearScoped.filter(r => inferDocCategory(r) === cat.id);
              const docFiles = catRecs.reduce((s, r) => s + (r.documents || []).length + (r.photos || []).length, 0);
              const isAct = centralFilter.docCategory === cat.id;
              return `
                <button class="evc-cat-tile evc-cat-tile--${cat.tileCls}${isAct ? ' active' : ''}" type="button" data-evc-cat="${cat.id}">
                  <div class="evc-cat-tile-top">
                    <div>
                      <div class="evc-cat-tile-title">${ui.escapeHtml(cat.label)}</div>
                      <div class="evc-cat-tile-sub">${ui.escapeHtml(cat.sub)}</div>
                    </div>
                    <span class="evc-cat-tile-count">${catRecs.length} data</span>
                  </div>
                  <div class="evc-cat-tile-foot">
                    <span>${docFiles} file/foto tersimpan</span>
                    <span>${isAct ? 'Sedang dipilih' : 'Lihat daftar →'}</span>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </section>
      ` : ''}

      <section class="evc-section" style="margin-top:0">
        <div class="evc-header">
          <div class="evc-title-group">
            <span class="evc-eyebrow">${fixedProgram ? 'EVIDENCE CENTER ' + programLabel(fixedProgram) : (activeCatObj ? 'KATEGORI · ' + activeCatObj.label : 'SEMUA KATEGORI DOKUMEN')}</span>
            <h3 class="evc-title">${ui.icon('folder-open')} ${activeCatObj && !fixedProgram ? 'Daftar ' + ui.escapeHtml(activeCatObj.label) : 'Daftar Dokumen & Evidence Terpusat'} (${list.length})</h3>
            <span class="evc-subtitle">Terintegrasi dari PROPER, PERCA, dan ISO 14001. Klik baris untuk langsung menuju halaman detail kriteria asal.</span>
          </div>
          <button class="btn btn--primary btn--sm" type="button" id="evcGlobalAddBtn">
            ${ui.icon('plus')} Tambah Evidence
          </button>
        </div>

        <div class="evc-filters">
          <input class="input" id="evcSearch" type="search" value="${ui.escapeHtml(centralFilter.q)}" placeholder="Cari kegiatan, kriteria, atau PIC...">
          ${!fixedProgram ? `
            <select class="input" id="evcFilterProg">
              <option value="all"${centralFilter.program === 'all' ? ' selected' : ''}>Semua Program</option>
              ${PROGRAMS.map(pr => `<option value="${pr.id}"${centralFilter.program === pr.id ? ' selected' : ''}>${pr.label}</option>`).join('')}
            </select>
          ` : ''}
          <select class="input" id="evcFilterCrit">
            <option value="all">Semua Kriteria</option>
            ${critOptions.map(c => `<option value="${c.id}"${centralFilter.criterion === c.id ? ' selected' : ''}>${c.code} · ${ui.escapeHtml(c.name)}</option>`).join('')}
          </select>
          <select class="input" id="evcFilterLoc">
            <option value="all">Semua Lokasi</option>
            ${locations.map(loc => `<option value="${ui.escapeHtml(loc)}"${centralFilter.location === loc ? ' selected' : ''}>${ui.escapeHtml(loc)}</option>`).join('')}
          </select>
          <select class="input" id="evcFilterStatus">
            <option value="all">Semua Status</option>
            ${STATUS_OPTIONS.map(st => `<option value="${st}"${centralFilter.status === st ? ' selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>

        <div class="evc-filters-row2">
          <label class="mon-filter-item">Dari: <input type="date" id="evcDateFrom" value="${centralFilter.dateFrom}"></label>
          <label class="mon-filter-item">Sampai: <input type="date" id="evcDateTo" value="${centralFilter.dateTo}"></label>
          <label class="mon-filter-item">Urutkan:
            <select id="evcSort">
              <option value="newest"${centralFilter.sort === 'newest' ? ' selected' : ''}>Tanggal Terbaru</option>
              <option value="oldest"${centralFilter.sort === 'oldest' ? ' selected' : ''}>Tanggal Terlama</option>
            </select>
          </label>
          <button class="btn btn--ghost btn--sm" type="button" id="evcResetFilter">Reset Filter</button>
        </div>

        <div class="evc-table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th style="width:42px">No.</th>
                <th>Program</th>
                <th>Kriteria</th>
                <th>Bentuk Penerapan</th>
                <th>Tanggal</th>
                <th>Lokasi</th>
                <th>PIC</th>
                <th>Dokumentasi</th>
                <th>Dokumen</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${list.length ? list.map((rec, idx) => `
                <tr class="evc-clickable-row" data-evc-goto="${criterionRoute(rec.program, rec.criterionId)}">
                  <td>${idx + 1}</td>
                  <td><span class="evc-program-badge ${rec.program}">${programLabel(rec.program)}</span></td>
                  <td><span class="cell-strong" style="font-size:12px">${ui.escapeHtml(criterionLabel(rec.program, rec.criterionId))}</span></td>
                  <td>
                    <span class="cell-strong">${ui.escapeHtml(rec.title)}</span>
                    ${rec.simulated ? '<span class="cell-sub">Data simulasi</span>' : ''}
                  </td>
                  <td>${ui.formatDate(rec.executionDate)}</td>
                  <td>${ui.escapeHtml(rec.location || '-')}</td>
                  <td>${ui.escapeHtml(rec.pic || '-')}</td>
                  <td>
                    <button class="evc-icon-btn${(rec.photos || []).length ? '' : ' is-empty'}" type="button" data-evc-photos="${rec.id}">${ui.icon('image')} ${(rec.photos || []).length}</button>
                  </td>
                  <td>
                    <button class="evc-icon-btn${(rec.documents || []).length ? '' : ' is-empty'}" type="button" data-evc-docs="${rec.id}">${ui.icon('file-text')} ${(rec.documents || []).length}</button>
                  </td>
                  <td>${ui.badge(rec.status || 'Selesai', statusTone(rec.status))}</td>
                </tr>`).join('') : `<tr><td colspan="10" style="text-align:center;padding:28px;color:var(--slate)">Tidak ditemukan evidence yang sesuai dengan filter.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>`;
  }

  function mountCentralCharts(root) {
    if (!global.Chart) return;
    const allRecs = P.state.evidenceRecords();
    const yearScoped = centralFilter.year !== 'all'
      ? allRecs.filter(r => String(r.executionDate || '').startsWith(centralFilter.year))
      : allRecs;

    const barCanvas = root.querySelector('#evcCatBarChart');
    if (barCanvas) {
      new global.Chart(barCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: DOC_CATEGORIES.map(c => c.short),
          datasets: [{
            label: 'Jumlah Dokumen / Evidence',
            data: DOC_CATEGORIES.map(c => yearScoped.filter(r => inferDocCategory(r) === c.id).length),
            backgroundColor: DOC_CATEGORIES.map(c => c.color),
            borderRadius: 7,
            barThickness: 28
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10.5 }, color: '#475569' } },
            y: { beginAtZero: true, ticks: { stepSize: 1, font: { family: 'Inter', size: 10.5 }, color: '#64748B' }, grid: { color: '#EEF4EF' } }
          }
        }
      });
    }

    const donutCanvas = root.querySelector('#evcProgDonutChart');
    if (donutCanvas) {
      new global.Chart(donutCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['PROPER', 'PERCA', 'ISO 14001'],
          datasets: [{
            data: [
              yearScoped.filter(r => r.program === 'PROPER').length,
              yearScoped.filter(r => r.program === 'PERCA').length,
              yearScoped.filter(r => r.program === 'ISO14001').length
            ],
            backgroundColor: ['#087B50', '#3B82C4', '#83D94D'],
            borderWidth: 2,
            borderColor: '#FFFFFF'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { family: 'Inter', size: 11 }, color: '#334155' } }
          }
        }
      });
    }
  }

  function mountCentralTable(root, fixedProgram) {
    mountSection(root);
    if (!fixedProgram) mountCentralCharts(root);

    const openAdd = () => openFormModal({
      program: fixedProgram || 'PROPER',
      docCategory: centralFilter.docCategory !== 'all' ? centralFilter.docCategory : 'lingkungan'
    });
    const addBtn = root.querySelector('#evcGlobalAddBtn');
    if (addBtn) addBtn.addEventListener('click', openAdd);
    const addBtnTop = root.querySelector('#evcGlobalAddBtnTop');
    if (addBtnTop) addBtnTop.addEventListener('click', openAdd);

    const rerender = () => P.nav.renderView();

    root.querySelectorAll('[data-evc-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-evc-cat');
        centralFilter.docCategory = (chosen === centralFilter.docCategory && chosen !== 'all') ? 'all' : chosen;
        rerender();
      });
    });

    const yEl = root.querySelector('#evcYearSelect');
    if (yEl) yEl.addEventListener('change', () => { centralFilter.year = yEl.value; rerender(); });

    const qEl = root.querySelector('#evcSearch');
    if (qEl) {
      qEl.addEventListener('input', () => { centralFilter.q = qEl.value; rerender(); });
    }
    const pEl = root.querySelector('#evcFilterProg');
    if (pEl) {
      pEl.addEventListener('change', () => { centralFilter.program = pEl.value; centralFilter.criterion = 'all'; rerender(); });
    }
    const cEl = root.querySelector('#evcFilterCrit');
    if (cEl) cEl.addEventListener('change', () => { centralFilter.criterion = cEl.value; rerender(); });
    const lEl = root.querySelector('#evcFilterLoc');
    if (lEl) lEl.addEventListener('change', () => { centralFilter.location = lEl.value; rerender(); });
    const sEl = root.querySelector('#evcFilterStatus');
    if (sEl) sEl.addEventListener('change', () => { centralFilter.status = sEl.value; rerender(); });
    const dfEl = root.querySelector('#evcDateFrom');
    if (dfEl) dfEl.addEventListener('change', () => { centralFilter.dateFrom = dfEl.value; rerender(); });
    const dtEl = root.querySelector('#evcDateTo');
    if (dtEl) dtEl.addEventListener('change', () => { centralFilter.dateTo = dtEl.value; rerender(); });
    const sortEl = root.querySelector('#evcSort');
    if (sortEl) sortEl.addEventListener('change', () => { centralFilter.sort = sortEl.value; rerender(); });
    const resetEl = root.querySelector('#evcResetFilter');
    if (resetEl) {
      resetEl.addEventListener('click', () => {
        centralFilter.q = '';
        centralFilter.docCategory = 'all';
        centralFilter.year = 'all';
        centralFilter.program = 'all';
        centralFilter.criterion = 'all';
        centralFilter.location = 'all';
        centralFilter.status = 'all';
        centralFilter.dateFrom = '';
        centralFilter.dateTo = '';
        centralFilter.sort = 'newest';
        rerender();
      });
    }

    root.querySelectorAll('[data-evc-goto]').forEach(row => {
      row.addEventListener('click', () => {
        const dest = row.getAttribute('data-evc-goto');
        if (dest) P.nav.navigate(dest);
      });
    });
  }

  P.evidenceCenter = {
    PROGRAMS,
    criteriaForProgram,
    recordsFor,
    latestExecutionDate,
    renderSection,
    mountSection,
    openFormModal,
    renderCentralTable,
    mountCentralTable
  };

  P.views = P.views || {};
  P.views.evidence = {
    render: () => renderCentralTable(null),
    mount: root => mountCentralTable(root, null)
  };
})(window);
