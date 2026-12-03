# Laporan Evaluasi RAG — PERMATA

- Mode: `live`
- Base URL: https://permata-app.vercel.app
- Dibuat: 2026-12-03T11:35:50.945Z
- Jumlah pertanyaan: 31

## Ringkasan

| Dimensi | Rerata (0–100) |
|---|---|
| contextRelevance | 75.5 |
| faithfulness | 66 |
| answerRelevance | 81.7 |
| **Keseluruhan** | **74.4** |

## Skor per Pertanyaan

| # | Kategori | Pertanyaan | Chunk terekstrak | Konteks | Faithfulness | Relevansi Jawaban | Judge |
|---|---|---|---|---|---|---|---|
| 1 | proper | Berapa batas waktu penyimpanan limbah B3 di TPS berizin? | rag-doc-03, rag-doc-05, rag-doc-02, rag-doc-01 | 60 | 65 | 88 | llm:qwen/qwen3.8-27b |
| 2 | proper | Laporan RKL-RPL semester disampaikan melalui apa? | rag-doc-01, rag-doc-07, rag-doc-08, rag-doc-10 | 90 | 70 | 90 | llm:openai/gpt-oss-120b |
| 3 | proper | Apa saja syarat naik dari peringkat Biru ke Hijau PROPER? | rag-doc-09, rag-doc-01, rag-doc-07, rag-doc-08 | 85 | 40 | 70 | llm:openai/gpt-oss-120b |
| 4 | proper | Apa sanksi administratif bila baku mutu air limbah dilampaui? | rag-doc-10, rag-doc-02, rag-doc-03, rag-doc-07 | 95 | 95 | 95 | llm:openai/gpt-oss-20b |
| 5 | proper | Apa yang dimaksud Beyond Compliance dalam PROPER? | rag-doc-09, rag-doc-01, rag-doc-04, rag-doc-06 | 60 | 55 | 88 | llm:qwen/qwen3.8-27b |
| 6 | proper | Bagaimana cara mengajukan Persetujuan Lingkungan untuk fasilitas baru? | rag-doc-01, rag-doc-06, rag-doc-04, rag-doc-05 | 90 | 95 | 100 | llm:openai/gpt-oss-20b |
| 7 | proper | Program apa yang termasuk Ekoinovasi bernilai kebaruan? | rag-doc-09, rag-doc-07, rag-doc-01, rag-doc-08 | 70 | 30 | 80 | llm:openai/gpt-oss-120b |
| 8 | proper | Kapan manifest elektronik FESTRONIK wajib digunakan? | rag-doc-03, rag-doc-08, rag-doc-02, rag-doc-04 | 90 | 85 | 90 | llm:openai/gpt-oss-120b |
| 9 | perca | Apa saja 5 aspek penilaian PERCA? | rag-doc-07, rag-doc-08, rag-doc-10, rag-doc-01 | 100 | 100 | 100 | llm:openai/gpt-oss-20b |
| 10 | perca | Berapa target indeks kesiapan internal PERCA? | rag-doc-07, rag-doc-08 | 100 | 100 | 100 | llm:openai/gpt-oss-20b |
| 11 | perca | Aspek PERCA apa yang menilai penegakan hukum? | rag-doc-07, rag-doc-01, rag-doc-08, rag-doc-10 | 95 | 92 | 96 | llm:openai/gpt-oss-120b |
| 12 | perca | Di mana bukti penerapan PERCA dicatat? | rag-doc-07, rag-doc-08, rag-doc-03, rag-doc-10 | 15 | 10 | 20 | llm:openai/gpt-oss-120b |
| 13 | perca | Apa fungsi program PERCA bagi fasilitas hilir migas? | rag-doc-07, rag-doc-09, rag-doc-01, rag-doc-04 | 95 | 90 | 95 | llm:openai/gpt-oss-20b |
| 14 | iso | Klausul ISO 14001 apa yang mengatur perencanaan? | rag-doc-08, rag-doc-07, rag-doc-10, rag-doc-01 | 100 | 80 | 100 | llm:openai/gpt-oss-20b |
| 15 | iso | Apa itu IADL dalam ISO 14001? | rag-doc-08, rag-doc-10, rag-doc-01, rag-doc-07 | 90 | 40 | 90 | llm:openai/gpt-oss-120b |
| 16 | iso | Klausul berapa yang mengatur evaluasi kinerja ISO 14001? | rag-doc-08, rag-doc-09, rag-doc-01, rag-doc-10 | 95 | 100 | 100 | llm:openai/gpt-oss-20b |
| 17 | iso | Apakah ISO 14001 wajib diaudit oleh pemerintah? | rag-doc-08, rag-doc-10, rag-doc-09, rag-doc-02 | 100 | 100 | 100 | llm:openai/gpt-oss-20b |
| 18 | iso | Siklus PDCA dalam ISO 14001 mencakup apa saja? | rag-doc-08, rag-doc-01, rag-doc-07, rag-doc-09 | 95 | 95 | 95 | llm:openai/gpt-oss-120b |
| 19 | bml | Berapa NAB kebisingan area kerja untuk durasi 8 jam? | rag-doc-05, rag-doc-06, rag-doc-11, rag-doc-03 | 100 | 100 | 100 | llm:openai/gpt-oss-20b |
| 20 | bml | Berapa baku mutu pH air limbah IPAL terminal BBM? | rag-doc-02, rag-doc-03, rag-doc-09, rag-doc-10 | 95 | 95 | 95 | llm:openai/gpt-oss-120b |
| 21 | bml | Parameter apa saja yang diukur untuk kualitas udara ambien? | rag-doc-06, rag-doc-04, rag-doc-07, rag-doc-10 | 95 | 100 | 95 | llm:openai/gpt-oss-120b |
| 22 | bml | Berapa baku mutu NO2 udara ambien rata-rata 24 jam? | rag-doc-06, rag-doc-05, rag-doc-04, rag-doc-10 | 100 | 100 | 100 | llm:openai/gpt-oss-120b |
| 23 | bml | Bagaimana langkah menangani tumpahan minyak Tier 1? | rag-doc-11, rag-doc-02, rag-doc-03 | 95 | 90 | 95 | llm:openai/gpt-oss-20b |
| 24 | bml | Berapa batas oksigen minimum yang aman di ruang terbatas? | rag-doc-05, rag-doc-03, rag-doc-06, rag-doc-01 | 100 | 100 | 100 | llm:openai/gpt-oss-20b |
| 25 | bml | Bagaimana emisi CO2 genset dihitung untuk inventarisasi GRK? | rag-doc-04, rag-doc-05, rag-doc-06, rag-doc-03 | 90 | 20 | 95 | llm:openai/gpt-oss-20b |
| 26 | bml | Apa fungsi sampling port pada cerobong genset? | rag-doc-04, rag-doc-03, rag-doc-07, rag-doc-06 | 20 | 0 | 80 | llm:openai/gpt-oss-120b |
| 27 | process | Bagaimana cara upload evidence penerapan di PROPER kriteria 3? | rag-doc-01, rag-doc-09, rag-doc-07 | 10 | 0 | 5 | llm:openai/gpt-oss-120b |
| 28 | process | Menu apa yang dipakai untuk melaporkan temuan lapangan? | rag-doc-10, rag-doc-01, rag-doc-08, rag-doc-07 | 0 | 0 | 0 | llm:openai/gpt-oss-120b |
| 29 | process | Di mana melihat proyeksi peringkat audit PROPER? | rag-doc-01, rag-doc-08, rag-doc-09, rag-doc-07 | 0 | 0 | 0 | llm:openai/gpt-oss-120b |
| 30 | process | Bagaimana cara menambah data pengukuran lingkungan kerja? | rag-doc-05, rag-doc-01, rag-doc-06, rag-doc-07 | 20 | 70 | 90 | llm:openai/gpt-oss-20b |
| 31 | process | Fasilitas apa saja yang harus ada di oil spill kit? | rag-doc-11, rag-doc-02, rag-doc-08, rag-doc-01 | 90 | 30 | 80 | llm:openai/gpt-oss-120b |

## 5 Performers Terburuk

| Pertanyaan | Rerata | Keterangan |
|---|---|---|
| Menu apa yang dipakai untuk melaporkan temuan lapangan? | 0 | judge: llm:openai/gpt-oss-120b |
| Di mana melihat proyeksi peringkat audit PROPER? | 0 | judge: llm:openai/gpt-oss-120b |
| Bagaimana cara upload evidence penerapan di PROPER kriteria 3? | 5 | judge: llm:openai/gpt-oss-120b |
| Di mana bukti penerapan PERCA dicatat? | 15 | judge: llm:openai/gpt-oss-120b |
| Apa fungsi sampling port pada cerobong genset? | 33.3 | judge: llm:openai/gpt-oss-120b |

## Dokumen Korpus yang Tidak Pernah Terekstrak

_Semua dokumen korpus terekstrak minimal sekali._

## Catatan Metodologi

- Retrieval dijalankan oleh `ai-rag.js` `searchKnowledgeBase` yang sama dengan browser (modul dimuat di Node dengan shim `window`/`location`).
- Jawaban dihasilkan `POST /api/chat` (Groq, `usedChunks` = chunk yang benar-benar dikirim ke model).
- Skor dinilai model judge LLM (rubric 3 dimensi); mode `--offline` mereplay hasil terekam tanpa memanggil API.
- Mode offline bersifat deterministik: run terekam yang sama menghasilkan laporan yang identik.
