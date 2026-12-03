/* PERMATA - Status Lingkungan Kerja (Dashboard Pemantauan Lingkungan Fasilitas Hilir Migas / Fuel Terminal) */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const data = P.data;
  const ui = P.ui;

  const SEGMENTS = [
    { id: 'physical', label: 'Faktor Fisik', short: 'Faktor Fisik', icon: 'volume-2',
      note: 'Pemantauan faktor fisik lingkungan kerja & batas pagar fasilitas (Permenaker 5/2018 & Kepmen LH 48/1996).' },
    { id: 'chemical', label: 'Faktor Kimia & Gas', short: 'Kimia & Gas', icon: 'flask-conical',
      note: 'Pemantauan uap hidrokarbon (VOC) dan keselamatan atmosfer ruang terbatas (O₂). Bukan baku mutu udara ambien masyarakat.' },
    { id: 'ambient', label: 'Kualitas Udara Ambien', short: 'Udara Ambien', icon: 'wind',
      note: 'Pemantauan kualitas udara sekitar fasilitas mengacu PP No. 22 Tahun 2021 Lampiran VII. Perbandingan wajib sesuai periode rata-rata pengukuran.' },
    { id: 'emission', label: 'Emisi Genset', short: 'Emisi Genset', icon: 'factory',
      note: 'Pemantauan emisi sumber tidak bergerak genset solar/diesel mengacu spesifikasi genset, bahan bakar, dan PermenLHK No. 11 Tahun 2021.' },
    { id: 'water', label: 'Kualitas Air Limbah', short: 'Air Limbah', icon: 'droplets',
      note: 'Pemantauan outlet IPAL / OWS terminal BBM. Minyak & Lemak serta pH mengacu Permen LH 19/2010 Lamp. V; TSS, COD, dan BOD₅ dikonfigurasi sesuai Persetujuan Teknis.' },
    { id: 'b3', label: 'Limbah B3', short: 'Limbah B3', icon: 'package',
      note: 'Pencatatan dan pemantauan timbulan, penyimpanan TPS B3, pengangkutan, serta manifest pengelolaan Limbah B3 (tanpa garis NAB).' }
  ];

  /* Preset standar regulasi untuk parameter yang bergantung kondisi / periode rata-rata */
  const PRESETS = {
    'phy-noise-work': [
      { key: '8h', label: '8 jam/hari (85 dBA)', type: 'max', bml: 85, periodLabel: 'Pajanan 8 jam' },
      { key: '4h', label: '4 jam/hari (88 dBA)', type: 'max', bml: 88, periodLabel: 'Pajanan 4 jam' },
      { key: '2h', label: '2 jam/hari (91 dBA)', type: 'max', bml: 91, periodLabel: 'Pajanan 2 jam' },
      { key: '1h', label: '1 jam/hari (94 dBA)', type: 'max', bml: 94, periodLabel: 'Pajanan 1 jam' },
      { key: '30m', label: '30 menit/hari (97 dBA)', type: 'max', bml: 97, periodLabel: 'Pajanan 30 menit' },
      { key: '15m', label: '15 menit/hari (100 dBA)', type: 'max', bml: 100, periodLabel: 'Pajanan 15 menit' }
    ],
    'phy-noise-env': [
      { key: 'industri', label: 'Kawasan Industri (70 dBA)', type: 'max', bml: 70, periodLabel: 'Kawasan Industri' },
      { key: 'permukiman', label: 'Kawasan Permukiman (55 dBA)', type: 'max', bml: 55, periodLabel: 'Kawasan Permukiman' }
    ],
    'phy-climate': [
      { key: '75-ringan', label: '75–100% kerja · Beban Ringan (31,0 °C)', type: 'max', bml: 31.0, periodLabel: '75–100% · Ringan' },
      { key: '75-sedang', label: '75–100% kerja · Beban Sedang (28,0 °C)', type: 'max', bml: 28.0, periodLabel: '75–100% · Sedang' },
      { key: '50-ringan', label: '50–75% kerja · Beban Ringan (31,0 °C)', type: 'max', bml: 31.0, periodLabel: '50–75% · Ringan' },
      { key: '50-sedang', label: '50–75% kerja · Beban Sedang (29,0 °C)', type: 'max', bml: 29.0, periodLabel: '50–75% · Sedang' },
      { key: '50-berat', label: '50–75% kerja · Beban Berat (27,5 °C)', type: 'max', bml: 27.5, periodLabel: '50–75% · Berat' },
      { key: '25-sedang', label: '25–50% kerja · Beban Sedang (30,0 °C)', type: 'max', bml: 30.0, periodLabel: '25–50% · Sedang' },
      { key: '25-berat', label: '25–50% kerja · Beban Berat (29,0 °C)', type: 'max', bml: 29.0, periodLabel: '25–50% · Berat' }
    ],
    'phy-lighting': [
      { key: 'control', label: 'Ruang Kontrol / Kantor Rutin (≥ 300 lux)', type: 'min', bml: 300, periodLabel: 'Ruang Kontrol' },
      { key: 'operasi', label: 'Area Operasi / Pompa / Loading (≥ 200 lux)', type: 'min', bml: 200, periodLabel: 'Area Operasi' },
      { key: 'gudang', label: 'Gudang / Penyimpanan Kasar (≥ 100 lux)', type: 'min', bml: 100, periodLabel: 'Gudang / Penyimpanan' },
      { key: 'lab', label: 'Laboratorium / Pemeriksaan Teliti (≥ 500 lux)', type: 'min', bml: 500, periodLabel: 'Pekerjaan Teliti' },
      { key: 'luar', label: 'Area Luar / Halaman / Akses Jalan (≥ 20 lux)', type: 'min', bml: 20, periodLabel: 'Area Luar' }
    ],
    'phy-uv': [
      { key: '8h-eff', label: 'Efektif 8 jam (0,1 µW/cm²)', type: 'max', bml: 0.1, periodLabel: '8 jam · Efektif' },
      { key: '4h-eff', label: 'Efektif 4 jam (0,2 µW/cm²)', type: 'max', bml: 0.2, periodLabel: '4 jam · Efektif' },
      { key: '1h-eff', label: 'Efektif 1 jam (0,8 µW/cm²)', type: 'max', bml: 0.8, periodLabel: '1 jam · Efektif' },
      { key: '15m-eff', label: 'Efektif 15 menit (3,3 µW/cm²)', type: 'max', bml: 3.3, periodLabel: '15 mnt · Efektif' }
    ],
    'chem-voc': [
      { key: 'benzena', label: 'Benzena (NAB 0,5 ppm · TWA 8 jam)', type: 'max', bml: 0.5, periodLabel: 'Benzena · TWA 8 jam', compound: 'Benzena (C₆H₆)', method: 'PID / NIOSH 1501' },
      { key: 'toluena', label: 'Toluena (NAB 20 ppm · TWA 8 jam)', type: 'max', bml: 20, periodLabel: 'Toluena · TWA 8 jam', compound: 'Toluena (C₇H₈)', method: 'PID / NIOSH 1501' },
      { key: 'xilena', label: 'Xilena (NAB 100 ppm · TWA 8 jam)', type: 'max', bml: 100, periodLabel: 'Xilena · TWA 8 jam', compound: 'Xilena (C₈H₁₀)', method: 'PID / NIOSH 1501' },
      { key: 'heksana', label: 'n-Heksana (NAB 50 ppm · TWA 8 jam)', type: 'max', bml: 50, periodLabel: 'n-Heksana · TWA 8 jam', compound: 'n-Heksana', method: 'GC-FID / NIOSH 1500' }
    ],
    'amb-no2': [
      { key: '1h', label: 'Rata-rata 1 jam (200 µg/m³)', type: 'max', bml: 200, periodLabel: '1 jam' },
      { key: '24h', label: 'Rata-rata 24 jam (65 µg/m³)', type: 'max', bml: 65, periodLabel: '24 jam' },
      { key: '1y', label: 'Rata-rata 1 tahun (50 µg/m³)', type: 'max', bml: 50, periodLabel: '1 tahun' }
    ],
    'amb-so2': [
      { key: '1h', label: 'Rata-rata 1 jam (150 µg/m³)', type: 'max', bml: 150, periodLabel: '1 jam' },
      { key: '24h', label: 'Rata-rata 24 jam (75 µg/m³)', type: 'max', bml: 75, periodLabel: '24 jam' },
      { key: '1y', label: 'Rata-rata 1 tahun (45 µg/m³)', type: 'max', bml: 45, periodLabel: '1 tahun' }
    ],
    'amb-co': [
      { key: '1h', label: 'Rata-rata 1 jam (10.000 µg/m³)', type: 'max', bml: 10000, periodLabel: '1 jam' },
      { key: '8h', label: 'Rata-rata 8 jam (4.000 µg/m³)', type: 'max', bml: 4000, periodLabel: '8 jam' }
    ],
    'amb-o3': [
      { key: '1h', label: 'Rata-rata 1 jam (150 µg/m³)', type: 'max', bml: 150, periodLabel: '1 jam' },
      { key: '8h', label: 'Rata-rata 8 jam (100 µg/m³)', type: 'max', bml: 100, periodLabel: '8 jam' },
      { key: '1y', label: 'Rata-rata 1 tahun (35 µg/m³)', type: 'max', bml: 35, periodLabel: '1 tahun' }
    ],
    'amb-pm10': [
      { key: '24h', label: 'Rata-rata 24 jam (75 µg/m³)', type: 'max', bml: 75, periodLabel: '24 jam' },
      { key: '1y', label: 'Rata-rata 1 tahun (40 µg/m³)', type: 'max', bml: 40, periodLabel: '1 tahun' }
    ],
    'amb-pm25': [
      { key: '24h', label: 'Rata-rata 24 jam (55 µg/m³)', type: 'max', bml: 55, periodLabel: '24 jam' },
      { key: '1y', label: 'Rata-rata 1 tahun (15 µg/m³)', type: 'max', bml: 15, periodLabel: '1 tahun' }
    ]
  };

  /* Definisi lengkap seluruh parameter pemantauan */
  const PARAMS = [
    /* A. FAKTOR FISIK */
    {
      id: 'phy-noise-work', seg: 'physical', name: 'Kebisingan Area Kerja', unit: 'dBA',
      chartType: 'line', type: 'max', bml: 85, defaultPreset: '8h', maxAgeDays: 190,
      loc: 'Rumah Pompa & Filling Shed', source: 'Pompa transfer BBM, kompresor, dan genset operasional',
      ref: 'Permenaker No. 5 Tahun 2018',
      desc: 'Tingkat kebisingan di area kerja operasional dibandingkan terhadap NAB 85 dBA untuk pajanan 8 jam/hari (atau batas penyesuaian sesuai durasi pajanan).'
    },
    {
      id: 'phy-noise-env', seg: 'physical', name: 'Kebisingan Lingkungan', unit: 'dBA',
      chartType: 'line', type: 'max', bml: 70, defaultPreset: 'industri', maxAgeDays: 190,
      loc: 'Batas Pagar Sisi Utara', source: 'Aktivitas bongkar muat BBM, armada mobil tangki, dan utilitas terminal',
      ref: 'Kepmen LH No. 48 Tahun 1996',
      desc: 'Tingkat kebisingan di batas pagar fasilitas atau permukiman sekitar. Baku mutu 70 dBA untuk kawasan industri dan 55 dBA untuk kawasan permukiman.'
    },
    {
      id: 'phy-climate', seg: 'physical', name: 'Iklim Kerja (ISBB / WBGT)', unit: '°C ISBB',
      chartType: 'line', type: 'max', bml: 31.0, defaultPreset: '75-ringan', maxAgeDays: 190,
      loc: 'Area Loading Bay', source: 'Paparan panas matahari terbuka dan panas peralatan mekanikal',
      ref: 'Permenaker No. 5 Tahun 2018',
      desc: 'Indeks Suhu Basah dan Bola (ISBB/WBGT) yang dibandingkan terhadap NAB sesuai kategori beban kerja dan proporsi waktu kerja-istirahat.'
    },
    {
      id: 'phy-lighting', seg: 'physical', name: 'Pencahayaan', unit: 'lux',
      chartType: 'line', type: 'min', bml: 300, defaultPreset: 'control', maxAgeDays: 190,
      loc: 'Ruang Kontrol (Control Room)', source: 'Sistem penerangan ruang kontrol, area pompa, dan halaman terminal',
      ref: 'Permenaker No. 5 Tahun 2018',
      desc: 'Intensitas pencahayaan area kerja sesuai jenis pekerjaan. Standar minimum berbeda untuk ruang kontrol, area operasi, gudang, dan area luar.'
    },
    {
      id: 'phy-uv', seg: 'physical', name: 'Radiasi Ultraviolet (UV)', unit: 'µW/cm²',
      chartType: 'line', type: 'max', bml: 0.1, defaultPreset: '8h-eff', maxAgeDays: 190,
      loc: 'Area Tangki Timbun & Pengelasan', source: 'Paparan sinar matahari langsung dan pekerjaan pengelasan pemeliharaan',
      ref: 'Permenaker No. 5 Tahun 2018',
      desc: 'Intensitas radiasi ultraviolet efektif mengikuti panjang gelombang (nm) dan durasi pajanan harian berdasarkan Permenaker 5/2018.'
    },

    /* B. FAKTOR KIMIA DAN GAS DI LINGKUNGAN KERJA */
    {
      id: 'chem-voc', seg: 'chemical', name: 'VOC (Volatile Organic Compounds)', unit: 'ppm',
      chartType: 'line', type: 'max', bml: 0.5, defaultPreset: 'benzena', maxAgeDays: 190,
      loc: 'Filling Shed & Manifold BBM', source: 'Penguapan bahan bakar saat pengisian mobil tangki dan pernapasan tangki timbun',
      ref: 'Permenaker No. 5 Tahun 2018 (sesuai senyawa)',
      desc: 'Konsentrasi senyawa organik mudah menguap di udara tempat kerja. NAB ditetapkan berdasarkan jenis senyawa spesifik yang diukur serta metode pengujian.'
    },
    {
      id: 'chem-o2', seg: 'chemical', name: 'Oksigen (O₂) Ruang Terbatas', unit: '% vol',
      chartType: 'line', type: 'range', min: 19.5, max: 23.5, maxAgeDays: 90,
      loc: 'Area Sump Pit & Confined Space Tangki', source: 'Pengukuran gas detektor pra-masuk ruang terbatas (tank cleaning / sump pit)',
      ref: 'Standar Keselamatan Atmosfer Ruang Terbatas (19,5–23,5%)',
      noteBanner: 'Parameter ini digunakan untuk keselamatan atmosfer kerja / ruang terbatas (confined space), bukan sebagai baku mutu udara ambien masyarakat.',
      desc: 'Konsentrasi oksigen di atmosfer ruang terbatas. Di bawah 19,5% berisiko defisiensi oksigen; di atas 23,5% meningkatkan risiko kebakaran/ledakan.'
    },

    /* C. KUALITAS UDARA AMBIEN */
    {
      id: 'amb-nmhc', seg: 'ambient', name: 'NMHC (Non-Methane Hydrocarbon)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 160, avgPeriod: '3 jam', maxAgeDays: 190,
      loc: 'Titik Ambien UA-1 (Dekat Filling Shed)', source: 'Emisi fugitif uap hidrokarbon dari tangki timbun dan pengisian BBM',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Hidrokarbon non-metana di udara ambien untuk periode rata-rata 3 jam dengan baku mutu 160 µg/m³.'
    },
    {
      id: 'amb-benzene', seg: 'ambient', name: 'Benzena (Udara Ambien)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, avgPeriod: 'Sesuai Persetujuan Lingkungan', maxAgeDays: 190,
      loc: 'Titik Ambien UA-1 (Batas Fasilitas)', source: 'Penguapan fraksi aromatik BBM dari area timbun dan distribusi',
      ref: 'Persetujuan Lingkungan / Acuan Resmi Fasilitas',
      noteBanner: 'Tidak ditetapkan angka baku mutu ambien nasional secara khusus; konfigurasikan nilai batas dari Persetujuan Lingkungan atau acuan resmi fasilitas.',
      desc: 'Pemantauan konsentrasi benzena di udara ambien sekitar fasilitas. Nilai pembanding wajib diisi sesuai Persetujuan Lingkungan yang berlaku.'
    },
    {
      id: 'amb-no2', seg: 'ambient', name: 'NO₂ (Nitrogen Dioksida)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 200, defaultPreset: '1h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-1 (Batas Utara)', source: 'Emisi pembakaran kendaraan mobil tangki dan genset operasional',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien NO₂: 200 µg/m³ (1 jam), 65 µg/m³ (24 jam), dan 50 µg/m³ (1 tahun). Perbandingan wajib sesuai periode rata-rata.'
    },
    {
      id: 'amb-so2', seg: 'ambient', name: 'SO₂ (Sulfur Dioksida)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 150, defaultPreset: '1h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-1 (Batas Utara)', source: 'Pembakaran bahan bakar solar pada genset dan armada transportasi',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien SO₂: 150 µg/m³ (1 jam), 75 µg/m³ (24 jam), dan 45 µg/m³ (1 tahun). Perbandingan wajib sesuai periode rata-rata.'
    },
    {
      id: 'amb-co', seg: 'ambient', name: 'CO (Karbon Monoksida)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 10000, defaultPreset: '1h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-2 (Gerbang Mobil Tangki)', source: 'Pembakaran tidak sempurna mesin diesel kendaraan dan genset',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien CO: 10.000 µg/m³ (1 jam) dan 4.000 µg/m³ (8 jam). Perbandingan wajib sesuai periode rata-rata.'
    },
    {
      id: 'amb-co2', seg: 'ambient', name: 'CO₂ (Konsentrasi & Inventarisasi GRK)', unit: 'ppm',
      chartType: 'co2-dual', type: 'info', bml: null, avgPeriod: 'Pemantauan berkala', maxAgeDays: 190,
      loc: 'Area Terminal & Inventarisasi GRK', source: 'Pembakaran energi fosil dan aktivitas operasional fasilitas',
      ref: 'Inventarisasi Gas Rumah Kaca (Tanpa BML Ambien Nasional)',
      noteBanner: 'CO₂ tidak memiliki baku mutu udara ambien nasional dan tidak disamakan dengan parameter CO. Ditampilkan sebagai informasi konsentrasi (ppm) dan inventarisasi GRK (ton CO₂).',
      desc: 'Pemantauan konsentrasi CO₂ (ppm) melalui Line Chart dan inventarisasi emisi GRK bulanan (ton CO₂) melalui Column Chart.'
    },
    {
      id: 'amb-o3', seg: 'ambient', name: 'O₃ (Ozon)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 150, defaultPreset: '1h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-1 (Upwind/Downwind)', source: 'Reaksi fotokimia prekursor NOx dan VOC di atmosfer',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien O₃: 150 µg/m³ (1 jam), 100 µg/m³ (8 jam), dan 35 µg/m³ (1 tahun).'
    },
    {
      id: 'amb-pm10', seg: 'ambient', name: 'PM₁₀ (Partikulat ≤ 10 µm)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 75, defaultPreset: '24h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-2 (Area Distribusi)', source: 'Debu jalan operasional, lalu lintas mobil tangki, dan aktivitas pembakaran',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien PM₁₀: 75 µg/m³ (24 jam) dan 40 µg/m³ (1 tahun).'
    },
    {
      id: 'amb-pm25', seg: 'ambient', name: 'PM₂,₅ (Partikulat ≤ 2,5 µm)', unit: 'µg/m³',
      chartType: 'line', type: 'max', bml: 55, defaultPreset: '24h', maxAgeDays: 190,
      loc: 'Titik Ambien UA-2 (Area Distribusi)', source: 'Emisi partikulat halus hasil pembakaran mesin diesel dan kendaraan',
      ref: 'PP No. 22 Tahun 2021 Lampiran VII',
      desc: 'Baku mutu udara ambien PM₂,₅: 55 µg/m³ (24 jam) dan 15 µg/m³ (1 tahun).'
    },

    /* D. EMISI SUMBER TIDAK BERGERAK (GENSET) */
    {
      id: 'em-co2', seg: 'emission', name: 'Emisi CO₂ Genset (Solar/Diesel)', unit: 'ton CO₂/bulan',
      chartType: 'bar-co2', type: 'info', bml: null, maxAgeDays: 45,
      loc: 'Genset Utama & Darurat (Solar)', source: 'Estimasi konsumsi bahan bakar solar × faktor emisi (2,68 kg CO₂/liter)',
      ref: 'Estimasi Inventarisasi GRK (Tanpa NAB / BML Ambien)',
      noteBanner: 'Dihitung dari konsumsi solar harian/bulanan/tahunan × faktor emisi solar. Tidak dibandingkan dengan NAB pekerja atau baku mutu udara ambien.',
      desc: 'Total estimasi emisi CO₂ genset berbahan bakar solar dalam satuan kg CO₂/hari, ton CO₂/bulan, dan ton CO₂/tahun.'
    },
    {
      id: 'em-co', seg: 'emission', name: 'CO (Cerobong Genset)', unit: 'mg/Nm³',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, isGenset: true, maxAgeDays: 190,
      loc: 'Cerobong Genset #1', source: 'Pembakaran bahan bakar solar pada mesin pembakaran dalam (genset)',
      ref: 'PermenLHK No. 11 Tahun 2021 (sesuai kapasitas & bahan bakar)',
      noteBanner: 'Baku mutu CO genset tidak universal — tentukan kapasitas genset (kW), jenis bahan bakar, dan nilai batas sesuai PermenLHK 11/2021 / Persetujuan Teknis.',
      desc: 'Konsentrasi gas CO pada cerobong genset diesel. Nilai pembanding wajib dikonfigurasi sesuai kapasitas genset dan jenis bahan bakar.'
    },
    {
      id: 'em-nox', seg: 'emission', name: 'NOx (Cerobong Genset)', unit: 'mg/Nm³',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, isGenset: true, maxAgeDays: 190,
      loc: 'Cerobong Genset #1', source: 'Pembakaran suhu tinggi bahan bakar solar pada mesin genset',
      ref: 'PermenLHK No. 11 Tahun 2021 (sesuai kapasitas & bahan bakar)',
      noteBanner: 'Baku mutu NOx genset tidak universal — tentukan kapasitas genset (kW), jenis bahan bakar, dan nilai batas sesuai PermenLHK 11/2021 / Persetujuan Teknis.',
      desc: 'Konsentrasi NOx pada cerobong genset diesel. Nilai pembanding wajib dikonfigurasi sesuai kapasitas genset dan jenis bahan bakar.'
    },

    /* E. KUALITAS AIR LIMBAH (IPAL) */
    {
      id: 'wat-og', seg: 'water', name: 'Minyak dan Lemak (Oil & Grease)', unit: 'mg/L',
      chartType: 'line', type: 'max', bml: 25, maxAgeDays: 45,
      loc: 'Outlet IPAL / OWS', source: 'Air drainase area tangki timbun, bundwall, dan area loading BBM',
      ref: 'Permen LH No. 19 Tahun 2010 Lampiran V',
      desc: 'Kadar minyak dan lemak pada outlet IPAL/OWS instalasi, depot, dan terminal minyak dengan baku mutu maksimum 25 mg/L.'
    },
    {
      id: 'wat-tss', seg: 'water', name: 'TSS (Total Suspended Solids)', unit: 'mg/L',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, maxAgeDays: 45,
      loc: 'Outlet IPAL / OWS', source: 'Padatan tersuspensi dari limpasan permukaan dan bak sedimentasi IPAL',
      ref: 'Persetujuan Teknis Air Limbah Fasilitas',
      noteBanner: 'Nilai baku mutu TSS tidak diisi angka perkiraan — masukkan nilai resmi yang tercantum pada Persetujuan Teknis fasilitas.',
      desc: 'Kadar padatan tersuspensi total (TSS) di outlet IPAL dibandingkan terhadap baku mutu pada Persetujuan Teknis fasilitas.'
    },
    {
      id: 'wat-ph', seg: 'water', name: 'pH Air Limbah (IPAL)', unit: '-',
      chartType: 'line', type: 'range', min: 6, max: 9, maxAgeDays: 45,
      loc: 'Outlet IPAL / OWS', source: 'Efluen IPAL/OWS sebelum dilepas ke badan air penerima',
      ref: 'Permen LH No. 19 Tahun 2010 Lampiran V',
      desc: 'Derajat keasaman air limbah outlet IPAL dengan rentang baku mutu 6–9 (batas bawah 6 dan batas atas 9).'
    },
    {
      id: 'wat-cod', seg: 'water', name: 'COD (Chemical Oxygen Demand)', unit: 'mg/L',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, maxAgeDays: 45,
      loc: 'Outlet IPAL', source: 'Beban pencemar organik teroksidasi secara kimia dari aktivitas operasional/domestik',
      ref: 'Persetujuan Teknis / Dokumen Lingkungan Fasilitas',
      noteBanner: 'Nilai baku mutu COD tidak diisi angka perkiraan — konfigurasikan sesuai karakteristik kegiatan dan Persetujuan Teknis fasilitas.',
      desc: 'Kebutuhan oksigen kimiawi (COD) pada outlet IPAL. Nilai baku mutu dikonfigurasi sesuai Persetujuan Teknis yang berlaku.'
    },
    {
      id: 'wat-bod', seg: 'water', name: 'BOD₅ (Biochemical Oxygen Demand)', unit: 'mg/L',
      chartType: 'line', type: 'max', bml: null, configurableBml: true, maxAgeDays: 45,
      loc: 'Outlet IPAL', source: 'Beban pencemar organik terurai secara biologis dari air limbah fasilitas',
      ref: 'Persetujuan Teknis / Dokumen Lingkungan Fasilitas',
      noteBanner: 'Nilai baku mutu BOD₅ tidak diisi angka perkiraan — konfigurasikan sesuai karakteristik kegiatan dan Persetujuan Teknis fasilitas.',
      desc: 'Kebutuhan oksigen biokimiawi 5 hari (BOD₅) pada outlet IPAL. Nilai baku mutu dikonfigurasi sesuai Persetujuan Teknis yang berlaku.'
    }
  ];

  PARAMS.forEach(p => { p.cat = p.seg; });

  /* Pilihan multi-area / multi-sumber untuk Kebisingan Area Kerja, Iklim Kerja, dan Pencahayaan */
  const AREA_OPTIONS = {
    'phy-noise-work': ['Area Fabrikasi', 'Area Generator', 'Area Kompresor', 'Area Server'],
    'phy-climate': ['Area Fabrikasi', 'Area Proses', 'Area Tangki'],
    'phy-lighting': ['Gedung Kantor (Office Building)', 'Control Room', 'Ruang Pompa & Utilitas', 'Gudang & Workshop']
  };

  const AREA_COLORS = ['#087B50', '#D9534F', '#3B82C4', '#E39B2D', '#7C3AED'];

  /* Data simulasi awal yang realistis (seluruhnya diberi penanda simulasi) */
  const SEED_MEASUREMENTS = [
    /* Kebisingan Area Kerja — 4 area/sumber berbeda */
    { id: 'ms-ma-n1', paramId: 'phy-noise-work', date: '2025-12-10', value: 81.2, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true, note: 'Pengukuran semester II (data simulasi)' },
    { id: 'ms-ma-n2', paramId: 'phy-noise-work', date: '2026-03-18', value: 82.8, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n3', paramId: 'phy-noise-work', date: '2026-06-12', value: 84.0, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-n4', paramId: 'phy-noise-work', date: '2025-12-10', value: 85.4, loc: 'Area Generator', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n5', paramId: 'phy-noise-work', date: '2026-03-18', value: 86.1, loc: 'Area Generator', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n6', paramId: 'phy-noise-work', date: '2026-06-12', value: 87.3, loc: 'Area Generator', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true, note: 'Melebihi NAB 85 dBA; wajib APD ear muff & perawatan peredam genset (data simulasi)' },

    { id: 'ms-ma-n7', paramId: 'phy-noise-work', date: '2025-12-10', value: 83.0, loc: 'Area Kompresor', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n8', paramId: 'phy-noise-work', date: '2026-03-18', value: 84.2, loc: 'Area Kompresor', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n9', paramId: 'phy-noise-work', date: '2026-06-12', value: 84.8, loc: 'Area Kompresor', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-n10', paramId: 'phy-noise-work', date: '2025-12-10', value: 66.5, loc: 'Area Server', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n11', paramId: 'phy-noise-work', date: '2026-03-18', value: 67.2, loc: 'Area Server', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-n12', paramId: 'phy-noise-work', date: '2026-06-12', value: 68.1, loc: 'Area Server', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s04', paramId: 'phy-noise-env', date: '2025-12-10', value: 63.4, loc: 'Batas Pagar Utara', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s05', paramId: 'phy-noise-env', date: '2026-06-12', value: 61.8, loc: 'Batas Pagar Utara', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    /* Iklim Kerja (ISBB/WBGT) — 3 area kerja */
    { id: 'ms-ma-c1', paramId: 'phy-climate', date: '2025-12-15', value: 28.4, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c2', paramId: 'phy-climate', date: '2026-03-18', value: 29.1, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c3', paramId: 'phy-climate', date: '2026-06-10', value: 29.5, loc: 'Area Fabrikasi', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-c4', paramId: 'phy-climate', date: '2025-12-15', value: 29.2, loc: 'Area Proses', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c5', paramId: 'phy-climate', date: '2026-03-18', value: 29.8, loc: 'Area Proses', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c6', paramId: 'phy-climate', date: '2026-06-10', value: 30.2, loc: 'Area Proses', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-c7', paramId: 'phy-climate', date: '2025-12-15', value: 27.6, loc: 'Area Tangki', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c8', paramId: 'phy-climate', date: '2026-03-18', value: 28.0, loc: 'Area Tangki', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-c9', paramId: 'phy-climate', date: '2026-06-10', value: 28.5, loc: 'Area Tangki', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    /* Pencahayaan — 4 bangunan / ruangan */
    { id: 'ms-ma-l1', paramId: 'phy-lighting', date: '2025-12-15', value: 360, loc: 'Gedung Kantor (Office Building)', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l2', paramId: 'phy-lighting', date: '2026-03-18', value: 355, loc: 'Gedung Kantor (Office Building)', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l3', paramId: 'phy-lighting', date: '2026-06-10', value: 365, loc: 'Gedung Kantor (Office Building)', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-l4', paramId: 'phy-lighting', date: '2025-12-15', value: 410, loc: 'Control Room', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l5', paramId: 'phy-lighting', date: '2026-03-18', value: 395, loc: 'Control Room', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l6', paramId: 'phy-lighting', date: '2026-06-10', value: 405, loc: 'Control Room', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-l7', paramId: 'phy-lighting', date: '2025-12-15', value: 315, loc: 'Ruang Pompa & Utilitas', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l8', paramId: 'phy-lighting', date: '2026-03-18', value: 308, loc: 'Ruang Pompa & Utilitas', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l9', paramId: 'phy-lighting', date: '2026-06-10', value: 320, loc: 'Ruang Pompa & Utilitas', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-ma-l10', paramId: 'phy-lighting', date: '2025-12-15', value: 265, loc: 'Gudang & Workshop', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l11', paramId: 'phy-lighting', date: '2026-03-18', value: 272, loc: 'Gudang & Workshop', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-ma-l12', paramId: 'phy-lighting', date: '2026-06-10', value: 280, loc: 'Gudang & Workshop', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s10', paramId: 'phy-uv', date: '2026-06-10', value: 0.06, loc: 'Area Tangki Timbun', lab: 'Lab PJK3 Terakreditasi KAN', facility: 'tbbm-a', simulated: true, note: 'Panjang gelombang efektif 270 nm, durasi pajanan 8 jam (data simulasi)' },

    { id: 'ms-s11', paramId: 'chem-voc', date: '2025-12-14', value: 0.19, loc: 'Filling Shed', lab: 'Lab PJK3 / PID', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s12', paramId: 'chem-voc', date: '2026-06-10', value: 0.24, loc: 'Filling Shed', lab: 'Lab PJK3 / PID', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s13', paramId: 'chem-o2', date: '2026-04-20', value: 20.9, loc: 'Sump Pit OWS', lab: 'Multi-Gas Detector Terkalibrasi', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s14', paramId: 'chem-o2', date: '2026-06-18', value: 20.8, loc: 'Sump Pit OWS', lab: 'Multi-Gas Detector Terkalibrasi', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s15', paramId: 'amb-nmhc', date: '2025-12-12', value: 118, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s16', paramId: 'amb-nmhc', date: '2026-05-22', value: 132, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s17', paramId: 'amb-benzene', date: '2026-05-22', value: 3.4, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true, note: 'Menunggu input batas acuan dari Persetujuan Lingkungan' },

    { id: 'ms-s18', paramId: 'amb-no2', date: '2025-12-12', value: 38, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s19', paramId: 'amb-no2', date: '2026-05-22', value: 44, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s20', paramId: 'amb-so2', date: '2025-12-12', value: 21, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s21', paramId: 'amb-so2', date: '2026-05-22', value: 26, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s22', paramId: 'amb-co', date: '2025-12-12', value: 1450, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s23', paramId: 'amb-co', date: '2026-05-22', value: 1620, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s24', paramId: 'amb-co2', date: '2026-03-20', value: 418, grkTon: 11.4, loc: 'Titik UA-1', lab: 'Sensor CO₂ & Inventarisasi GRK', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s25', paramId: 'amb-co2', date: '2026-05-22', value: 425, grkTon: 12.1, loc: 'Titik UA-1', lab: 'Sensor CO₂ & Inventarisasi GRK', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s26', paramId: 'amb-o3', date: '2025-12-12', value: 52, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s27', paramId: 'amb-o3', date: '2026-05-22', value: 58, loc: 'Titik UA-1', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s28', paramId: 'amb-pm10', date: '2025-12-12', value: 44, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s29', paramId: 'amb-pm10', date: '2026-05-22', value: 49, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s30', paramId: 'amb-pm25', date: '2025-12-12', value: 24, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s31', paramId: 'amb-pm25', date: '2026-05-22', value: 28, loc: 'Titik UA-2', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s32', paramId: 'em-co2', date: '2026-03-31', value: 3.12, fuelLiter: 1164, loc: 'Genset 500 kVA (Solar)', lab: 'Logbook Solar × 2,68 kg CO₂/L', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s33', paramId: 'em-co2', date: '2026-04-30', value: 2.84, fuelLiter: 1060, loc: 'Genset 500 kVA (Solar)', lab: 'Logbook Solar × 2,68 kg CO₂/L', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s34', paramId: 'em-co2', date: '2026-05-31', value: 3.48, fuelLiter: 1299, loc: 'Genset 500 kVA (Solar)', lab: 'Logbook Solar × 2,68 kg CO₂/L', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s35', paramId: 'em-co2', date: '2026-06-20', value: 2.95, fuelLiter: 1101, loc: 'Genset 500 kVA (Solar)', lab: 'Logbook Solar × 2,68 kg CO₂/L', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s36', paramId: 'em-co', date: '2025-11-18', value: 214, loc: 'Cerobong Genset 500 kVA', lab: 'Lab Emisi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s37', paramId: 'em-co', date: '2026-05-18', value: 236, loc: 'Cerobong Genset 500 kVA', lab: 'Lab Emisi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s38', paramId: 'em-nox', date: '2025-11-18', value: 612, loc: 'Cerobong Genset 500 kVA', lab: 'Lab Emisi KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s39', paramId: 'em-nox', date: '2026-05-18', value: 648, loc: 'Cerobong Genset 500 kVA', lab: 'Lab Emisi KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s40', paramId: 'wat-og', date: '2026-04-28', value: 6.8, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s41', paramId: 'wat-og', date: '2026-05-28', value: 8.1, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s42', paramId: 'wat-og', date: '2026-06-18', value: 7.4, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s43', paramId: 'wat-tss', date: '2026-05-28', value: 17, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s44', paramId: 'wat-tss', date: '2026-06-18', value: 19, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s45', paramId: 'wat-ph', date: '2026-04-28', value: 7.4, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s46', paramId: 'wat-ph', date: '2026-05-28', value: 7.2, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s47', paramId: 'wat-ph', date: '2026-06-18', value: 7.3, loc: 'Outlet OWS / IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s48', paramId: 'wat-cod', date: '2026-05-28', value: 68, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s49', paramId: 'wat-cod', date: '2026-06-18', value: 72, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },

    { id: 'ms-s50', paramId: 'wat-bod', date: '2026-05-28', value: 18, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true },
    { id: 'ms-s51', paramId: 'wat-bod', date: '2026-06-18', value: 21, loc: 'Outlet IPAL', lab: 'Lab Lingkungan KAN', facility: 'tbbm-a', simulated: true }
  ];

  const DEFAULT_B3_TYPES = [
    { id: 'b3-sludge', name: 'Sludge minyak', code: 'A307-1', defaultUnit: 'kg' },
    { id: 'b3-oli', name: 'Oli bekas', code: 'B105d', defaultUnit: 'liter' },
    { id: 'b3-majun', name: 'Majun / kain lap terkontaminasi BBM', code: 'B110d', defaultUnit: 'kg' },
    { id: 'b3-filter', name: 'Filter bekas terkontaminasi', code: 'B109d', defaultUnit: 'kg' },
    { id: 'b3-kemasan', name: 'Kemasan bekas bahan kimia', code: 'B104d', defaultUnit: 'kg' },
    { id: 'b3-tanah', name: 'Tanah / material terkontaminasi minyak', code: 'A108d', defaultUnit: 'kg' },
    { id: 'b3-aki', name: 'Aki dan baterai bekas', code: 'A102d', defaultUnit: 'kg' }
  ];

  const DEFAULT_B3_RECORDS = [
    { id: 'b3r-1', typeId: 'b3-sludge', wasteName: 'Sludge minyak', code: 'A307-1', qty: 420, unit: 'kg', generatedDate: '2026-04-12', storageLoc: 'TPS Limbah B3 - Zona A', status: 'Diangkut', transportDate: '2026-05-10', destination: 'PT Pengolah Limbah Berizin KLH', manifest: 'FESTRONIK-2026-0412', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-2', typeId: 'b3-oli', wasteName: 'Oli bekas', code: 'B105d', qty: 185, unit: 'liter', generatedDate: '2026-05-05', storageLoc: 'TPS Limbah B3 - Zona B', status: 'Diangkut', transportDate: '2026-06-02', destination: 'PT Pemanfaat Pelumas Berizin', manifest: 'FESTRONIK-2026-0505', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-3', typeId: 'b3-majun', wasteName: 'Majun / kain lap terkontaminasi BBM', code: 'B110d', qty: 65, unit: 'kg', generatedDate: '2026-05-20', storageLoc: 'TPS Limbah B3 - Zona C', status: 'Disimpan di TPS B3', transportDate: '', destination: 'Terjadwal pengangkutan Q3', manifest: 'Logbook TPS #2026-05', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-4', typeId: 'b3-filter', wasteName: 'Filter bekas terkontaminasi', code: 'B109d', qty: 48, unit: 'kg', generatedDate: '2026-06-04', storageLoc: 'TPS Limbah B3 - Zona C', status: 'Disimpan di TPS B3', transportDate: '', destination: 'Terjadwal pengangkutan Q3', manifest: 'Logbook TPS #2026-06A', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-5', typeId: 'b3-kemasan', wasteName: 'Kemasan bekas bahan kimia', code: 'B104d', qty: 32, unit: 'kg', generatedDate: '2026-06-08', storageLoc: 'TPS Limbah B3 - Zona B', status: 'Disimpan di TPS B3', transportDate: '', destination: 'PT Pengolah Berizin KLH', manifest: 'Logbook TPS #2026-06B', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-6', typeId: 'b3-tanah', wasteName: 'Tanah / material terkontaminasi minyak', code: 'A108d', qty: 140, unit: 'kg', generatedDate: '2026-06-14', storageLoc: 'TPS Limbah B3 - Zona A', status: 'Diolah', transportDate: '2026-06-19', destination: 'Fasilitas Bioremediasi Berizin', manifest: 'FESTRONIK-2026-0614', facility: 'tbbm-a', simulated: true },
    { id: 'b3r-7', typeId: 'b3-aki', wasteName: 'Aki dan baterai bekas', code: 'A102d', qty: 54, unit: 'kg', generatedDate: '2026-06-16', storageLoc: 'TPS Limbah B3 - Rak Aki', status: 'Disimpan di TPS B3', transportDate: '', destination: 'PT Daur Ulang Aki Berizin', manifest: 'Logbook TPS #2026-06C', facility: 'tbbm-a', simulated: true }
  ];

  let activeSeg = 'physical';
  let statusFilter = 'all';
  let gensetPeriodView = 'monthly'; // daily | monthly | yearly
  const selectedAreaByParam = {
    'phy-noise-work': 'all',
    'phy-climate': 'all',
    'phy-lighting': 'all'
  };
  let detailChartInstance = null;

  function initSeeds() {
    if (P.state && P.state.demoCleared && P.state.demoCleared()) return;
    if (P.state && P.state.ensureMeasurementsSeed) {
      P.state.ensureMeasurementsSeed(SEED_MEASUREMENTS);
      /* Migrasi otomatis bagi pengguna lama yang sudah menyimpan seed single-area di localStorage */
      const cur = P.state.measurements();
      const hasMultiArea = cur.some(m => String(m.id || '').indexOf('ms-ma-') === 0);
      if (!hasMultiArea) {
        const legacyIds = ['ms-s01', 'ms-s02', 'ms-s03', 'ms-s06', 'ms-s07', 'ms-s08', 'ms-s09'];
        const stateObj = P.state.get();
        const cleaned = cur.filter(m => legacyIds.indexOf(m.id) < 0);
        const maSeeds = SEED_MEASUREMENTS.filter(m => String(m.id).indexOf('ms-ma-') === 0);
        stateObj.measurements = maSeeds.concat(cleaned);
        if (P.state.commit) P.state.commit();
        else { try { global.localStorage.setItem('permata.state.v1', JSON.stringify(stateObj)); } catch (e) {} }
      }
    }
    if (P.state && P.state.ensureB3Seed) {
      P.state.ensureB3Seed(DEFAULT_B3_TYPES, DEFAULT_B3_RECORDS);
    }
  }

  function param(id) { return PARAMS.find(p => p.id === id); }

  function fmt(v) {
    if (v === null || v === undefined || isNaN(Number(v))) return '—';
    return Number(v).toLocaleString('id-ID', { maximumFractionDigits: 3 });
  }

  /* Ambil standar efektif (memperhatikan preset & konfigurasi Persetujuan Teknis/Genset user) */
  function effectiveSpec(p) {
    const cfg = P.state && P.state.getParamConfig ? P.state.getParamConfig(p.id) : {};
    const presets = PRESETS[p.id];
    let preset = null;
    if (presets && presets.length) {
      const key = cfg.presetKey || p.defaultPreset || presets[0].key;
      preset = presets.find(x => x.key === key) || presets[0];
    }

    let type = preset ? preset.type : p.type;
    let bml = preset ? preset.bml : p.bml;
    let min = p.min;
    let max = p.max;
    let ref = cfg.customRef || p.ref;
    let periodLabel = cfg.periodLabel || (preset ? preset.periodLabel : p.avgPeriod || '');

    if (cfg.customBml !== undefined && cfg.customBml !== null && cfg.customBml !== '') {
      bml = Number(cfg.customBml);
    }
    if (cfg.customMin !== undefined && cfg.customMin !== null && cfg.customMin !== '') min = Number(cfg.customMin);
    if (cfg.customMax !== undefined && cfg.customMax !== null && cfg.customMax !== '') max = Number(cfg.customMax);

    return {
      type,
      bml,
      min,
      max,
      ref,
      periodLabel,
      presetKey: preset ? preset.key : '',
      compound: cfg.compound || (preset && preset.compound) || '',
      method: cfg.method || (preset && preset.method) || '',
      gensetCapacity: cfg.gensetCapacity || '500 kVA (400 kW)',
      gensetFuel: cfg.gensetFuel || 'Solar / Diesel',
      uvWavelength: cfg.uvWavelength || '270 nm (efektif)'
    };
  }

  function bmlText(p) {
    const s = effectiveSpec(p);
    if (s.type === 'info') return 'Tanpa BML Ambien';
    if (s.type === 'range') {
      if (s.min == null || s.max == null) return 'Belum dikonfigurasi';
      return fmt(s.min) + ' – ' + fmt(s.max) + (p.unit && p.unit !== '-' ? ' ' + p.unit : '');
    }
    if (s.bml === null || s.bml === undefined || isNaN(s.bml)) return 'Belum dikonfigurasi';
    if (s.type === 'min') return '≥ ' + fmt(s.bml) + ' ' + p.unit;
    return '≤ ' + fmt(s.bml) + ' ' + p.unit;
  }

  function historyFor(p, areaFilter) {
    initSeeds();
    const all = P.state && P.state.measurements ? P.state.measurements() : [];
    let list = all.filter(m => m.paramId === p.id);
    if (areaFilter && areaFilter !== 'all') {
      list = list.filter(m => m.loc === areaFilter);
    }
    return list.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }

  /* Ringkasan nilai terakhir per area & rata-rata seluruh area */
  function areaBreakdown(p) {
    const areas = AREA_OPTIONS[p.id];
    if (!areas || !areas.length) return null;
    const hist = historyFor(p);
    const items = areas.map(areaName => {
      const rec = hist.find(m => m.loc === areaName) || null;
      return { area: areaName, rec, st: evaluateStatus(p, rec) };
    });
    const withVal = items.filter(x => x.rec && !isNaN(Number(x.rec.value)));
    const avg = withVal.length
      ? Number((withVal.reduce((s, x) => s + Number(x.rec.value), 0) / withVal.length).toFixed(1))
      : null;
    const latestDate = withVal.length
      ? withVal.map(x => x.rec.date).sort().pop()
      : null;
    return { items, avg, latestDate };
  }

  function latest(p, areaFilter) {
    const h = historyFor(p, areaFilter);
    return h.length ? h[0] : null;
  }

  function daysBetween(isoA, isoB) {
    const a = new Date(isoA + 'T00:00:00').getTime();
    const b = new Date(isoB + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round((b - a) / 86400000);
  }

  /* Aturan status:
     - Belum Ada Data (abu-abu)
     - Informasi / GRK (biru, khusus CO2 tanpa BML)
     - Perlu Verifikasi (kuning, jika BML belum dikonfigurasi — TIDAK PERNAH Memenuhi)
     - Melebihi Batas (merah)
     - Data Kedaluwarsa (kuning)
     - Memenuhi (hijau)
  */
  function evaluateStatus(p, record) {
    const rec = record !== undefined ? record : latest(p);
    const spec = effectiveSpec(p);

    if (!rec || rec.value === null || rec.value === undefined || isNaN(Number(rec.value))) {
      return { key: 'no_data', label: 'Belum Ada Data', tone: 'gray' };
    }
    if (spec.type === 'info') {
      return { key: 'info', label: 'Informasi / GRK', tone: 'blue' };
    }

    const hasLimit = spec.type === 'range'
      ? (spec.min !== null && spec.min !== undefined && spec.max !== null && spec.max !== undefined)
      : (spec.bml !== null && spec.bml !== undefined && !isNaN(spec.bml));

    if (!hasLimit) {
      return { key: 'verify', label: 'Perlu Verifikasi', tone: 'amber' };
    }

    const v = Number(rec.value);
    let over = false;
    if (spec.type === 'range') over = (v < spec.min || v > spec.max);
    else if (spec.type === 'min') over = (v < spec.bml);
    else over = (v > spec.bml);

    if (over) {
      return { key: 'over', label: 'Melebihi Batas', tone: 'red' };
    }

    const refToday = (data && data.TODAY) || new Date().toISOString().slice(0, 10);
    const age = daysBetween(rec.date, refToday);
    if (p.maxAgeDays && age > p.maxAgeDays) {
      return { key: 'expired', label: 'Data Kedaluwarsa', tone: 'amber' };
    }

    return { key: 'ok', label: 'Memenuhi', tone: 'green' };
  }

  function ratio(p, value) {
    const spec = effectiveSpec(p);
    if (value === null || value === undefined || isNaN(Number(value))) return 0;
    if (spec.type === 'info') return 0;
    if (spec.type === 'range' && spec.min != null && spec.max != null) {
      const mid = (spec.min + spec.max) / 2;
      const half = (spec.max - spec.min) / 2;
      return Math.round((Math.abs(value - mid) / half) * 100);
    }
    if (spec.bml == null || isNaN(spec.bml) || spec.bml === 0) return 0;
    if (spec.type === 'min') return Math.round((spec.bml / Math.max(value, 0.0001)) * 100);
    return Math.round((value / spec.bml) * 100);
  }

  /* Ringkasan statistik global untuk header & dashboard */
  function summary() {
    initSeeds();
    const out = { total: PARAMS.length, ok: 0, over: 0, no_data: 0, expired: 0, verify: 0, info: 0, near: 0 };
    PARAMS.forEach(p => {
      const l = latest(p);
      const st = evaluateStatus(p, l);
      out[st.key] = (out[st.key] || 0) + 1;
      if (st.key === 'ok' && l && ratio(p, l.value) >= 80) out.near += 1;
    });

    // Total emisi CO2 genset periode terpilih (ton CO2)
    const co2List = historyFor(param('em-co2'));
    out.totalCo2Ton = Number(co2List.reduce((s, r) => s + Number(r.value || 0), 0).toFixed(2));

    // Total limbah B3 (konversi sederhana: ton -> 1000 kg, liter -> ~0.9 kg utk agregat estimasi kg)
    const b3List = P.state && P.state.b3Records ? P.state.b3Records() : [];
    const totalB3Kg = b3List.reduce((s, r) => {
      const q = Number(r.qty || 0);
      if (r.unit === 'ton') return s + q * 1000;
      return s + q;
    }, 0);
    out.totalB3Kg = Math.round(totalB3Kg);
    out.totalB3Count = b3List.length;
    return out;
  }

  /* Kompatibilitas dengan grafik Overview Dashboard */
  function categorySummary() {
    initSeeds();
    return SEGMENTS.filter(s => s.id !== 'b3').map(seg => {
      const list = PARAMS.filter(p => p.seg === seg.id);
      const ratios = list.map(p => {
        const l = latest(p);
        return l ? ratio(p, l.value) : 0;
      });
      const max = ratios.length ? Math.max.apply(null, ratios) : 0;
      return { label: seg.short, pct: Math.min(120, max) };
    });
  }

  /* Helper baca file menjadi dataURL agar tersimpan di localStorage */
  function readFileAsDataUrl(file, cb) {
    if (!file) { cb(null); return; }
    if (file.size > 1500000) {
      cb({ name: file.name, size: file.size, type: file.type, dataUrl: null, note: 'Metadata tersimpan (>1,5 MB)', oversized: true });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => cb({ name: file.name, size: file.size, type: file.type, dataUrl: reader.result });
    reader.onerror = () => cb({ name: file.name, size: file.size, type: file.type, dataUrl: null });
    reader.readAsDataURL(file);
  }

  /* ---------------- RENDER UTAMA ---------------- */
  function render(ctx) {
    initSeeds();
    const s = summary();
    const segObj = SEGMENTS.find(x => x.id === activeSeg) || SEGMENTS[0];
    const scope = ctx.scope;

    return `
      <!-- A. HEADER HALAMAN -->
      <section class="mon-header-card">
        <div class="mon-header-top">
          <div class="mon-header-copy">
            <h2>
              ${ui.icon('activity')} Status Lingkungan Kerja
              <span class="mon-sim-badge">${ui.icon('flask-conical')} Data simulasi</span>
            </h2>
            <p>Pemantauan parameter lingkungan dan kepatuhan terhadap standar yang berlaku pada fasilitas terminal BBM (${ui.escapeHtml(data.facilityName(scope.facility))} · Periode ${ui.escapeHtml(scope.period)}).</p>
          </div>
          <div class="mon-header-actions">
            ${activeSeg === 'b3' ? `
              <button class="btn btn--ghost btn--sm" type="button" data-b3-types>${ui.icon('sliders')} Konfigurasi Jenis & Kode B3</button>
              <button class="btn btn--primary btn--sm" type="button" data-b3-add>${ui.icon('plus')} Catat Limbah B3</button>
            ` : `
              <button class="btn btn--primary btn--sm" type="button" data-mon-add>${ui.icon('plus')} Tambah Data Pengukuran</button>
            `}
          </div>
        </div>

        <div class="mon-filter-bar">
          <div class="mon-filter-item">
            ${ui.icon('map-pin')} Lokasi: <strong>${ui.escapeHtml(data.facilityName(scope.facility))}</strong>
          </div>
          <div class="mon-filter-item">
            ${ui.icon('calendar-days')} Periode: <strong>${ui.escapeHtml(scope.period)}</strong>
          </div>
          <label class="mon-filter-item">
            ${ui.icon('filter')} Kategori:
            <select id="monSegSelect">
              ${SEGMENTS.map(seg => `<option value="${seg.id}"${seg.id === activeSeg ? ' selected' : ''}>${ui.escapeHtml(seg.label)}</option>`).join('')}
            </select>
          </label>
          ${activeSeg !== 'b3' ? `
            <label class="mon-filter-item">
              ${ui.icon('check-circle-2')} Status:
              <select id="monStatusSelect">
                <option value="all"${statusFilter === 'all' ? ' selected' : ''}>Semua Status</option>
                <option value="ok"${statusFilter === 'ok' ? ' selected' : ''}>Memenuhi</option>
                <option value="over"${statusFilter === 'over' ? ' selected' : ''}>Melebihi Batas</option>
                <option value="verify"${statusFilter === 'verify' ? ' selected' : ''}>Perlu Verifikasi</option>
                <option value="expired"${statusFilter === 'expired' ? ' selected' : ''}>Data Kedaluwarsa</option>
                <option value="no_data"${statusFilter === 'no_data' ? ' selected' : ''}>Belum Ada Data</option>
              </select>
            </label>
          ` : ''}
        </div>
      </section>

      <!-- B. RINGKASAN STATUS (6 KARTU) -->
      <div class="mon-stats">
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Total Parameter</span>${ui.icon('layers')}</div>
          <strong>${s.total}</strong>
          <small>5 kelompok lingkungan</small>
        </div>
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Memenuhi Batas</span>${ui.icon('check-circle-2')}</div>
          <strong class="green">${s.ok}</strong>
          <small>Dalam NAB / BML berlaku</small>
        </div>
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Melebihi Batas</span>${ui.icon('alert-triangle')}</div>
          <strong class="red">${s.over}</strong>
          <small>Perlu tindak lanjut segera</small>
        </div>
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Verifikasi / Belum Data</span>${ui.icon('clock')}</div>
          <strong class="amber">${s.no_data + s.verify + s.expired}</strong>
          <small>${s.verify} verifikasi · ${s.no_data} kosong</small>
        </div>
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Total Emisi CO₂</span>${ui.icon('factory')}</div>
          <strong class="blue">${fmt(s.totalCo2Ton)}</strong>
          <small>ton CO₂ (estimasi genset)</small>
        </div>
        <div class="mon-stat">
          <div class="mon-stat-top"><span>Total Limbah B3</span>${ui.icon('package')}</div>
          <strong>${fmt(s.totalB3Kg)}</strong>
          <small>kg/L (${s.totalB3Count} catatan)</small>
        </div>
      </div>

      <!-- C. NAVIGASI SEGMEN & KONTEN -->
      <section class="panel" style="padding:0;overflow:hidden">
        <div class="mon-tabs" role="tablist">
          ${SEGMENTS.map(seg => {
            const cnt = seg.id === 'b3'
              ? (P.state && P.state.b3Records ? P.state.b3Records().length : 0)
              : PARAMS.filter(p => p.seg === seg.id).length;
            return `
              <button class="mon-tab${activeSeg === seg.id ? ' active' : ''}" type="button" data-mon-seg="${seg.id}">
                ${ui.icon(seg.icon)}
                <span>${ui.escapeHtml(seg.label)}</span>
                <span class="mon-tab-count">${cnt}</span>
              </button>`;
          }).join('')}
        </div>

        <div class="mon-segment-note">
          <div>
            <strong>${ui.escapeHtml(segObj.label)}:</strong> ${ui.escapeHtml(segObj.note)}
          </div>
          ${activeSeg === 'emission' ? `
            <div style="display:flex;gap:6px;align-items:center">
              <span style="font-size:11.5px;color:var(--slate)">Tampilan CO₂ Genset:</span>
              <button class="mon-chip${gensetPeriodView === 'daily' ? ' active' : ''}" type="button" data-co2-view="daily">Harian (kg)</button>
              <button class="mon-chip${gensetPeriodView === 'monthly' ? ' active' : ''}" type="button" data-co2-view="monthly">Bulanan (ton)</button>
              <button class="mon-chip${gensetPeriodView === 'yearly' ? ' active' : ''}" type="button" data-co2-view="yearly">Tahunan (ton)</button>
            </div>
          ` : ''}
        </div>

        ${activeSeg === 'b3' ? renderB3Segment() : renderParameterCards()}
      </section>
    `;
  }

  function renderParameterCards() {
    let list = PARAMS.filter(p => p.seg === activeSeg);
    if (statusFilter !== 'all') {
      list = list.filter(p => evaluateStatus(p).key === statusFilter);
    }

    if (!list.length) {
      return `<div style="padding:32px">${ui.empty('filter', 'Tidak ada parameter pada filter ini', 'Ubah filter status untuk melihat parameter lain pada segmen ini.')}</div>`;
    }

    return `
      <div class="mon-cards-grid">
        ${list.map(p => {
          const areas = AREA_OPTIONS[p.id] || null;
          const activeArea = areas ? (selectedAreaByParam[p.id] || 'all') : null;
          const breakdown = areas ? areaBreakdown(p) : null;
          const l = areas && activeArea !== 'all' ? latest(p, activeArea) : latest(p);
          const effectiveRec = (areas && activeArea === 'all' && breakdown && breakdown.avg !== null)
            ? { value: breakdown.avg, date: breakdown.latestDate, loc: `Rata-rata ${areas.length} Area`, lab: l && l.lab, simulated: l && l.simulated }
            : l;
          const st = (areas && activeArea === 'all' && breakdown && breakdown.items.some(x => x.st.key === 'over'))
            ? { key: 'over', label: 'Ada Area Melebihi Batas', tone: 'red' }
            : evaluateStatus(p, effectiveRec);
          const spec = effectiveSpec(p);
          const bmlStr = bmlText(p);
          const isUnset = bmlStr === 'Belum dikonfigurasi';

          let extraMeta = '';
          if (spec.periodLabel) extraMeta += `<span>${ui.icon('clock')}${ui.escapeHtml(spec.periodLabel)}</span>`;
          if (p.id === 'chem-voc' && spec.compound) extraMeta += `<span>${ui.icon('flask-conical')}${ui.escapeHtml(spec.compound)}${spec.method ? ' (' + ui.escapeHtml(spec.method) + ')' : ''}</span>`;
          if (p.isGenset) extraMeta += `<span>${ui.icon('zap')}${ui.escapeHtml(spec.gensetCapacity)} · ${ui.escapeHtml(spec.gensetFuel)}</span>`;
          if (p.id === 'phy-uv') extraMeta += `<span>${ui.icon('sun')}${ui.escapeHtml(spec.uvWavelength)}</span>`;

          const displayValue = (() => {
            if (!effectiveRec) return '—';
            if (p.id === 'em-co2') {
              if (gensetPeriodView === 'daily') return fmt((Number(effectiveRec.value) * 1000) / 30);
              if (gensetPeriodView === 'yearly') return fmt(Number(effectiveRec.value) * 12);
            }
            return fmt(effectiveRec.value);
          })();

          const displayUnit = (() => {
            if (p.id === 'em-co2') {
              if (gensetPeriodView === 'daily') return 'kg CO₂/hari';
              if (gensetPeriodView === 'yearly') return 'ton CO₂/tahun';
              return 'ton CO₂/bulan';
            }
            return p.unit === '-' ? '' : p.unit;
          })();

          return `
            <article class="mon-card is-${st.key}">
              <div class="mon-card-head">
                <div>
                  <div class="mon-card-title">${ui.escapeHtml(p.name)}</div>
                  <div class="mon-card-sub">${ui.escapeHtml(spec.ref)}</div>
                </div>
                <span class="mon-pill mon-pill--${st.key}">${ui.escapeHtml(st.label)}</span>
              </div>

              ${areas ? `
                <div class="mon-area-bar">
                  <button class="mon-area-pill${activeArea === 'all' ? ' active' : ''}" type="button" data-area-pick="${p.id}|all">Semua Area (Rata-rata)</button>
                  ${areas.map(a => `<button class="mon-area-pill${activeArea === a ? ' active' : ''}" type="button" data-area-pick="${p.id}|${ui.escapeHtml(a)}">${ui.escapeHtml(a)}</button>`).join('')}
                </div>
              ` : ''}

              <div class="mon-card-metrics">
                <div>
                  <div class="mon-metric-label">${areas && activeArea === 'all' ? 'Rata-rata Semua Area' : (areas ? 'Hasil · ' + ui.escapeHtml(activeArea) : 'Hasil Terakhir')}</div>
                  <div class="mon-metric-value">${displayValue} <small>${ui.escapeHtml(displayUnit)}</small></div>
                </div>
                <div>
                  <div class="mon-metric-label">${p.seg === 'physical' || p.seg === 'chemical' ? 'NAB / Batas Acuan' : 'Baku Mutu'}</div>
                  <div class="mon-metric-bml${isUnset ? ' unset' : ''}">${ui.escapeHtml(bmlStr)}</div>
                </div>
              </div>

              ${areas && activeArea === 'all' && breakdown ? `
                <div class="mon-area-summary">
                  ${breakdown.items.map(it => `
                    <div class="mon-area-chip${it.st.key === 'over' ? ' is-over' : ''}" title="${ui.escapeHtml(it.area)}">
                      <span>${ui.escapeHtml(it.area)}</span>
                      <strong>${it.rec ? fmt(it.rec.value) + ' ' + ui.escapeHtml(p.unit) : '—'}</strong>
                    </div>`).join('')}
                </div>
              ` : ''}

              <div class="mon-card-meta">
                <span>${ui.icon('calendar-days')}${effectiveRec ? ui.formatDate(effectiveRec.date) : 'Belum diukur'}</span>
                <span>${ui.icon('map-pin')}${ui.escapeHtml((effectiveRec && effectiveRec.loc) || p.loc)}</span>
                ${extraMeta}
              </div>

              ${p.noteBanner ? `<div class="mon-card-alert ${st.key === 'over' ? 'is-danger' : spec.type === 'info' ? 'is-info' : ''}">${ui.escapeHtml(p.noteBanner)}</div>` : ''}
              ${st.key === 'over' && p.id === 'chem-o2' ? `<div class="mon-card-alert is-danger"><strong>Peringatan Ruang Terbatas:</strong> Konsentrasi O₂ berada di luar rentang aman 19,5–23,5%! Hentikan pekerjaan masuk ruang terbatas dan lakukan ventilasi paksa.</div>` : ''}

              <div class="mon-card-chart">
                <canvas id="monChart-${p.id}" aria-label="Grafik ${ui.escapeHtml(p.name)}"></canvas>
              </div>

              ${p.chartType === 'co2-dual' ? `
                <div style="font-size:11px;font-weight:600;color:var(--slate);margin-top:-4px">Inventarisasi Emisi GRK (ton CO₂)</div>
                <div class="mon-card-chart" style="height:140px">
                  <canvas id="monChart-${p.id}-bar" aria-label="Column Chart Emisi CO2"></canvas>
                </div>
              ` : ''}

              <div class="mon-card-foot">
                <span class="mon-card-ref">${l && l.simulated ? 'Sumber: Data simulasi' : (l && l.lab ? 'Sumber: ' + ui.escapeHtml(l.lab) : 'Belum ada sumber data')}</span>
                <div class="mon-card-btns">
                  <button class="btn btn--ghost btn--sm" type="button" data-mon-config="${p.id}" title="Konfigurasi Standar / NAB">${ui.icon('sliders')}</button>
                  <button class="btn btn--soft btn--sm" type="button" data-mon-add="${p.id}">${ui.icon('plus')} Input</button>
                  <button class="btn btn--primary btn--sm" type="button" data-mon-detail="${p.id}">Detail ${ui.icon('arrow-right')}</button>
                </div>
              </div>
            </article>`;
        }).join('')}
      </div>`;
  }

  /* ---------------- SEGMEN F: LIMBAH B3 ---------------- */
  function renderB3Segment() {
    const records = P.state && P.state.b3Records ? P.state.b3Records() : [];
    const types = P.state && P.state.b3Types ? P.state.b3Types() : DEFAULT_B3_TYPES;

    return `
      <div class="mon-b3-wrap">
        <div class="mon-b3-charts">
          <div class="mon-chart-box">
            <h4>Jumlah Limbah B3 per Jenis</h4>
            <p>Column Chart timbulan limbah B3 berdasarkan jenis limbah (tanpa garis NAB).</p>
            <div class="mon-chart-canvas"><canvas id="b3ByTypeChart"></canvas></div>
          </div>
          <div class="mon-chart-box">
            <h4>Tren Jumlah Limbah B3 per Bulan</h4>
            <p>Line Chart tren akumulasi limbah B3 yang dihasilkan setiap bulan.</p>
            <div class="mon-chart-canvas"><canvas id="b3TrendChart"></canvas></div>
          </div>
        </div>

        <div class="mon-chart-box" style="padding:0;overflow:hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line);flex-wrap:wrap;gap:10px">
            <div>
              <h4 style="margin:0">Catatan & Logbook Pengelolaan Limbah B3 (${records.length})</h4>
              <p style="margin:2px 0 0">${types.length} jenis limbah terkonfigurasi · Pantau jumlah, kode B3, penyimpanan TPS, pengangkutan, & manifest.</p>
            </div>
            <button class="btn btn--primary btn--sm" type="button" data-b3-add>${ui.icon('plus')} Tambah Catatan B3</button>
          </div>
          <div class="table-wrap">
            <table class="table mon-table">
              <thead>
                <tr>
                  <th>Jenis Limbah B3</th>
                  <th>Kode</th>
                  <th class="num">Jumlah</th>
                  <th>Tgl Dihasilkan</th>
                  <th>Lokasi Penyimpanan</th>
                  <th>Status</th>
                  <th>Tgl Pengangkutan</th>
                  <th>Tujuan & Manifest</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${records.length ? records.map(r => {
                  const tone = r.status === 'Diangkut' || r.status === 'Diolah' ? 'green' : 'amber';
                  return `
                    <tr>
                      <td>
                        <span class="cell-strong">${ui.escapeHtml(r.wasteName)}</span>
                        ${r.simulated ? '<span class="cell-sub">Data simulasi</span>' : ''}
                      </td>
                      <td><strong>${ui.escapeHtml(r.code)}</strong></td>
                      <td class="num"><strong>${fmt(r.qty)}</strong> ${ui.escapeHtml(r.unit)}</td>
                      <td>${ui.formatDate(r.generatedDate)}</td>
                      <td>${ui.escapeHtml(r.storageLoc || '-')}</td>
                      <td>${ui.badge(r.status || 'Disimpan di TPS B3', tone)}</td>
                      <td>${r.transportDate ? ui.formatDate(r.transportDate) : '<span class="muted">Belum diangkut</span>'}</td>
                      <td>
                        <span class="cell-strong" style="font-size:12px">${ui.escapeHtml(r.destination || '-')}</span>
                        <span class="cell-sub">${ui.escapeHtml(r.manifest || '-')}</span>
                      </td>
                      <td style="white-space:nowrap">
                        <button class="btn btn--ghost btn--sm" type="button" data-b3-edit="${r.id}" title="Edit">${ui.icon('pencil')}</button>
                        <button class="btn btn--ghost btn--sm" type="button" data-b3-del="${r.id}" title="Hapus">${ui.icon('trash-2')}</button>
                      </td>
                    </tr>`;
                }).join('') : `<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--slate)">Belum ada catatan limbah B3.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- RENDER GRAFIK (CHART.JS) ---------------- */
  function buildParamChart(canvas, p, compact) {
    if (!canvas || !global.Chart) return null;
    const areas = AREA_OPTIONS[p.id] || null;
    const activeArea = areas ? (selectedAreaByParam[p.id] || 'all') : null;
    const spec = effectiveSpec(p);

    const unitLabel = p.id === 'em-co2'
      ? (gensetPeriodView === 'daily' ? 'kg CO₂/hari' : gensetPeriodView === 'yearly' ? 'ton CO₂/tahun' : 'ton CO₂/bulan')
      : (p.unit === '-' ? '' : p.unit);

    const isBar = p.chartType === 'bar-co2';
    let labels = [];
    let datasets = [];

    if (areas && activeArea === 'all') {
      const allHist = historyFor(p);
      labels = Array.from(new Set(allHist.map(h => h.date))).sort();
      datasets = areas.map((areaName, idx) => {
        const areaHist = allHist.filter(h => h.loc === areaName);
        const byDate = {};
        areaHist.forEach(h => { byDate[h.date] = Number(h.value); });
        const color = AREA_COLORS[idx % AREA_COLORS.length];
        return {
          label: areaName,
          data: labels.map(d => (byDate[d] !== undefined ? byDate[d] : null)),
          borderColor: color,
          backgroundColor: color,
          borderWidth: 2,
          pointRadius: compact ? 2.8 : 4,
          fill: false,
          spanGaps: true,
          tension: 0.25
        };
      });
    } else {
      const hist = historyFor(p, activeArea).slice().reverse();
      labels = hist.map(h => h.date);
      const values = hist.map(h => {
        if (p.id === 'em-co2') {
          if (gensetPeriodView === 'daily') return Number(((Number(h.value) * 1000) / 30).toFixed(1));
          if (gensetPeriodView === 'yearly') return Number((Number(h.value) * 12).toFixed(2));
        }
        return Number(h.value);
      });
      datasets = [{
        label: (activeArea && activeArea !== 'all' ? activeArea : p.name) + (unitLabel ? ` (${unitLabel})` : ''),
        data: values,
        borderColor: '#087B50',
        backgroundColor: isBar ? 'rgba(21, 155, 99, 0.78)' : 'rgba(21, 155, 99, 0.12)',
        borderWidth: isBar ? 0 : 2.2,
        borderRadius: isBar ? 6 : 0,
        pointRadius: compact ? 3 : 4.5,
        pointBackgroundColor: '#087B50',
        fill: !isBar,
        tension: 0.25
      }];
    }

    // Tambahkan garis NAB / Baku Mutu (maksimum, minimum, atau rentang atas-bawah)
    if (!isBar && spec.type === 'range' && spec.min != null && spec.max != null && labels.length) {
      datasets.push({
        label: `Batas Atas (${fmt(spec.max)} ${unitLabel})`,
        data: labels.map(() => spec.max),
        borderColor: '#D9534F',
        borderDash: [6, 4],
        borderWidth: 1.6,
        pointRadius: 0,
        fill: false
      });
      datasets.push({
        label: `Batas Bawah (${fmt(spec.min)} ${unitLabel})`,
        data: labels.map(() => spec.min),
        borderColor: '#E39B2D',
        borderDash: [6, 4],
        borderWidth: 1.6,
        pointRadius: 0,
        fill: false
      });
    } else if (!isBar && (spec.type === 'max' || spec.type === 'min') && spec.bml != null && !isNaN(spec.bml) && labels.length) {
      datasets.push({
        label: `${spec.type === 'min' ? 'Standar Min' : 'NAB / BML'} (${fmt(spec.bml)} ${unitLabel})`,
        data: labels.map(() => spec.bml),
        borderColor: '#D9534F',
        borderDash: [6, 4],
        borderWidth: 1.7,
        pointRadius: 0,
        fill: false
      });
    }

    const config = {
      type: isBar ? 'bar' : 'line',
      data: { labels: labels.length ? labels : ['Belum ada data'], datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 550, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 10, font: { family: 'Inter', size: compact ? 10 : 11 }, color: '#475569' }
          },
          tooltip: {
            backgroundColor: '#203B32',
            titleFont: { family: 'Inter', size: 11, weight: '600' },
            bodyFont: { family: 'Inter', size: 11 },
            padding: 9,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 }, color: '#64748B' }
          },
          y: {
            beginAtZero: isBar,
            grid: { color: '#EEF4EF' },
            ticks: { font: { family: 'Inter', size: 10 }, color: '#64748B' },
            title: unitLabel ? { display: !compact, text: unitLabel, font: { family: 'Inter', size: 10, weight: '600' }, color: '#64748B' } : undefined
          }
        }
      }
    };

    if (P.charts && P.charts.ready && P.charts.ready()) {
      return new global.Chart(canvas.getContext('2d'), config);
    }
    return null;
  }

  function buildCo2GrkBar(canvas, p) {
    if (!canvas || !global.Chart) return null;
    const hist = historyFor(p).slice().reverse();
    const labels = hist.map(h => h.date);
    const vals = hist.map(h => Number(h.grkTon || 0));
    return new global.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['Belum ada data'],
        datasets: [{
          label: 'Inventarisasi GRK (ton CO₂)',
          data: vals,
          backgroundColor: 'rgba(59, 130, 196, 0.78)',
          borderRadius: 6,
          barThickness: 26
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10, font: { family: 'Inter', size: 10 } } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 } } },
          y: { beginAtZero: true, grid: { color: '#EEF4EF' }, ticks: { font: { family: 'Inter', size: 10 } } }
        }
      }
    });
  }

  function mountB3Charts(root) {
    if (!global.Chart) return;
    const records = P.state && P.state.b3Records ? P.state.b3Records() : [];
    const byType = {};
    records.forEach(r => {
      const k = r.wasteName || r.code;
      const qtyKg = r.unit === 'ton' ? Number(r.qty || 0) * 1000 : Number(r.qty || 0);
      byType[k] = (byType[k] || 0) + qtyKg;
    });
    const typeCanvas = root.querySelector('#b3ByTypeChart');
    if (typeCanvas) {
      new global.Chart(typeCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: Object.keys(byType),
          datasets: [{
            label: 'Jumlah Limbah (kg / liter)',
            data: Object.values(byType),
            backgroundColor: '#159B63',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'bottom', labels: { font: { family: 'Inter', size: 11 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 } } },
            y: { beginAtZero: true, grid: { color: '#EEF4EF' }, title: { display: true, text: 'kg / liter', font: { size: 10 } } }
          }
        }
      });
    }

    const byMonth = {};
    records.forEach(r => {
      const ym = String(r.generatedDate || '').slice(0, 7) || 'Lainnya';
      const qtyKg = r.unit === 'ton' ? Number(r.qty || 0) * 1000 : Number(r.qty || 0);
      byMonth[ym] = (byMonth[ym] || 0) + qtyKg;
    });
    const sortedMonths = Object.keys(byMonth).sort();
    const trendCanvas = root.querySelector('#b3TrendChart');
    if (trendCanvas) {
      new global.Chart(trendCanvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: sortedMonths,
          datasets: [{
            label: 'Total Limbah B3 per Bulan (kg / liter)',
            data: sortedMonths.map(m => byMonth[m]),
            borderColor: '#087B50',
            backgroundColor: 'rgba(8, 123, 80, 0.12)',
            borderWidth: 2.2,
            fill: true,
            tension: 0.3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'bottom', labels: { font: { family: 'Inter', size: 11 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 } } },
            y: { beginAtZero: true, grid: { color: '#EEF4EF' }, title: { display: true, text: 'kg / liter', font: { size: 10 } } }
          }
        }
      });
    }
  }

  /* ---------------- MODAL DETAIL PARAMETER ---------------- */
  function openDetailModal(paramId) {
    const p = param(paramId);
    if (!p) return;
    const hist = historyFor(p);
    const l = hist[0] || null;
    const st = evaluateStatus(p, l);
    const spec = effectiveSpec(p);

    ui.modal({
      title: p.name,
      subtitle: `${spec.ref} · ${p.loc}`,
      size: 'lg',
      body: `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <span class="mon-pill mon-pill--${st.key}">${ui.escapeHtml(st.label)}</span>
          <div style="display:flex;gap:6px">
            <button class="btn btn--ghost btn--sm" type="button" id="detConfigBtn">${ui.icon('sliders')} Konfigurasi Standar / NAB</button>
            <button class="btn btn--primary btn--sm" type="button" id="detAddBtn">${ui.icon('plus')} Tambah Pengukuran</button>
          </div>
        </div>

        <p style="font-size:13px;color:var(--dark-soft);margin-bottom:12px;line-height:1.55">${ui.escapeHtml(p.desc)}</p>

        <div class="mon-detail-grid">
          <div class="mon-detail-box"><span>Hasil Terakhir</span><strong>${l ? fmt(l.value) + ' ' + ui.escapeHtml(p.unit === '-' ? '' : p.unit) : 'Belum Ada Data'}</strong></div>
          <div class="mon-detail-box"><span>NAB / Baku Mutu</span><strong>${ui.escapeHtml(bmlText(p))}</strong></div>
          <div class="mon-detail-box"><span>Periode / Kondisi</span><strong>${ui.escapeHtml(spec.periodLabel || 'Berkala')}</strong></div>
          <div class="mon-detail-box"><span>Sumber Pencemar / Ukur</span><strong>${ui.escapeHtml(p.source)}</strong></div>
          <div class="mon-detail-box"><span>Lokasi Sampling</span><strong>${ui.escapeHtml((l && l.loc) || p.loc)}</strong></div>
          <div class="mon-detail-box"><span>Dasar Regulasi</span><strong>${ui.escapeHtml(spec.ref)}</strong></div>
        </div>

        ${p.isGenset ? `<div class="mon-card-alert is-info" style="margin-bottom:10px"><strong>Spesifikasi Genset:</strong> Kapasitas ${ui.escapeHtml(spec.gensetCapacity)} · Bahan Bakar ${ui.escapeHtml(spec.gensetFuel)}.</div>` : ''}
        ${st.key === 'over' ? `<div class="mon-card-alert is-danger" style="margin-bottom:10px"><strong>Tindak Lanjut Diperlukan:</strong> Hasil pengukuran terakhir melampaui batas yang berlaku. Lakukan inspeksi sumber, perbaikan teknis, pengujian ulang, dan catat di Tracking Temuan.</div>` : ''}

        <div class="mon-detail-chart">
          <canvas id="monDetailCanvas"></canvas>
        </div>

        <h4 style="font-size:13px;font-weight:700;color:var(--dark);margin:14px 0 8px">Riwayat Hasil Pengukuran (${hist.length})</h4>
        <div class="table-wrap">
          <table class="table mon-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th class="num">Nilai</th>
                <th>Lokasi</th>
                <th>Sumber / Lab</th>
                <th>Status</th>
                <th>Dokumen</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${hist.length ? hist.map(m => {
                const mst = evaluateStatus(p, m);
                return `
                  <tr>
                    <td>${ui.formatDate(m.date)}</td>
                    <td class="num"><strong>${fmt(m.value)}</strong> ${ui.escapeHtml(p.unit === '-' ? '' : p.unit)}</td>
                    <td>${ui.escapeHtml(m.loc || '-')}</td>
                    <td>${ui.escapeHtml(m.lab || '-')}${m.simulated ? '<span class="cell-sub">Data simulasi</span>' : ''}${m.note ? `<span class="cell-sub">${ui.escapeHtml(m.note)}</span>` : ''}</td>
                    <td><span class="mon-pill mon-pill--${mst.key}">${ui.escapeHtml(mst.label)}</span></td>
                    <td>${m.doc ? `<button class="btn btn--ghost btn--sm" type="button" data-ms-doc="${m.id}">${ui.icon('file-text')} ${ui.escapeHtml(m.doc.name)}</button>` : '<span class="muted">—</span>'}</td>
                    <td style="white-space:nowrap">
                      <button class="btn btn--ghost btn--sm" type="button" data-ms-edit="${m.id}" title="Edit">${ui.icon('pencil')}</button>
                      <button class="btn btn--ghost btn--sm" type="button" data-ms-del="${m.id}" title="Hapus">${ui.icon('trash-2')}</button>
                    </td>
                  </tr>`;
              }).join('') : `<tr><td colspan="7" style="text-align:center;padding:18px;color:var(--slate)">Belum ada data pengukuran.</td></tr>`}
            </tbody>
          </table>
        </div>
      `,
      footer: `<button class="btn btn--primary" data-modal-close type="button">Tutup</button>`,
      onMount: overlay => {
        const c = overlay.querySelector('#monDetailCanvas');
        if (detailChartInstance) { try { detailChartInstance.destroy(); } catch (e) {} }
        detailChartInstance = buildParamChart(c, p, false);

        overlay.querySelector('#detAddBtn').addEventListener('click', () => {
          ui.closeModal();
          openMeasurementModal(p.id);
        });
        overlay.querySelector('#detConfigBtn').addEventListener('click', () => {
          ui.closeModal();
          openConfigModal(p.id);
        });
        overlay.querySelectorAll('[data-ms-edit]').forEach(btn => {
          btn.addEventListener('click', () => {
            const rec = hist.find(x => x.id === btn.getAttribute('data-ms-edit'));
            ui.closeModal();
            openMeasurementModal(p.id, rec);
          });
        });
        overlay.querySelectorAll('[data-ms-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-ms-del');
            if (!global.confirm('Hapus data pengukuran ini? Tindakan tidak dapat dibatalkan.')) return;
            P.state.deleteMeasurement(id);
            ui.closeModal();
            ui.toast('Data pengukuran dihapus.');
            openDetailModal(p.id);
          });
        });
        overlay.querySelectorAll('[data-ms-doc]').forEach(btn => {
          btn.addEventListener('click', () => {
            const rec = hist.find(x => x.id === btn.getAttribute('data-ms-doc'));
            if (!rec || !rec.doc) return;
            if (rec.doc.dataUrl) {
              const a = document.createElement('a');
              a.href = rec.doc.dataUrl;
              a.download = rec.doc.name;
              a.click();
            } else {
              ui.toast(rec.doc.oversized
                ? 'Hanya metadata tersimpan — berkas melebihi 1,5 MB dan tidak dapat diunduh.'
                : 'Dokumen terdaftar: ' + rec.doc.name, rec.doc.oversized ? 'error' : undefined);
            }
          });
        });
      }
    });
  }

  /* ---------------- MODAL INPUT / EDIT PENGUKURAN ---------------- */
  function openMeasurementModal(preselectId, existingRec) {
    const first = param(preselectId) || PARAMS.find(x => x.seg === activeSeg) || PARAMS[0];
    const isEdit = !!existingRec;

    ui.modal({
      title: isEdit ? 'Edit Data Pengukuran' : 'Tambah Data Pengukuran Lingkungan',
      subtitle: 'Catat hasil pengukuran aktual, lokasi sampling, sumber lab, dan dokumen hasil uji.',
      size: 'lg',
      body: `
        <form class="modal-form" style="display:flex;flex-direction:column;gap:12px" onsubmit="return false">
          <label class="field"><span>Parameter *</span>
            <select class="input" id="mParam" style="width:100%" ${isEdit ? 'disabled' : ''}>
              ${SEGMENTS.filter(s => s.id !== 'b3').map(seg => `<optgroup label="${ui.escapeHtml(seg.label)}">
                ${PARAMS.filter(p => p.seg === seg.id).map(p => `<option value="${p.id}"${p.id === first.id ? ' selected' : ''}>${ui.escapeHtml(p.name)} (${ui.escapeHtml(p.unit)})</option>`).join('')}
              </optgroup>`).join('')}
            </select>
          </label>
          <p class="tiny muted" id="mBmlInfo"></p>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="field"><span>Nilai Hasil Pengukuran *</span>
              <input class="input" id="mValue" type="number" step="any" value="${isEdit ? existingRec.value : ''}" style="width:100%">
            </label>
            <label class="field"><span>Tanggal Pengukuran *</span>
              <input class="input" id="mDate" type="date" value="${isEdit ? existingRec.date : (data.TODAY || new Date().toISOString().slice(0, 10))}" style="width:100%">
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="field"><span>Lokasi / Area / Ruangan *</span>
              <input class="input" id="mLoc" list="mAreaList" type="text" value="${isEdit ? ui.escapeHtml(existingRec.loc || '') : ''}" style="width:100%">
              <datalist id="mAreaList"></datalist>
            </label>
            <label class="field"><span>Laboratorium / Sumber Data</span>
              <input class="input" id="mLab" type="text" value="${isEdit ? ui.escapeHtml(existingRec.lab || '') : ''}" placeholder="Contoh: Lab Terakreditasi KAN" style="width:100%">
            </label>
          </div>

          <label class="field"><span>Unggah Dokumen Hasil Uji Lab (PDF / Gambar)</span>
            <input class="input" id="mDoc" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" style="width:100%">
          </label>

          <label class="field"><span>Catatan / Tindak Lanjut</span>
            <textarea class="input" id="mNote" rows="2" style="width:100%">${isEdit ? ui.escapeHtml(existingRec.note || '') : ''}</textarea>
          </label>
        </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close type="button">Batal</button>
               <button class="btn btn--primary" type="button" id="mSaveBtn">${ui.icon('check')} Simpan Data</button>`,
      onMount: overlay => {
        const sel = overlay.querySelector('#mParam');
        const sync = () => {
          const p = param(sel.value);
          const spec = effectiveSpec(p);
          overlay.querySelector('#mBmlInfo').textContent = `Standar aktif: ${bmlText(p)} · Acuan: ${spec.ref}`;
          const areas = AREA_OPTIONS[p.id];
          const dl = overlay.querySelector('#mAreaList');
          if (dl) {
            dl.innerHTML = (areas || []).map(a => `<option value="${ui.escapeHtml(a)}"></option>`).join('');
          }
          if (!isEdit) {
            const picked = selectedAreaByParam[p.id];
            overlay.querySelector('#mLoc').value = (areas && picked && picked !== 'all') ? picked : (areas ? areas[0] : p.loc);
          }
        };
        sel.addEventListener('change', sync);
        sync();

        overlay.querySelector('#mSaveBtn').addEventListener('click', () => {
          const p = param(sel.value);
          const raw = overlay.querySelector('#mValue').value;
          const date = overlay.querySelector('#mDate').value;
          const loc = overlay.querySelector('#mLoc').value.trim() || p.loc;
          const lab = overlay.querySelector('#mLab').value.trim() || 'Input Manual Pengguna';
          const note = overlay.querySelector('#mNote').value.trim();
          const file = overlay.querySelector('#mDoc').files[0];

          if (raw === '' || isNaN(Number(raw)) || !date) {
            ui.toast('Mohon isi nilai hasil pengukuran dan tanggal pengukuran.', 'error');
            return;
          }

          const commit = docObj => {
            const payload = {
              paramId: p.id,
              paramName: p.name,
              value: Number(raw),
              date,
              loc,
              lab,
              note,
              simulated: false
            };
            if (docObj && docObj.oversized) {
              ui.toast('Berkas "' + docObj.name + '" melebihi 1,5 MB — hanya metadata yang tersimpan dan berkas tidak dapat diunduh.', 'error');
            }
            if (docObj) payload.doc = docObj;
            if (isEdit) {
              P.state.updateMeasurement(existingRec.id, payload);
              ui.toast('Data pengukuran diperbarui.');
            } else {
              P.state.addMeasurement(payload);
              ui.toast('Data pengukuran tersimpan.');
            }
            ui.closeModal();
          };

          if (file) readFileAsDataUrl(file, commit);
          else commit(isEdit ? existingRec.doc : null);
        });
      }
    });
  }

  /* ---------------- MODAL KONFIGURASI NAB / BML / PERTEK ---------------- */
  function openConfigModal(paramId) {
    const p = param(paramId);
    if (!p) return;
    const spec = effectiveSpec(p);
    const presets = PRESETS[p.id];

    ui.modal({
      title: 'Konfigurasi Standar & Acuan Regulasi',
      subtitle: p.name,
      size: 'md',
      body: `
        <form class="modal-form" style="display:flex;flex-direction:column;gap:12px" onsubmit="return false">
          ${presets ? `
            <label class="field"><span>Pilih Kondisi / Periode Rata-rata Sesuai Regulasi</span>
              <select class="input" id="cfgPreset" style="width:100%">
                ${presets.map(pr => `<option value="${pr.key}"${pr.key === spec.presetKey ? ' selected' : ''}>${ui.escapeHtml(pr.label)}</option>`).join('')}
              </select>
            </label>
          ` : ''}

          ${p.isGenset ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <label class="field"><span>Kapasitas Genset (kVA / kW)</span>
                <input class="input" id="cfgCap" type="text" value="${ui.escapeHtml(spec.gensetCapacity)}" style="width:100%">
              </label>
              <label class="field"><span>Jenis Bahan Bakar</span>
                <input class="input" id="cfgFuel" type="text" value="${ui.escapeHtml(spec.gensetFuel)}" style="width:100%">
              </label>
            </div>
          ` : ''}

          ${p.id === 'chem-voc' ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <label class="field"><span>Jenis Senyawa VOC</span>
                <input class="input" id="cfgCompound" type="text" value="${ui.escapeHtml(spec.compound)}" style="width:100%">
              </label>
              <label class="field"><span>Metode Pengukuran</span>
                <input class="input" id="cfgMethod" type="text" value="${ui.escapeHtml(spec.method)}" style="width:100%">
              </label>
            </div>
          ` : ''}

          ${p.id === 'phy-uv' ? `
            <label class="field"><span>Panjang Gelombang (nm)</span>
              <input class="input" id="cfgUv" type="text" value="${ui.escapeHtml(spec.uvWavelength)}" style="width:100%">
            </label>
          ` : ''}

          ${spec.type !== 'info' && spec.type !== 'range' ? `
            <label class="field"><span>Nilai NAB / Baku Mutu Persetujuan Teknis (${ui.escapeHtml(p.unit)})</span>
              <input class="input" id="cfgBml" type="number" step="any" value="${spec.bml !== null && spec.bml !== undefined ? spec.bml : ''}" placeholder="Masukkan nilai resmi dari regulasi / Pertek" style="width:100%">
            </label>
          ` : ''}

          <label class="field"><span>Referensi Regulasi / Nomor Persetujuan Teknis</span>
            <input class="input" id="cfgRef" type="text" value="${ui.escapeHtml(spec.ref)}" style="width:100%">
          </label>
        </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close type="button">Batal</button>
               <button class="btn btn--primary" type="button" id="cfgSaveBtn">${ui.icon('check')} Simpan Konfigurasi</button>`,
      onMount: overlay => {
        const presetSel = overlay.querySelector('#cfgPreset');
        const bmlInput = overlay.querySelector('#cfgBml');
        if (presetSel && bmlInput && presets) {
          presetSel.addEventListener('change', () => {
            const chosen = presets.find(x => x.key === presetSel.value);
            if (chosen) bmlInput.value = chosen.bml;
          });
        }
        overlay.querySelector('#cfgSaveBtn').addEventListener('click', () => {
          const patch = {
            customRef: overlay.querySelector('#cfgRef').value.trim() || p.ref
          };
          if (presetSel) patch.presetKey = presetSel.value;
          if (bmlInput) {
            const val = bmlInput.value.trim();
            patch.customBml = val === '' ? null : Number(val);
          }
          if (p.isGenset) {
            patch.gensetCapacity = overlay.querySelector('#cfgCap').value.trim();
            patch.gensetFuel = overlay.querySelector('#cfgFuel').value.trim();
          }
          if (p.id === 'chem-voc') {
            patch.compound = overlay.querySelector('#cfgCompound').value.trim();
            patch.method = overlay.querySelector('#cfgMethod').value.trim();
          }
          if (p.id === 'phy-uv') {
            patch.uvWavelength = overlay.querySelector('#cfgUv').value.trim();
          }
          P.state.setParamConfig(p.id, patch);
          ui.closeModal();
          ui.toast('Konfigurasi standar parameter diperbarui.');
        });
      }
    });
  }

  /* ---------------- MODAL LIMBAH B3 (ADD / EDIT / CONFIG TYPES) ---------------- */
  function openB3Modal(existing) {
    const types = P.state && P.state.b3Types ? P.state.b3Types() : DEFAULT_B3_TYPES;
    const isEdit = !!existing;
    const first = isEdit ? (types.find(t => t.id === existing.typeId) || types[0]) : types[0];

    ui.modal({
      title: isEdit ? 'Edit Catatan Limbah B3' : 'Catat Pengelolaan Limbah B3',
      subtitle: 'Rekam timbulan, kode B3, penyimpanan TPS, pengangkutan, dan manifest.',
      size: 'lg',
      body: `
        <form class="modal-form" style="display:flex;flex-direction:column;gap:12px" onsubmit="return false">
          <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:12px">
            <label class="field"><span>Jenis Limbah B3 *</span>
              <select class="input" id="b3Type" style="width:100%">
                ${types.map(t => `<option value="${t.id}"${first && t.id === first.id ? ' selected' : ''}>${ui.escapeHtml(t.name)} (${ui.escapeHtml(t.code)})</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Kode Limbah B3 *</span>
              <input class="input" id="b3Code" type="text" value="${isEdit ? ui.escapeHtml(existing.code) : ui.escapeHtml(first ? first.code : '')}" style="width:100%">
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
            <label class="field"><span>Jumlah *</span>
              <input class="input" id="b3Qty" type="number" step="any" value="${isEdit ? existing.qty : ''}" style="width:100%">
            </label>
            <label class="field"><span>Satuan *</span>
              <select class="input" id="b3Unit" style="width:100%">
                <option value="kg"${(isEdit ? existing.unit : (first && first.defaultUnit)) === 'kg' ? ' selected' : ''}>kg</option>
                <option value="ton"${(isEdit ? existing.unit : (first && first.defaultUnit)) === 'ton' ? ' selected' : ''}>ton</option>
                <option value="liter"${(isEdit ? existing.unit : (first && first.defaultUnit)) === 'liter' ? ' selected' : ''}>liter</option>
              </select>
            </label>
            <label class="field"><span>Tanggal Dihasilkan *</span>
              <input class="input" id="b3GenDate" type="date" value="${isEdit ? existing.generatedDate : (data.TODAY || new Date().toISOString().slice(0, 10))}" style="width:100%">
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="field"><span>Lokasi Penyimpanan (TPS B3) *</span>
              <input class="input" id="b3Loc" type="text" value="${isEdit ? ui.escapeHtml(existing.storageLoc || '') : 'TPS Limbah B3'}" style="width:100%">
            </label>
            <label class="field"><span>Status Penyimpanan</span>
              <select class="input" id="b3Status" style="width:100%">
                <option value="Disimpan di TPS B3"${isEdit && existing.status === 'Disimpan di TPS B3' ? ' selected' : ''}>Disimpan di TPS B3</option>
                <option value="Diangkut"${isEdit && existing.status === 'Diangkut' ? ' selected' : ''}>Diangkut</option>
                <option value="Diolah"${isEdit && existing.status === 'Diolah' ? ' selected' : ''}>Diolah / Dimanfaatkan</option>
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="field"><span>Tanggal Pengangkutan</span>
              <input class="input" id="b3TransDate" type="date" value="${isEdit ? (existing.transportDate || '') : ''}" style="width:100%">
            </label>
            <label class="field"><span>Tujuan Pengolahan / Pemanfaatan</span>
              <input class="input" id="b3Dest" type="text" value="${isEdit ? ui.escapeHtml(existing.destination || '') : ''}" placeholder="Nama pengolah / pemanfaat berizin" style="width:100%">
            </label>
          </div>
          <label class="field"><span>Nomor Manifest / Bukti Pengelolaan (Festronik)</span>
            <input class="input" id="b3Manifest" type="text" value="${isEdit ? ui.escapeHtml(existing.manifest || '') : ''}" placeholder="Contoh: FESTRONIK-2026-0620" style="width:100%">
          </label>
        </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close type="button">Batal</button>
               <button class="btn btn--primary" type="button" id="b3SaveBtn">${ui.icon('check')} Simpan</button>`,
      onMount: overlay => {
        const typeSel = overlay.querySelector('#b3Type');
        typeSel.addEventListener('change', () => {
          const t = types.find(x => x.id === typeSel.value);
          if (t) {
            overlay.querySelector('#b3Code').value = t.code;
            overlay.querySelector('#b3Unit').value = t.defaultUnit || 'kg';
          }
        });
        overlay.querySelector('#b3SaveBtn').addEventListener('click', () => {
          const t = types.find(x => x.id === typeSel.value);
          const qty = overlay.querySelector('#b3Qty').value;
          const genDate = overlay.querySelector('#b3GenDate').value;
          if (!qty || isNaN(Number(qty)) || !genDate) {
            ui.toast('Isi jumlah limbah dan tanggal dihasilkan.', 'error');
            return;
          }
          const payload = {
            typeId: typeSel.value,
            wasteName: t ? t.name : 'Limbah B3',
            code: overlay.querySelector('#b3Code').value.trim(),
            qty: Number(qty),
            unit: overlay.querySelector('#b3Unit').value,
            generatedDate: genDate,
            storageLoc: overlay.querySelector('#b3Loc').value.trim(),
            status: overlay.querySelector('#b3Status').value,
            transportDate: overlay.querySelector('#b3TransDate').value,
            destination: overlay.querySelector('#b3Dest').value.trim(),
            manifest: overlay.querySelector('#b3Manifest').value.trim(),
            simulated: false
          };
          if (isEdit) {
            P.state.updateB3Record(existing.id, payload);
            ui.toast('Catatan Limbah B3 diperbarui.');
          } else {
            P.state.addB3Record(payload);
            ui.toast('Catatan Limbah B3 tersimpan.');
          }
          ui.closeModal();
        });
      }
    });
  }

  function openB3TypesModal() {
    const types = P.state && P.state.b3Types ? P.state.b3Types() : DEFAULT_B3_TYPES;
    ui.modal({
      title: 'Konfigurasi Jenis & Kode Limbah B3',
      subtitle: 'Tambahkan atau sesuaikan jenis limbah dan kode B3 sesuai identifikasi fasilitas.',
      size: 'md',
      body: `
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
          ${types.map(t => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--bg);border-radius:8px;font-size:12.5px">
              <strong>${ui.escapeHtml(t.name)}</strong>
              <span class="badge badge--gray">${ui.escapeHtml(t.code)} · ${ui.escapeHtml(t.defaultUnit)}</span>
            </div>`).join('')}
        </div>
        <div style="border-top:1px solid var(--line);padding-top:12px;display:grid;grid-template-columns:1.5fr 1fr 0.8fr;gap:8px">
          <input class="input" id="newB3Name" type="text" placeholder="Nama jenis limbah baru">
          <input class="input" id="newB3Code" type="text" placeholder="Kode B3 (mis. B107d)">
          <select class="input" id="newB3Unit"><option value="kg">kg</option><option value="liter">liter</option><option value="ton">ton</option></select>
        </div>`,
      footer: `<button class="btn btn--ghost" data-modal-close type="button">Tutup</button>
               <button class="btn btn--primary" type="button" id="addB3TypeBtn">${ui.icon('plus')} Tambah Jenis</button>`,
      onMount: overlay => {
        overlay.querySelector('#addB3TypeBtn').addEventListener('click', () => {
          const name = overlay.querySelector('#newB3Name').value.trim();
          const code = overlay.querySelector('#newB3Code').value.trim();
          const defaultUnit = overlay.querySelector('#newB3Unit').value;
          if (!name || !code) { ui.toast('Isi nama dan kode limbah B3.', 'error'); return; }
          P.state.saveB3Type({ name, code, defaultUnit });
          ui.closeModal();
          ui.toast('Jenis limbah B3 ditambahkan.');
        });
      }
    });
  }

  /* ---------------- MOUNT ---------------- */
  function mount(root) {
    // Render grafik di setiap kartu parameter
    if (activeSeg === 'b3') {
      mountB3Charts(root);
    } else {
      let list = PARAMS.filter(p => p.seg === activeSeg);
      if (statusFilter !== 'all') list = list.filter(p => evaluateStatus(p).key === statusFilter);
      list.forEach(p => {
        const c = root.querySelector('#monChart-' + p.id);
        if (c) buildParamChart(c, p, true);
        if (p.chartType === 'co2-dual') {
          const cb = root.querySelector('#monChart-' + p.id + '-bar');
          if (cb) buildCo2GrkBar(cb, p);
        }
      });
    }

    // Tabs & Filter
    root.querySelectorAll('[data-area-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-area-pick').split('|');
        selectedAreaByParam[parts[0]] = parts[1];
        P.nav.renderView();
      });
    });
    root.querySelectorAll('[data-mon-seg]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSeg = btn.getAttribute('data-mon-seg');
        P.nav.renderView();
      });
    });
    const segSel = root.querySelector('#monSegSelect');
    if (segSel) {
      segSel.addEventListener('change', () => {
        activeSeg = segSel.value;
        P.nav.renderView();
      });
    }
    const stSel = root.querySelector('#monStatusSelect');
    if (stSel) {
      stSel.addEventListener('change', () => {
        statusFilter = stSel.value;
        P.nav.renderView();
      });
    }
    root.querySelectorAll('[data-co2-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        gensetPeriodView = btn.getAttribute('data-co2-view');
        P.nav.renderView();
      });
    });

    // Actions
    root.querySelectorAll('[data-mon-add]').forEach(btn => {
      btn.addEventListener('click', () => openMeasurementModal(btn.getAttribute('data-mon-add')));
    });
    root.querySelectorAll('[data-mon-detail]').forEach(btn => {
      btn.addEventListener('click', () => openDetailModal(btn.getAttribute('data-mon-detail')));
    });
    root.querySelectorAll('[data-mon-config]').forEach(btn => {
      btn.addEventListener('click', () => openConfigModal(btn.getAttribute('data-mon-config')));
    });
    root.querySelectorAll('[data-b3-add]').forEach(btn => {
      btn.addEventListener('click', () => openB3Modal());
    });
    root.querySelectorAll('[data-b3-types]').forEach(btn => {
      btn.addEventListener('click', () => openB3TypesModal());
    });
    root.querySelectorAll('[data-b3-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = P.state.b3Records();
        const rec = list.find(x => x.id === btn.getAttribute('data-b3-edit'));
        if (rec) openB3Modal(rec);
      });
    });
    root.querySelectorAll('[data-b3-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!global.confirm('Hapus catatan Limbah B3 ini?')) return;
        P.state.deleteB3Record(btn.getAttribute('data-b3-del'));
        ui.toast('Catatan Limbah B3 dihapus.');
      });
    });
  }

  /* Ekspor kompatibel dengan Dashboard Overview & Predictive AI */
  P.monitoringCalc = {
    categories: SEGMENTS,
    params: PARAMS,
    summary,
    categorySummary,
    latest: p => latest(p) || { value: 0, date: '' },
    status: (p, v) => evaluateStatus(p, v !== undefined ? { value: v, date: (data && data.TODAY) || '' } : undefined)
  };
  P.views = P.views || {};
  P.views.monitoring = { render, mount };
})(window);
