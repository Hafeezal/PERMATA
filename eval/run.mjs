#!/usr/bin/env node
/* eval/run.mjs — rag-eval harness (M7)
 *
 * Usage:
 *   node eval/run.mjs [--offline] [--base https://permata-app.vercel.app] [--mode llm|heuristic] [--limit N]
 *
 * Live run   : retrieval (ai-rag.js, dimuat via shim Node) → POST /api/chat
 *              (jawaban + usedChunks) → judge (mode llm = endpoint judge,
 *              heuristic = scorer deterministik) → eval/recorded-run.json
 *              → docs/eval/rag-report.md
 * Offline    : replay eval/recorded-run.json → docs/eval/rag-report.md saja.
 *              Deterministik: input sama → laporan identik.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

import { buildReport } from './report.mjs';
import { score } from './judge.mjs';

const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const baseIdx = args.indexOf('--base');
const BASE = baseIdx >= 0 ? args[baseIdx + 1].replace(/\/$/, '') : 'https://permata-app.vercel.app';
const modeIdx = args.indexOf('--mode');
const MODE = modeIdx >= 0 ? args[modeIdx + 1] : 'llm';
const limIdx = args.indexOf('--limit');
const LIMIT = limIdx >= 0 ? parseInt(args[limIdx + 1], 10) : 0;

const questions = JSON.parse(readFileSync(join(here, 'questions.json'), 'utf8'));

async function postChat(payload, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetch(BASE + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await resp.json();
      const msg = String((json && json.message) || '');
      if (/rate limit/i.test(msg) && attempt < retries) {
        await new Promise(r => setTimeout(r, 20000));
        continue;
      }
      return json;
    } catch (e) {
      if (attempt >= retries) throw e;
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

async function liveRun() {
  // ai-rag.js butuh window/location; shim lalu require.
  globalThis.window = globalThis;
  globalThis.location = { protocol: 'file:' };
  require(join(root, 'ai-rag.js'));
  const P = globalThis.PERMATA;
  const corpus = P.aiRag.getCorpus();
  const corpusIds = corpus.map(d => d.id);
  const chunkById = {};
  corpus.forEach(d => { chunkById[d.id] = d; });

  const qs = LIMIT ? questions.slice(0, LIMIT) : questions;
  const results = [];
  let i = 0;
  for (const q of qs) {
    i++;
    const hits = P.aiRag.search(q.question);
    const retrievedIds = hits.map(h => h.id);
    const retrievedChunks = hits.map(h => ({
      id: h.id, title: h.title, reference: h.reference,
      snippet: h.snippet, facilityApp: h.facilityApp, evidenceRequired: h.evidenceRequired
    }));
    const chunksForJudge = retrievedChunks.map(c => chunkById[c.id] || c);

    let answer = '', usedChunkIds = [];
    try {
      const chat = await postChat({ query: q.question, retrievedChunks, matchedCriteria: [], appRoutes: [], appSnapshot: {} });
      if (chat && chat.ok) {
        answer = String(chat.answer || chat.text || '');
        usedChunkIds = Array.isArray(chat.usedChunks) ? chat.usedChunks.map(c => c.id || c) : [];
      } else {
        answer = '[chat gagal: ' + ((chat && chat.message) || 'unknown') + ']';
      }
    } catch (e) {
      answer = '[fetch gagal: ' + e.message + ']';
    }

    const sc = await score({
      baseUrl: BASE, question: q.question, answer,
      retrievedIds: usedChunkIds.length ? usedChunkIds : retrievedIds,
      expectedIds: q.expectedChunks || [],
      chunks: chunksForJudge, mode: MODE
    });

    results.push({
      id: q.id, category: q.category, question: q.question,
      expectedChunks: q.expectedChunks || [],
      retrievedIds,
      usedChunkIds,
      answerPreview: answer.slice(0, 280),
      scores: sc
    });
    console.log(`[${i}/${qs.length}] ${q.id} ctx=${sc.contextRelevance} faith=${sc.faithfulness} rel=${sc.answerRelevance} judge=${sc.judge}`);
    await new Promise(r => setTimeout(r, 1500));
  }

  return { mode: 'live', generatedAt: new Date().toISOString(), baseUrl: BASE, judgeMode: MODE, corpusIds, questions: results };
}

function offlineRun() {
  const file = join(here, 'recorded-run.json');
  if (!existsSync(file)) {
    console.error('eval/recorded-run.json belum ada — jalankan live run dulu: node eval/run.mjs');
    process.exit(1);
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

const run = OFFLINE ? offlineRun() : await liveRun();
const report = buildReport(run);
mkdirSync(join(root, 'docs', 'eval'), { recursive: true });
writeFileSync(join(root, 'docs', 'eval', 'rag-report.md'), report);

if (!OFFLINE) {
  writeFileSync(join(here, 'recorded-run.json'), JSON.stringify({ ...run, generatedAt: run.generatedAt }, null, 2));
  console.log(`\nTerekam: eval/recorded-run.json`);
}

const means = {};
['contextRelevance', 'faithfulness', 'answerRelevance'].forEach(d => {
  const v = run.questions.map(q => q.scores && q.scores[d]).filter(n => typeof n === 'number');
  means[d] = v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '-';
});
console.log(`\nLaporan → docs/eval/rag-report.md`);
console.log(`Rerata: konteks=${means.contextRelevance} faithfulness=${means.faithfulness} relevansi=${means.answerRelevance} (n=${run.questions.length}, mode=${run.mode})`);
