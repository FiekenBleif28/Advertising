import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { api, CATEGORIES } from './services/api.js';
import './article.css';

const articleChoices = [
  { id: 'sunscreen-face', scope: 'face-sunscreen', group: 'Sunscreen wajah', title: 'Cara memilih sunscreen wajah', description: 'Panduan SPF 30+, broad-spectrum, dan tahan air untuk perlindungan wajah.', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-select-sunscreen' },
  { id: 'sunscreen-body', scope: 'body-sunscreen', group: 'Sunscreen tubuh', title: 'Perlindungan sunscreen untuk tubuh', description: 'Perlindungan kulit yang terpapar matahari; hasil hanya mencari iklan kategori tubuh.', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-select-sunscreen' },
  { id: 'body-dry-skin', scope: 'body-care', group: 'Body care', title: 'Tips merawat kulit tubuh kering', description: 'Tips dermatolog untuk mandi, pelembap, dan merawat kulit tubuh kering.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin' },
  { id: 'body-lotion', scope: 'body-lotion', group: 'Body lotion', title: 'Memilih pelembap dan body lotion', description: 'Cara memilih pelembap untuk kulit kering dan menjaga kelembapan setelah mandi.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer' },
  { id: 'body-wash', scope: 'body-wash', group: 'Body wash', title: 'Memilih body wash yang lembut', description: 'Panduan memilih pembersih dan body wash yang tidak membuat kulit terlalu kering.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer' },
  { id: 'body-scrub', scope: 'body-scrub', group: 'Body scrub', title: 'Cara aman melakukan eksfoliasi', description: 'Panduan scrub dan eksfoliasi lembut, termasuk kapan perlu memakai pelembap.', url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/routine/safely-exfoliate-at-home' },
  { id: 'lip-care', scope: 'lip-care', group: 'Perawatan tubuh lainnya', title: 'Tips merawat bibir kering', description: 'Panduan lip balm untuk bibir kering dan perlindungan bibir dari matahari.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/heal-dry-chapped-lips' },
  { id: 'hand-care', scope: 'hand-care', group: 'Perawatan tubuh lainnya', title: 'Tips merawat kulit tangan', description: 'Panduan hand cream dan perawatan kulit tangan yang kering setelah dicuci.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-tips-hands' },
  { id: 'foot-care', scope: 'foot-care', group: 'Perawatan tubuh lainnya', title: 'Tips merawat tumit dan kaki kering', description: 'Panduan merawat tumit pecah-pecah, memilih pelembap, dan membersihkan kaki.', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/dry-heels' },
  { id: 'nail-care', scope: 'nail-care', group: 'Perawatan tubuh lainnya', title: 'Tips merawat kuku sehat', description: 'Panduan menjaga kuku tangan dan kaki, kutikula, serta kebersihan kuku.', url: 'https://www.aad.org/public/everyday-care/nail-care-secrets/basics/healthy-nail-tips' },
];

const ANALYSIS_HISTORY_KEY = 'rona-analysis-history';
function readAnalysisHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(ANALYSIS_HISTORY_KEY) || '[]');
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

function Layout({ children }) {
  const [hasAnalysisHistory, setHasAnalysisHistory] = useState(() => readAnalysisHistory().length > 0);
  useEffect(() => {
    const updateHistoryState = () => setHasAnalysisHistory(readAnalysisHistory().length > 0);
    window.addEventListener('rona-history-updated', updateHistoryState);
    window.addEventListener('storage', updateHistoryState);
    return () => {
      window.removeEventListener('rona-history-updated', updateHistoryState);
      window.removeEventListener('storage', updateHistoryState);
    };
  }, []);
  return <>
    <header className="nav"><Link className="brand" to="/"><span className="brand-mark">S</span><span className="brand-copy">Rona<span>AD INTELLIGENCE</span></span></Link><span className="nav-note">Rekomendasi kontekstual untuk perawatan diri</span></header>
    <div className="app-shell">
      <aside className="sidebar">
        <p className="sidebar-heading">MENU UTAMA</p>
        <nav aria-label="Navigasi utama">
          <NavLink to="/dashboard"><svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>Dashboard</NavLink>
          
          <NavLink to="/" end><svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 12l2-2 2 1 2-3"/></svg>Analisis URL</NavLink>
          
          <NavLink to="/iklan"><svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5 12 4l9 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5z"/><path d="M3 9h18M9 9v2a3 3 0 0 0 6 0V9"/></svg>Kelola Iklan</NavLink>
          {hasAnalysisHistory && <NavLink to="/riwayat-analisis"><svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>Hasil Analisis Seluruh Iklan URL</NavLink>}
          <NavLink to="/produk-pelatihan"><svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>Seluruh Produk Pelatihan</NavLink>
        </nav>
      </aside>
      <main>{children}</main>
    </div>
    <footer>Rekomendasi kontekstual yang mengutamakan privasi.</footer>
  </>;
}

function matchBand(score) {
  const rounded = Math.round(Math.max(0, Math.min(100, score)));
  if (rounded <= 30) return { key: 'low', label: 'Kemiripan rendah', explanation: 'Skor gabungan kategori dan istilah artikel masih rendah.' };
  if (rounded <= 59) return { key: 'mid', label: 'Cocok', explanation: 'Kategori produk dan konteks artikel cukup sesuai.' };
  return { key: 'high', label: 'Sangat cocok', explanation: 'Kategori produk sesuai dan istilah artikel menunjukkan kecocokan kuat.' };
}

function adDescription(ad) {
  const description = String(ad.description || '')
    .split(/\s*[·|]\s*/)
    .filter(part => !/^(merek|harga|rating)\s*:/i.test(part))
    .join(' · ');
  return description || `${ad.category} untuk membantu melengkapi rutinitas perawatan harian.`;
}

function Home() {
  const [selected, setSelected] = useState('');
  const [choicesOpen, setChoicesOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('');
  const selectedArticle = articleChoices.find(item => item.id === selected);
  const categoryArticles = selectedCategory === 'Wajah'
    ? articleChoices.filter(item => item.scope === 'face-sunscreen')
    : selectedCategory === 'Badan'
      ? articleChoices.filter(item => item.scope.startsWith('body-'))
      : selectedCategory === 'Perawatan Kulit Lainnya'
        ? articleChoices.filter(item => ['lip-care', 'hand-care', 'foot-care', 'nail-care'].includes(item.scope))
        : [];

  async function submit(event) {
    event.preventDefault();
    setError('');
    const article = articleChoices.find(item => item.id === selected);
    if (!article) { setError('Pilih salah satu artikel terlebih dahulu.'); return; }
    setBusy(true);
    try {
      const result = await api.analyze(article.url, article.scope);
      result.selected_article = article.title;
      result.selected_topic = article.group;
      result.analysis_id = Date.now() + '-' + Math.random().toString(36).slice(2);
      result.analyzed_at = new Date().toISOString();
      const history = readAnalysisHistory();
      history.unshift(result);
      try {
        localStorage.setItem(ANALYSIS_HISTORY_KEY, JSON.stringify(history));
        window.dispatchEvent(new Event('rona-history-updated'));
      } catch {
        setError('Analisis berhasil, tetapi riwayat tidak dapat disimpan di browser ini.');
      }
      sessionStorage.setItem('rona-result', JSON.stringify(result));
      navigate('/hasil');
    } catch (err) {
      setError(err.error_code === 'INVALID_URL' ? 'Alamat artikel tidak valid.' : err.error_code === 'NETWORK_BLOCKED' ? 'Backend tidak dapat mengakses internet. Periksa jaringan server.' : err.error_code === 'UNREACHABLE' ? err.message || 'Artikel tidak dapat dijangkau.' : err.error_code === 'NO_RELEVANT_AD' ? 'Belum ada iklan yang cocok dengan artikel ini.' : err.message || 'Terjadi kendala. Silakan coba lagi.');
    } finally { setBusy(false); }
  }

  return <section className="hero"><div className="hero-kicker"><span className="status-dot"/> REKOMENDASI IKLAN KONTEKSTUAL</div><h1>Temukan produk yang<br/><em>nyambung dengan topik.</em></h1><p className="intro">Pilih artikel perawatan. Kami membaca konteksnya lalu mencarikan produk yang paling relevan dari katalog.</p>
    <form className="url-form article-picker" onSubmit={submit}>
      <div className="picker-step"><span>01</span><div><b>Pilih kategori</b><small>Tentukan area perawatan yang ingin dilihat</small></div></div><div className="picker-toolbar">
        <label className="picker-category">Pilih kategori perawatan
          <select value={selectedCategory} onChange={event => { setSelectedCategory(event.target.value); setSelected(''); setError(''); setChoicesOpen(Boolean(event.target.value)); }}>
            <option value="">Pilih kategori</option>
            <option value="Wajah">Wajah</option>
            <option value="Badan">Badan</option>
            <option value="Perawatan Kulit Lainnya">Perawatan Kulit Lainnya</option>
          </select>
        </label>
        <button className="article-picker-toggle" type="button" aria-expanded={choicesOpen} aria-controls="article-options" onClick={() => setChoicesOpen(open => !open)}>
          <span className="picker-toggle-title">Pilih artikel berdasarkan topik</span>
          <span className="picker-toggle-summary">{selectedArticle ? `${selectedArticle.group} · ${selectedArticle.title}` : 'Tekan untuk melihat pilihan link URL'}</span>
          <span className="picker-chevron" aria-hidden="true">{choicesOpen ? '↑' : '↓'}</span>
        </button>
        <button className="analyze-button" type="submit" disabled={busy || !selected}>{busy ? 'Menganalisis…' : 'Cari kecocokan iklan'} <span aria-hidden="true">→</span></button>
      </div>
      {choicesOpen && <fieldset className="article-options-panel" id="article-options"><legend className="sr-only">Pilih artikel berdasarkan topik</legend><div className="picker-step"><span>02</span><div><b>Pilih artikel</b><small>Pilih satu artikel sebagai konteks rekomendasi</small></div></div><div className="article-options">{categoryArticles.map(article => <label className={`article-option ${selected === article.id ? 'selected' : ''}`} key={article.id}><input type="radio" name="article" value={article.id} checked={selected === article.id} onChange={() => { setSelected(article.id); setError(''); setChoicesOpen(false); }}/><span className="article-copy"><b className="tag">{article.group}</b><strong>{article.title}</strong><span>{article.description}</span><small>{new URL(article.url).hostname}</small></span></label>)}</div></fieldset>}
      {selectedArticle && <p className="selected-url">Artikel terpilih: <a href={selectedArticle.url} target="_blank" rel="noreferrer">lihat sumber artikel ↗</a></p>}
      {error && <p className="error" role="alert">{error}</p>}
      <small className="privacy-note">Artikel berasal dari sumber publik. Tidak memakai cookie pelacak atau profil pribadi.</small>
    </form><div className="trust"><span>✳</span> Kontekstual · Tanpa cookie pelacak · Tanpa profil pribadi</div>
  </section>;
}

function Results() {
  const navigate = useNavigate();
  const [data] = useState(() => { try { return JSON.parse(sessionStorage.getItem('rona-result')); } catch { return null; } });
  useEffect(() => { if (!data) navigate('/'); }, [data, navigate]);
  if (!data) return null;
  const items = [...(data.recommendations || [])].sort((a, b) => (b.score ?? b.similarity_score ?? 0) - (a.score ?? a.similarity_score ?? 0));
  const empty = !items.length;
  return <section className="content"><button className="back" onClick={() => navigate('/')}>← Pilih artikel lain</button><p className="eyebrow">HASIL ANALISIS</p><h1>{empty ? 'Tidak ada iklan yang cocok' : data.page_title}</h1><p className="muted">{data.selected_article && <><b>Artikel pilihan:</b> {data.selected_article}<br/></>}{data.url}</p>
    {!empty && <><div className="chips"><b>Topik pilihan: {data.selected_topic || 'Perawatan kulit'}</b><b>Topik artikel terdeteksi: {data.detected_topic || 'perawatan tubuh'}</b>{data.keywords?.map(k => <span key={k}>{k}</span>)}</div>
      <div className="result-head"><div><h2>Produk yang direkomendasikan</h2><small>Diurutkan dari skor kecocokan tertinggi</small></div><small>Skor adalah indikator kecocokan, bukan peluang pembelian</small></div><div className="cards">{items.map((ad, index) => { const score = Math.max(0, Math.min(100, (ad.score ?? ad.similarity_score ?? 0) * 100)); const band = matchBand(score); return <article className="ad-card" key={ad.ad_id}><div className="card-top"><span className="tag">{index === 0 ? 'Pilihan utama' : `Pilihan ${index + 1}`} · {ad.category}</span><b>{Math.round(score)}%</b></div><h3>{ad.title}</h3><span className={`match-band level-${band.key}`}>{band.label}</span><p className="match-explanation">{band.explanation}</p><p>{adDescription(ad)}</p><p className="ad-reason"><b>Kenapa cocok?</b> {ad.reason || 'Dipilih berdasarkan kemiripan konteks halaman.'}</p>{ad.url && <a className="product-destination" href={ad.url} target="_blank" rel="noreferrer">Lihat produk <span aria-hidden="true">↗</span></a>}</article>; })}</div>
      <div className="result-head chart-heading"><h2>Grafik garis kecocokan iklan</h2><small>Urutan kiri ke kanan: skor terkecil ke terbesar</small></div>
      <div className="match-scale" aria-label="Kategori skor kecocokan"><span className="level-low"><b>0%–30%</b> Kemiripan rendah</span><span className="level-mid"><b>31%–59%</b> Cocok</span><span className="level-high"><b>60%–100%</b> Sangat cocok</span></div>
      <MatchLineChart items={items}/></>}
    {empty && <div className="empty"><p>Konten halaman belum cukup berkaitan dengan iklan di katalog.</p></div>}<button className="secondary" onClick={() => navigate('/')}>Analisis artikel lain</button>
  </section>;
}

function AnalysisHistory() {
  const [records, setRecords] = useState(() => readAnalysisHistory());
  useEffect(() => {
    const refreshHistory = () => setRecords(readAnalysisHistory());
    window.addEventListener('rona-history-updated', refreshHistory);
    window.addEventListener('storage', refreshHistory);
    return () => {
      window.removeEventListener('rona-history-updated', refreshHistory);
      window.removeEventListener('storage', refreshHistory);
    };
  }, []);
  return <section className="content"><p className="eyebrow">RIWAYAT ANALISIS</p><h1>Hasil Analisis Seluruh Iklan URL</h1><p className="muted">Hanya analisis URL yang berhasil diselesaikan tersimpan di sini.</p>
    {!records.length && <div className="empty"><p>Belum ada hasil analisis tersimpan. Analisis URL terlebih dahulu untuk mengisi halaman ini.</p></div>}
    <div className="history-list">{records.map((record, index) => {
      const items = record.recommendations || [];
      const analyzedAt = record.analyzed_at ? new Date(record.analyzed_at) : null;
      return <details className="history-entry" key={record.analysis_id || record.url + index} open={index === 0}>
        <summary><span className="history-summary-copy"><b>{record.page_title || record.selected_article || record.url}</b><small>{record.url}</small></span><span className="history-summary-meta">{analyzedAt && <time dateTime={analyzedAt.toISOString()}>{analyzedAt.toLocaleString('id-ID')}</time>}<span>{items.length} rekomendasi</span></span></summary>
        <div className="history-entry-content">
          <p className="muted"><b>Artikel:</b> {record.selected_article || record.page_title}<br/><b>Topik:</b> {record.selected_topic || record.detected_topic}</p>
          <div className="cards">{items.map((ad, adIndex) => {
            const score = Math.max(0, Math.min(100, (ad.score ?? ad.similarity_score ?? 0) * 100));
            const band = matchBand(score);
            return <article className="ad-card" key={ad.ad_id || ad.title + adIndex}><div className="card-top"><span className="tag">Peringkat {adIndex + 1} · {ad.category}</span><b>{Math.round(score)}%</b></div><h3>{ad.title}</h3><span className={'match-band level-' + band.key}>{band.label}</span><p>{adDescription(ad)}</p><p className="ad-reason">Alasan kecocokan: {ad.reason || 'Dipilih berdasarkan kemiripan konteks halaman.'}</p></article>;
          })}</div>
        </div>
      </details>;
    })}</div>
  </section>;
}

function MatchLineChart({ items }) {
  const width = Math.max(600, items.length * 190 + 80);
  const height = 365;
  const left = 54, right = width - 30, top = 30, bottom = 245;
  const points = items.map((item, index) => {
    const score = Math.max(0, Math.min(100, (item.score ?? item.similarity_score ?? 0) * 100));
    return { item, score, x: items.length === 1 ? (left + right) / 2 : left + (right - left) * index / (items.length - 1), y: bottom - (bottom - top) * score / 100 };
  });
  const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  return <div className="line-chart-shell"><svg className="match-line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik garis yang membandingkan skor kecocokan setiap iklan" style={{ width: `${width}px` }}>
    <text className="chart-axis-title" x="12" y="18">Skor kecocokan</text>
    {[0, 25, 50, 75, 100].map(tick => { const y = bottom - (bottom - top) * tick / 100; return <g key={tick}><line className="chart-grid" x1={left} x2={right} y1={y} y2={y}/><text className="chart-tick" x={left - 10} y={y + 4} textAnchor="end">{tick}%</text></g>; })}
    <line className="chart-axis" x1={left} x2={right} y1={bottom} y2={bottom}/>
    {points.length > 1 && <path className="chart-line" d={line}/>}
    {points.map((point, index) => { const words = point.item.title.split(' '); const lines = []; let current = ''; words.forEach(word => { if (`${current} ${word}`.trim().length > 19 && current) { lines.push(current); current = word; } else current = `${current} ${word}`.trim(); }); if (current) lines.push(current); const band = matchBand(point.score); return <g key={point.item.ad_id}><line className="chart-stem" x1={point.x} x2={point.x} y1={bottom} y2={point.y}/><circle className="chart-dot" cx={point.x} cy={point.y} r="6"><title>{`${point.item.title}: ${point.score.toFixed(1)}% (${band.label}) · ${point.item.category}`}</title></circle><text className="chart-value" x={point.x} y={point.y - 12} textAnchor="middle">{point.score.toFixed(1)}%</text><text className="chart-name" x={point.x} y={bottom + 23} textAnchor="middle">{lines.slice(0, 2).map((part, lineIndex) => <tspan key={lineIndex} x={point.x} dy={lineIndex ? 15 : 0}>{part}</tspan>)}</text><text className="chart-category" x={point.x} y={bottom + 63} textAnchor="middle">{point.item.category}</text></g>; })}
    <text className="chart-direction" x={left} y={height - 8}>SKOR TERENDAH</text><text className="chart-direction" x={right} y={height - 8} textAnchor="end">SKOR TERTINGGI</text>
  </svg></div>;
}

function Dashboard() {
  const [model, setModel] = useState(null);
  const [manualAdCount, setManualAdCount] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([api.getModel(), api.listAds()])
      .then(([modelData, adsData]) => {
        if (!active) return;
        setModel(modelData);
        setManualAdCount(Array.isArray(adsData) ? adsData.length : (adsData.ads || []).length);
      })
      .catch(() => { if (active) setError('Data pembelajaran belum dapat dimuat. Pastikan API berjalan.'); });
    return () => { active = false; };
  }, []);
  const categoryRows = Object.entries(model?.category_counts || {})
    .map(([key, count]) => ({ key, count, label: ({ face: 'Wajah', body: 'Tubuh', hair: 'Rambut', lip: 'Bibir', other: 'Lainnya' })[key] || key }))
    .sort((a, b) => b.count - a.count);
  const largestCategory = Math.max(1, ...categoryRows.map(row => row.count));
  const totalProducts = categoryRows.reduce((sum, row) => sum + row.count, 0);
  return <section className="content dashboard"><p className="eyebrow">RINGKASAN SISTEM</p><div className="title-row"><div><h1>Dashboard</h1><p className="muted">Ringkasan data yang dipelajari model rekomendasi iklan.</p></div></div>
    {error && <p className="error" role="alert">{error}</p>}
    {!model && !error && <p className="muted">Memuat data pembelajaran…</p>}
    {model && <>
      <div className="dashboard-metrics">
        <article className="dashboard-metric"><span>Produk untuk pelatihan</span><strong>{model.trained_product_count.toLocaleString('id-ID')}</strong><small>Produk dalam dataset pembelajaran</small></article>
        <article className="dashboard-metric"><span>Kosakata model</span><strong>{model.vocabulary_size.toLocaleString('id-ID')}</strong><small>Istilah berbobot yang dikenali model</small></article>
        <article className="dashboard-metric"><span>Produk katalog rekomendasi</span><strong>{model.imported_ad_count.toLocaleString('id-ID')}</strong><small>Kandidat iklan dari dataset</small></article>
        <article className="dashboard-metric"><span>Iklan yang dikelola</span><strong>{manualAdCount.toLocaleString('id-ID')}</strong><small>Iklan manual dalam sesi backend ini</small></article>
      </div>
      <div className="dashboard-section">
        <div className="result-head"><h2>Komposisi data pembelajaran</h2><small>{totalProducts.toLocaleString('id-ID')} produk menurut kategori</small></div>
        <div className="learning-bars">{categoryRows.map(row => <div className="learning-row" key={row.key}><div className="learning-row-label"><b>{row.label}</b><span>{row.count.toLocaleString('id-ID')} produk · {totalProducts ? Math.round(row.count / totalProducts * 100) : 0}%</span></div><div className="learning-track"><span style={{ width: (row.count / largestCategory * 100) + '%' }} /></div></div>)}</div>
      </div>
      <div className="dashboard-section">
        <div className="result-head"><h2>Bagaimana model belajar</h2><small>Model katalog v{model.version}</small></div>
        <div className="learning-steps">
          <article><b>01 · Data produk</b><p>Nama, deskripsi, kategori, dan bahan produk dari dataset dipakai untuk membangun kosakata serta profil kategori.</p></article>
          <article><b>02 · Pencocokan konteks</b><p>Teks artikel dibandingkan dengan produk memakai bobot istilah TF-IDF dan cosine similarity.</p></article>
          <article><b>03 · Rekomendasi</b><p>Kecocokan teks digabung dengan kategori yang dipilih, lalu sistem menampilkan iklan dengan skor tertinggi.</p></article>
        </div>
        <div className="learning-sources"><b>Sumber data</b>{(model.trained_from || []).map(source => <span key={source}>{source}</span>)}</div>
        <p className="learning-note">Angka ini menjelaskan dataset pelatihan saat ini. Model belum belajar otomatis dari URL yang dianalisis atau perilaku pengguna.</p>
      </div>
    </>}
  </section>;
}

function TrainingProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      api.getTrainingProducts({ page, pageSize: 20, search, category })
        .then(result => { if (active) setData(result); })
        .catch(() => { if (active) setError('Data produk pelatihan gagal dimuat. Pastikan API berjalan.'); })
        .finally(() => { if (active) setLoading(false); });
    }, search ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, search, category]);
  const totalPages = data?.total_pages || 0;
  return <section className="content training-products"><p className="eyebrow">DATA PEMBELAJARAN MODEL</p><h1>Seluruh Produk Pelatihan</h1><p className="muted">Jelajahi produk dari dataset yang dipakai untuk membangun kosakata dan kategori model rekomendasi.</p>
    <div className="training-product-toolbar">
      <input aria-label="Cari produk pelatihan" placeholder="Cari nama, deskripsi, keyword, atau sumber…" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }}/>
      <select aria-label="Filter kategori produk pelatihan" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}><option value="">Semua kategori</option>{(data?.categories || []).map(item => <option key={item} value={item}>{item}</option>)}</select>
    </div>
    <div className="training-product-status"><b>{data ? data.total.toLocaleString('id-ID') : '—'} produk</b><span>{loading ? 'Memuat data…' : 'Data bersumber dari dataset pelatihan model.'}</span></div>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="table-wrap training-product-table"><table><thead><tr><th>ID</th><th>Produk dan deskripsi dataset</th><th>Kategori</th><th>Kata kunci</th><th>Sumber</th><th>URL produk</th></tr></thead><tbody>
      {(data?.products || []).map(product => <tr key={product.id}><td>{product.id}</td><td><b>{product.title}</b><br/><span>{product.description || '—'}</span></td><td><span className="tag">{product.category}</span></td><td><details className="product-keywords"><summary>Lihat kata kunci</summary><p>{product.keywords || '—'}</p></details></td><td>{product.source || '—'}</td><td>{product.url ? <a href={product.url} target="_blank" rel="noreferrer">Buka URL ↗</a> : '—'}</td></tr>)}
      {!loading && !error && !data?.products?.length && <tr><td colSpan="6">Tidak ada produk yang cocok dengan pencarian.</td></tr>}
    </tbody></table></div>
    <div className="training-pagination"><button className="secondary" disabled={page <= 1 || loading} onClick={() => setPage(current => current - 1)}>Sebelumnya</button><span>Halaman {totalPages ? page : 0} dari {totalPages}</span><button className="secondary" disabled={!totalPages || page >= totalPages || loading} onClick={() => setPage(current => current + 1)}>Berikutnya</button></div>
  </section>;
}

function Ads() {
  const [ads, setAds] = useState([]), [query, setQuery] = useState(''), [category, setCategory] = useState('Semua kategori'), [editing, setEditing] = useState(null), [notice, setNotice] = useState('');
  async function refresh() { try { const result = await api.listAds(); setAds(Array.isArray(result) ? result : result.ads || []); } catch { setNotice('Iklan gagal dimuat. Silakan coba lagi.'); } }
  useEffect(() => { refresh(); }, []);
  async function save(event) { event.preventDefault(); const payload = Object.fromEntries(new FormData(event.currentTarget).entries()); try { await api.saveAd(payload, editing?.id); setEditing(null); setNotice('Iklan berhasil disimpan.'); refresh(); } catch { setNotice('Iklan gagal disimpan.'); } }
  async function remove(ad) { if (!window.confirm(`Hapus iklan “${ad.title}”?`)) return; try { await api.deleteAd(ad.id); setNotice('Iklan berhasil dihapus.'); refresh(); } catch { setNotice('Iklan gagal dihapus.'); } }
  const filtered = ads.filter(ad => (ad.title + ad.description).toLowerCase().includes(query.toLowerCase()) && (category === 'Semua kategori' || ad.category === category));
  return <section className="content"><p className="eyebrow">RUANG KURASI</p><div className="title-row"><div><h1>Kelola iklan</h1><p className="muted">Atur katalog produk perawatan yang tampil sesuai konteks.</p></div><button onClick={() => setEditing({})}>+ Tambah iklan</button></div>{notice && <p className="notice" role="status">{notice}</p>}
    <div className="filters"><input aria-label="Cari iklan" placeholder="Cari nama atau deskripsi…" value={query} onChange={event => setQuery(event.target.value)}/><select aria-label="Filter kategori" value={category} onChange={event => setCategory(event.target.value)}><option>Semua kategori</option>{CATEGORIES.map(item => <option key={item}>{item}</option>)}</select></div>
    <div className="table-wrap"><table><thead><tr><th>Nama iklan</th><th>Kategori</th><th>Deskripsi</th><th>Aksi</th></tr></thead><tbody>{filtered.map(ad => <tr key={ad.id}><td><b>{ad.title}</b></td><td><span className="tag">{ad.category}</span></td><td>{ad.description}</td><td><button className="text-btn" onClick={() => setEditing(ad)}>Edit</button><button className="text-btn danger" onClick={() => remove(ad)}>Hapus</button></td></tr>)}{!filtered.length && <tr><td colSpan="4">Belum ada iklan pada pencarian ini.</td></tr>}</tbody></table></div>
    {editing && <div className="overlay" role="presentation" onMouseDown={event => event.target === event.currentTarget && setEditing(null)}><form className="modal" onSubmit={save}><button type="button" className="close" onClick={() => setEditing(null)} aria-label="Tutup">×</button><p className="eyebrow">KATALOG PERAWATAN</p><h2>{editing.id ? 'Edit iklan' : 'Tambah iklan'}</h2><label>Nama iklan<input name="title" defaultValue={editing.title || ''} required maxLength="100"/></label><label>Deskripsi<textarea name="description" defaultValue={editing.description || ''} required rows="4" maxLength="500"/></label><label>URL iklan<input name="url" type="url" defaultValue={editing.url || ''} placeholder="https://contoh.id/produk"/><small>Masukkan tautan halaman produk atau tujuan iklan.</small></label><label>Kategori<select name="category" defaultValue={editing.category || CATEGORIES[0]} required>{CATEGORIES.map(item => <option key={item}>{item}</option>)}</select></label><button type="submit">Simpan iklan</button></form></div>}
  </section>;
}

export default function App() { return <Layout><Routes><Route path="/" element={<Home/>}/><Route path="/hasil" element={<Results/>}/><Route path="/riwayat-analisis" element={<AnalysisHistory/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/produk-pelatihan" element={<TrainingProducts/>}/><Route path="/iklan" element={<Ads/>}/></Routes></Layout>; }
