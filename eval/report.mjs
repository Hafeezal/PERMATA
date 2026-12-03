/* eval/report.mjs — pembangun docs/eval/rag-report.md (murni, deterministik)
 * Input: run = { mode, generatedAt, baseUrl, corpusIds, questions: [...] }
 * Setiap question: { id, category, question, retrievedIds, usedChunkIds,
 *   answerPreview, scores: {contextRelevance, faithfulness, answerRelevance, judge} }
 */

function mean(nums) {
  const v = (nums || []).filter(n => typeof n === 'number' && !isNaN(n));
  if (!v.length) return null;
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
}

function buildReport(run) {
  const qs = run.questions || [];
  const dims = ['contextRelevance', 'faithfulness', 'answerRelevance'];
  const means = {};
  dims.forEach(d => { means[d] = mean(qs.map(q => q.scores && q.scores[d])); });

  const overall = mean(dims.map(d => means[d]).filter(v => v !== null));

  // Worst performers: rata-rata 3 dimensi terendah.
  const worst = qs.slice().sort((a, b) => {
    const am = mean(dims.map(d => a.scores && a.scores[d]));
    const bm = mean(dims.map(d => b.scores && b.scores[d]));
    return (am || 0) - (bm || 0);
  }).slice(0, 5);

  // Dokumen korpus yang tidak pernah terekstrak.
  const retrieved = new Set();
  qs.forEach(q => (q.retrievedIds || []).forEach(id => retrieved.add(id)));
  const neverRetrieved = (run.corpusIds || []).filter(id => !retrieved.has(id));

  const lines = [];
  lines.push('# Laporan Evaluasi RAG — PERMATA');
  lines.push('');
  lines.push(`- Mode: \`${run.mode || 'live'}\``);
  lines.push(`- Base URL: ${run.baseUrl || '-'}`);
  lines.push(`- Dibuat: ${run.generatedAt || '-'}`);
  lines.push(`- Jumlah pertanyaan: ${qs.length}`);
  lines.push('');
  lines.push('## Ringkasan');
  lines.push('');
  lines.push('| Dimensi | Rerata (0–100) |');
  lines.push('|---|---|');
  dims.forEach(d => lines.push(`| ${d} | ${means[d] === null ? '-' : means[d]} |`));
  lines.push(`| **Keseluruhan** | **${overall === null ? '-' : overall}** |`);
  lines.push('');
  lines.push('## Skor per Pertanyaan');
  lines.push('');
  lines.push('| # | Kategori | Pertanyaan | Chunk terekstrak | Konteks | Faithfulness | Relevansi Jawaban | Judge |');
  lines.push('|---|---|---|---|---|---|---|---|');
  qs.forEach((q, i) => {
    const s = q.scores || {};
    lines.push(`| ${i + 1} | ${q.category || ''} | ${String(q.question).replace(/\|/g, '\\|')} | ${(q.retrievedIds || []).join(', ') || '-'} | ${s.contextRelevance ?? '-'} | ${s.faithfulness ?? '-'} | ${s.answerRelevance ?? '-'} | ${s.judge || '-'} |`);
  });
  lines.push('');
  lines.push('## 5 Performers Terburuk');
  lines.push('');
  if (worst.length) {
    lines.push('| Pertanyaan | Rerata | Keterangan |');
    lines.push('|---|---|---|');
    worst.forEach(q => {
      const m = mean(dims.map(d => q.scores && q.scores[d]));
      lines.push(`| ${String(q.question).replace(/\|/g, '\\|')} | ${m ?? '-'} | judge: ${q.scores ? q.scores.judge : '-'} |`);
    });
  } else {
    lines.push('_Tidak ada data._');
  }
  lines.push('');
  lines.push('## Dokumen Korpus yang Tidak Pernah Terekstrak');
  lines.push('');
  lines.push(neverRetrieved.length
    ? neverRetrieved.map(id => `- \`${id}\``).join('\n')
    : '_Semua dokumen korpus terekstrak minimal sekali._');
  lines.push('');
  lines.push('## Catatan Metodologi');
  lines.push('');
  lines.push('- Retrieval dijalankan oleh `ai-rag.js` `searchKnowledgeBase` yang sama dengan browser (modul dimuat di Node dengan shim `window`/`location`).');
  lines.push('- Jawaban dihasilkan `POST /api/chat` (Groq, `usedChunks` = chunk yang benar-benar dikirim ke model).');
  lines.push(`- Skor dinilai ${qs.length && qs[0].scores && String(qs[0].scores.judge).indexOf('llm') === 0 ? 'model judge LLM (rubric 3 dimensi)' : 'scorer heuristik deterministik'}; mode \`--offline\` mereplay hasil terekam tanpa memanggil API.`);
  lines.push('- Mode offline bersifat deterministik: run terekam yang sama menghasilkan laporan yang identik.');
  lines.push('');
  return lines.join('\n');
}

export { buildReport, mean };
