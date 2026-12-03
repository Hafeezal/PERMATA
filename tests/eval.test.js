/* tests/eval.test.js — self-test rag-eval harness (M7) */
const test = require('node:test');
const assert = require('node:assert');
const { createRequire } = require('node:module');
const path = require('node:path');
const require2 = createRequire(path.join(__dirname, '..', 'eval', 'run.mjs'));

const judge = require2(path.join(__dirname, '..', 'eval', 'judge.mjs'));
const { buildReport } = require2(path.join(__dirname, '..', 'eval', 'report.mjs'));

const CHUNKS = [{
  id: 'rag-doc-03', title: 'Dokumen Uji', reference: 'PP No. 101 Tahun 2011',
  snippet: 'Penyimpanan limbah B3 di TPS berizin maksimal 90 hari.', facilityApp: '', evidenceRequired: ''
}];

test('faithfulness: jawaban dengan klaim yang didukung chunk → tinggi', () => {
  const s = judge.heuristicScores({
    question: 'Berapa batas waktu penyimpanan limbah B3?',
    answer: 'Penyimpanan limbah B3 di TPS berizin maksimal 90 hari sesuai PP No. 101 Tahun 2011.',
    retrievedIds: ['rag-doc-03'], expectedIds: ['rag-doc-03'], chunks: CHUNKS
  });
  assert.ok(s.faithfulness >= 50, 'faithfulness=' + s.faithfulness);
});

test('faithfulness: klaim pasal karangan → rendah', () => {
  const s = judge.heuristicScores({
    question: 'Sanksi pelanggaran?',
    answer: 'Sesuai Pasal 99 UU No. 32 Tahun 2009, sanksi pidana berlaku.',
    retrievedIds: ['rag-doc-03'], expectedIds: ['rag-doc-03'], chunks: CHUNKS
  });
  assert.ok(s.faithfulness < 60, 'faithfulness=' + s.faithfulness);
});

test('contextRelevance: retrieval kosong vs expected → 0', () => {
  assert.strictEqual(judge.heuristicContextRelevance([], ['rag-doc-03']), 0);
  assert.ok(judge.heuristicContextRelevance(['rag-doc-03'], ['rag-doc-03']) > 90);
});

test('buildReport deterministik: input sama → output identik', () => {
  const run = {
    mode: 'live', generatedAt: '2026-12-04T00:00:00Z', baseUrl: 'http://x',
    corpusIds: ['rag-doc-01', 'rag-doc-03'],
    questions: [{
      id: 'q1', category: 'proper', question: 'Tes?', retrievedIds: ['rag-doc-03'],
      scores: { contextRelevance: 80, faithfulness: 90, answerRelevance: 70, judge: 'heuristic' }
    }]
  };
  assert.strictEqual(buildReport(run), buildReport(run));
});

test('buildReport memuat ringkasan + never-retrieved docs', () => {
  const run = {
    mode: 'offline', generatedAt: 'x', baseUrl: '-', corpusIds: ['rag-doc-01', 'rag-doc-09'],
    questions: [{
      id: 'q1', category: 'x', question: 'A', retrievedIds: ['rag-doc-01'],
      scores: { contextRelevance: 50, faithfulness: 50, answerRelevance: 50, judge: 'heuristic' }
    }]
  };
  const md = buildReport(run);
  assert.ok(md.includes('rag-doc-09'));
  assert.ok(md.includes('contextRelevance'));
  assert.ok(md.includes('Offline'.length ? 'Mode' : ''));
});

test('questions.json valid: 30+ pertanyaan, field lengkap', () => {
  const qs = require2(path.join(__dirname, '..', 'eval', 'questions.json'));
  assert.ok(qs.length >= 30, 'n=' + qs.length);
  qs.forEach(q => {
    assert.ok(q.id && q.question && Array.isArray(q.expectedChunks), q.id);
  });
});

test('searchKnowledgeBase mengekspos chunk ids untuk pertanyaan regulasi', () => {
  globalThis.window = globalThis;
  globalThis.location = { protocol: 'file:' };
  const P = require2(path.join(__dirname, '..', 'ai-rag.js')).PERMATA || globalThis.PERMATA;
  const api = globalThis.PERMATA.aiRag;
  const hits = api.search('masa simpan limbah B3 berapa hari');
  assert.ok(hits.length > 0);
  assert.ok(hits.every(h => h.id && h.title));
});
