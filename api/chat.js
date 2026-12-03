/* PERMATA - Vercel Serverless Function untuk AI Regulatory Assistant (Gemini API + RAG)
 * Menyimpan GEMINI_API_KEY secara aman di Environment Variables Vercel.
 *
 * Model dipin 2026-12-03: gemini-3.1-flash-lite (primer) + gemini-3.5-flash-lite
 * (fallback). Keluarga gemini-2.5-* sudah legacy — jangan kembalikan ke sini.
 */

const MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite'];

async function callGemini(apiKey, model, payload) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(() => ({}));
  return { ok: resp.ok, status: resp.status, data };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Health probe: klien memanggil sekali saat mount untuk menentukan mode badge.
  // ok:false berarti GEMINI_API_KEY belum dipasang — UI harus jujur menampilkan Mode lokal.
  if (req.method === 'GET') {
    const apiKey = process.env.GEMINI_API_KEY;
    return res.status(200).json({
      ok: Boolean(apiKey),
      model: MODELS[0],
      reason: apiKey ? undefined : 'NO_API_KEY'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, reason: 'METHOD_NOT_ALLOWED', message: 'Gunakan metode GET atau POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      reason: 'NO_API_KEY',
      message: 'GEMINI_API_KEY belum dipasang di Environment Variables Vercel.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const query = String(body.query || '').trim();
    if (!query) {
      return res.status(400).json({ ok: false, reason: 'EMPTY_QUERY', message: 'Pertanyaan tidak boleh kosong.' });
    }

    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const chunks = Array.isArray(body.retrievedChunks) ? body.retrievedChunks.slice(0, 6) : [];
    const matchedCriteria = Array.isArray(body.matchedCriteria) ? body.matchedCriteria.slice(0, 4) : [];
    const routes = Array.isArray(body.appRoutes) ? body.appRoutes : [];
    const snap = body.appSnapshot || {};

    const ragContext = chunks.length
      ? chunks.map((c, i) =>
          `[DOK-${i + 1}] ${c.title} (${c.reference})\nKetentuan: ${c.snippet}\nPenerapan Terminal BBM: ${c.facilityApp || '-'}\nEvidence: ${c.evidenceRequired || '-'}`
        ).join('\n\n')
      : 'Gunakan pengetahuan regulasi lingkungan Indonesia yang valid; jangan mengarang angka baku mutu yang bergantung pada Persetujuan Teknis.';

    const criteriaContext = matchedCriteria.length
      ? matchedCriteria.map(c =>
          `[${c.program} ${c.code}] ${c.name} (Route: ${c.hash})\nDeskripsi: ${c.description}\nContoh Penerapan:\n${(c.examples || []).map(ex => '- ' + ex).join('\n')}`
        ).join('\n\n')
      : '';

    const routeContext = routes.map(r => `- [${r.id}] ${r.label} (${r.hash}): ${r.desc}`).join('\n');

    const snapshotContext = JSON.stringify({
      fasilitas: snap.facility || 'Terminal BBM A',
      periode: snap.period || '2025/2026',
      properKesiapan: snap.properOverall != null ? snap.properOverall + '%' : '-',
      percaIndeks: snap.percaIndex != null ? snap.percaIndex + '%' : '-',
      iso14001Indeks: snap.isoIndex != null ? snap.isoIndex + '%' : '-',
      temuanOpen: snap.openFindings != null ? snap.openFindings : '-',
      parameterMelebihiBml: snap.overParams || [],
      limbahB3Peringatan: snap.b3Alerts != null ? snap.b3Alerts : '-'
    });

    const systemInstruction = `Kamu adalah PERMATA AI Regulatory Assistant — konsultan lingkungan HSSE senior sekaligus Help Center resmi aplikasi PERMATA (Environmental Management System untuk fasilitas hilir migas / Terminal BBM).

PRINSIP JAWABAN:
1. LANGSUNG MENJAWAB INTI PERTANYAAN dengan bahasa Indonesia yang jelas, ramah, terstruktur, dan mudah diikuti.
2. JIKA PENGGUNA BERTANYA "BAGAIMANA CARA..." DI APLIKASI PERMATA (misal cara upload penerapan di PROPER kriteria 3, cara catat limbah B3, cara lapor temuan):
   - Berikan panduan langkah demi langkah (1, 2, 3...) yang spesifik sesuai alur nyata aplikasi PERMATA:
     * Upload Penerapan/Evidence di PROPER / PERCA / ISO 14001: (a) Dari detail kriteria: buka menu PROPER Monitoring / PERCA / ISO 14001 Monitoring di sidebar kiri → klik kriteria/klausul yang dimaksud → gulir ke bagian Evidence Center → klik "+ Tambah Bentuk Penerapan" → isi nama kegiatan, deskripsi, tanggal pelaksanaan, lokasi, PIC, status, unggah foto/PDF/Word/Excel → klik "Simpan Penerapan". (b) Secara global: klik "+ Tambah Evidence" di halaman utama PROPER/PERCA/ISO 14001 atau menu Evidence Center → pilih Program & Kriteria → isi form & unggah berkas → Simpan.
     * Pemantauan Lingkungan & Limbah B3: buka menu Status Lingkungan Kerja → pilih tab (Faktor Fisik, Faktor Kimia & Gas, Kualitas Udara Ambien, Emisi Genset, Kualitas Air Limbah, atau Limbah B3 [Padat/Cair/Gas]) → klik "+ Tambah Data Pengukuran" / "+ Tambah Data Limbah" atau "Catat Pengeluaran" pada batch B3.
     * Pelaporan & Tindak Lanjut Temuan: buka menu Tracking Temuan → klik "Upload Temuan" (untuk melapor) atau klik "Mulai Tindak Lanjut" / "Tutup Temuan" pada daftar Tracking Temuan.
     * Prediksi Peringkat Audit: buka menu AI Predictive Audit → pilih tab PROPER, PERCA, atau ISO 14001 → atur tanggal audit (untuk PROPER/PERCA) untuk melihat proyeksi & kriteria prioritas.
3. JIKA PENGGUNA BERTANYA TENTANG KRITERIA / KLAUSUL TERTENTU (misal "Bentuk penerapan ISO 14001 klausul 5 seperti apa?" atau "PROPER kriteria 3 apa saja?"):
   - Gunakan DETAIL KRITERIA APLIKASI di bawah jika tersedia, jelaskan maknanya dengan bahasa praktis, dan berikan 2–3 contoh penerapan konkret di Terminal BBM beserta dokumen bukti (evidence) yang perlu disiapkan.
4. JIKA PENGGUNA BERTANYA REGULASI & BAKU MUTU:
   - Prioritaskan rujukan dari KONTEKS REGULASI (RAG). Sebutkan nomor peraturan/pasalnya. Jangan mengarang angka baku mutu bila bergantung pada Persetujuan Teknis.
5. JANGAN pakai emoji berlebihan — gunakan format teks rapi (**tebal** dan daftar bernomor/poin).
6. Di BARIS PALING AKHIR jawabanmu (jika ada menu yang relevan untuk diklik), tulis tepat satu baris:
   [[MENUS:id1,id2]]
   (gunakan hanya id dari PETA MENU PERMATA).

${criteriaContext ? 'DETAIL KRITERIA APLIKASI YANG RELEVAN:\n' + criteriaContext + '\n\n' : ''}KONTEKS REGULASI (RAG):
${ragContext}

PETA MENU PERMATA:
${routeContext}

DATA LIVE APLIKASI:
${snapshotContext}`;

    const contents = [];
    history.forEach(m => {
      if (!m || !m.text) return;
      contents.push({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(m.text).slice(0, 1800) }]
      });
    });
    contents.push({ role: 'user', parts: [{ text: query }] });

    const payload = {
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1100
      }
    };

    // usedChunks: daftar chunk yang benar-benar dikirim ke model — satu-satunya
    // sumber sah untuk daftar sitasi di sisi klien.
    const usedChunks = chunks.map(c => ({
      id: c.id || null,
      title: c.title || '',
      reference: c.reference || ''
    }));

    let lastErr = null;
    for (let i = 0; i < MODELS.length; i++) {
      const model = MODELS[i];
      const result = await callGemini(apiKey, model, payload);
      if (result.ok) {
        const rawText = (result.data && result.data.candidates && result.data.candidates[0] &&
          result.data.candidates[0].content && result.data.candidates[0].content.parts)
          ? result.data.candidates[0].content.parts.map(p => p.text || '').join('\n').trim()
          : '';

        if (rawText) {
          let cleanText = rawText;
          let suggestedRoutes = [];
          const m = cleanText.match(/\[\[MENUS:([^\]]+)\]\]\s*$/i);
          if (m) {
            suggestedRoutes = m[1].split(',').map(s => s.trim()).filter(Boolean);
            cleanText = cleanText.replace(/\[\[MENUS:[^\]]+\]\]\s*$/i, '').trim();
          }
          return res.status(200).json({
            ok: true,
            answer: cleanText,
            suggestedRoutes,
            model,
            usedChunks
          });
        }
      }
      lastErr = (result.data && result.data.error && result.data.error.message) || ('HTTP ' + result.status);
    }

    return res.status(200).json({
      ok: false,
      reason: 'API_ERROR',
      message: 'Gagal menghubungi Gemini API: ' + (lastErr || 'unknown error')
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      reason: 'SERVER_ERROR',
      message: err && err.message ? err.message : 'Terjadi kesalahan pada server AI.'
    });
  }
};
