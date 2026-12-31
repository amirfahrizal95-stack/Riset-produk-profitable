// Pengatur waktu sesi: senja 60 detik terakhir, tak ada kegiatan baru 30 detik terakhir, lalu batas keras.
{
  Sirah.waktu = function (menit, { detak, habis }) {
    const total = menit * 60000, awalJam = Date.now(), awalMesin = performance.now();
    // Ambil yang terbesar supaya layar terkunci tetap dihitung dan memundurkan jam tidak menambah waktu.
    const lewat = () => Math.max(Date.now() - awalJam, performance.now() - awalMesin);
    let selesai = false;
    const cek = () => {
      if (selesai) return;
      const sisa = total - lewat();
      detak({ porsi: Math.min(1, lewat() / total), senja: Math.min(1, Math.max(0, 1 - sisa / 60000)) });
      if (sisa <= 0) { hentikan(); habis(); }
    };
    const t = setInterval(cek, 500);
    document.addEventListener('visibilitychange', cek);
    const hentikan = () => { selesai = true; clearInterval(t); document.removeEventListener('visibilitychange', cek); };
    cek();
    return { hentikan, hampirHabis: () => total - lewat() <= 30000 };
  };
}
