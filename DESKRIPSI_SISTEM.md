# Deskripsi Sistem Rekomendasi Iklan Kontekstual

## 1. Ringkasan

System Advertising adalah aplikasi web rekomendasi iklan perawatan kulit dan tubuh. Aplikasi membaca konten halaman artikel, mengenali topik dan istilah penting, lalu mencocokkannya dengan iklan serta produk di katalog. Hasilnya berisi tiga rekomendasi, kategori produk, alasan kecocokan, skor, dan tautan produk jika tersedia.

Sistem memakai pencocokan teks TF-IDF dan cosine similarity yang dibantu profil kategori hasil pelatihan dari katalog produk. Sistem tidak memakai cookie pelacak, profil pribadi, atau riwayat penelusuran pengguna.

## 2. Tujuan

- Menempatkan iklan produk yang berkaitan dengan topik artikel.
- Memisahkan rekomendasi menurut kategori, seperti sunscreen wajah, body wash, body scrub, bibir, tangan, kaki, dan kuku.
- Memberi tiga pilihan iklan untuk setiap analisis yang berhasil.
- Menunjukkan alasan kecocokan dan menyediakan tautan ke halaman produk apabila data katalog memilikinya.

## 3. Alur penggunaan

1. Pengguna membuka halaman **Analisis URL** dan memilih artikel/topik yang tersedia.
2. Frontend mengirim URL dan kategori topik ke API.
3. API mengambil halaman publik, memeriksa kelayakan URL, lalu mengekstrak judul, deskripsi, heading, dan teks utama.
4. Model membandingkan teks halaman dengan katalog iklan dan produk.
5. API mengirim tiga rekomendasi dengan kategori, skor kecocokan, istilah yang cocok, dan URL produk.
6. Halaman hasil menampilkan kartu rekomendasi dan grafik skor. Tautan **Lihat produk** membuka halaman produk di tab baru.

Saat ini antarmuka menyediakan pilihan artikel yang telah ditentukan di `src/App.jsx`; pengguna belum dapat mengetik URL bebas melalui form. API backend menerima URL melalui endpoint rekomendasi.

## 4. Cara kerja pencocokan dan skor

Model menghitung bobot istilah dari nama, deskripsi, kategori, dan bahan produk. TF-IDF memberi bobot lebih tinggi pada istilah yang lebih khas, sedangkan cosine similarity mengukur kemiripan antara teks artikel dan teks iklan.

Skor yang tampil menggabungkan kemiripan teks dengan kecocokan kategori. Kategori yang dipilih secara khusus mendapat bobot kategori lebih besar; topik umum seperti body care mendapat bobot yang lebih kecil. Skor ini adalah **indeks kecocokan**, bukan probabilitas klik atau prediksi penjualan.

Label mengikuti ketentuan sistem:

- **0–30%:** Kemiripan rendah
- **31–59%:** Cocok
- **60–100%:** Sangat cocok

Sistem mengurutkan kandidat berdasarkan kemiripan teks. Bila kategori utama tidak menyediakan tiga kandidat, sistem mengisi slot tersisa dari kategori dalam lingkup yang sama. Untuk perawatan tangan, kaki, atau kuku, sistem dapat mengisi kekurangan dengan produk tubuh terkait. Jika masih kurang, kandidat terdekat dari katalog digunakan.

## 5. Data dan model

Model dibangun dari dua berkas di folder `archive`:

| Dataset | Isi utama |
|---|---|
| `ecommerce_cosmetic_dataset.xlsx` | Nama, kategori/subkategori, merek, bahan, harga, rating, dan tautan produk kosmetik |
| `skincare_products_clean.csv` | Nama, jenis skincare, bahan, harga, dan URL produk |

Pelatihan terakhir memproses **13.725 produk** menjadi kandidat rekomendasi dan kosakata sekitar **14.485 istilah**. Kategori sumber dipetakan ke kategori aplikasi, seperti wajah, tubuh, rambut, bibir, makeup, body scrub, dan parfum. Rating dipakai sebagai informasi katalog saja; rating bukan label relevansi artikel–iklan.

Katalog rekomendasi memuat produk dari dataset bersama iklan awal aplikasi. Produk dataset digunakan dalam pemeringkatan, tetapi tidak ditampilkan sebagai baris yang dapat diedit pada halaman **Kelola Iklan**. Halaman itu mengelola iklan yang dibuat secara manual.

Data sumber tidak menyediakan label klik atau label kecocokan artikel–iklan. Karena itu model mempelajari kosakata dan pola kategori produk, bukan hubungan yang terukur antara artikel tertentu dan respons pengguna. Sebagian produk mungkin memiliki tautan, mata uang, atau kategori sumber yang kurang tepat; hasilnya perlu ditinjau sebelum dipakai sebagai kampanye komersial.

## 6. Fitur aplikasi

### Analisis artikel

- Pilihan artikel berdasarkan topik, termasuk sunscreen wajah/tubuh, body care, body lotion, body wash, body scrub, bibir, tangan, kaki, dan kuku.
- Tiga kartu rekomendasi dengan kategori, skor, alasan pencocokan, serta tautan produk bila tersedia.
- Grafik garis untuk membandingkan skor rekomendasi.

### Kelola iklan

- Melihat dan mencari iklan manual.
- Memfilter menurut kategori.
- Menambah, mengubah, dan menghapus iklan.
- Menyimpan URL tujuan iklan.

Perubahan iklan manual disimpan di memori proses API saat ini; perubahan akan hilang ketika proses API dimulai ulang.

## 7. Arsitektur dan berkas utama

- **Frontend:** React dan Vite (`src/App.jsx`, `src/styles.css`, `src/article.css`).
- **API/backend:** Node.js HTTP server (`server.js`).
- **Katalog iklan awal dan kategori:** `src/data/catalog.js`.
- **Skrip pelatihan:** `scripts/train-catalog-model.py`.
- **Model hasil pelatihan:** `src/data/trained-catalog-model.json`.
- **Integrasi frontend–API:** `src/services/api.js`.

Frontend dan API berjalan sebagai dua proses lokal terpisah.

## 8. Endpoint API

| Metode dan endpoint | Kegunaan |
|---|---|
| `POST /api/recommend` | Mengambil dan menganalisis URL, lalu mengembalikan rekomendasi |
| `GET /api/ads` | Mengambil iklan manual |
| `GET /api/ads/:id` | Mengambil iklan manual berdasarkan ID |
| `POST /api/ads` | Menambahkan iklan manual |
| `PUT /api/ads/:id` | Mengubah iklan manual |
| `DELETE /api/ads/:id` | Menghapus iklan manual |
| `GET /api/model` | Melihat versi model, jumlah produk, kategori, dan ukuran kosakata |

## 9. Validasi URL dan batas akses

Backend hanya menerima URL HTTPS publik tanpa username atau password. DNS dan setiap tujuan redirect diperiksa agar URL lokal/internal tidak dapat diambil. Redirect HTTP ditolak; halaman harus berjenis HTML atau teks biasa dan berukuran paling banyak 1 MB. Redirect dibatasi maksimal empat kali. Halaman yang meminta login, menolak akses otomatis, atau lambat merespons dapat gagal dianalisis.

Hasil analisis URL disimpan di cache memori selama 10 menit. Cache ini tidak menggunakan cookie atau pengenal pengguna.

## 10. Menjalankan sistem

Buka dua terminal PowerShell di folder proyek.

Terminal pertama:

```powershell
npm.cmd run api
```

Terminal kedua:

```powershell
npm.cmd run dev
```

Buka alamat Vite yang tampil di terminal kedua, biasanya `http://localhost:5173`. Jalankan hanya satu API pada port 8000; jika muncul `EADDRINUSE`, hentikan proses API yang lama dengan `Ctrl+C` sebelum menjalankan proses baru.

## 11. Memperbarui model

Pastikan kedua dataset tetap tersedia di folder `archive`, lalu jalankan:

```powershell
python scripts/train-catalog-model.py
```

Skrip akan memperbarui `src/data/trained-catalog-model.json`. Hentikan dan jalankan ulang API agar model baru dimuat.

## 12. Batasan

- Kualitas rekomendasi bergantung pada teks halaman yang berhasil diambil dan pemetaan kategori produk.
- Skor kecocokan bukan probabilitas klik; belum ada data tayangan dan klik untuk melatih atau mengukur CTR.
- Artikel dan topik di frontend saat ini berasal dari daftar pilihan yang ditentukan sebelumnya.
- Produk dataset digunakan untuk rekomendasi, tetapi tidak dapat dikelola satu per satu melalui halaman iklan manual.
- Katalog berisi data dari sumber dan mata uang berbeda; tautan serta detail produk sebaiknya diperiksa sebelum publikasi.
