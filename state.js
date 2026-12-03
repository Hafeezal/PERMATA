/* PERMATA - state aplikasi & penyimpanan lokal */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const KEY = 'permata.state.v2';      // dokumen state saat ini (via repository 'state')
  const LEGACY_KEY = 'permata.state.v1'; // sumber migrasi one-way, tidak pernah ditulis lagi

  function defaultState() {
    return {
      period: '2025/2026',
      facility: 'tbbm-a',
      notifRead: [],
      indicatorStatus: {},
      evidenceStatus: {},
      evidenceDeleted: [],
      uploads: [],
      log: [],
      findings: seedFindings(),
      implementations: [],
      measurements: [],
      paramConfigs: {},
      b3Records: null,
      b3Types: null,
      evidenceRecords: null,
      settings: {
        auditDateProper: '2026-11-20',
        auditDatePerca: '2026-11-25'
      }
    };
  }

  /* State kosong total untuk mode demo "input dari nol": semua record
   * user dikosongkan, lazy-seed dinonaktifkan via flag demoCleared yang
   * ikut ter-persist — refresh tidak membangkitkan seed kembali. */
  function emptyState() {
    const s = defaultState();
    s.findings = [];
    s.implementations = [];
    s.measurements = [];
    s.paramConfigs = {};
    s.b3Records = [];
    s.b3Types = [];
    s.evidenceRecords = [];
    s.uploads = [];
    s.indicatorStatus = {};
    s.evidenceStatus = {};
    s.evidenceDeleted = [];
    s.log = [];
    s.demoCleared = true;
    return s;
  }

  function seedFindings() {
    return [
      {
        id: 'fnd-seed-1',
        title: 'Penyimpanan limbah B3 tidak tertutup di gudang sementara',
        aspect: 'penerapan',
        location: 'Gudang limbah sementara, area timur',
        description: 'Drum limbah B3 (sludge IPAL) tertumpuk di area terbuka tanpa atap penutup. Berpotensi terjadi rembesan ke tanah saat hujan dan tidak sesuai ketentuan PP 101/2014 tentang pengelolaan limbah B3.',
        date: '2026-06-18',
        photo: { name: 'limbah-b3-gudang.jpg', size: 2145000, type: 'image/jpeg' },
        status: 'in_process',
        reporter: 'Rizky Anggara',
        pic: 'Dimas Prakoso',
        due: '2026-07-05',
        blocksCompliance: true,
        followups: [
          { note: 'Menyusun jadwal pemindahan drum ke gudang tertutup dan pengadaan atap darurat.', at: '24 Jun 2026, 09.15', by: 'Rizky Anggara' }
        ]
      },
      {
        id: 'fnd-seed-2',
        title: 'Saluran pembuangan air hujan tersumbat di dekat area loading',
        aspect: 'kinerja',
        location: 'Area loading/unloading BBM, titik drainase D-4',
        description: 'Drainase tersumbat sedimen dan oli tumpah, berisiko meluap ke area jalan dan mengarah ke badan air. Perlu pembersihan berkala dan pemasangan oil boom sementara.',
        date: '2026-06-21',
        photo: { name: 'drainase-d4.jpg', size: 1832000, type: 'image/jpeg' },
        status: 'open',
        reporter: 'Siti Rahmawati',
        pic: 'Sari Wulandari',
        due: '2026-06-30',
        blocksCompliance: true,
        followups: []
      },
      {
        id: 'fnd-seed-3',
        title: 'Lampu penerangan emergency tangki T-102 mati',
        aspect: 'lainnya',
        location: 'Tangki T-102, area farm tangki',
        description: 'Lampu emergency di tangga akses tangki T-102 tidak menyala saat uji fungsi. Sudah diganti fitting dan diverifikasi menyala kembali pada 23 Jun 2026.',
        date: '2026-06-19',
        photo: { name: 'lampu-emergency-t102.jpg', size: 1568000, type: 'image/jpeg' },
        status: 'closed',
        reporter: 'Rizky Anggara',
        pic: 'Andi Kurniawan',
        due: '2026-06-23',
        blocksCompliance: false,
        followups: [
          { note: 'Penggantian fitting lampu emergency dan uji fungsi ulang.', at: '23 Jun 2026, 10.40', by: 'Rizky Anggara' },
          { note: 'Tindak lanjut selesai dan tervalidasi', at: '24 Jun 2026, 08.05', by: 'Rizky Anggara' }
        ]
      }
    ];
  }

  let state = load();
  const listeners = [];

  function load() {
    try {
      let parsed = null;
      let migrated = false;
      // 1) repository 'state' (adapter local -> localStorage 'permata.repo.state')
      if (P.repository && P.repository.get) parsed = P.repository.get('state');
      // 2) fallback key v2 langsung (bila repository belum siap)
      if (!parsed && global.localStorage) {
        const raw2 = global.localStorage.getItem(KEY);
        if (raw2) parsed = JSON.parse(raw2);
      }
      // 3) migrasi one-way dari v1 — v1 tidak pernah ditulis ulang
      if (!parsed && global.localStorage) {
        const raw1 = global.localStorage.getItem(LEGACY_KEY);
        if (raw1) { parsed = JSON.parse(raw1); migrated = true; }
      }
      if (!parsed) return defaultState();
      const merged = Object.assign(defaultState(), parsed);
      const dft = defaultState();
      merged.settings = Object.assign({}, dft.settings, parsed.settings || {});
      const validFacilities = ['all', 'tbbm-a', 'tbbm-b', 'tbbm-c', 'tbbm-d'];
      if (validFacilities.indexOf(merged.facility) < 0) merged.facility = 'tbbm-a';
      if (migrated) writeDoc(merged); // segarkan ke store v2; v1 dibiarkan utuh
      return merged;
    } catch (err) {
      return defaultState();
    }
  }

  function writeDoc(doc) {
    try {
      if (P.repository && P.repository.set) {
        if (P.repository.set('state', doc)) return;
      }
      global.localStorage.setItem(KEY, JSON.stringify(doc));
    } catch (err) {
      /* penyimpanan tidak tersedia (mode privat) - state tetap berjalan di memori */
    }
  }

  function persist() {
    writeDoc(state);
  }

  /* Dipanggil modul yang memutasi objek dari get() secara langsung
   * (mis. seed evidence/monitoring) agar perubahan ikut tersimpan. */
  function commit() {
    persist();
  }

  function emit(reason) {
    persist();
    listeners.slice().forEach(fn => {
      try { fn(reason, state); } catch (err) { /* listener gagal tidak menghentikan aplikasi */ }
    });
  }

  function get() {
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function scopeKey(scope) {
    return scope.period + '|' + scope.facility;
  }

  function scope() {
    return { period: state.period, facility: state.facility };
  }

  function setPeriod(period) {
    if (state.period === period) return;
    state.period = period;
    emit('period');
  }

  function setFacility(facility) {
    if (state.facility === facility) return;
    state.facility = facility;
    emit('facility');
  }

  function setFilter(next) {
    let changed = false;
    if (next.period && next.period !== state.period) { state.period = next.period; changed = true; }
    if (next.facility && next.facility !== state.facility) { state.facility = next.facility; changed = true; }
    if (changed) emit('filter');
  }

  function indicatorKey(id) {
    const s = scope();
    return s.period + '|' + s.facility + '|' + id;
  }

  function indicatorOverride(id) {
    return state.indicatorStatus[indicatorKey(id)] || null;
  }

  function setIndicatorStatus(id, status, title) {
    state.indicatorStatus[indicatorKey(id)] = status;
    addLog('memperbarui indikator', title || id);
    emit('indicator');
  }

  function clearIndicatorOverride(id) {
    delete state.indicatorStatus[indicatorKey(id)];
    emit('indicator');
  }

  function setEvidenceStatus(id, status, name) {
    state.evidenceStatus[id] = status;
    const verb = status === 'verified' ? 'menyetujui evidence' : status === 'need_update' ? 'meminta revisi' : 'memperbarui evidence';
    addLog(verb, name || id);
    emit('evidence');
  }

  function deleteEvidence(id, name) {
    if (state.evidenceDeleted.indexOf(id) === -1) state.evidenceDeleted.push(id);
    addLog('menghapus evidence', name || id);
    emit('evidence');
  }

  function addUpload(item) {
    state.uploads.unshift(item);
    addLog('mengunggah', item.name);
    emit('upload');
  }

  function notifReadIds() {
    return state.notifRead || [];
  }

  function markNotifRead(id) {
    if (state.notifRead.indexOf(id) === -1) {
      state.notifRead.push(id);
      emit('notif');
    }
  }

  function markAllNotifRead() {
    const ids = P.data.notifications.map(n => n.id);
    ids.forEach(id => {
      if (state.notifRead.indexOf(id) === -1) state.notifRead.push(id);
    });
    emit('notif');
  }

  function unreadCount() {
    return P.data.notifications.filter(n => n.unread && state.notifRead.indexOf(n.id) === -1).length;
  }

  function addLog(action, detail) {
    state.log.unshift({
      user: P.data.profile.name,
      action: action,
      detail: detail,
      at: '24 Jun 2026, ' + nowClock()
    });
    if (state.log.length > 40) state.log.length = 40;
  }

  function nowClock() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return h + '.' + m;
  }

  function logEntries() {
    return state.log.length ? state.log : P.data.activityLogSeed();
  }

  /* ---------------- Findings (temuan lapangan) ---------------- */
  function addFinding(item) {
    const finding = Object.assign({
      id: 'fnd-' + Date.now().toString(36) + Math.floor(Math.random() * 999),
      status: 'open',
      followups: [],
      reporter: P.data.profile.name
    }, item);
    state.findings.unshift(finding);
    addLog('melaporkan temuan', item.title);
    emit('finding');
    return finding;
  }

  function setFindingStatus(id, status, note) {
    const f = state.findings.find(x => x.id === id);
    if (!f) return false;
    const next = P.findings
      ? P.findings.transition(f, status, { by: P.data.profile.name, note: note || '', at: '24 Jun 2026, ' + nowClock() })
      : null;
    if (!next) return false;
    f.status = next.status;
    f.followups = next.followups;
    addLog(status === 'closed' ? 'menutup temuan' : 'memperbarui tindak lanjut temuan', f.title);
    emit('finding');
    return true;
  }

  function findings() {
    return state.findings;
  }

  /* ---------------- Input penerapan ---------------- */
  function addImplementation(item) {
    const impl = Object.assign({ id: 'imp-' + Date.now().toString(36) }, item);
    state.implementations.unshift(impl);
    addLog('menginput penerapan', item.criterionCode + ' · ' + item.title);
    emit('implementation');
    return impl;
  }

  function implementationsFor(criterionId) {
    const key = scopeKey(scope());
    return state.implementations.filter(i => i.criterionId === criterionId && i.scopeKey === key);
  }

  /* ---------------- Pemantauan lingkungan ---------------- */
  function addMeasurement(item) {
    if (!Array.isArray(state.measurements)) state.measurements = [];
    const m = Object.assign({
      id: 'ms-' + Date.now().toString(36) + Math.floor(Math.random() * 999),
      by: P.data.profile.name,
      createdAt: new Date().toISOString()
    }, item);
    state.measurements.unshift(m);
    addLog('memperbarui data pemantauan', item.paramName || item.paramId);
    emit('measurement');
    return m;
  }

  function updateMeasurement(id, patch) {
    if (!Array.isArray(state.measurements)) return null;
    const idx = state.measurements.findIndex(x => x.id === id);
    if (idx < 0) return null;
    state.measurements[idx] = Object.assign({}, state.measurements[idx], patch, { updatedAt: new Date().toISOString() });
    addLog('mengubah data pemantauan', state.measurements[idx].paramName || state.measurements[idx].paramId);
    emit('measurement');
    return state.measurements[idx];
  }

  function deleteMeasurement(id) {
    if (!Array.isArray(state.measurements)) return false;
    const idx = state.measurements.findIndex(x => x.id === id);
    if (idx < 0) return false;
    const removed = state.measurements.splice(idx, 1)[0];
    addLog('menghapus data pemantauan', removed.paramName || removed.paramId);
    emit('measurement');
    return true;
  }

  function measurements() {
    return Array.isArray(state.measurements) ? state.measurements : [];
  }

  function ensureMeasurementsSeed(seedList) {
    if (state.demoCleared) return;
    if (!Array.isArray(state.measurements) || state.measurements.length === 0) {
      state.measurements = seedList.map(x => Object.assign({}, x));
      persist();
    }
  }

  function getParamConfig(paramId) {
    if (!state.paramConfigs || typeof state.paramConfigs !== 'object') state.paramConfigs = {};
    return state.paramConfigs[paramId] || {};
  }

  function setParamConfig(paramId, cfg) {
    if (!state.paramConfigs || typeof state.paramConfigs !== 'object') state.paramConfigs = {};
    state.paramConfigs[paramId] = Object.assign({}, state.paramConfigs[paramId] || {}, cfg);
    addLog('memperbarui konfigurasi standar', paramId);
    emit('measurement');
    return state.paramConfigs[paramId];
  }

  /* ---------------- Pengelolaan Limbah B3 ---------------- */
  function ensureB3Seed(defaultTypes, defaultRecords) {
    if (state.demoCleared) return;
    if (!Array.isArray(state.b3Types)) {
      state.b3Types = defaultTypes.map(x => Object.assign({}, x));
      persist();
    }
    if (!Array.isArray(state.b3Records)) {
      state.b3Records = defaultRecords.map(x => Object.assign({}, x));
      persist();
    }
  }

  function b3Types() {
    return Array.isArray(state.b3Types) ? state.b3Types : [];
  }

  function saveB3Type(item) {
    if (!Array.isArray(state.b3Types)) state.b3Types = [];
    const idx = item.id ? state.b3Types.findIndex(x => x.id === item.id) : -1;
    if (idx >= 0) {
      state.b3Types[idx] = Object.assign({}, state.b3Types[idx], item);
    } else {
      state.b3Types.push(Object.assign({ id: 'b3t-' + Date.now().toString(36) }, item));
    }
    addLog('memperbarui konfigurasi jenis limbah B3', item.name || item.code);
    emit('b3');
  }

  function b3Records() {
    return Array.isArray(state.b3Records) ? state.b3Records : [];
  }

  function addB3Record(rec) {
    if (!Array.isArray(state.b3Records)) state.b3Records = [];
    const item = Object.assign({
      id: 'b3-' + Date.now().toString(36) + Math.floor(Math.random() * 999),
      createdAt: new Date().toISOString()
    }, rec);
    state.b3Records.unshift(item);
    addLog('mencatat limbah B3', item.wasteName || item.code);
    emit('b3');
    return item;
  }

  function updateB3Record(id, patch) {
    if (!Array.isArray(state.b3Records)) return null;
    const idx = state.b3Records.findIndex(x => x.id === id);
    if (idx < 0) return null;
    state.b3Records[idx] = Object.assign({}, state.b3Records[idx], patch, { updatedAt: new Date().toISOString() });
    addLog('memperbarui catatan limbah B3', state.b3Records[idx].wasteName || id);
    emit('b3');
    return state.b3Records[idx];
  }

  function deleteB3Record(id) {
    if (!Array.isArray(state.b3Records)) return false;
    const idx = state.b3Records.findIndex(x => x.id === id);
    if (idx < 0) return false;
    const removed = state.b3Records.splice(idx, 1)[0];
    addLog('menghapus catatan limbah B3', removed.wasteName || id);
    emit('b3');
    return true;
  }

  /* ---------------- Evidence Center Terpadu (PROPER, PERCA, ISO 14001) ---------------- */
  function ensureEvidenceSeed(seedRecords) {
    if (state.demoCleared) return;
    if (!Array.isArray(state.evidenceRecords)) {
      state.evidenceRecords = seedRecords.map(x => Object.assign({}, x));
      persist();
    }
  }

  function evidenceRecords() {
    return Array.isArray(state.evidenceRecords) ? state.evidenceRecords : [];
  }

  function evidenceForCriterion(program, criterionId) {
    return evidenceRecords().filter(r =>
      (r.program === program && r.criterionId === criterionId) ||
      (Array.isArray(r.links) && r.links.some(l => l && l.program === program && l.criterionId === criterionId))
    );
  }

  /* Upsert massal by id — untuk seed & migrasi; satu emit di akhir. */
  function upsertEvidenceRecords(list) {
    if (!Array.isArray(state.evidenceRecords)) state.evidenceRecords = [];
    (list || []).forEach(rec => {
      if (!rec || !rec.id) return;
      const idx = state.evidenceRecords.findIndex(x => x.id === rec.id);
      if (idx >= 0) state.evidenceRecords[idx] = Object.assign({}, state.evidenceRecords[idx], rec);
      else state.evidenceRecords.unshift(Object.assign({}, rec));
    });
    persist();
    emit('evidenceCenter');
  }

  function addEvidenceRecord(rec) {
    if (!Array.isArray(state.evidenceRecords)) state.evidenceRecords = [];
    const now = new Date().toISOString();
    const item = Object.assign({
      id: 'evr-' + Date.now().toString(36) + Math.floor(Math.random() * 999),
      createdAt: now,
      updatedAt: now,
      photos: [],
      documents: []
    }, rec);
    state.evidenceRecords.unshift(item);
    addLog('menambahkan evidence ' + item.program, item.title);
    emit('evidenceCenter');
    return item;
  }

  function updateEvidenceRecord(id, patch) {
    if (!Array.isArray(state.evidenceRecords)) return null;
    const idx = state.evidenceRecords.findIndex(x => x.id === id);
    if (idx < 0) return null;
    state.evidenceRecords[idx] = Object.assign({}, state.evidenceRecords[idx], patch, { updatedAt: new Date().toISOString() });
    addLog('memperbarui evidence', state.evidenceRecords[idx].title);
    emit('evidenceCenter');
    return state.evidenceRecords[idx];
  }

  function deleteEvidenceRecord(id) {
    if (!Array.isArray(state.evidenceRecords)) return false;
    const idx = state.evidenceRecords.findIndex(x => x.id === id);
    if (idx < 0) return false;
    const removed = state.evidenceRecords.splice(idx, 1)[0];
    addLog('menghapus evidence', removed.title || id);
    emit('evidenceCenter');
    return true;
  }

  /* ---------------- Pengaturan ---------------- */
  function settings() {
    if (!state.settings || typeof state.settings !== 'object') {
      state.settings = Object.assign({}, defaultState().settings);
    }
    return state.settings;
  }

  function setSettings(patch) {
    const next = Object.assign({}, settings(), patch || {});
    if (next.auditDateProper !== settings().auditDateProper || next.auditDatePerca !== settings().auditDatePerca) {
      state.settings = next;
      addLog('memperbarui pengaturan', 'tanggal audit');
      emit('settings');
    } else {
      state.settings = next;
    }
    return state.settings;
  }

  function reset(opts) {
    state = (opts && opts.empty) ? emptyState() : defaultState();
    emit('reset');
  }

  function demoCleared() {
    return !!state.demoCleared;
  }

  P.state = {
    get,
    subscribe,
    scope,
    scopeKey,
    setPeriod,
    setFacility,
    setFilter,
    indicatorKey,
    indicatorOverride,
    setIndicatorStatus,
    clearIndicatorOverride,
    setEvidenceStatus,
    deleteEvidence,
    addUpload,
    notifReadIds,
    markNotifRead,
    markAllNotifRead,
    unreadCount,
    addLog,
    logEntries,
    addFinding,
    setFindingStatus,
    findings,
    commit,
    addImplementation,
    implementationsFor,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
    measurements,
    ensureMeasurementsSeed,
    getParamConfig,
    setParamConfig,
    ensureB3Seed,
    b3Types,
    saveB3Type,
    b3Records,
    addB3Record,
    updateB3Record,
    deleteB3Record,
    ensureEvidenceSeed,
    evidenceRecords,
    evidenceForCriterion,
    upsertEvidenceRecords,
    addEvidenceRecord,
    updateEvidenceRecord,
    deleteEvidenceRecord,
    settings,
    setSettings,
    reset,
    demoCleared
  };
})(window);
