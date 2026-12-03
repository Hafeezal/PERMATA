/* PERMATA - Vercel Serverless Function untuk AI Regulatory Assistant (Groq API + RAG)
 * Menyimpan GROQ_API_KEY secara aman di Environment Variables Vercel.
 *
 * Provider Groq (OpenAI-compatible), dipasang 2026-12-03:
 *   qwen/qwen3.8-27b (primer, pilihan owner) -> openai/gpt-oss-120b ->
 *   openai/gpt-oss-20b (fallback).
 * Kuota free tier per model: 30 RPM / 1.000 RPD / 8K TPM / 200K TPD.
 * Catatan: qwen/qwen3.8-27b adalah model preview di Groq dan bisa dihapus
 * sewaktu-waktu — fallback gpt-oss menyerap risiko itu.
 */

const MODELS = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function callGroq(apiKey, model, messages) {
  const resp = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.35,
      max_tokens: 1100,
      reasoning_effort: 'low'
    })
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
  // ok:false berarti GROQ_API_KEY belum dipasang — UI harus jujur menampilkan Mode lokal.
  if (req.method === 'GET') {
    const apiKey = process.env.GROQ_API_KEY;
    return res.status(200).json({
      ok: Boolean(apiKey),
      model: MODELS[0],
      reason: apiKey ? undefined : 'NO_API_KEY'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, reason: 'METHOD_NOT_ALLOWED', message: 'Gunakan metode GET atau POST.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      reason: 'NO_API_KEY',
      message: 'GROQ_API_KEY belum dipasang di Environment Variables Vercel.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    // Mode judge untuk rag-eval harness (M7): menilai jawaban terhadap
    // chunk yang dikirim, bukan menjawab pertanyaan user.
    if (body.judge && typeof body.judge === 'object') {
      const j = body.judge;
      const question = String(j.question || '').slice(0, 2000);
      const answer = String(j.answer || '').slice(0, 6000);
      const jchunks = Array.isArray(j.chunks) ? j.chunks.slice(0, 8) : [];
      if (!question || !answer) {
        return res.status(400).json({ ok: false, reason: 'EMPTY_JUDGE', message: 'judge.question dan judge.answer wajib diisi.' });
      }
      const chunkText = jchunks.length
        ? jchunks.map((c, i) => `[DOK-${i + 1}] ${c.title || ''} (${c.reference || ''})\n${c.snippet || ''}`).join('\n\n')
        : '(tidak ada chunk)';
      const judgeMessages = [
        { role: 'system', content: 'Kamu adalah evaluator RAG yang ketat. Nilai tiga dimensi 0-100 dan jawab HANYA JSON valid tanpa teks lain: {"contextRelevance":n,"faithfulness":n,"answerRelevance":n,"reason":"<=140 karakter"}. contextRelevance: apakah chunk yang diambil relevan dengan pertanyaan. faithfulness: apakah tiap klaim regulasi/numerik dalam jawaban didukung oleh chunk (angka yang tidak ada di chunk = tidak faithful). answerRelevance: apakah jawaban benar-benar menjawab pertanyaan.' },
        { role: 'user', content: `PERTANYAAN:\n${question}\n\nJAWABAN:\n${answer}\n\nCHUNK YANG DIKIRIM:\n${chunkText}` }
      ];
      let lastJudgeErr = null;
      for (let i = 0; i < MODELS.length; i++) {
        const result = await callGroq(apiKey, MODELS[i], judgeMessages);
        if (result.ok) {
          const raw = (result.data && result.data.choices && result.data.choices[0] &&
            result.data.choices[0].message && result.data.choices[0].message.content)
            ? String(result.data.choices[0].message.content).trim() : '';
          const jm = raw.match(/\{[\s\S]*\}/);
          if (jm) {
            try {
              const parsed = JSON.parse(jm[0]);
              const num = v => { const n = Number(v); return isNaN(n) ? 0 : Math.max(0, Math.min(100, Math.round(n))); };
              return res.status(200).json({
                ok: true,
                scores: {
                  contextRelevance: num(parsed.contextRelevance),
                  faithfulness: num(parsed.faithfulness),
                  answerRelevance: num(parsed.answerRelevance)
                },
                reason: String(parsed.reason || '').slice(0, 200),
                model: MODELS[i]
              });
            } catch (e) { lastJudgeErr = 'parse'; }
          } else {
            lastJudgeErr = 'no-json';
          }
        } else {
          lastJudgeErr = (result.data && result.data.error && result.data.error.message) || ('HTTP ' + result.status);
        }
      }
      return res.status(200).json({ ok: false, reason: 'JUDGE_ERROR', message: 'Judge gagal: ' + (lastJudgeErr || 'unknown') });
    }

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

    // Format OpenAI chat: system + history (max 8) + query.
    const messages = [{ role: 'system', content: systemInstruction }];
    history.forEach(m => {
      if (!m || !m.text) return;
      messages.push({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: String(m.text).slice(0, 1800)
      });
    });
    messages.push({ role: 'user', content: query });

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
      const result = await callGroq(apiKey, model, messages);
      if (result.ok) {
        const rawText = (result.data && result.data.choices && result.data.choices[0] &&
          result.data.choices[0].message && result.data.choices[0].message.content)
          ? String(result.data.choices[0].message.content).trim()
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
      message: 'Gagal menghubungi Groq API: ' + (lastErr || 'unknown error')
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      reason: 'SERVER_ERROR',
      message: err && err.message ? err.message : 'Terjadi kesalahan pada server AI.'
    });
  }
};
