/* PERMATA - Ringkasan inventaris Limbah B3
 * Mengekspos P.b3Inventory.summary() di atas P.state.b3Records untuk
 * predictive.js dan ai-rag.js. Aturan penyimpanan mengikuti korpus RAG:
 * batas simpan default 90 hari sejak tanggal dihasilkan; status
 * 'Diangkut'/'Diolah' atau transportDate terisi dianggap sudah keluar TPS.
 */
(function (global) {
  const P = global.PERMATA = global.PERMATA || {};

  const RETENTION_DAYS = 90;
  const NEAR_LIMIT_DAYS = 14;
  const CLOSED_STATUSES = ['Diangkut', 'Diolah'];

  function daysBetween(isoA, isoB) {
    const a = new Date(isoA + 'T00:00:00').getTime();
    const b = new Date(isoB + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round((b - a) / 86400000);
  }

  function today() {
    return (P.data && P.data.TODAY) || new Date().toISOString().slice(0, 10);
  }

  function isStored(rec) {
    if (!rec || !rec.generatedDate) return false;
    if (CLOSED_STATUSES.indexOf(rec.status) !== -1) return false;
    if (rec.transportDate) return false;
    return true;
  }

  function summary() {
    const records = (P.state && P.state.b3Records) ? P.state.b3Records() : [];
    const ref = today();
    const alerts = [];
    let storedCount = 0;
    let overdueCount = 0;
    let nearCount = 0;

    records.forEach(r => {
      if (!isStored(r)) return;
      storedCount += 1;
      const limitDays = Number(r.retentionDays) > 0 ? Number(r.retentionDays) : RETENTION_DAYS;
      const ageDays = daysBetween(r.generatedDate, ref);
      const remainingDays = limitDays - ageDays;
      const alert = {
        id: r.id,
        wasteName: r.wasteName || r.typeId || '',
        code: r.code || '',
        storageLoc: r.storageLoc || '',
        generatedDate: r.generatedDate,
        ageDays,
        limitDays,
        remainingDays,
        overdue: ageDays > limitDays
      };
      if (alert.overdue) {
        overdueCount += 1;
        alerts.push(alert);
      } else if (remainingDays <= NEAR_LIMIT_DAYS) {
        nearCount += 1;
        alerts.push(alert);
      }
    });

    alerts.sort((a, b) => a.remainingDays - b.remainingDays);
    return {
      totalCount: records.length,
      storedCount,
      overdueCount,
      nearCount,
      alerts
    };
  }

  P.b3Inventory = { summary };
})(window);
