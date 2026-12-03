/* eval/judge.mjs — scorer untuk rag-eval harness (M7)
 *
 * Dua mode:
 *  - 'llm'      : POST /api/chat mode judge (rubric ke Groq via Vercel).
 *  - 'heuristic': scorer deterministik — dipakai self-test, fallback
 *                 saat judge LLM tidak tersedia, dan mode offline.
 *
 * Dimensi (0-100): contextRelevance, faithfulness, answerRelevance.
 */

const STOP = new Set(['yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'adalah', 'ini', 'itu', 'atau', 'tidak', 'ada', 'bagaimana', 'apa', 'berapa', 'kapan', 'siapa', 'dimana', 'mengapa', 'boleh', 'harus', 'sudah', 'akan', 'dapat', 'bisa', 'juga', 'serta', 'the', 'a', 'of', 'to', 'in', 'is', 'are', 'for', 'and', 'or', 'with', 'pada']);

function norm(s) {
  return String(s || '').toLowerCase().replace(/[.,;:!?()\[\]"'`]/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Klaim regulasi/numerik yang bisa diverifikasi terhadap chunk.
 * Regex menangkap: nama peraturan + nomor/tahun, rujukan pasal,
 * dan angka ber-satuan yang lazim di ranah ini. */
function extractClaims(answer) {
  const text = String(answer || '');
  const claims = new Set();
  const patterns = [
    /(?:PP|Permen\w*|Perpres|UU|Kepmen\w*)\s*(?:No\.?\s*)?\d+\s*(?:Tahun\s*)?\d{4}/gi,
    /Pasal\s*\d+\s*(?:ayat\s*\d+)?(?:\s*huruf\s*\w+)?/gi,
    /\b\d+(?:[.,]\d+)?\s*(?:mg\/L|dBA|ppm|lux|%|hari|kg|ug\/m3|kW|m3)\b/gi
  ];
  patterns.forEach(re => {
    let m;
    while ((m = re.exec(text)) !== null) claims.add(norm(m[0]));
  });
  return Array.from(claims);
}

/* Heuristic faithfulness: fraksi klaim yang norm-nya muncul di teks chunk.
 * Angka unit di-normalisasi longgar (buang pemisah ribuan). */
function heuristicFaithfulness(answer, chunks) {
  const claims = extractClaims(answer);
  if (!claims.length) return 100;
  const hay = norm((chunks || []).map(c =>
    [c.title, c.reference, c.snippet, c.facilityApp, c.evidenceRequired].join(' ')
  ).join(' '));
  const loose = hay.replace(/\./g, '');
  let ok = 0;
  claims.forEach(c => {
    const probe = c.replace(/\./g, '');
    if (hay.includes(c) || loose.includes(probe)) ok++;
  });
  return Math.round((ok / claims.length) * 100);
}

function heuristicContextRelevance(retrievedIds, expectedIds) {
  const ret = retrievedIds || [];
  const exp = expectedIds || [];
  if (!exp.length) return ret.length === 0 ? 100 : 30;
  const hit = exp.filter(id => ret.indexOf(id) >= 0).length;
  if (!ret.length) return 0;
  const precision = hit / ret.length;
  const recall = hit / exp.length;
  return Math.round(((2 * precision * recall) / (precision + recall || 1)) * 100);
}

function heuristicAnswerRelevance(question, answer) {
  const qTokens = norm(question).split(' ').filter(t => t.length > 3 && !STOP.has(t));
  if (!qTokens.length) return answer && answer.trim() ? 60 : 0;
  const aNorm = ' ' + norm(answer) + ' ';
  const hit = qTokens.filter(t => aNorm.includes(t)).length;
  const ratio = hit / qTokens.length;
  if (!answer || !answer.trim()) return 0;
  return Math.round(Math.min(100, ratio * 160));
}

function heuristicScores({ question, answer, retrievedIds, expectedIds, chunks }) {
  return {
    contextRelevance: heuristicContextRelevance(retrievedIds, expectedIds),
    faithfulness: heuristicFaithfulness(answer, chunks),
    answerRelevance: heuristicAnswerRelevance(question, answer),
    judge: 'heuristic'
  };
}

/* Judge LLM via endpoint /api/chat mode judge. */
async function llmScores({ baseUrl, question, answer, chunks, fetchImpl }) {
  const f = fetchImpl || fetch;
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await f(baseUrl + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judge: {
            question,
            answer,
            chunks: (chunks || []).map(c => ({
              id: c.id, title: c.title, reference: c.reference,
              snippet: c.snippet, facilityApp: c.facilityApp, evidenceRequired: c.evidenceRequired
            }))
          }
        })
      });
      const json = await resp.json();
      if (json && json.ok && json.scores) {
        return {
          contextRelevance: json.scores.contextRelevance,
          faithfulness: json.scores.faithfulness,
          answerRelevance: json.scores.answerRelevance,
          judge: 'llm:' + (json.model || '?'),
          reason: json.reason || ''
        };
      }
      lastErr = new Error('judge gagal: ' + ((json && json.message) || resp.status));
      if (!/rate limit/i.test(lastErr.message)) break;
    } catch (e) {
      lastErr = e;
    }
    await new Promise(r => setTimeout(r, 20000));
  }
  throw lastErr;
}

async function score({ baseUrl, question, answer, retrievedIds, expectedIds, chunks, mode, fetchImpl }) {
  if (mode === 'llm') {
    try {
      return await llmScores({ baseUrl, question, answer, chunks, fetchImpl });
    } catch (e) {
      const h = heuristicScores({ question, answer, retrievedIds, expectedIds, chunks });
      h.judge = 'heuristic:fallback';
      h.reason = 'LLM judge error: ' + e.message;
      return h;
    }
  }
  return heuristicScores({ question, answer, retrievedIds, expectedIds, chunks });
}

export {
  extractClaims,
  heuristicFaithfulness,
  heuristicContextRelevance,
  heuristicAnswerRelevance,
  heuristicScores,
  llmScores,
  score
};
