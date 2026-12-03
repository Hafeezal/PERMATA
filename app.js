/* PERMATA - bootstrap aplikasi */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};

  function boot() {
    if (!global.Chart) {
      console.warn('PERMATA: Chart.js tidak termuat, grafik tidak akan tampil.');
    }
    // Migrasi one-way v1->v2: bytes evidence inline (dataUrl) -> blob store.
    if (P.evidence && P.evidence.migrateInlineData && P.repository && P.state) {
      const st = P.state.get();
      const hasInline = (st.evidenceRecords || []).some(r =>
        (r.photos || []).concat(r.documents || []).some(f => f.dataUrl));
      if (hasInline) {
        P.evidence.migrateInlineData(st, P.repository).then(res => {
          if (res.converted || res.dropped) {
            P.state.commit();
            if (res.dropped) {
              P.ui.toast(res.dropped + ' berkas evidence hanya tersimpan sebagai metadata (gagal migrasi blob).', 'error');
            }
          }
        });
      }
    }
    P.nav.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
