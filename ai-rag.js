/* PERMATA - AI Regulatory Assistant (Groq LLM + RAG Engine + Help Center PERMATA)
 * Terhubung ke Vercel Serverless Function (/api/chat) dengan Groq API,
 * diperkuat korpus regulasi lingkungan terindeks, peta menu Help Center, dan data live PERMATA.
 */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const ui = P.ui;

  // ==============================================================
  // 1. PETA MENU PERMATA (HELP CENTER NAVIGATION MAP)
  // ==============================================================
  const APP_ROUTES = [
    { id: 'dashboard', label: 'Overview Dashboard', hash: '#/dashboard', icon: 'layout-dashboard',
      desc: 'Ringkasan kinerja lingkungan, grafik PROPER, PERCA, ISO 14001, pemantauan baku mutu, dan perhatian prioritas.' },
    { id: 'proper', label: 'PROPER Monitoring', hash: '#/proper/kriteria', icon: 'award',
      desc: 'Evaluasi 11 kriteria ketaatan & 7 kelompok beyond compliance PROPER (Permen LH/BPLH 7/2025), contoh penerapan, dan Evidence Center per kriteria.' },
    { id: 'perca', label: 'PERCA Monitoring', hash: '#/perca', icon: 'scale',
      desc: 'Penilaian 5 aspek kinerja lingkungan Pertamina (Dokumen Lingkungan, Air, Limbah B3, Udara, Pemulihan & Gakkum) serta Evidence Center per aspek.' },
    { id: 'iso14001', label: 'ISO 14001 Monitoring', hash: '#/iso14001', icon: 'shield-check',
      desc: 'Pemantauan Klausul 4–10 ISO 14001:2015 (Konteks, Kepemimpinan, Perencanaan, Dukungan, Operasi, Evaluasi Kinerja, Peningkatan) & Evidence Center.' },
    { id: 'evidence', label: 'Evidence Center Terpusat', hash: '#/evidence', icon: 'folder-open',
      desc: 'Pusat penyimpanan dokumen & foto penerapan lintas PROPER, PERCA, dan ISO 14001 dalam 6 kategori (Dokumen Lingkungan, Udara, Air, Limbah B3, B3, Sampah).' },
    { id: 'monitoring', label: 'Status Lingkungan Kerja', hash: '#/monitoring', icon: 'activity',
      desc: 'Pemantauan parameter Faktor Fisik (kebisingan multi-area, iklim kerja, pencahayaan, UV), Kimia & Gas (VOC, O2 ruang terbatas), Udara Ambien (PP 22/2021), Emisi Genset, Air Limbah IPAL, dan Inventaris Limbah B3 (Padat, Cair, Gas + masa simpan 90/180/365 hari).' },
    { id: 'audit', label: 'Tracking Temuan', hash: '#/audit/tracking', icon: 'list-checks',
      desc: 'Pelaporan ketidaksesuaian lingkungan, grafik status & temuan kritis, sistem reminder temuan OPEN, serta tindak lanjut OPEN → PROCESS → CLOSED.' },
    { id: 'predictive', label: 'AI Predictive Audit', hash: '#/predictive', icon: 'sparkles',
      desc: 'Prediksi peringkat PROPER & PERCA berdasarkan jadwal audit pemerintah, serta asesmen kesiapan pengajuan audit ISO 14001 dan rekomendasi kriteria prioritas.' }
  ];

  // ==============================================================
  // 2. RAG KNOWLEDGE CORPUS (Bank Data Regulasi Lingkungan Terindeks)
  // ==============================================================
  const KNOWLEDGE_CORPUS = [
    {
      id: 'rag-doc-01',
      title: 'Permen LH/BPLH No. 7 Tahun 2025: Persetujuan Lingkungan & Kewajiban RKL-RPL',
      category: 'proper',
      reference: 'Permen LH/BPLH 7/2025 Pasal 6 & Lampiran I',
      snippet: 'Setiap kegiatan usaha wajib memiliki Persetujuan Lingkungan yang valid (AMDAL/UKL-UPL/SPPL) sesuai kapasitas riil operasional, Persetujuan Teknis (Pertek) air limbah & emisi, SLO (Surat Kelayakan Operasional), serta melaporkan pelaksanaan RKL-RPL tiap semester melalui SIMPEL.',
      facilityApp: 'Di Terminal BBM: pastikan tangki timbun baru, pompa BBM, dan fasilitas tambahan tercakup dalam Persetujuan Lingkungan. Laporan RKL-RPL semester I & II disampaikan tepat waktu melalui SIMPEL.',
      evidenceRequired: 'SK Persetujuan Lingkungan, Pertek, SLO, Tanda Terima Elektronik SIMPEL.',
      keywords: ['persetujuan lingkungan', 'amdal', 'ukl', 'upl', 'rkl', 'rpl', 'pertek', 'slo', 'simpel', 'izin lingkungan', 'proper']
    },
    {
      id: 'rag-doc-02',
      title: 'Kualitas Air Limbah IPAL / OWS Terminal BBM',
      category: 'bml',
      reference: 'Permen LH 19/2010 Lampiran V & Permen LH/BPLH 11/2025',
      snippet: 'Outlet OWS / IPAL instalasi, depot, dan terminal minyak mengacu Permen LH 19/2010 Lampiran V: pH 6–9, Minyak & Lemak maks 25 mg/L, TOC maks 110 mg/L. Parameter TSS, COD, dan BOD5 mengikuti nilai pada Persetujuan Teknis fasilitas. Air limbah domestik (STP kantor) mengacu Permen LH/BPLH 11/2025 (menggantikan P.68/2016).',
      facilityApp: 'Di Terminal BBM: air drainase bundwall & loading bay wajib melewati Oil-Water Separator (OWS) dan diuji berkala oleh lab terakreditasi KAN dengan alat ukur debit harian.',
      evidenceRequired: 'Sertifikat hasil uji lab KAN, logbook debit harian, Persetujuan Teknis air limbah, sertifikat PPPA/POPAL.',
      keywords: ['air limbah', 'pencemaran air', 'ipal', 'ows', 'oil catcher', 'minyak dan lemak', 'ph', 'tss', 'cod', 'bod', 'toc', 'domestik', 'stp']
    },
    {
      id: 'rag-doc-03',
      title: 'Penyimpanan Limbah B3 & Batas Waktu Penyimpanan (90 / 180 / 365 Hari)',
      category: 'proper',
      reference: 'PP No. 22 Tahun 2021 Pasal 296 & Lampiran IX; Permen LHK No. 6 Tahun 2021 Pasal 79',
      snippet: 'Batas waktu penyimpanan Limbah B3 di TPS berizin dihitung sejak tanggal limbah dihasilkan: (1) Maks 90 hari jika timbulan >= 50 kg/hari; (2) Maks 180 hari jika < 50 kg/hari untuk Kategori 1; (3) Maks 365 hari jika < 50 kg/hari untuk Kategori 2 sumber tidak spesifik/spesifik umum/spesifik khusus. Penyerahan wajib ke pihak berizin dengan manifest elektronik FESTRONIK.',
      facilityApp: 'Di Terminal BBM: limbah padat (sludge minyak A307-1, majun B110d, filter bekas B109d, kemasan B3 B104d, aki bekas A102d), limbah cair (oli bekas B105d, residu minyak), dan limbah gas (refrigerant bekas A111d bila ada) wajib dicatat per batch tanggal dihasilkan & dipantau sisa waktu penyimpanannya.',
      evidenceRequired: 'Rincian Teknis TPS B3, Logbook & Neraca Limbah B3, Manifest FESTRONIK, izin transporter & pengolah KLH.',
      keywords: ['limbah b3', 'tps b3', 'festronik', 'masa simpan', 'batas penyimpanan', '90 hari', '180 hari', '365 hari', 'sludge', 'oli bekas', 'majun', 'aki bekas', 'refrigerant', 'limbah padat', 'limbah cair', 'limbah gas']
    },
    {
      id: 'rag-doc-04',
      title: 'Emisi Sumber Tidak Bergerak (Genset Solar/Diesel)',
      category: 'bml',
      reference: 'PermenLHK No. 11 Tahun 2021 & Persetujuan Teknis Emisi',
      snippet: 'Baku mutu emisi CO dan NOx cerobong genset tidak bersifat universal — ditentukan berdasarkan kapasitas genset (kW), jenis bahan bakar (solar/diesel), dan ketentuan PermenLHK 11/2021 serta Persetujuan Teknis fasilitas. Emisi CO2 genset dihitung sebagai inventarisasi GRK dari konsumsi solar x faktor emisi, bukan dibandingkan dengan NAB atau BML ambien.',
      facilityApp: 'Di Terminal BBM: cerobong genset wajib memiliki lubang sampling (sampling port) standar SNI dan diuji berkala oleh lab terakreditasi KAN.',
      evidenceRequired: 'Sertifikat uji emisi lab KAN, Persetujuan Teknis emisi, logbook konsumsi solar & jam operasi genset.',
      keywords: ['emisi', 'genset', 'cerobong', 'nox', 'co', 'co2', 'solar', 'diesel', 'sampling port', 'permenlhk 11/2021', 'polusi udara']
    },
    {
      id: 'rag-doc-05',
      title: 'Permenaker No. 5 Tahun 2018: Faktor Fisik & Kimia Lingkungan Kerja (NAB)',
      category: 'bml',
      reference: 'Permenaker No. 5 Tahun 2018',
      snippet: 'NAB Kebisingan area kerja: 85 dBA untuk 8 jam/hari (menyesuaikan durasi: 4 jam 88 dBA, 2 jam 91 dBA, 1 jam 94 dBA). Iklim kerja (ISBB/WBGT): menyesuaikan kategori beban kerja (ringan/sedang/berat) dan proporsi waktu kerja-istirahat. Pencahayaan: menyesuaikan jenis pekerjaan (ruang kontrol >= 300 lux, operasi >= 200 lux, gudang >= 100 lux). Radiasi UV: mengikuti panjang gelombang & durasi pajanan. VOC (misal Benzena 0,5 ppm TWA 8 jam). Oksigen (O2) ruang terbatas: rentang aman 19,5–23,5% vol (keselamatan atmosfer kerja, bukan BML ambien masyarakat).',
      facilityApp: 'Di Terminal BBM: pantau kebisingan per area (Fabrikasi, Generator, Kompresor, Server), iklim kerja (Fabrikasi, Proses, Tangki), dan pencahayaan per bangunan (Office Building, Control Room, Ruang Pompa, Gudang).',
      evidenceRequired: 'Laporan pengukuran lingkungan kerja PJK3/lab terakreditasi, peta kebisingan, pemeriksaan audiometri operator.',
      keywords: ['kebisingan', 'nab', 'lingkungan kerja', 'permenaker 5/2018', 'iklim kerja', 'isbb', 'wbgt', 'pencahayaan', 'lux', 'uv', 'ultraviolet', 'voc', 'oksigen', 'o2', 'ruang terbatas']
    },
    {
      id: 'rag-doc-06',
      title: 'Kualitas Udara Ambien Nasional & Baku Tingkat Kebisingan Lingkungan',
      category: 'bml',
      reference: 'PP No. 22 Tahun 2021 Lampiran VII & Kepmen LH No. 48 Tahun 1996',
      snippet: 'Baku mutu udara ambien (PP 22/2021 Lamp. VII) wajib dibandingkan sesuai periode rata-rata: NMHC 160 ug/m3 (3 jam); NO2 200 (1j) / 65 (24j) / 50 (1th); SO2 150 (1j) / 75 (24j) / 45 (1th); CO 10.000 (1j) / 4.000 (8j); O3 150 (1j) / 100 (8j) / 35 (1th); PM10 75 (24j) / 40 (1th); PM2,5 55 (24j) / 15 (1th). Benzena ambien mengikuti Persetujuan Lingkungan (tidak ditetapkan angka nasional khusus). CO2 tidak memiliki BML ambien nasional. Kebisingan lingkungan (Kepmen LH 48/1996): 70 dBA kawasan industri, 55 dBA permukiman.',
      facilityApp: 'Di Terminal BBM: lakukan sampling udara ambien di titik upwind/downwind dekat filling shed dan batas pagar, serta ukur kebisingan batas pagar.',
      evidenceRequired: 'Laporan uji udara ambien & kebisingan lingkungan lab KAN, peta titik koordinat sampling.',
      keywords: ['udara ambien', 'polusi udara', 'pencemaran udara', 'nmhc', 'benzena', 'no2', 'so2', 'co', 'o3', 'ozon', 'pm10', 'pm2.5', 'pp 22/2021', 'kebisingan lingkungan', 'kepmen lh 48/1996']
    },
    {
      id: 'rag-doc-07',
      title: 'Pedoman PERCA Pertamina: 5 Aspek Kinerja Pengelolaan Lingkungan',
      category: 'perca',
      reference: 'Pedoman PERCA Pertamina (PHE 2024 / Pertamina Gas)',
      snippet: 'PERCA menilai 5 aspek utama: (1) Pelaksanaan Dokumen Lingkungan; (2) Pengendalian Pencemaran Air; (3) Pengelolaan Limbah B3; (4) Pengendalian Pencemaran Udara & GRK; (5) Pemulihan Lingkungan & Penegakan Hukum (Gakkum). Target internal kesiapan minimal 90%.',
      facilityApp: 'PERCA menjadi tolok ukur kesiapan internal sebelum penilaian PROPER KLH. Seluruh bukti penerapan dicatat di Evidence Center per aspek PERCA.',
      evidenceRequired: 'Self-assessment PERCA, dokumen bukti 5 aspek di Evidence Center, berita acara verifikasi HSSE.',
      keywords: ['perca', '5 aspek', 'dokumen lingkungan', 'pemulihan', 'gakkum', 'pertamina']
    },
    {
      id: 'rag-doc-08',
      title: 'ISO 14001:2015 Sistem Manajemen Lingkungan (Klausul 4–10)',
      category: 'proper',
      reference: 'ISO 14001:2015 (Klausul 4 s.d. 10)',
      snippet: 'ISO 14001:2015 adalah standar sukarela Sistem Manajemen Lingkungan berbasis siklus PDCA: Klausul 4 (Konteks Organisasi), Klausul 5 (Kepemimpinan), Klausul 6 (Perencanaan / IADL & kewajiban penaatan), Klausul 7 (Dukungan & kompetensi), Klausul 8 (Operasi & tanggap darurat), Klausul 9 (Evaluasi Kinerja, audit internal, tinjauan manajemen), dan Klausul 10 (Peningkatan & tindakan korektif).',
      facilityApp: 'Tidak ada audit wajib pemerintah, namun kesiapan sertifikasi/surveillance ISO 14001 dinilai dari kelengkapan bukti tiap klausul dan penutupan temuan audit internal.',
      evidenceRequired: 'Register IADL, kebijakan lingkungan, laporan audit internal, notulen tinjauan manajemen, CAR temuan.',
      keywords: ['iso 14001', 'sml', 'klausul', 'audit internal', 'tinjauan manajemen', 'iadl', 'sertifikasi', 'pdca']
    },
    {
      id: 'rag-doc-09',
      title: 'PROPER Beyond Compliance: LCA, Ekoinovasi, SROI, & Green Leadership',
      category: 'proper',
      reference: 'Permen LH/BPLH 7/2025 (Kriteria Hijau & Emas)',
      snippet: 'Untuk naik dari Biru ke Hijau/Emas: wajib lolos 100% ketaatan (Compliance) terlebih dahulu, memiliki SML (ISO 14001), kajian Life Cycle Assessment (LCA), program efisiensi energi/air/3R limbah, Ekoinovasi bernilai kebaruan (novelty), Inovasi Sosial dengan rasio SROI terukur, serta Green Leadership oleh pimpinan tertinggi fasilitas.',
      facilityApp: 'Di Terminal BBM: contoh program Beyond Compliance antara lain pemasangan panel surya atap, pemanenan air hujan, pengurangan uap BBM (vapor recovery), dan program pemberdayaan masyarakat pesisir/sekitar terminal.',
      evidenceRequired: 'Laporan LCA terverifikasi, Dokumen Deskripsi Ekoinovasi, laporan SROI, portfolio Green Leadership.',
      keywords: ['proper hijau', 'proper emas', 'beyond compliance', 'lca', 'ekoinovasi', 'sroi', 'green leadership', 'efisiensi energi', 'naik peringkat']
    },
    {
      id: 'rag-doc-10',
      title: 'Permen LH No. 6 Tahun 2026: Pengawasan & Sanksi Administratif',
      category: 'proper',
      reference: 'Permen LH No. 6 Tahun 2026',
      snippet: 'Mengatur pengawasan dan 5 jenis sanksi administratif bidang lingkungan hidup: teguran tertulis, paksaan pemerintah, denda administratif (hingga Rp3 miliar untuk pelampauan baku mutu air/emisi), pembekuan, dan pencabutan persetujuan berusaha/pemerintah.',
      facilityApp: 'Setiap pelampauan baku mutu atau ketidaksesuaian di lapangan wajib segera dicatat di Tracking Temuan dan ditutup sebelum inspeksi pengawas.',
      evidenceRequired: 'Laporan tindak lanjut temuan, bukti perbaikan teknis, hasil uji ulang laboratorium KAN.',
      keywords: ['sanksi', 'denda', 'pengawasan', 'paksaan pemerintah', 'teguran', 'permen lh 6/2026', 'merah', 'pelanggaran']
    },
    {
      id: 'rag-doc-11',
      title: 'SOP Tanggap Darurat Tumpahan Minyak (Oil Spill Tier 1)',
      category: 'internal',
      reference: 'SOP-HSSE-PPN-ENV-014 (Penanggulangan Tumpahan Minyak)',
      snippet: 'Penanganan tumpahan BBM Tier 1: (1) Hentikan sumber tumpahan (ESD); (2) Lokalisir dengan oil boom / oil absorbent pad; (3) Sedot ke slop tank / OWS; (4) Kelola material terkontaminasi sebagai Limbah B3; (5) Laporkan ke fungsi HSSE & DLH setempat.',
      facilityApp: 'Sediakan oil spill kit di dermaga, filling shed, dan area tangki; lakukan oil spill drill minimal 1 kali per tahun.',
      evidenceRequired: 'Berita acara drill tumpahan minyak, logbook inspeksi spill kit.',
      keywords: ['tumpahan minyak', 'oil spill', 'tier 1', 'oil boom', 'absorbent', 'tanggap darurat', 'sop']
    }
  ];

  // ==============================================================
  // 3. RETRIEVAL & LIVE SNAPSHOT HELPERS
  // ==============================================================
  function searchKnowledgeBase(query, categoryFilter) {
    if (!query || !query.trim()) return [];
    const qLower = query.toLowerCase().trim();
    const tokens = qLower.split(/[\s,.;:?!\-_\/()]+/).filter(t => t.length > 2);

    const scored = KNOWLEDGE_CORPUS.map(doc => {
      if (categoryFilter && categoryFilter !== 'all' && doc.category !== categoryFilter) {
        return { doc, score: 0 };
      }
      let score = 0;
      if (doc.title.toLowerCase().includes(qLower)) score += 50;
      doc.keywords.forEach(kw => {
        if (qLower.includes(kw)) score += 30;
        tokens.forEach(tok => { if (kw.includes(tok)) score += 10; });
      });
      tokens.forEach(tok => {
        if (doc.snippet.toLowerCase().includes(tok)) score += 5;
        if (doc.facilityApp.toLowerCase().includes(tok)) score += 6;
        if (doc.reference.toLowerCase().includes(tok)) score += 8;
      });
      return { doc, score };
    });

    return scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(item => item.doc);
  }

  /* Ekstrak kriteria/klausul spesifik dari PROPER, PERCA, & ISO 14001 sesuai pertanyaan user */
  function findMatchedCriteria(query) {
    const q = String(query || '').toLowerCase();
    const results = [];
    const numMatch = q.match(/(?:kriteria|klausul|aspek|nomor|no\.?)\s*(\d{1,2})/) || q.match(/\b([cbk]|pc)[-\s]?0?(\d{1,2})\b/);
    const askedNum = numMatch ? Number(numMatch[2] || numMatch[1]) : null;
    const isIso = /iso|14001|klausul|sml/.test(q);
    const isPerca = /perca/.test(q);
    const isProper = /proper/.test(q) || (!isIso && !isPerca);

    if (isIso && P.iso14001Calc && P.iso14001Calc.clauses) {
      P.iso14001Calc.clauses.forEach(c => {
        const hitNum = askedNum !== null && Number(c.no) === askedNum;
        const hitName = q.includes(c.name.toLowerCase());
        if (hitNum || hitName) {
          results.push({
            program: 'ISO 14001',
            code: c.code,
            name: c.name,
            hash: '#/iso14001/' + c.id,
            description: c.description,
            examples: (c.examples || []).map(e => `${e.title}: ${e.text}`)
          });
        }
      });
    }

    if (isPerca && P.percaCalc && P.percaCalc.aspects) {
      P.percaCalc.aspects.forEach(a => {
        const hitNum = askedNum !== null && Number(a.no) === askedNum;
        const hitName = q.includes(a.name.toLowerCase());
        if (hitNum || hitName) {
          results.push({
            program: 'PERCA',
            code: a.code,
            name: a.name,
            hash: '#/perca/' + a.id,
            description: a.description,
            examples: (a.examples || []).map(e => `${e.title}: ${e.text}`)
          });
        }
      });
    }

    if (isProper && P.proper && P.proper.criteria) {
      P.proper.criteria.forEach(c => {
        const hitNum = askedNum !== null && Number(c.no) === askedNum && (q.includes('beyond') ? c.group === 'beyond' : c.group === 'compliance');
        const hitCode = q.includes(c.code.toLowerCase());
        const hitName = c.name.toLowerCase().split(/\s+/).filter(w => w.length > 4).some(w => q.includes(w));
        if (hitNum || hitCode || (askedNum === null && hitName && /proper/.test(q))) {
          results.push({
            program: 'PROPER',
            code: c.code,
            name: c.name,
            hash: '#/criteria/' + c.id,
            description: c.description,
            examples: (c.practicalGuide || []).map(e => `${e.title}: ${e.text}`)
          });
        }
      });
    }

    return results.slice(0, 3);
  }

  function inferSuggestedRoutes(query) {
    const q = String(query || '').toLowerCase();
    const ids = [];
    const push = id => { if (ids.indexOf(id) < 0) ids.push(id); };
    if (/limbah|b3|sludge|oli|kebisingan|iklim|pencahayaan|uv|voc|oksigen|o2|ambien|polusi|udara|emisi|genset|air limbah|ipal|ows|baku mutu|bml|nab/.test(q)) push('monitoring');
    if (/dokumen|bukti|evidence|upload|simpan|file|foto|sampah|rkl|rpl/.test(q)) push('evidence');
    if (/proper|hijau|emas|biru|merah|beyond|lca|sroi/.test(q)) push('proper');
    if (/perca/.test(q)) push('perca');
    if (/iso|14001|klausul|sml/.test(q)) push('iso14001');
    if (/temuan|audit|open|kritis|tindak lanjut|reminder|sanksi/.test(q)) push('audit');
    if (/prediksi|peringkat|jadwal audit|siap|kesiapan/.test(q)) push('predictive');
    return ids.slice(0, 3);
  }

  function buildAppSnapshot() {
    const scope = P.state ? P.state.scope() : { facility: 'tbbm-a', period: '2025/2026' };
    const snap = {
      facility: P.data ? P.data.facilityName(scope.facility) : scope.facility,
      period: scope.period
    };
    try {
      if (P.snapshot) {
        const s = P.snapshot.build(scope);
        if (s.proper) snap.properOverall = s.proper.overall;
        if (s.perca) snap.percaIndex = s.perca.index;
        if (s.iso14001) snap.isoIndex = s.iso14001.index;
        if (s.findings) snap.openFindings = s.findings.open;
        if (s.b3) snap.b3Alerts = s.b3.nearCount + s.b3.overdueCount;
        if (s.monitoring) snap.overParams = (s.monitoring.overParams || []).slice();
        return snap;
      }
      if (P.readiness) snap.properOverall = P.readiness.properSnapshot(scope).overall;
      if (P.percaCalc) snap.percaIndex = P.percaCalc.index();
      if (P.iso14001Calc) snap.isoIndex = P.iso14001Calc.index();
      if (P.state) snap.openFindings = P.state.findings().filter(f => f.status === 'open').length;
      if (P.b3Inventory) {
        const s = P.b3Inventory.summary();
        snap.b3Alerts = s.nearCount + s.overdueCount;
      }
      if (P.monitoringCalc) {
        snap.overParams = P.monitoringCalc.params
          .filter(p => P.monitoringCalc.status(p).key === 'over')
          .map(p => p.name);
      }
    } catch (e) {}
    return snap;
  }

  /* Konversi Markdown sederhana dari model ke HTML aman */
  function mdToHtml(md) {
    let safe = ui.escapeHtml(String(md || ''));
    // Bold
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Inline code
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bullet & numbered lines
    const lines = safe.split(/\r?\n/);
    let out = '';
    let inUl = false;
    let inOl = false;
    lines.forEach(line => {
      const t = line.trim();
      if (/^[-*•]\s+/.test(t)) {
        if (inOl) { out += '</ol>'; inOl = false; }
        if (!inUl) { out += '<ul>'; inUl = true; }
        out += '<li>' + t.replace(/^[-*•]\s+/, '') + '</li>';
      } else if (/^\d+\.\s+/.test(t)) {
        if (inUl) { out += '</ul>'; inUl = false; }
        if (!inOl) { out += '<ol>'; inOl = true; }
        out += '<li>' + t.replace(/^\d+\.\s+/, '') + '</li>';
      } else {
        if (inUl) { out += '</ul>'; inUl = false; }
        if (inOl) { out += '</ol>'; inOl = false; }
        if (t === '') out += '<br>';
        else if (/^###\s+/.test(t)) out += '<p style="font-weight:700;margin:8px 0 4px">' + t.replace(/^###\s+/, '') + '</p>';
        else out += '<p style="margin:4px 0">' + t + '</p>';
      }
    });
    if (inUl) out += '</ul>';
    if (inOl) out += '</ol>';
    return out;
  }

  /* Fallback lokal yang tetap cerdas (Help Center + RAG + Kriteria Spesifik) saat offline / sebelum API Key dipasang */
  function localFallbackAnswer(query, docs, matchedCriteria, reason) {
    const q = String(query || '').toLowerCase();
    const suggestedRoutes = inferSuggestedRoutes(query);
    const citations = docs.map(d => ({ id: d.id, label: d.reference, title: d.title }));
    const isHowToUpload = /upload|unggah|tambah|input|cara|masuk/.test(q) && /penerapan|evidence|bukti|dokumen/.test(q);
    const routeHints = suggestedRoutes.map(id => {
      const r = APP_ROUTES.find(x => x.id === id);
      return r ? `<li><strong>${ui.escapeHtml(r.label)}</strong> — ${ui.escapeHtml(r.desc)}</li>` : '';
    }).join('');

    let html = '';
    if (matchedCriteria && matchedCriteria.length) {
      const c = matchedCriteria[0];
      if (isHowToUpload) {
        html = `<p>Untuk mengunggah bentuk penerapan pada <strong>${ui.escapeHtml(c.program)} ${ui.escapeHtml(c.code)} — ${ui.escapeHtml(c.name)}</strong>, ikuti langkah berikut:</p>
          <ol>
            <li>Buka menu <strong>${c.program === 'PROPER' ? 'PROPER Monitoring' : c.program === 'PERCA' ? 'PERCA' : 'ISO 14001 Monitoring'}</strong> di sidebar kiri (atau langsung klik tombol di bawah).</li>
            <li>Pilih kriteria <strong>${ui.escapeHtml(c.code)} · ${ui.escapeHtml(c.name)}</strong>.</li>
            <li>Gulir ke bagian <strong>Evidence Center</strong> lalu klik tombol <strong>+ Tambah Bentuk Penerapan</strong>.</li>
            <li>Isi Nama Kegiatan, Deskripsi, Tanggal Pelaksanaan, Lokasi, PIC, Status, lalu unggah foto dokumentasi &amp; dokumen pendukung (PDF/Word/Excel).</li>
            <li>Klik <strong>Simpan Penerapan</strong> — data otomatis masuk ke tabel kriteria dan Evidence Center terpusat.</li>
          </ol>`;
      } else {
        html = `<p><strong>${ui.escapeHtml(c.program)} ${ui.escapeHtml(c.code)} — ${ui.escapeHtml(c.name)}</strong></p>
          <p style="margin-top:6px">${ui.escapeHtml(c.description)}</p>
          ${c.examples && c.examples.length ? `<p style="margin-top:8px"><strong>Contoh Bentuk Penerapan:</strong></p><ul>${c.examples.slice(0, 3).map(e => `<li>${ui.escapeHtml(e)}</li>`).join('')}</ul>` : ''}`;
      }
    } else if (docs.length) {
      const top = docs[0];
      html = `<p>Berdasarkan rujukan <strong>${ui.escapeHtml(top.title)}</strong> (${ui.escapeHtml(top.reference)}):</p>
        <p style="margin-top:6px">${ui.escapeHtml(top.snippet)}</p>
        <p style="margin-top:8px"><strong>Penerapan di Terminal BBM:</strong> ${ui.escapeHtml(top.facilityApp)}</p>`;
      if (routeHints) {
        html += `<p style="margin-top:8px"><strong>Menu PERMATA terkait:</strong></p><ul>${routeHints}</ul>`;
      }
    } else if (routeHints) {
      html = `<p>Untuk kebutuhan tersebut di <strong>PERMATA</strong>, Anda dapat langsung menuju menu berikut:</p><ul>${routeHints}</ul>`;
    } else {
      html = `<p>Saya dapat membantu menjawab pertanyaan regulasi (PROPER, PERCA, ISO 14001, baku mutu, Limbah B3) sekaligus memandu langkah operasional di aplikasi PERMATA.</p>
        <p style="margin-top:6px">Coba tanyakan misalnya: <em>"Saya mau upload penerapan di PROPER kriteria 3, bagaimana caranya?"</em> atau <em>"Bentuk penerapan ISO 14001 klausul 5 seperti apa?"</em>.</p>`;
    }

    const recNote = reason === 'NO_API_KEY'
      ? 'Saat ini berjalan di Mode Lokal. Pasang GROQ_API_KEY di Vercel → Settings → Environment Variables untuk mengaktifkan kecerdasan Groq penuh.'
      : (docs[0] ? 'Evidence yang perlu disiapkan: ' + docs[0].evidenceRequired : 'Klik tombol menu di bawah untuk langsung menuju halaman terkait.');

    return {
      html,
      plainText: matchedCriteria && matchedCriteria[0] ? matchedCriteria[0].description : (docs[0] ? docs[0].snippet : query),
      citations,
      suggestedRoutes,
      deepLinks: (matchedCriteria || []).map(c => ({ label: `Buka ${c.program} ${c.code}`, hash: c.hash })),
      recommendation: recNote,
      mode: 'local'
    };
  }

  // ==============================================================
  // 4. STATE & CHAT HISTORY
  // ==============================================================
  let activeFilter = 'all';
  let isBusy = false;
  let aiStatusMode = 'ready'; // ready | gemini | local

  /* Probe kesehatan /api/chat — dilakukan SEKALI, hasilnya di-cache.
     Badge mode mencerminkan probe ini, bukan keberuntungan panggilan
     terakhir. Mode per-jawaban tetap tercatat di field `model` pesan. */
  let apiProbe = (location.protocol === 'http:' || location.protocol === 'https:') ? 'pending' : 'unavailable';
  let apiProbePromise = null;

  function probeApi() {
    if (!apiProbePromise) {
      apiProbePromise = fetch('/api/chat', { method: 'GET' })
        .then(r => r.json())
        .then(j => { apiProbe = (j && j.ok) ? 'ok' : 'unavailable'; })
        .catch(() => { apiProbe = 'unavailable'; });
    }
    return apiProbePromise;
  }

  function modeBadgeLabel() {
    if (apiProbe === 'ok') return 'Groq + RAG';
    if (apiProbe === 'unavailable') return 'Mode lokal — tanpa LLM';
    return 'Memeriksa koneksi API…';
  }

  function refreshModeBadge(root) {
    const el = root && root.querySelector ? root.querySelector('.ai-badge') : null;
    if (el) el.innerHTML = ui.icon('sparkles') + ' ' + modeBadgeLabel();
  }

  function initialHistory() {
    return [{
      role: 'bot',
      time: 'Baru saja',
      plainText: 'Halo! Saya PERMATA AI Regulatory Assistant.',
      html: `<p>Halo! Saya <strong>PERMATA AI Regulatory Assistant</strong> — asisten regulasi lingkungan (RAG) sekaligus <strong>Help Center</strong> aplikasi PERMATA.</p>
        <p style="margin-top:6px">Anda dapat menanyakan apa saja dengan bahasa sehari-hari, misalnya:</p>
        <ul>
          <li>Ketentuan regulasi &amp; baku mutu (PROPER, PERCA, ISO 14001, PP 22/2021, Permenaker 5/2018, Limbah B3).</li>
          <li>Panduan mencari fitur/data di PERMATA (misal: <em>"Di mana cek pencemaran udara atau stok limbah B3?"</em>).</li>
          <li>Prioritas tindak lanjut berdasarkan kondisi data fasilitas Anda saat ini.</li>
        </ul>`,
      citations: [
        { id: 'rag-doc-01', label: 'Permen LH/BPLH 7/2025', title: 'PROPER' },
        { id: 'rag-doc-03', label: 'PP 22/2021 Ps. 296', title: 'Limbah B3' }
      ],
      suggestedRoutes: ['monitoring', 'evidence', 'predictive'],
      recommendation: 'Seluruh jawaban memadukan rujukan regulasi resmi dan navigasi langsung ke menu PERMATA.'
    }];
  }

  let chatHistory = initialHistory();

  // ==============================================================
  // 5. RENDER & MOUNT
  // ==============================================================
  function render() {
    const badgeLabel = modeBadgeLabel();

    return `
      <div class="rag-container">
        <div class="rag-main-card">
          <div class="rag-header">
            <div class="rag-header-left">
              <div class="rag-avatar">${ui.icon('bot')}</div>
              <div class="rag-header-title">
                <strong>AI Regulatory Assistant &amp; Help Center</strong>
                <span>${KNOWLEDGE_CORPUS.length} Dokumen Regulasi Terindeks · Terhubung Peta Menu &amp; Data PERMATA</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <button class="btn btn--ghost btn--sm" type="button" id="ragResetBtn" title="Mulai percakapan baru">${ui.icon('rotate-ccw')} Reset</button>
              <div class="ai-badge ai-badge--sparkle">
                ${ui.icon('sparkles')} ${badgeLabel}
              </div>
            </div>
          </div>

          <div class="rag-filters" id="ragFilterBar">
            <button class="rag-filter-btn ${activeFilter === 'all' ? 'active' : ''}" data-cat="all">Semua Topik</button>
            <button class="rag-filter-btn ${activeFilter === 'proper' ? 'active' : ''}" data-cat="proper">PROPER &amp; ISO 14001</button>
            <button class="rag-filter-btn ${activeFilter === 'perca' ? 'active' : ''}" data-cat="perca">PERCA</button>
            <button class="rag-filter-btn ${activeFilter === 'bml' ? 'active' : ''}" data-cat="bml">Baku Mutu &amp; NAB</button>
            <button class="rag-filter-btn ${activeFilter === 'internal' ? 'active' : ''}" data-cat="internal">SOP Internal</button>
          </div>

          <div class="rag-chat-history" id="ragChatHistory">
            ${chatHistory.map(renderMessage).join('')}
          </div>

          <div class="rag-prompts-bar" id="ragPromptsBar">
            <button class="rag-prompt-pill" data-ask="Saya mau upload penerapan di PROPER kriteria 3, bagaimana caranya?">
              ${ui.icon('upload')} Cara Upload PROPER Kriteria 3
            </button>
            <button class="rag-prompt-pill" data-ask="Bentuk penerapan ISO 14001 klausul 5 seperti apa di Terminal BBM?">
              ${ui.icon('shield-check')} Contoh ISO 14001 Klausul 5
            </button>
            <button class="rag-prompt-pill" data-ask="Di mana saya bisa melihat data pencemaran udara dan batas masa simpan limbah B3 di aplikasi ini?">
              ${ui.icon('compass')} Cari Menu Udara &amp; Limbah B3
            </button>
            <button class="rag-prompt-pill" data-ask="Apa yang paling mendesak harus saya bereskan hari ini berdasarkan data aplikasi PERMATA saat ini?">
              ${ui.icon('alert-triangle')} Prioritas Mendesak Hari Ini
            </button>
          </div>

          <form class="rag-input-form" id="ragInputForm">
            <div class="rag-input-box">
              <input type="text" id="ragQueryInput" placeholder="Tanyakan regulasi, contoh penerapan, atau cara mencari fitur di PERMATA..." autocomplete="off">
            </div>
            <button type="submit" class="rag-send-btn" id="ragSendBtn">
              ${ui.icon('send')} Kirim
            </button>
          </form>
        </div>

        <aside class="rag-side-card">
          <div class="rag-side-title">
            ${ui.icon('book-open')} Dokumen Regulasi Terindeks
          </div>
          <p style="margin:0;font-size:12px;color:var(--slate);line-height:1.45">
            Klik dokumen di bawah untuk melihat ringkasan ketentuan &amp; contoh penerapannya:
          </p>

          <div class="rag-doc-list">
            ${KNOWLEDGE_CORPUS.map(doc => `
              <div class="rag-doc-item" data-view-doc="${doc.id}">
                <strong>${ui.escapeHtml(doc.title)}</strong>
                <span>
                  <span>${ui.escapeHtml(doc.reference)}</span>
                  <span class="ai-badge ai-badge--sparkle" style="padding:1px 6px;font-size:10px">${doc.category.toUpperCase()}</span>
                </span>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>`;
  }

  function renderMessage(msg) {
    if (msg.role === 'user') {
      return `
        <div class="rag-bubble rag-bubble--user">
          <div class="rag-bubble-body">
            <p>${ui.escapeHtml(msg.text)}</p>
          </div>
        </div>`;
    }

    if (msg.role === 'typing') {
      return `
        <div class="rag-bubble rag-bubble--bot" id="ragTypingBubble">
          <div class="rag-avatar" style="width:32px;height:32px;border-radius:10px;flex-shrink:0">${ui.icon('bot')}</div>
          <div class="rag-bubble-body">
            <div class="rag-bubble-meta"><span><strong>PERMATA AI</strong> • Sedang menelaah regulasi &amp; data...</span></div>
            <div class="rag-bubble-text" style="color:var(--slate);font-style:italic">Menyusun jawaban terverifikasi...</div>
          </div>
        </div>`;
    }

    const deepButtons = (msg.deepLinks || []).map(dl =>
      `<a class="btn btn--primary btn--sm" href="${dl.hash}" style="font-size:11.5px">${ui.icon('external-link')} ${ui.escapeHtml(dl.label)} ${ui.icon('arrow-right')}</a>`
    ).join('');

    const routeButtons = deepButtons + (msg.suggestedRoutes || []).map(rid => {
      const r = APP_ROUTES.find(x => x.id === rid);
      if (!r) return '';
      return `<a class="btn btn--soft btn--sm" href="${r.hash}" style="font-size:11.5px">${ui.icon(r.icon)} Buka ${ui.escapeHtml(r.label)} ${ui.icon('arrow-right')}</a>`;
    }).filter(Boolean).join('');

    return `
      <div class="rag-bubble rag-bubble--bot">
        <div class="rag-avatar" style="width:32px;height:32px;border-radius:10px;flex-shrink:0">${ui.icon('bot')}</div>
        <div class="rag-bubble-body">
          <div class="rag-bubble-meta">
            <span><strong>PERMATA AI</strong> • ${msg.model ? ui.escapeHtml(msg.model) : 'Regulatory & Help Center'}</span>
            <span>${msg.time || 'Baru saja'}</span>
          </div>
          <div class="rag-bubble-text">${msg.html || msg.text || ''}</div>

          ${routeButtons ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              ${routeButtons}
            </div>
          ` : ''}

          ${msg.recommendation ? `
            <div class="rag-recommendation-box">
              <strong>${ui.icon('lightbulb')} Catatan:</strong> ${ui.escapeHtml(msg.recommendation)}
            </div>
          ` : ''}

          ${msg.citations && msg.citations.length ? `
            <div class="rag-citations">
              <span class="rag-citations-label">${ui.icon('check-check')} Rujukan Regulasi (RAG):</span>
              <div class="rag-citation-chips">
                ${msg.citations.map(c => `
                  <button type="button" class="rag-cite-chip" data-view-doc="${c.id}">
                    ${ui.icon('file-text')} ${ui.escapeHtml(c.label)}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>`;
  }

  function openDocDetailModal(docId) {
    const doc = KNOWLEDGE_CORPUS.find(d => d.id === docId);
    if (!doc) return;
    ui.modal({
      title: doc.title,
      subtitle: doc.reference,
      size: 'lg',
      body: `
        <div style="font-size:13.5px;line-height:1.6;color:#2D3E35;display:flex;flex-direction:column;gap:14px">
          <div style="background:#F1F8F4;border-left:4px solid var(--forest);padding:12px 16px;border-radius:4px">
            <strong style="color:var(--forest);display:block;margin-bottom:4px">Ketentuan Regulasi:</strong>
            ${ui.escapeHtml(doc.snippet)}
          </div>
          <div>
            <strong style="color:var(--dark);display:block;margin-bottom:4px">Penerapan di Fasilitas Terminal BBM:</strong>
            <p style="margin:0;color:#374151">${ui.escapeHtml(doc.facilityApp)}</p>
          </div>
          <div style="background:#FAFDFB;border:1px solid var(--border);padding:12px 16px;border-radius:8px">
            <strong style="color:var(--dark);display:block;margin-bottom:4px">Evidence / Dokumen Pembuktian:</strong>
            <span style="color:var(--slate)">${ui.escapeHtml(doc.evidenceRequired)}</span>
          </div>
        </div>`,
      footer: `<button class="btn btn--primary" data-modal-close>Tutup</button>`
    });
  }

  function repaintChat(container) {
    const historyEl = container.querySelector('#ragChatHistory');
    if (!historyEl) return;
    historyEl.innerHTML = chatHistory.map(renderMessage).join('');
    historyEl.scrollTop = historyEl.scrollHeight;
    ui.refreshIcons();
  }

  async function handleUserQuery(query, container) {
    if (isBusy || !query || !query.trim()) return;
    const cleanQ = query.trim();
    isBusy = true;

    const sendBtn = container.querySelector('#ragSendBtn');
    if (sendBtn) sendBtn.disabled = true;

    const priorHistory = chatHistory
      .filter(m => m.role === 'user' || m.role === 'bot')
      .slice(-8)
      .map(m => ({ role: m.role, text: m.role === 'user' ? m.text : (m.plainText || '') }));

    chatHistory.push({ role: 'user', text: cleanQ, time: 'Baru saja' });
    chatHistory.push({ role: 'typing' });
    repaintChat(container);

    const matchedDocs = searchKnowledgeBase(cleanQ, activeFilter);
    const matchedCriteria = findMatchedCriteria(cleanQ);
    const citations = matchedDocs.map(d => ({ id: d.id, label: d.reference, title: d.title }));
    const deepLinks = matchedCriteria.map(c => ({ label: `Buka ${c.program} ${c.code}`, hash: c.hash }));
    let botReply = null;

    // Panggil Vercel Serverless Function (/api/chat) bila berjalan di HTTP/HTTPS
    const canCallApi = location.protocol === 'http:' || location.protocol === 'https:';
    if (canCallApi) {
      try {
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQ,
            history: priorHistory,
            retrievedChunks: matchedDocs,
            matchedCriteria,
            appRoutes: APP_ROUTES,
            appSnapshot: buildAppSnapshot()
          })
        });
        const json = await resp.json();
        if (json && json.ok && json.answer) {
          aiStatusMode = 'gemini';
          const routes = (json.suggestedRoutes && json.suggestedRoutes.length)
            ? json.suggestedRoutes
            : inferSuggestedRoutes(cleanQ);
          // Sitasi hanya dari chunk yang benar-benar dikirim ke model (usedChunks),
          // bukan dari daftar match sebelum-request di klien.
          const answerCitations = Array.isArray(json.usedChunks)
            ? json.usedChunks.map(c => ({ id: c.id || '', label: c.reference || '', title: c.title || '' }))
            : citations;
          botReply = {
            role: 'bot',
            time: 'Baru saja',
            model: 'Groq + RAG',
            plainText: json.answer,
            html: mdToHtml(json.answer),
            citations: answerCitations,
            suggestedRoutes: routes,
            deepLinks,
            recommendation: matchedDocs[0] ? ('Evidence terkait: ' + matchedDocs[0].evidenceRequired) : ''
          };
        } else {
          aiStatusMode = 'local';
          const fb = localFallbackAnswer(cleanQ, matchedDocs, matchedCriteria, json && json.reason);
          botReply = Object.assign({ role: 'bot', time: 'Baru saja', model: 'Mode Lokal (RAG)' }, fb);
        }
      } catch (e) {
        aiStatusMode = 'local';
        const fb = localFallbackAnswer(cleanQ, matchedDocs, matchedCriteria, 'NETWORK');
        botReply = Object.assign({ role: 'bot', time: 'Baru saja', model: 'Mode Lokal (RAG)' }, fb);
      }
    } else {
      await new Promise(r => setTimeout(r, 420));
      aiStatusMode = 'local';
      const fb = localFallbackAnswer(cleanQ, matchedDocs, matchedCriteria, 'OFFLINE');
      botReply = Object.assign({ role: 'bot', time: 'Baru saja', model: 'Mode Lokal (Offline)' }, fb);
    }

    // Hapus indikator typing & tampilkan jawaban
    chatHistory = chatHistory.filter(m => m.role !== 'typing');
    chatHistory.push(botReply);
    isBusy = false;
    if (sendBtn) sendBtn.disabled = false;
    repaintChat(container);
  }

  function mount(root) {
    probeApi().then(() => refreshModeBadge(root));

    const form = root.querySelector('#ragInputForm');
    const input = root.querySelector('#ragQueryInput');
    if (form && input) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const val = input.value;
        if (val && !isBusy) {
          input.value = '';
          handleUserQuery(val, root);
        }
      });
    }

    const resetBtn = root.querySelector('#ragResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        chatHistory = initialHistory();
        repaintChat(root);
      });
    }

    root.querySelectorAll('[data-ask]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!isBusy) handleUserQuery(btn.getAttribute('data-ask'), root);
      });
    });

    root.querySelectorAll('#ragFilterBar [data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-cat');
        root.querySelectorAll('#ragFilterBar [data-cat]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    root.addEventListener('click', e => {
      const citeBtn = e.target.closest('[data-view-doc]');
      if (citeBtn) openDocDetailModal(citeBtn.getAttribute('data-view-doc'));
    });

    const historyEl = root.querySelector('#ragChatHistory');
    if (historyEl) historyEl.scrollTop = historyEl.scrollHeight;
  }

  P.views = P.views || {};
  P.views.ai = { render, mount };
  P.aiRag = {
    search: searchKnowledgeBase,
    getCorpus: () => KNOWLEDGE_CORPUS,
    getRoutes: () => APP_ROUTES
  };
})(window);
