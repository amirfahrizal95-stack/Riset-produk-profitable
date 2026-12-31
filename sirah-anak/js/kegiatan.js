// Kegiatan layar anak. Setiap fungsi menerima (panggung, langkah, selesai).
// Tidak ada teks, skor, atau tanda salah. aria-label hanya untuk pembaca layar.
{
  const { objek, adegan } = Sirah.gambar;
  const nama = { gajah: 'Gajah', burung: 'Burung', bintang: 'Bintang', kabah: "Ka'bah", kecil: 'Gajah kecil', sedang: 'Gajah sedang', besar: 'Gajah besar', 'gajah-datang': 'Gajah datang', 'burung-datang': 'Burung datang', 'kabah-malam': "Ka'bah pada malam hari" };
  const tenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const acak = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const acakBeda = a => { let b; do b = acak(a); while (a.length > 1 && b.every((x, i) => x === a[i])); return b; };
  const goyang = el => { if (!tenang()) el.animate([{ transform: 'none' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); };
  // Pindahkan elemen ke wadah baru sambil meluncur dari posisi lama.
  const luncur = (el, wadah) => {
    const a = el.getBoundingClientRect(); el.style.transform = ''; wadah.append(el); const b = el.getBoundingClientRect();
    if (!tenang()) el.animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width},${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 600, easing: 'ease-out' });
  };
  // Seret, dengan ketuk (atau Enter) sebagai pengganti.
  const bisaSeret = (el, { ketuk, jatuh }) => {
    let mulai = null, geser = false;
    el.addEventListener('pointerdown', e => { if (el.disabled || mulai) return; mulai = { id: e.pointerId, x: e.clientX, y: e.clientY }; geser = false; try { el.setPointerCapture(e.pointerId); } catch { /* */ } });
    el.addEventListener('pointermove', e => {
      if (!mulai || e.pointerId !== mulai.id) return;
      const dx = e.clientX - mulai.x, dy = e.clientY - mulai.y;
      if (!geser && Math.hypot(dx, dy) < 14) return;
      geser = true; el.classList.add('diseret'); el.style.transform = `translate(${dx}px,${dy}px)`;
    });
    const lepas = batal => e => {
      if (!mulai || e.pointerId !== mulai.id) return;
      mulai = null; el.classList.remove('diseret');
      if (!geser) return;
      const kena = !batal && jatuh(e.clientX, e.clientY);
      if (!kena) { const t = el.style.transform; el.style.transform = ''; if (!tenang()) el.animate([{ transform: t }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); }
    };
    el.addEventListener('pointerup', lepas(false));
    el.addEventListener('pointercancel', lepas(true));
    el.addEventListener('click', () => { if (geser) { geser = false; return; } if (!el.disabled) ketuk(); });
  };
  const didalam = (el, x, y) => { const r = el.getBoundingClientRect(), m = 24; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
  const isiKartu = k => { const [a, b] = k.split(':'); return a === 'adegan' ? adegan(b) : objek(a, b ? 'ukuran-' + b : ''); };
  const labelKartu = k => { const [a, b] = k.split(':'); return nama[b] || nama[a]; };
  const kartu = (k, i) => `<button class="kartu" data-k="${k}" data-i="${i}" aria-label="${labelKartu(k)}">${isiKartu(k)}</button>`;

  Sirah.kegiatan = {
    sentuh(p, l, selesai) {
      p.innerHTML = `${adegan(l.objek === 'burung' ? 'pagi' : 'dataran')}<button class="tokoh tokoh-${l.objek}" aria-label="Sentuh ${nama[l.objek].toLowerCase()}">${objek(l.objek)}</button>`;
      const b = p.querySelector('.tokoh'), urutan = l.objek === 'gajah' ? ['jalan', 'jalan2', 'duduk'] : ['terbang', 'terbang2', 'hinggap'];
      let n = 0, sibuk = false;
      b.onclick = () => {
        if (sibuk) return; sibuk = true;
        b.classList.remove(...urutan, 'gerak'); void b.offsetWidth;
        b.classList.add(urutan[n % 3], 'gerak'); Sirah.suara.bunyi(l.objek); n++;
        setTimeout(() => { b.classList.remove('gerak'); sibuk = false; if (n >= l.ulang) selesai(); }, 1800);
      };
    },
    cerita(p, l, selesai) { p.innerHTML = adegan(l.adegan); setTimeout(selesai, 2500); },
    tiru(p, l, selesai) { p.innerHTML = `${adegan('senja')}<div class="tokoh tokoh-${l.objek} contoh" role="img" aria-label="${nama[l.objek]} bergerak">${objek(l.objek)}</div>`; setTimeout(selesai, 6000); },
    cocokkan(p, l, selesai) {
      let r = 0;
      const ronde = () => {
        const daftar = l.ronde[r], benar = daftar[0], pilihan = acak(daftar);
        p.innerHTML = `<div class="papan"><div class="sasaran" role="img" aria-label="${nama[benar]}">${objek(benar)}</div><div class="baris">${pilihan.map(kartu).join('')}</div></div>`;
        const s = p.querySelector('.sasaran');
        p.querySelectorAll('.kartu').forEach(k => {
          const coba = () => {
            if (k.dataset.k !== benar) { goyang(k); return false; }
            p.querySelectorAll('.kartu').forEach(x => { x.disabled = true; });
            Sirah.suara.bunyi('tok'); s.classList.add('terisi'); luncur(k, s);
            setTimeout(() => { if (!p.isConnected || !s.isConnected) return; if (++r < l.ronde.length) ronde(); else selesai(); }, 1500);
            return true;
          };
          bisaSeret(k, { ketuk: coba, jatuh: (x, y) => didalam(s, x, y) && coba() });
        });
      };
      ronde();
    },
    urutkan(p, l, selesai) {
      const besar = l.kartu[0].startsWith('adegan');
      p.innerHTML = `<div class="papan urut ${besar ? 'urut-adegan' : 'urut-ukuran'} n${l.kartu.length}"><div class="baris slot-baris">${l.kartu.map((k, i) => `<div class="slot" data-i="${i}">${besar ? `<span class="titik">${'<i></i>'.repeat(i + 1)}</span>` : objek(k.split(':')[0], 'bayang ukuran-' + k.split(':')[1])}</div>`).join('')}</div><div class="baris kartu-baris">${acakBeda(l.kartu.map((_, i) => i)).map(i => `<div class="tempat">${kartu(l.kartu[i], i)}</div>`).join('')}</div></div>`;
      const slot = [...p.querySelectorAll('.slot')]; let isi = 0;
      const taruh = k => {
        const s = slot[k.dataset.i]; k.disabled = true; s.classList.add('terisi'); luncur(k, s); Sirah.suara.bunyi('tok');
        if (++isi === slot.length) setTimeout(selesai, 1200);
        return true;
      };
      p.querySelectorAll('.kartu').forEach(k => bisaSeret(k, {
        // Ketuk: masuk bila gilirannya, yaitu slot kosong pertama.
        ketuk: () => +k.dataset.i === slot.findIndex(s => !s.classList.contains('terisi')) ? taruh(k) : goyang(k),
        jatuh: (x, y) => didalam(slot[k.dataset.i], x, y) && taruh(k)
      }));
    },
    // Kedua pilihan sama baiknya. Tidak ada jawaban salah.
    pilihan(p, l, selesai) {
      const hujan = '<svg class="hujan" viewBox="0 0 240 90" aria-hidden="true"><g fill="#7f93b8"><rect x="46" y="26" width="150" height="34" rx="17"/><rect x="82" y="8" width="70" height="44" rx="22"/></g><path d="M74 70l-5 12M104 70l-5 12M134 70l-5 12M164 70l-5 12" stroke="#5f8fb5" stroke-width="5" stroke-linecap="round"/></svg>';
      p.innerHTML = `<div class="papan pilih"><div class="situasi" role="img" aria-label="Gajah kecil mendengar hujan">${hujan}${objek('gajah')}</div><div class="baris">
        <button class="kartu lebar dekat" aria-label="Mendekat ke gajah besar">${objek('gajah', 'induk')}${objek('gajah', 'anak-g')}</button>
        <button class="kartu lebar napas" aria-label="Menarik napas pelan"><span class="gelembung"></span>${objek('gajah', 'anak-g')}</button></div></div>`;
      const coba = new Set();
      p.querySelectorAll('.kartu').forEach(k => { k.onclick = () => {
        p.querySelectorAll('.kartu').forEach(x => x.classList.remove('main')); void k.offsetWidth; k.classList.add('main');
        Sirah.suara.bunyi(k.classList.contains('napas') ? 'angin' : 'gajah');
        if (!coba.size) setTimeout(selesai, 3000); coba.add(k);
      }; });
    }
  };
}
