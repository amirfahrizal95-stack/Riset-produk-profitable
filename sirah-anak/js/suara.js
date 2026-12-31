// Bunyi lembut buatan (ketukan dan kepak), narasi rekaman orang tua, dan perekam.
{
  let ctx, pemutar, url;
  const aktif = () => Sirah.simpan.ambil('suara');
  const siap = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const nada = (dari, ke, lama, keras, tunda = 0) => {
    const c = siap(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + tunda;
    o.frequency.setValueAtTime(dari, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(keras, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + lama);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + lama + .02);
  };
  const desir = (lama, keras, tunda = 0) => {
    const c = siap(), b = c.createBuffer(1, c.sampleRate * lama, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = keras; s.buffer = b;
    s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + tunda);
  };
  const bunyi = {
    gajah: () => [0, .55, 1.1].forEach(t => nada(110, 55, .28, .22, t)),
    burung: () => [0, .28, .56].forEach(t => desir(.22, .2, t)),
    tok: () => nada(320, 240, .12, .12),
    angin: () => desir(1.6, .12)
  };
  const berhenti = () => { if (pemutar) { pemutar.pause(); pemutar = null; } if (url) { URL.revokeObjectURL(url); url = null; } };
  const mainkan = async blob => {
    berhenti(); url = URL.createObjectURL(blob); pemutar = new Audio(url);
    try { await pemutar.play(); } catch { /* format tak didukung atau diputus */ }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { berhenti(); ctx?.suspend(); } });

  let perekam;
  Sirah.suara = {
    bunyi(nama) { if (aktif()) try { bunyi[nama]?.(); } catch { /* tanpa audio */ } },
    berhenti,
    diam() { berhenti(); ctx?.suspend(); },
    async narasi(id) { if (!aktif()) return; const b = await Sirah.simpan.rekaman.ambil(id); if (b) await mainkan(b); },
    async dengar(id) { const b = await Sirah.simpan.rekaman.ambil(id); if (b) await mainkan(b); },
    sedangRekam: () => !!perekam,
    // Menyelesaikan janji dengan Blob setelah hentikan() atau 45 detik.
    async rekam(saatMulai) {
      berhenti();
      const aliran = await navigator.mediaDevices.getUserMedia({ audio: true });
      return new Promise((ok, gagal) => {
        const potong = [], m = new MediaRecorder(aliran), batas = setTimeout(() => m.state !== 'inactive' && m.stop(), 45000);
        const tutup = () => { clearTimeout(batas); aliran.getTracks().forEach(t => t.stop()); perekam = null; };
        m.ondataavailable = e => e.data.size && potong.push(e.data);
        m.onstop = () => { tutup(); potong.length ? ok(new Blob(potong, { type: m.mimeType })) : gagal(new Error('kosong')); };
        m.onerror = () => { tutup(); gagal(m.error || new Error('rekam')); };
        perekam = m; m.start(); saatMulai?.();
      });
    },
    hentikanRekam() { if (perekam && perekam.state !== 'inactive') perekam.stop(); }
  };
}
