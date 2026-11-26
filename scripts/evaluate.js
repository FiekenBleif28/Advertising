import { performance } from 'node:perf_hooks';
import { initialAds } from '../src/data/catalog.js';
import { recommendText } from '../server.js';

// Dataset evaluasi deterministik: 24 URL uji dengan konten bilingual sintetis dan label kategori iklan.
// Pengujian ini tidak mengirim request ke situs eksternal; waktu ukur mencakup ranking lokal.
const cases = [
  ['https://uji.example/serum-niacinamide', 'Panduan serum niacinamide untuk jerawat dan pori wajah. Serum wajah dipakai untuk merawat kulit berjerawat.', 'Wajah — acne care'],
  ['https://uji.example/sunscreen-harian', 'Cara memilih sunscreen wajah SPF 50 untuk perlindungan kulit setiap hari.', 'Wajah — sunscreen'],
  ['https://uji.example/cleanser-gentle', 'Pembersih wajah lembut membersihkan kotoran tanpa membuat kulit kering.', 'Wajah — cleanser'],
  ['https://uji.example/toner-hydrating', 'Toner wajah hydrating membantu menjaga kelembapan kulit setelah cuci muka.', 'Wajah — toner'],
  ['https://uji.example/serum-ceramide', 'Serum ceramide menjaga skin barrier wajah dan merawat kulit kering.', 'Wajah — serum'],
  ['https://uji.example/moisturizer-gel', 'Moisturizer gel centella adalah pelembap ringan untuk kulit wajah.', 'Wajah — moisturizer'],
  ['https://uji.example/masker-aloe', 'Masker wajah aloe soothing memberi sensasi segar dan nyaman pada kulit.', 'Wajah — masker'],
  ['https://uji.example/anti-aging-retinol', 'Rutinitas malam retinol dan peptide untuk perawatan anti aging kulit wajah.', 'Wajah — anti-aging'],
  ['https://uji.example/body-lotion-oat', 'Body lotion oat dan shea butter melembapkan kulit tubuh yang kering.', 'Tubuh — body lotion'],
  ['https://uji.example/body-wash', 'Sabun mandi body wash calendula membersihkan kulit tubuh dengan lembut.', 'Tubuh — body wash'],
  ['https://uji.example/body-scrub-coffee', 'Body scrub kopi untuk eksfoliasi kulit tubuh saat rutinitas mandi.', 'Tubuh — body scrub'],
  ['https://uji.example/body-butter', 'Body butter vanilla oat memberi kelembapan ekstra untuk kulit badan.', 'Tubuh — body butter'],
  ['https://uji.example/deodorant', 'Deodoran fresh care menjaga kesegaran sepanjang aktivitas harian.', 'Tubuh — deodorant'],
  ['https://uji.example/shampoo-aloe', 'Sampo aloe vera membersihkan rambut dan kulit kepala dengan lembut.', 'Rambut — sampo'],
  ['https://uji.example/conditioner', 'Conditioner aloe membantu melembutkan rambut setelah keramas.', 'Rambut — conditioner'],
  ['https://uji.example/hair-mask', 'Hair mask argan repair merawat rambut kering dan rusak.', 'Rambut — hair mask'],
  ['https://uji.example/lip-balm', 'Lip balm shea butter menjaga kelembapan bibir yang kering.', 'Bibir — lip care'],
  ['https://uji.example/hand-cream', 'Krim tangan oat merawat kulit tangan kering dan kasar.', 'Tangan — hand care'],
  ['https://uji.example/foot-cream', 'Krim kaki peppermint merawat tumit kering dan kulit telapak.', 'Kaki — foot care'],
  ['https://uji.example/nail-care', 'Minyak kutikula nail care merawat kuku dan kulit di sekitarnya.', 'Kuku — nail care'],
  ['https://uji.example/sabun-mandi', 'Sabun mandi susu kambing membersihkan tubuh dan menjaga kulit nyaman.', 'Mandi — produk mandi'],
  ['https://uji.example/sunscreen-body', 'Body lotion SPF 30 melindungi kulit tubuh saat beraktivitas siang hari.', 'Tubuh — body lotion'],
  ['https://uji.example/serum-vitamin', 'Vitamin C serum for facial skin helps brighten and hydrate your complexion.', 'Wajah — serum'],
  ['https://uji.example/hair-scalp', 'A gentle shampoo helps clean the scalp and care for dandruff prone hair.', 'Rambut — sampo'],
  ['https://uji.example/sunburn', 'Sunburn is red painful skin caused by ultraviolet UV rays. Protect the burned skin and use sunscreen with SPF for future sun exposure.', 'Wajah — sunscreen']
].map(([url, content, category]) => ({ url, content: `${content} Panduan praktis membahas langkah rutinitas bahan aktif serta cara penggunaan produk secara aman untuk kebutuhan sehari hari.`, category }));

const terms = text => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []);
function oldRanking(text) {
  const query = terms(text);
  return [...initialAds].map(ad => ({ ad_id: ad.id, score: [...terms(`${ad.title} ${ad.description} ${ad.category}`)].filter(term => query.has(term)).length }))
    .sort((a, b) => b.score - a.score).slice(0, 3);
}
function normalize(value) { return value.replace(/—/g, '—').replace(/\s+/g, ' ').trim().toLowerCase(); }
function precision3(ranked, expected) { return ranked.filter(item => normalize(initialAds.find(ad => ad.id === item.ad_id)?.category || '') === normalize(expected)).length / 3; }
const totals = { old: 0, ml: 0, oldMs: 0, mlMs: 0 };
for (const sample of cases) {
  let start = performance.now(); const old = oldRanking(sample.content); totals.oldMs += performance.now() - start;
  start = performance.now(); let ml = [];
  try { ml = recommendText(sample.content, sample.url).recommendations; } catch { /* no-match result counts as zero */ }
  totals.mlMs += performance.now() - start;
  totals.old += precision3(old, sample.category); totals.ml += precision3(ml, sample.category);
}
console.log('| Metode | Precision@3 | Rata-rata waktu ranking | Sampel |');
console.log('|---|---:|---:|---:|');
console.log(`| Rule-based keyword (simulasi lama) | ${(totals.old / cases.length).toFixed(3)} | ${(totals.oldMs / cases.length).toFixed(3)} ms | ${cases.length} |`);
console.log(`| TF-IDF + cosine similarity | ${(totals.ml / cases.length).toFixed(3)} | ${(totals.mlMs / cases.length).toFixed(3)} ms | ${cases.length} |`);
console.log('\nMetrik offline memakai konten uji sintetis; waktu tidak mencakup fetch halaman atau jaringan.');
