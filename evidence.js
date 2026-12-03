/* PERMATA - evidence: pipeline penyimpanan berkas (M4)
 *
 * ingestFiles(files, repo) memvalidasi MIME & ukuran (hard reject dengan
 * alasan yang bisa ditampilkan), menyimpan bytes lewat repository blob
 * store, dan mengembalikan entry metadata {id,name,size,type,format,
 * uploadedAt,blobId}. Tidak ada lagi base64 di state untuk file baru.
 *
 * fileUrl(entry) -> URL tampilan sinkron dari cache objectURL (diisi
 * warmRecordUrls); entry lama dengan dataUrl tetap didukung.
 *
 * deleteRecordBlobs(record, repo) melepas semua blobId milik record.
 * migrateInlineData(state, repo) mengubah dataUrl inline warisan v1
 * menjadi blobId (one-way, bagian migrasi v1->v2).
 *
 * Dual export untuk node --test.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PERMATA = root.PERMATA || {};
  root.PERMATA.evidenceApi = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* Batas ukuran per jenis — blob store tidak lagi membebani localStorage
   * sehingga limit bisa lebih longgar dari era dataURL (1,2 MB). */
  const LIMITS = {
    image: 4 * 1024 * 1024,   // 4 MB
    pdf: 8 * 1024 * 1024,     // 8 MB
    other: 4 * 1024 * 1024    // 4 MB
  };
  const SAFE_EXT = /\.(pdf|jpe?g|png|gif|webp|docx?|xlsx?|pptx?|txt|csv|zip)$/i;
  const SAFE_MIME_OTHER = /^(text\/|application\/(zip|msword|vnd\.))/;

  const urlCache = {}; // blobId -> objectURL (proses browser)

  function kindOf(type, name) {
    const t = (type || '').toLowerCase();
    const n = (name || '').toLowerCase();
    if (t.indexOf('image/') === 0 || /\.(jpe?g|png|gif|webp|bmp)$/.test(n)) return 'image';
    if (t === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
    return 'other';
  }

  function formatOf(name) {
    const m = /\.([a-z0-9]+)$/i.exec(name || '');
    return m ? m[1].toUpperCase() : 'FILE';
  }

  /* Validasi satu file. Return {ok:true} atau {ok:false, reason}. */
  function validateFile(f) {
    const name = f.name || 'berkas';
    const size = Number(f.size) || 0;
    const type = f.type || '';
    const kind = kindOf(type, name);
    if (kind === 'other' && !SAFE_MIME_OTHER.test(type) && !SAFE_EXT.test(name)) {
      return { ok: false, reason: 'Jenis berkas tidak didukung: ' + (type || 'tidak diketahui') };
    }
    const limit = LIMITS[kind];
    if (size > limit) {
      const mb = Math.round(limit / 1048576);
      return { ok: false, reason: 'Melebihi batas ' + mb + ' MB untuk ' + kind + ' (' + name + ')' };
    }
    return { ok: true, kind };
  }

  function newFileId() {
    return 'blob-' + Date.now().toString(36) + Math.floor(Math.random() * 9999);
  }

  /* files: array File/entry. Return Promise<{accepted, rejected}>.
   * accepted entries: {id,name,size,type,format,uploadedAt,blobId}. */
  function ingestFiles(files, repo) {
    const list = Array.from(files || []);
    const accepted = [];
    const rejected = [];
    let chain = Promise.resolve();
    list.forEach(file => {
      const v = validateFile(file);
      if (!v.ok) {
        rejected.push({ name: file.name || 'berkas', reason: v.reason });
        return;
      }
      const entry = {
        id: 'f-' + Date.now().toString(36) + Math.floor(Math.random() * 999),
        name: file.name,
        format: formatOf(file.name),
        size: Number(file.size) || 0,
        type: file.type || '',
        uploadedAt: new Date().toISOString().slice(0, 10),
        blobId: newFileId()
      };
      chain = chain.then(() => repo.blob.put(entry.blobId, file)).then(() => {
        accepted.push(entry);
      }).catch(() => {
        rejected.push({ name: file.name || 'berkas', reason: 'Gagal menyimpan berkas ke penyimpanan lokal' });
      });
    });
    return chain.then(() => ({ accepted, rejected }));
  }

  /* URL tampilan sinkron: dataUrl warisan > objectURL cache > ''. */
  function fileUrl(entry) {
    if (!entry) return '';
    if (entry.dataUrl) return entry.dataUrl;
    if (entry.blobId && urlCache[entry.blobId]) return urlCache[entry.blobId];
    return '';
  }

  /* Panaskan objectURL untuk seluruh blobId dalam satu record; panggil
   * onDone bila ada URL baru agar UI bisa re-render/patch. */
  function warmRecordUrls(record, repo, onDone) {
    if (!record || !repo) { if (onDone) onDone(0); return Promise.resolve(0); }
    const files = (record.photos || []).concat(record.documents || []);
    const ids = files.map(f => f.blobId).filter(Boolean);
    let added = 0;
    return Promise.all(ids.map(id =>
      repo.blob.url(id).then(u => { if (u && !urlCache[id]) { urlCache[id] = u; added++; } })
    )).then(() => { if (onDone) onDone(added); return added; });
  }

  function recordBlobIds(record) {
    if (!record) return [];
    return (record.photos || []).concat(record.documents || [])
      .map(f => f.blobId).filter(Boolean);
  }

  function deleteRecordBlobs(record, repo) {
    return Promise.all(recordBlobIds(record).map(id => repo.blob.remove(id).catch(() => {})));
  }

  /* Migrasi one-way v1->v2: dataUrl inline -> blobId. Mengembalikan
   * {converted, dropped} — dropped = dataUrl yang gagal di-decode. */
  function migrateInlineData(stateObj, repo) {
    const records = (stateObj && stateObj.evidenceRecords) || [];
    let converted = 0;
    let dropped = 0;
    const jobs = [];
    records.forEach(rec => {
      ['photos', 'documents'].forEach(key => {
        (rec[key] || []).forEach(f => {
          if (!f.dataUrl) return;
          const dataUrl = f.dataUrl;
          delete f.dataUrl;
          f.blobId = f.blobId || newFileId();
          jobs.push(
            repo.blob.put(f.blobId, { dataUrl: dataUrl })
              .then(() => { converted++; })
              .catch(() => { dropped++; f.metadataOnly = true; })
          );
        });
      });
    });
    return Promise.all(jobs).then(() => ({ converted, dropped }));
  }

  /* Cek orphan: blobId yang direferensikan record tapi blob hilang.
   * Dipakai untuk menandai entry sebagai tidak lengkap (aturan S4). */
  function missingBlobIds(records, repo) {
    const ids = [];
    (records || []).forEach(r => recordBlobIds(r).forEach(id => ids.push(id)));
    const uniq = ids.filter((v, i, a) => a.indexOf(v) === i);
    return Promise.all(uniq.map(id => repo.blob.has(id).then(ok => ({ id, ok }))));
  }

  return {
    LIMITS,
    kindOf,
    formatOf,
    validateFile,
    ingestFiles,
    fileUrl,
    warmRecordUrls,
    recordBlobIds,
    deleteRecordBlobs,
    migrateInlineData,
    missingBlobIds,
    _urlCache: urlCache
  };
});

/* Wiring browser: P.evidence siap pakai; migrasi dataUrl inline v1
 * dijalankan sekali saat boot oleh app.js. */
(function () {
  if (typeof window === 'undefined') return;
  const P = window.PERMATA = window.PERMATA || {};
  if (!P.evidence) P.evidence = P.evidenceApi;
})();
