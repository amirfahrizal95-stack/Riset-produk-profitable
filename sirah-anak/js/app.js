// Navigasi, layar orang tua, dan alur sesi.
{
  const { objek, adegan, ikon } = Sirah.gambar, S = Sirah.simpan, A = Sirah.suara;
  const app = document.getElementById('app'), $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
  const LEVEL = { S: 'Sensori', SM: 'Sensori-motor', PM: 'Perseptual-motor', K: 'Kognitif' };
  const ASPEK = { MK: 'Motorik kasar', MH: 'Motorik halus', BB: 'Bicara-bahasa', SK: 'Sosialisasi-kemandirian' };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let tema, sesi = null, rekamJalan = null;
  const durasi = u => { const d = tema.usia[u].durasi, v = S.ambil('durasi')[u]; return v >= d.min && v <= d.maks ? v : d.bawaan; };
  const label = m => `<ul class="label">${`<li class="lv">${LEVEL[m.level]}</li>` + m.aspek.map(a => `<li>${ASPEK[a]}</li>`).join('')}</ul>`;
  const daftar = a => a.map(x => `<li>${esc(x)}</li>`).join('');
  const kepala = (judul, kembali = true) => `<header class="kepala">${kembali ? `<button class="bulat" data-kembali aria-label="Kembali">${ikon.kembali}</button>` : ''}<h1>${judul}</h1></header>`;

  // ---------- Navigasi ----------
  const layar = {};
  const tampil = (st, fokus = true) => {
    A.berhenti(); A.hentikanRekam();
    document.body.className = S.ambil('wajah') ? '' : 'tanpa-wajah';
    app.className = 'ortu'; layar[st.n](st); scrollTo(0, 0);
    $$('[data-kembali]').forEach(b => { b.onclick = () => history.length > 1 && st.n !== 'beranda' && history.state?.d ? history.back() : pergi('beranda', {}, true); });
    if (fokus) { const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  };
  const pergi = (n, isi = {}, ganti) => { const st = { n, ...isi, d: ganti ? (history.state?.d || 0) : (history.state?.d || 0) + 1 }; history[ganti ? 'replaceState' : 'pushState'](st, ''); tampil(st); };
  addEventListener('popstate', e => {
    if (sesi) { history.pushState(sesi.st, ''); return; } // Tombol kembali tidak memutus sesi anak.
    tutupDialog(); tampil(e.state?.n ? e.state : { n: 'beranda', d: 0 });
  });

  // ---------- Gerbang orang tua ----------
  const dialog = document.getElementById('dialog');
  const tutupDialog = () => { if (dialog.open) dialog.close(); };
  const tahan = (b, ms, fn) => {
    let t;
    const mulai = e => { if (e.type === 'keydown' && (e.repeat || !['Enter', ' '].includes(e.key))) return; if (e.type === 'keydown') e.preventDefault(); clearTimeout(t); b.style.setProperty('--tahan', ms + 'ms'); b.classList.add('ditahan'); t = setTimeout(() => { batal(); fn(); }, ms); };
    const batal = () => { clearTimeout(t); b.classList.remove('ditahan'); };
    b.addEventListener('pointerdown', mulai); b.addEventListener('keydown', mulai);
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(e => b.addEventListener(e, batal));
    b.addEventListener('contextmenu', e => e.preventDefault());
  };
  const KATA = ['', '', '', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
  const gerbang = (alasan, lolos) => {
    const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
    dialog.innerHTML = `<h2>Khusus orang tua</h2><p>${alasan}</p><button class="tombol tahan" id="g-tahan">Tahan 3 detik</button>
      <form hidden><label for="g-jawab">Berapa ${KATA[a]} dikali ${KATA[b]}?</label><input id="g-jawab" inputmode="numeric" autocomplete="off" maxlength="3"><p class="pesan" role="status"></p><button class="tombol">Buka</button></form>
      <button class="teks" id="g-batal">Batal</button>`;
    const f = $('form', dialog);
    tahan($('#g-tahan', dialog), 3000, () => { $('#g-tahan', dialog).hidden = true; f.hidden = false; $('input', f).focus(); });
    f.onsubmit = e => { e.preventDefault(); if (+$('input', f).value === a * b) { tutupDialog(); lolos(); } else { $('.pesan', f).textContent = 'Belum tepat. Coba lagi.'; $('input', f).select(); } };
    $('#g-batal', dialog).onclick = tutupDialog; dialog.showModal();
  };

  // ---------- Layar orang tua ----------
  layar.beranda = () => {
    app.innerHTML = `<section class="hero">${adegan('gajah-datang', 'slice', 'sempit-saja')}${adegan('lebar', 'slice', 'lebar-saja')}<div><p class="merek">Sirah Bergerak</p><h1>${esc(tema.judul)}</h1><p>${esc(tema.nilai)}. Sebentar di layar, lama bermain bersama.</p></div></section>
      <main><h2>Berapa usia anak hari ini?</h2><div class="usia">${Object.entries(tema.usia).map(([k, u]) => `<button data-u="${k}"><strong>${u.label}</strong><span>${esc(u.ringkas)}</span><em>${u.mode === 'kartu' ? 'Tanpa layar untuk anak' : `Layar ${durasi(k)} menit, lalu misi`}</em></button>`).join('')}</div>
      <aside class="peringatan"><strong>Isi sirah belum diverifikasi ustadz.</strong> Pakai untuk uji keluarga dulu. <button class="teks" data-ke="sumber">Lihat sumber</button></aside>
      <nav class="kaki-nav"><button class="tombol kedua" data-ke="sumber">Tentang dan sumber</button><button class="tombol kedua" id="atur">${ikon.gir} Pengaturan</button></nav></main>`;
    $$('[data-u]').forEach(b => { b.onclick = () => pergi(tema.usia[b.dataset.u].mode === 'kartu' ? 'kartu' : 'siap', { u: b.dataset.u }); });
    $$('[data-ke]').forEach(b => { b.onclick = () => pergi(b.dataset.ke); });
    $('#atur').onclick = () => gerbang('Pengaturan dan rekaman ada di balik gerbang ini.', () => pergi('atur'));
  };

  layar.kartu = ({ u }) => {
    app.innerHTML = `${kepala(tema.usia[u].label)}<main><p class="pandu">Baca satu kartu, taruh HP, lalu bermain. Anak tidak perlu melihat layar.</p><div class="misi-daftar">${tema.usia[u].misi.map(m => `<button data-m="${m.id}">${objek(m.gambar)}<span><strong>${esc(m.judul)}</strong><small>${esc(m.durasi)} · ${LEVEL[m.level]}</small></span></button>`).join('')}</div></main>`;
    $$('[data-m]').forEach(b => { b.onclick = () => pergi('misi', { u, m: b.dataset.m }); });
  };

  layar.misi = ({ u, m: id, usai }) => {
    const m = tema.usia[u].misi.find(x => x.id === id);
    app.innerHTML = `${kepala(esc(m.judul), !usai)}<main class="misi">${usai ? '<p class="pandu">Layar sudah selesai. Sekarang waktunya bermain di lantai.</p>' : ''}<div class="misi-atas">${objek(m.gambar)}<div>${label(m)}<p>${esc(m.kemampuan)}</p><p><strong>Waktu:</strong> ${esc(m.durasi)}</p></div></div>
      <section class="aman"><h2>Keamanan</h2><ul>${daftar(m.keamanan)}</ul><p><strong>Berhenti bila:</strong> ${esc(m.tanda_berhenti)}</p></section>
      <section><h2>Siapkan</h2><ul>${daftar(m.alat)}</ul></section><section><h2>Langkah</h2><ol>${daftar(m.langkah_ortu)}</ol></section>
      <section class="dua"><div><h3>Lebih mudah</h3><p>${esc(m.lebih_mudah)}</p></div><div><h3>Lebih menantang</h3><p>${esc(m.lebih_menantang)}</p></div></section>
      ${m.id_sumber.length ? `<p class="kecil">Sumber sirah: ${m.id_sumber.join(', ')}. Belum diverifikasi ustadz.</p>` : ''}
      <button class="tombol besar" id="taruh">Taruh HP dan bermain</button>${usai ? '<button class="teks tengah" id="pulang">Kembali ke awal</button>' : ''}</main>`;
    $('#taruh').onclick = () => {
      app.className = 'gelap'; app.innerHTML = `<button class="tahan" id="bangun">Tahan untuk membuka lagi</button>`; scrollTo(0, 0);
      tahan($('#bangun'), 1200, () => tampil(history.state));
    };
    if (usai) $('#pulang').onclick = () => pergi('beranda', {}, true);
  };

  layar.siap = ({ u }) => {
    const x = tema.usia[u];
    app.innerHTML = `${kepala(`Siapkan sesi ${x.label}`)}<main><p class="pandu">Layar anak tidak berisi teks. Baca naskahnya sekarang, lalu ceritakan dengan suaramu sendiri. Duduklah di samping anak.</p>
      <h2>1. Pilih misi setelah layar</h2><div class="misi-daftar radio" role="radiogroup" aria-label="Misi">${x.misi.map((m, i) => `<label><input type="radio" name="misi" value="${m.id}" ${i ? '' : 'checked'}>${objek(m.gambar)}<span><strong>${esc(m.judul)}</strong><small>Alat: ${esc(m.alat.join(', '))}</small></span></label>`).join('')}</div>
      <h2>2. Baca naskah</h2><p class="kecil">Boleh direkam supaya bisa diputar di layar anak. Rekaman hanya tersimpan di perangkat ini.</p>
      <ol class="naskah">${x.layar.map(l => `<li data-id="${l.id}"><p>${esc(l.naskah)}</p><div class="alat"></div></li>`).join('')}</ol><p class="pesan" id="pesan-rekam" role="status"></p>
      <details><summary>Catatan untuk orang tua</summary><p>${esc(tema.catatan_ortu)}</p></details>
      <button class="tombol besar" id="mulai">Mulai bersama anak · ${durasi(u)} menit</button></main>`;
    const segar = async li => {
      const id = li.dataset.id, ada = await S.rekaman.ambil(id), k = $('.alat', li);
      if (rekamJalan === id) { k.innerHTML = `<button class="kecil-t merah">${ikon.berhenti} Selesai merekam</button>`; $('button', k).onclick = A.hentikanRekam; return; }
      k.innerHTML = `<button class="kecil-t r">${ikon.rekam} ${ada ? 'Rekam ulang' : 'Rekam'}</button>${ada ? `<button class="kecil-t d">${ikon.putar} Dengar</button><button class="kecil-t h">${ikon.hapus} Hapus</button>` : ''}`;
      $('.r', k).onclick = async () => {
        if (rekamJalan) return; const pesan = $('#pesan-rekam'); pesan.textContent = ''; rekamJalan = id;
        try { const b = await A.rekam(() => segar(li)); await S.rekaman.simpan(id, b); }
        catch { if (pesan.isConnected) pesan.textContent = 'Perekaman gagal. Periksa izin mikrofon di browser. Naskah tetap bisa dibaca langsung.'; }
        rekamJalan = null; if (li.isConnected) segar(li);
      };
      if (ada) { $('.d', k).onclick = () => A.dengar(id); $('.h', k).onclick = async () => { await S.rekaman.hapus(id); segar(li); }; }
    };
    $$('.naskah li').forEach(segar);
    $('#mulai').onclick = () => {
      const m = $('[name=misi]:checked').value, jalan = () => mulaiSesi(u, m);
      if (S.ambil('batasHarian') && S.sesiHariIni() > 0) gerbang('Sesi layar hari ini sudah dipakai. Lebih baik langsung bermain. Tetap buka sesi tambahan?', jalan); else jalan();
    };
  };

  layar.sumber = () => {
    app.innerHTML = `${kepala('Tentang dan sumber')}<main><h2>Klaim sirah pada tema ini</h2><p class="peringatan"><strong>${esc(tema.status_verifikasi)}.</strong> Rujukan di bawah adalah tempat memeriksa, belum dicocokkan dengan kitabnya.</p>
      <ul class="klaim">${tema.klaim.map(k => `<li><strong>${k.id}</strong> ${esc(k.teks)}<small>${esc(k.rujukan)}</small></li>`).join('')}</ul>
      <h2>Adab gambar dan suara</h2><p>Tidak ada gambar, siluet, atau suara Nabi Muhammad ﷺ, para nabi, keluarga beliau, dan sahabat. Tidak ada sosok manusia. Wajah hewan bisa disembunyikan di Pengaturan.</p>
      <h2>Bukan alat diagnosis</h2><p>Label level memakai kerangka Pyramid of Learning, dan label aspek mengikuti empat aspek perkembangan SDIDTK. Label ini belum diperiksa ahli tumbuh kembang. Bila khawatir tentang perkembangan anak, hubungi Posyandu, Puskesmas, atau dokter anak.</p>
      <h2>Data</h2><p>Tanpa login dan tanpa pengiriman data. Pengaturan dan rekaman tersimpan di perangkat ini saja.</p></main>`;
  };

  layar.atur = () => {
    const saklar = (k, t, d) => `<label class="saklar"><span><strong>${t}</strong><small>${d}</small></span><input type="checkbox" data-s="${k}" ${S.ambil(k) ? 'checked' : ''}></label>`;
    app.innerHTML = `${kepala('Pengaturan')}<main><h2>Batas layar per sesi</h2>${Object.entries(tema.usia).filter(([, x]) => x.durasi).map(([k, x]) => `<div class="durasi"><strong>${x.label}</strong><div role="group" aria-label="Menit untuk ${x.label}">${Array.from({ length: x.durasi.maks - x.durasi.min + 1 }, (_, i) => x.durasi.min + i).map(n => `<button data-d="${k}" data-n="${n}" aria-pressed="${n === durasi(k)}">${n}</button>`).join('')}</div></div>`).join('')}
      <p class="kecil">Dalam menit. Layar meredup pada menit terakhir, lalu sesi ditutup.</p>
      <h2>Tampilan dan suara</h2>${saklar('batasHarian', 'Satu sesi per hari', 'Sesi tambahan perlu gerbang orang tua.')}${saklar('suara', 'Suara', 'Hanya berbunyi setelah disentuh.')}${saklar('wajah', 'Wajah hewan', 'Matikan untuk menyembunyikan mata pada gambar hewan.')}
      <h2>Rekaman suara</h2><p id="jumlah" class="kecil"></p><div class="deret"><button class="tombol kedua" id="ekspor">Simpan cadangan</button><label class="tombol kedua">Pulihkan cadangan<input type="file" id="impor" accept=".json,application/json"></label></div>
      <h2>Hapus data</h2><button class="tombol kedua merah" id="hapus">Hapus semua rekaman dan pengaturan</button><p class="pesan" id="pesan-atur" role="status"></p></main>`;
    const pesan = t => { const p = $('#pesan-atur'); if (p) p.textContent = t; };
    const hitung = async () => { const n = (await S.rekaman.daftar()).length, j = $('#jumlah'); if (j) j.textContent = n ? `${n} rekaman di perangkat ini. Browser bisa menghapusnya, jadi simpan cadangan.` : 'Belum ada rekaman.'; };
    hitung();
    $$('[data-d]').forEach(b => { b.onclick = () => { S.atur('durasi', { ...S.ambil('durasi'), [b.dataset.d]: +b.dataset.n }); $$(`[data-d="${b.dataset.d}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    $$('[data-s]').forEach(i => { i.onchange = () => { S.atur(i.dataset.s, i.checked); document.body.classList.toggle('tanpa-wajah', !S.ambil('wajah')); }; });
    $('#ekspor').onclick = async () => {
      const ids = await S.rekaman.daftar(); if (!ids.length) return pesan('Belum ada rekaman untuk dicadangkan.');
      const isi = {}; for (const id of ids) { const b = await S.rekaman.ambil(id); isi[id] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ jenis: 'sirah-rekaman', isi })], { type: 'application/json' })); a.download = 'rekaman-sirah.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    };
    $('#impor').onchange = async e => {
      try {
        const d = JSON.parse(await e.target.files[0].text()); if (d.jenis !== 'sirah-rekaman') throw 0;
        const kenal = new Set(Object.values(tema.usia).flatMap(x => (x.layar || []).map(l => l.id))); let n = 0;
        for (const [id, v] of Object.entries(d.isi)) {
          const m = /^data:(audio\/[^,]*);base64,(.+)$/.exec(v); if (!kenal.has(id) || !m) continue;
          await S.rekaman.simpan(id, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); n++;
        }
        pesan(`${n} rekaman dipulihkan.`); hitung();
      } catch { pesan('Berkas ini bukan cadangan rekaman yang sah.'); }
      e.target.value = '';
    };
    let yakin = false;
    $('#hapus').onclick = async e => {
      if (!yakin) { yakin = true; e.target.textContent = 'Ketuk sekali lagi untuk menghapus'; return; }
      try { await S.hapusSemua(); tampil(history.state); pesan('Semua data sudah dihapus.'); } catch { pesan('Rekaman gagal dihapus. Hapus data situs lewat pengaturan browser.'); }
    };
  };

  // ---------- Sesi anak ----------
  const mulaiSesi = (u, misi) => {
    S.catatSesi(); const langkah = tema.usia[u].layar; let i = -1, versi = 0;
    app.className = 'anak'; scrollTo(0, 0);
    app.innerHTML = `<button class="bulat keluar" aria-label="Orang tua: tahan untuk mengakhiri">${ikon.rumah}</button><div class="langit-waktu" aria-hidden="true"><i></i></div><button class="bulat bisu"></button>
      <div class="panggung"></div><button class="bulat narasi" aria-label="Putar cerita" hidden>${ikon.putar}</button><button class="bulat lanjut" aria-label="Lanjut" hidden>${ikon.lanjut}</button><div class="senja" aria-hidden="true"></div>`;
    const akhir = () => { if (!sesi) return; versi++; jam.hentikan(); A.diam(); penutup(u, misi); };
    sesi = { st: history.state };
    const lanjut = () => {
      A.berhenti(); versi++; if (++i >= langkah.length || jam?.hampirHabis()) return akhir();
      const l = langkah[i], v = versi, lama = $('.panggung'), p = document.createElement('div'); p.className = 'panggung'; p.dataset.id = l.id; lama.replaceWith(p);
      $('.lanjut').hidden = true; $('.narasi').hidden = true;
      S.rekaman.ambil(l.id).then(b => { if (v === versi && sesi && b) $('.narasi').hidden = false; });
      Sirah.kegiatan[l.jenis](p, l, () => { if (v === versi && sesi) $('.lanjut').hidden = false; });
    };
    let jam;
    jam = Sirah.waktu(durasi(u), { detak: ({ porsi, senja }) => { const s = $('.senja'); if (!s) return; s.style.opacity = senja * .6; $('.langit-waktu').style.setProperty('--p', porsi); }, habis: akhir });
    const bisu = $('.bisu'), segarBisu = () => { const a = S.ambil('suara'); bisu.innerHTML = a ? ikon.suara : ikon.bisu; bisu.setAttribute('aria-label', a ? 'Matikan suara' : 'Nyalakan suara'); };
    segarBisu(); bisu.onclick = () => { S.atur('suara', !S.ambil('suara')); if (!S.ambil('suara')) A.diam(); segarBisu(); };
    tahan($('.keluar'), 1500, akhir);
    $('.lanjut').onclick = lanjut; $('.narasi').onclick = () => A.narasi(langkah[i].id);
    lanjut();
  };
  const penutup = (u, misi) => {
    app.className = 'anak tutup'; app.innerHTML = `<div class="panggung">${adegan('senja')}<div class="tokoh tokoh-gajah pamit" role="img" aria-label="Gajah mengajak bermain">${objek('gajah')}</div></div><button class="bulat keluar" aria-label="Orang tua: tahan untuk membuka misi">${ikon.rumah}</button>`;
    tahan($('.keluar'), 1500, () => { sesi = null; pergi('misi', { u, m: misi, usai: true }, true); });
  };

  // ---------- Mulai ----------
  fetch('content/tema/tahun-gajah.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(t => { tema = t; history.replaceState({ n: 'beranda', d: 0 }, ''); tampil(history.state, false); })
    .catch(() => { app.innerHTML = '<main><h1>Konten gagal dimuat</h1><p>Sambungkan internet sekali, lalu muat ulang halaman ini.</p></main>'; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* aplikasi tetap jalan saat daring */ });
}
