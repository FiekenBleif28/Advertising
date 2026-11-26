import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns/promises';
import net from 'node:net';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import { initialAds } from './src/data/catalog.js';

const PORT = Number(process.env.PORT || 8000);
const MAX_BYTES = 1_000_000;
const adCache = new Map();
const resultCache = new Map();
const ads = [...initialAds];
const trainedModel = JSON.parse(readFileSync(new URL('./src/data/trained-catalog-model.json', import.meta.url), 'utf8'));
const recommendationAds = () => [...ads, ...trainedModel.products];
const learnedIdf = new Map(Object.entries(trainedModel.idf));
const learnedProfiles = new Map(Object.entries(trainedModel.profiles).map(([category, weights]) => [category, { vector: new Map(Object.entries(weights)), norm: 1 }]));
const learnedTopics = { face: 'skincare', body: 'body care', hair: 'haircare', lip: 'lip care' };
const stopWords = new Set(('the and for with that this from your have are was were into about is it to of in on a an or as by be its their how what why guide tips best using use perawatan produk dan yang untuk dari dengan pada adalah ini itu cara tips panduan'.split(/\s+/)));

function tokens(text) {
  const singulars = { nails: 'nail', hands: 'hand', feet: 'foot', heels: 'heel', lips: 'lip', toes: 'toe' };
  const words = (text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\p{N}]{2,}/gu) || []).map(word => singulars[word] || word)
    .filter(word => !stopWords.has(word) && !/^\d+$/.test(word));
  // Small bilingual domain vocabulary: sunburn articles should retrieve sunscreen and soothing body-care ads.
  const sunExposureTerms = new Set(['sunburn', 'sunburned', 'sunburnt', 'sunburns', 'burn', 'burned', 'burning', 'uv', 'ultraviolet', 'sunscreen', 'spf', 'aftersun', 'sunlight']);
  if (words.some(word => sunExposureTerms.has(word))) words.push('sunburn', 'sunscreen', 'spf', 'uv', 'sun', 'protection', 'soothing', 'skin');
  return words;
}
function vectorWithAdIdf(text) {
  const terms = tokens(text); const counts = new Map(); terms.forEach(term => counts.set(term, (counts.get(term) || 0) + 1));
  const vector = new Map(); let norm = 0;
  for (const [term, count] of counts) { const value = (1 + Math.log(count)) * (learnedIdf.get(term) ?? 1); vector.set(term, value); norm += value * value; }
  return { vector, norm: Math.sqrt(norm) };
}
function cosine(a, b) {
  if (!a.norm || !b.norm) return 0;
  let dot = 0; for (const [term, value] of a.vector) dot += value * (b.vector.get(term) || 0);
  return dot / (a.norm * b.norm);
}
function adText(ad) { return `${ad.title}. ${ad.description}. ${ad.category}. ${ad.keywords || ''}`; }
function buildAdCache() {
  const candidates = recommendationAds();
  if (adCache.size === candidates.length) return;
  adCache.clear();
  const vectors = candidates.map(ad => vectorWithAdIdf(adText(ad)));
  candidates.forEach((ad, index) => adCache.set(ad.id, { ad, vector: vectors[index] }));
}
function detectLanguage(text) {
  const words = tokens(text);
  const id = new Set(['yang','untuk','dengan','kulit','wajah','tubuh','rambut','perawatan','dan','dari']);
  const en = new Set(['the','and','for','with','skin','body','hair','care','your','how']);
  const counts = words.reduce((acc, word) => { if (id.has(word)) acc.id++; if (en.has(word)) acc.en++; return acc; }, { id: 0, en: 0 });
  return counts.id > counts.en ? 'id' : counts.en > counts.id ? 'en' : 'mixed';
}
function topicOf(text) {
  const query = vectorWithAdIdf(text);
  let best = { topic: 'other', score: 0 };
  for (const [category, profile] of learnedProfiles) {
    const score = cosine(query, profile);
    if (score > best.score) best = { topic: learnedTopics[category] || 'other', score };
  }
  return best;
}
function isBodyRelated(category) {
  return ['Tubuh —', 'Mandi —', 'Tangan —', 'Kaki —', 'Kuku —'].some(prefix => category.startsWith(prefix));
}
function combinedMatchScore(textSimilarity, scope, category) {
  const inScope = recommendationScopes[scope]?.(category) ?? false;
  const categoryWeight = !scope ? 0.2 : inScope ? scope === 'body-care' ? 0.35 : scope === 'haircare' ? 0.4 : 0.6 : isBodyRelated(category) ? 0.18 : 0.08;
  const textFit = textSimilarity / (textSimilarity + 0.3);
  return categoryWeight + (1 - categoryWeight) * textFit;
}
const recommendationScopes = {
  'body-care': category => (category.startsWith('Tubuh —') && category !== 'Tubuh — parfum') || category.startsWith('Mandi —'),
  'body-lotion': category => ['Tubuh — body lotion', 'Tubuh — body butter'].includes(category),
  'body-wash': category => ['Tubuh — body wash', 'Mandi — produk mandi'].includes(category),
  'body-scrub': category => category === 'Tubuh — body scrub',
  'body-sunscreen': category => category === 'Tubuh — body lotion',
  'face-sunscreen': category => category === 'Wajah — sunscreen',
  'body-deodorant': category => category === 'Tubuh — deodorant',
  haircare: category => category.startsWith('Rambut —'),
  'lip-care': category => category.startsWith('Bibir —'),
  'hand-care': category => category.startsWith('Tangan —'),
  'foot-care': category => category.startsWith('Kaki —'),
  'nail-care': category => category.startsWith('Kuku —'),
};
const scopeTopics = {
  'face-sunscreen': 'perawatan wajah',
  'body-sunscreen': 'body care',
  'body-care': 'body care',
  'body-lotion': 'body care',
  'body-wash': 'body care',
  'body-scrub': 'body care',
  'body-deodorant': 'body care',
  haircare: 'perawatan rambut',
  'lip-care': 'perawatan bibir',
  'hand-care': 'perawatan tangan',
  'foot-care': 'perawatan kaki',
  'nail-care': 'perawatan kuku',
};

export function recommendText(text, url = '', scope = '') {
  buildAdCache();
  const tokensInPage = tokens(text);
  if (tokensInPage.length < 8) throw Object.assign(new Error('Halaman tidak memiliki cukup teks untuk dianalisis.'), { status: 422, error_code: 'INSUFFICIENT_CONTENT' });
  const topic = topicOf(text);
  const inScope = recommendationScopes[scope];
  if (!inScope && (topic.topic === 'other' || topic.score < 0.015)) throw Object.assign(new Error('Konten halaman berada di luar topik perawatan kulit atau tubuh.'), { status: 422, error_code: 'NO_RELEVANT_AD' });
  const pageVector = vectorWithAdIdf(text);
  const allRanking = [...adCache.values()].map(({ ad, vector }) => ({ ad, score: cosine(pageVector, vector) }))
    .sort((a, b) => b.score - a.score);
  const fullRanking = allRanking.filter(item => !inScope || inScope(item.ad.category));
  // Classify into the best matching product category, then rank the ads in that category.
  const categoryBest = new Map();
  for (const item of fullRanking) if (!categoryBest.has(item.ad.category)) categoryBest.set(item.ad.category, item.score);
  const selectedCategory = [...categoryBest].sort((a, b) => b[1] - a[1])[0]?.[0];
  const ranked = fullRanking.filter(item => item.ad.category === selectedCategory).slice(0, 3);
  const addMissing = (items, source) => {
    for (const item of source) {
      if (items.length >= 3) break;
      if (!items.some(current => current.ad.id === item.ad.id)) items.push(item);
    }
  };
  addMissing(ranked, fullRanking);
  if (ranked.length < 3 && ['hand-care', 'foot-care', 'nail-care'].includes(scope)) addMissing(ranked, allRanking.filter(item => isBodyRelated(item.ad.category)));
  if (ranked.length < 3) addMissing(ranked, allRanking);
  if (!ranked.length) throw Object.assign(new Error('Belum ada iklan di katalog.'), { status: 422, error_code: 'NO_RELEVANT_AD' });
  const lang = detectLanguage(text);
  const pageSet = new Set(tokensInPage);
  const recommendations = ranked.map(({ ad, score }) => {
    const matching = tokens(adText(ad)).filter(term => pageSet.has(term));
    return { ad_id: ad.id, title: ad.title, description: ad.description, category: ad.category,
      url: ad.url || '', source: ad.source || 'Katalog iklan', score: Number(combinedMatchScore(score, scope, ad.category).toFixed(4)), semantic_similarity: Number(score.toFixed(4)),
      reason: matching.length ? `Istilah yang cocok: ${[...new Set(matching)].slice(0, 4).join(', ')}` : `Topik halaman: ${topic.topic}` };
  });
  return { url, detected_topic: scopeTopics[scope] || topic.topic, language: lang, keywords: [...new Set(tokensInPage)].slice(0, 8), recommendations };
}

function isPrivate(address) {
  const ip = address.toLowerCase().split('%')[0];
  if (net.isIPv4(ip)) {
    const octets = ip.split('.').map(Number);
    return octets[0] === 0 || octets[0] === 10 || octets[0] === 127 || octets[0] >= 224 ||
      (octets[0] === 169 && octets[1] === 254) || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && (octets[1] === 168 || octets[1] === 0 || (octets[1] === 0 && octets[2] === 0) || (octets[1] === 0 && octets[2] === 2) || (octets[1] === 88 && octets[2] === 99))) ||
      (octets[0] === 198 && ((octets[1] === 18) || (octets[1] === 19) || (octets[1] === 51 && octets[2] === 100))) ||
      (octets[0] === 203 && octets[1] === 0 && octets[2] === 113) || (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127);
  }
  if (ip.startsWith('::ffff:')) return isPrivate(ip.slice(7));
  return ip === '::' || ip === '::1' || ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb') || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('ff') || ip.startsWith('2001:db8:');
}
export async function fetchPage(rawUrl, redirectCount = 0) {
  let parsed; try { parsed = new URL(rawUrl); } catch { throw Object.assign(new Error('URL tidak valid.'), { status: 400, error_code: 'INVALID_URL' }); }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw Object.assign(new Error('Hanya URL HTTPS publik yang diizinkan.'), { status: 400, error_code: 'INVALID_URL' });
  const addresses = await dns.lookup(parsed.hostname, { all: true, verbatim: true }).catch(() => []);
  const publicAddresses = addresses.filter(record => !isPrivate(record.address));
  if (!publicAddresses.length) throw Object.assign(new Error('Host lokal/internal tidak diizinkan.'), { status: 400, error_code: 'BLOCKED_HOST' });
  // Some local DNS or VPN setups return a private IPv6 route alongside a public address.
  // Pin the request to a validated public result instead of rejecting the whole hostname.
  const address = publicAddresses[0];
  if (redirectCount > 4) throw Object.assign(new Error('Terlalu banyak pengalihan halaman.'), { status: 422, error_code: 'REDIRECT_LIMIT' });
  return new Promise((resolve, reject) => {
    const request = https.request(parsed, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ContextAdsBot/1.0)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'id,en;q=0.8' },
      // Pin DNS to the already-validated public address; support Node's all-addresses lookup callback too.
      lookup: (_host, options, callback) => options?.all ? callback(null, [{ address: address.address, family: address.family }]) : callback(null, address.address, address.family) }, response => {
      if (response.statusCode >= 300 && response.statusCode < 400) {
        const location = response.headers.location; response.resume();
        if (!location) { reject(Object.assign(new Error('Redirect tidak memiliki alamat tujuan.'), { status: 422, error_code: 'BAD_REDIRECT' })); return; }
        let nextUrl; try { nextUrl = new URL(location, parsed); } catch { reject(Object.assign(new Error('Alamat redirect tidak valid.'), { status: 422, error_code: 'BAD_REDIRECT' })); return; }
        if (nextUrl.protocol !== 'https:') { reject(Object.assign(new Error('Redirect ke HTTP ditolak.'), { status: 422, error_code: 'INSECURE_REDIRECT' })); return; }
        resolve(fetchPage(nextUrl.href, redirectCount + 1)); return;
      }
      if (response.statusCode < 200 || response.statusCode >= 300) {
        const status = response.statusCode; response.resume();
        const details = status === 404
          ? { error_code: 'PAGE_NOT_FOUND', message: 'Halaman tidak ditemukan (404). URL sumber mungkin sudah berubah.' }
          : status === 401
            ? { error_code: 'LOGIN_REQUIRED', message: 'Situs meminta login sebelum halaman dapat dibaca.' }
            : status === 403
              ? { error_code: 'SITE_BLOCKED', message: 'Situs menolak akses otomatis dari backend.' }
              : { error_code: 'UNREACHABLE', message: `Situs merespons dengan HTTP ${status}.` };
        reject(Object.assign(new Error(details.message), { ...details, status: 422 })); return;
      }
      const type = String(response.headers['content-type'] || '');
      if (!type.includes('text/html') && !type.includes('text/plain')) { response.resume(); reject(Object.assign(new Error('URL tidak mengarah ke halaman HTML.'), { status: 422, error_code: 'UNSUPPORTED_CONTENT' })); return; }
      let body = ''; let size = 0;
      response.on('data', chunk => { size += chunk.length; if (size > MAX_BYTES) { request.destroy(); reject(Object.assign(new Error('Ukuran halaman melebihi batas 1 MB.'), { status: 413, error_code: 'PAGE_TOO_LARGE' })); } else body += chunk.toString('utf8'); });
      response.on('end', () => resolve(body));
    });
    request.on('error', error => {
      console.error(`Page fetch failed for ${parsed.hostname}: ${error.code || error.message}`);
      if (error.error_code) { reject(error); return; }
      const code = error.code || error.cause?.code;
      const details = code === 'EACCES' || code === 'EPERM' || code === 'ENETUNREACH'
        ? { status: 503, error_code: 'NETWORK_BLOCKED', message: 'Backend tidak diizinkan mengakses internet. Periksa firewall, proxy, atau kebijakan jaringan server.' }
        : code === 'ENOTFOUND' || code === 'EAI_AGAIN'
          ? { status: 422, error_code: 'DNS_FAILED', message: 'Domain tidak ditemukan. Periksa alamat URL atau DNS.' }
          : code === 'ETIMEDOUT' || code === 'ECONNRESET'
            ? { status: 504, error_code: 'TIMEOUT', message: 'Situs terlalu lama merespons atau menutup koneksi.' }
            : { status: 422, error_code: 'UNREACHABLE', message: 'Halaman tidak dapat dijangkau. Pastikan URL publik aktif dan tidak memerlukan login.' };
      reject(Object.assign(new Error(details.message), details));
    });
    request.end();
  });
}
export function extractText(html) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '';
  const description = [...html.matchAll(/<meta\s+[^>]*(?:name|property)=["'](?:description|og:description)["'][^>]*content=["']([^"']*)["'][^>]*>/gi)].map(m => m[1]).join(' ');
  const headings = [...html.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi)].map(m => m[1]).join(' ');
  const main = html.match(/<(?:main|article)\b[^>]*>([\s\S]*?)<\/(?:main|article)>/i)?.[1] || html;
  const content = main.replace(/<(script|style|nav|footer|header|aside|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#\d+;/g, ' ').replace(/\s+/g, ' ');
  return `${title} ${description} ${headings} ${content}`.trim();
}
function send(res, status, data) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': 'http://localhost:5173', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS' }); res.end(JSON.stringify(data)); }
function readJson(req) { return new Promise((resolve, reject) => { let body=''; req.on('data', chunk => { body += chunk; if(body.length > 20000) reject(new Error('Request too large')); }); req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('JSON tidak valid')); } }); }); }
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const started = performance.now();
  try {
    if (req.method === 'POST' && req.url === '/api/recommend') {
      const { url, scope = '' } = await readJson(req);
      let parsed; try { parsed = new URL(url); } catch { return send(res, 400, { error_code: 'INVALID_URL', message: 'URL tidak valid.' }); }
      const safeScope = Object.hasOwn(recommendationScopes, scope) ? scope : '';
      const key = `${parsed.href}::${safeScope}`; const cached = resultCache.get(key);
      if (cached && cached.expires > Date.now()) return send(res, 200, { ...cached.data, response_time_ms: Math.round(performance.now() - started), cached: true });
      const html = await fetchPage(parsed.href);
      const text = extractText(html);
      const result = recommendText(text, parsed.href, safeScope);
      result.page_title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || 'Hasil rekomendasi iklan').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      result.response_time_ms = Math.round(performance.now() - started);
      resultCache.set(key, { data: result, expires: Date.now() + 10 * 60_000 });
      return send(res, 200, result);
    }
    const productsUrl = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && productsUrl.pathname === '/api/model/products') {
      const page = Math.max(1, Number.parseInt(productsUrl.searchParams.get('page') || '1', 10) || 1);
      const pageSize = Math.min(100, Math.max(1, Number.parseInt(productsUrl.searchParams.get('page_size') || '20', 10) || 20));
      const search = (productsUrl.searchParams.get('search') || '').trim().toLowerCase();
      const category = productsUrl.searchParams.get('category') || '';
      const filtered = trainedModel.products.filter(product => {
        if (category && product.category !== category) return false;
        if (!search) return true;
        return [product.id, product.title, product.description, product.category, product.url, product.keywords, product.source]
          .some(value => String(value || '').toLowerCase().includes(search));
      });
      const total = filtered.length;
      return send(res, 200, {
        page,
        page_size: pageSize,
        total,
        total_pages: Math.ceil(total / pageSize),
        categories: Object.keys(trainedModel.advertisement_category_counts),
        products: filtered.slice((page - 1) * pageSize, page * pageSize),
      });
    }
    if (req.method === 'GET' && req.url === '/api/model') return send(res, 200, {
      version: trainedModel.version,
      trained_product_count: trainedModel.product_count,
      category_counts: trainedModel.category_counts,
      imported_ad_count: trainedModel.products.length,
      advertisement_category_counts: trainedModel.advertisement_category_counts,
      vocabulary_size: learnedIdf.size,
      trained_from: trainedModel.trained_from,
    });
    if (req.method === 'GET' && req.url === '/api/ads') return send(res, 200, { ads });
    if (req.method === 'POST' && req.url === '/api/ads') {
      const input = await readJson(req); const ad = { ...input, id: `ad-${Date.now()}`, created_at: new Date().toISOString() }; ads.push(ad); adCache.clear(); resultCache.clear(); return send(res, 201, { ok: true, ad });
    }
    const match = req.url.match(/^\/api\/ads\/([^/?]+)$/);
    if (match && req.method === 'GET') return send(res, 200, ads.find(ad => ad.id === decodeURIComponent(match[1])) || {});
    if (match && req.method === 'PUT') { const input = await readJson(req); const index = ads.findIndex(ad => ad.id === decodeURIComponent(match[1])); if (index < 0) return send(res, 404, { message: 'Iklan tidak ditemukan' }); ads[index] = { ...ads[index], ...input }; adCache.clear(); resultCache.clear(); return send(res, 200, { ok: true }); }
    if (match && req.method === 'DELETE') { const index = ads.findIndex(ad => ad.id === decodeURIComponent(match[1])); if (index >= 0) ads.splice(index, 1); adCache.clear(); resultCache.clear(); return send(res, 200, { ok: true }); }
    return send(res, 404, { message: 'Endpoint tidak ditemukan' });
  } catch (error) { return send(res, error.status || 500, { error_code: error.error_code || 'INTERNAL_ERROR', message: error.message || 'Terjadi kesalahan.' }); }
});
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(PORT, () => console.log(`API listening at http://localhost:${PORT}; target page URLs must use HTTPS`));
}
