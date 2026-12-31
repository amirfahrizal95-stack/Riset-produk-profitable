# Sirah Bergerak

Web app (PWA) untuk mengenalkan sirah kepada anak 1–5 tahun bersama orang tuanya. MVP: tema Tahun Gajah.

**Isi sirah BELUM DIVERIFIKASI USTADZ dan aktivitas belum diperiksa ahli tumbuh kembang. Jangan dirilis untuk umum dulu.**

## Mencoba

```bash
node sirah-anak/serve.mjs      # buka http://localhost:4173
node sirah-anak/uji/uji.mjs    # uji browser, perlu Playwright dan Chromium
```

Tidak ada proses build atau dependensi. Untuk dipasang di HP, folder ini harus dilayani lewat HTTPS; mode offline dan mikrofon tidak aktif di alamat HTTP biasa.

## Mengubah isi

- Konten: `content/tema/tahun-gajah.json`. Setiap `id_sumber` harus ada di `klaim` dan di `content/sumber.md`.
- Ilustrasi: `js/gambar.js`. Jangan menambah sosok manusia.
- Setelah mengubah berkas apa pun, naikkan `VERSI` di `sw.js`. Berkas baru juga harus masuk daftar `BERKAS`.

Dokumen: [PRD dan matriks](docs/PRD.md), [sumber sirah](content/sumber.md). Font Baloo 2 memakai lisensi OFL (`font/LISENSI-Baloo2.txt`).
