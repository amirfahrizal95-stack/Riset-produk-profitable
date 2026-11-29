# Riset Produk Profitable

Repo ini berisi dua tools:

- **Riset Produk** (`/`) — top 10 produk fisik & digital yang terbukti laku 30 hari terakhir.
- **Riset Selebgram** (`/selebgram.html`) — mencari akun Instagram ≥ 20 ribu followers yang **belum punya produk digital/link jualan di bio**, lengkap dengan niche, rekomendasi produk, kerangka landing page, dan draft DM penawaran. Dibuat untuk prospek jasa pembuatan produk digital "siap jual + landing page". Lihat [bagian Riset Selebgram](#riset-selebgram).

Platform web untuk meriset **top 10 produk (fisik maupun digital) yang terbukti laku dalam 30 hari terakhir**.
Pengguna cukup mengetik niche/keyword; platform menelusuri berbagai sumber, lalu menampilkan peringkat lengkap dengan bukti dan tautannya.

## Cara kerja

1. **Konektor API (opsional)** — bila kuncinya diisi, data diambil langsung dari:
   - **Etsy Open API v3**: listing aktif untuk keyword, diurutkan menurut jumlah favorit.
   - **Meta (Facebook) Ad Library API**: iklan yang tayang 30 hari terakhir, dikelompokkan per pengiklan (jumlah iklan, lama tayang, jangkauan).
2. **Riset web langsung** — Claude memakai web search & web fetch untuk mencari bukti di Facebook Ad Library, Etsy, Amazon Best Sellers / Movers & Shakers, TikTok Shop & Creative Center, Gumroad, Shopee/Tokopedia, Google Trends, dan laporan tren bulan berjalan. Progres pencarian tampil langsung di layar.
3. **Penyusunan peringkat** — catatan riset diubah menjadi laporan terstruktur (skema tervalidasi): skor bukti, tingkat keyakinan, harga, perkiraan margin, persaingan, cara mulai, risiko, dan daftar bukti. Tautan bukti yang benar-benar muncul di hasil pencarian/API diberi tanda ✓.

Fitur lain: filter fisik/digital, pilihan pasar, riwayat riset (di browser), ekspor CSV/JSON, cache 6 jam, kode akses opsional.

## Menjalankan

Butuh Node.js 22+.

```bash
npm install
cp .env.example .env    # isi ANTHROPIC_API_KEY
npm start               # buka http://localhost:3000
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `ANTHROPIC_API_KEY` | ya | Kunci Claude API; web search harus aktif di organisasi Anda |
| `ETSY_API_KEY` | tidak | Mengaktifkan konektor Etsy |
| `META_ACCESS_TOKEN`, `META_AD_COUNTRIES` | tidak | Mengaktifkan konektor Meta Ad Library |
| `ACCESS_CODE` | tidak | Sangat disarankan bila di-deploy publik, agar kuota API tidak dipakai orang lain |
| `RESEARCH_MODEL`, `RESEARCH_EFFORT`, `MAX_WEB_SEARCHES`, `MAX_WEB_FETCHES` | tidak | Mengatur kedalaman (dan biaya) riset |

Satu riset biasanya memakan 2–5 menit dan memakai belasan pencarian web; biayanya mengikuti tarif Claude API.

Deploy: aplikasi ini server Node biasa (`npm start`, port dari `PORT`) — bisa dijalankan di Railway, Render, Fly.io, atau VPS. Platform serverless dengan batas waktu pendek tidak cocok karena riset berjalan beberapa menit.

## Batasan yang perlu diketahui

- **"Terbukti profitable" adalah kesimpulan dari sinyal publik**, bukan laporan laba. Tidak ada marketplace yang membuka laba penjual; yang dipakai adalah proxy: iklan yang terus dibayar, badge terlaris, jumlah ulasan/favorit, dan peringkat. Selalu buka tautan buktinya.
- **Meta Ad Library API** hanya menyediakan iklan komersial yang tayang di Uni Eropa/UK. Untuk negara lain, platform bergantung pada apa yang bisa ditemukan lewat pencarian web (halaman Ad Library sendiri sulit dibaca mesin).
- **Etsy** tidak membuka angka penjualan per listing lewat API; favorit dipakai sebagai proxy.
- Hasil bisa berbeda antar-riset karena bergantung pada hasil pencarian saat itu. Bila bukti yang layak kurang dari 10 produk, laporan sengaja menampilkan lebih sedikit daripada mengisi dengan tebakan.

## Riset Selebgram

### Alur kerja

1. **Cari kandidat** — dari niche/keyword (pencarian akun + hashtag Instagram lewat Apify; bila Apify tidak aktif, lewat pencarian web Claude) **atau** tempel daftar username (`@nama`, `instagram.com/nama`, dipisah baris/koma; maks. 200).
2. **Baca profil** — followers, bio, link bio, kategori, 12 postingan terbaru (Apify, atau Instagram Graph API).
3. **Saring** — buang akun privat dan di bawah batas followers (default 20.000).
4. **Periksa link bio** — link dibuka (Linktree, lynk.id, s.id, Beacons, dll.) dan dicari tanda produk digital: link ke Gumroad/Mayar/KaryaKarsa/Scalev/kelas online, atau kata seperti *e-book, kelas online, template, preset, webinar*. Hasilnya:
   - **Tanpa link bio** / **Link tanpa produk digital** → prospek
   - **Link perlu dicek manual** → halaman tidak bisa dibuka otomatis (disembunyikan kecuali dicentang)
   - **Sudah punya produk digital** → dibuang (alasannya ditampilkan di panel "Akun yang disaring")
5. **Niche & skor prospek (0–100)** — engagement rate (30), ukuran audiens (20), celah produk (20), potensi monetisasi niche (20), keaktifan posting (10). Rincian skor muncul saat kursor diarahkan ke angka skor.
6. **Rekomendasi** — 3 ide produk digital (format & harga Rupiah), kerangka landing page (headline, urutan section, CTA), dan DM penawaran personal. Ditulis Claude bila `ANTHROPIC_API_KEY` diisi; bila tidak, memakai template dari 20 niche bawaan (`src/creators/niche.js`).

Fitur lain: status lead per akun (Baru → Dihubungi → Tertarik → Deal / Tidak tertarik) + catatan, tersimpan di browser; filter niche/status; urutkan menurut skor/followers/engagement; ekspor CSV (siap dibuka di Excel/Google Sheets) & JSON; riwayat 5 riset terakhir; tombol **Lihat contoh** dengan data fiktif tanpa kunci API apa pun.

### Sumber data & konfigurasi

| Variabel | Fungsi |
|---|---|
| `APIFY_TOKEN` | **Disarankan.** Satu-satunya opsi yang bisa *mencari* akun dari keyword sekaligus membaca profil dengan akurat. Memakai actor `apify/instagram-search-scraper`, `instagram-hashtag-scraper`, `instagram-profile-scraper` (bayar per hasil di Apify). |
| `IG_GRAPH_TOKEN` + `IG_BUSINESS_ID` | Alternatif resmi & gratis (Business Discovery), tetapi hanya untuk mode **daftar username** dan hanya bisa membaca akun Business/Creator. |
| `ANTHROPIC_API_KEY` | Rekomendasi & DM ditulis AI. Tanpa Apify/Graph API, juga dipakai untuk mencari kandidat lewat web (followers bersifat perkiraan & ditandai "Data perkiraan"). |

### Batasan

- Instagram tidak punya API publik untuk mencari akun berdasarkan niche; pencarian memakai scraper pihak ketiga (Apify) atau pencarian web. Patuhi ketentuan Instagram dan aturan perlindungan data pribadi saat menyimpan & memakai data.
- Deteksi "tanpa produk digital" bersifat otomatis: produk yang dijual lewat DM/WA tanpa kata kunci di bio tidak akan terdeteksi. Selalu cek profil sebelum menghubungi.
- Kirim DM secara manual dan personal. DM massal/otomatis berisiko membuat akun Anda dibatasi Instagram.

## Pengembangan

```bash
npm test                                             # uji pipeline terhadap server Claude API tiruan
MOCK_FIXTURE=test/mock-fixture.json npm start        # menjalankan UI dengan data tiruan (tanpa kunci API)
```

Struktur: `server.js` (Express + SSE), `src/research.js` (pipeline riset produk), `src/connectors/` (Etsy, Meta), `src/schema.js` (skema laporan), `src/creators/` (riset selebgram: `pipeline.js`, `links.js` deteksi link bio, `niche.js` katalog niche, `analyze.js` rekomendasi, `sources/` Apify & Graph API), `public/` (antarmuka). Data contoh selebgram (fiktif): `test/creators-fixture.json`.
