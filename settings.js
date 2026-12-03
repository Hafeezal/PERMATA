/* PERMATA - Pengaturan: konfigurasi tanggal audit & preferensi demo.
 * Menyimpan ke state.settings via P.state.setSettings (persist localStorage). */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};
  const ui = P.ui;

  function render() {
    const s = P.state.settings();
    const scope = P.state.scope();
    return `
      <div class="set-wrap">
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">${ui.icon('calendar-days')} Jadwal Audit</div>
            <div class="panel-sub">Tanggal verifikasi yang dipakai Predictive AI untuk menghitung sisa hari menuju hari-H.</div>
          </div>
          <div class="set-form">
            <label class="mon-filter-item">Tanggal Audit PROPER (pemerintah):
              <input type="date" id="setAuditProper" value="${s.auditDateProper || ''}">
            </label>
            <label class="mon-filter-item">Tanggal Verifikasi PERCA:
              <input type="date" id="setAuditPerca" value="${s.auditDatePerca || ''}">
            </label>
            <div class="set-actions">
              <button class="btn btn--primary" type="button" id="setSave">${ui.icon('check')} Simpan Pengaturan</button>
            </div>
          </div>
        </section>

        <section class="panel" style="margin-top:16px">
          <div class="panel-head">
            <div class="panel-title">${ui.icon('info')} Konteks Demo</div>
          </div>
          <div class="pa-list">
            <div class="pa-list-item is-good">
              <div>
                <strong>Periode &amp; Fasilitas Aktif</strong>
                <span>Periode ${ui.escapeHtml(scope.period)} · Fasilitas ${ui.escapeHtml(scope.facility)} — diubah lewat filter di topbar.</span>
              </div>
            </div>
            <div class="pa-list-item is-good">
              <div>
                <strong>Data Demo</strong>
                <span>Seluruh data adalah dummy untuk presentasi IKMS 2026. Reset data demo tersedia di menu profil.</span>
              </div>
            </div>
          </div>
        </section>
      </div>`;
  }

  function mount(root) {
    const save = root.querySelector('#setSave');
    if (!save) return;
    save.addEventListener('click', () => {
      const proper = root.querySelector('#setAuditProper').value;
      const perca = root.querySelector('#setAuditPerca').value;
      if (!proper || !perca) {
        ui.toast('Isi kedua tanggal audit terlebih dahulu.', 'error');
        return;
      }
      P.state.setSettings({ auditDateProper: proper, auditDatePerca: perca });
      ui.toast('Pengaturan tanggal audit disimpan.');
    });
  }

  P.views = P.views || {};
  P.views.settings = { render, mount };
})(window);
