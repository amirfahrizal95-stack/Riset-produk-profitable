// Uji browser. Jalankan: node sirah-anak/uji/uji.mjs   (perlu Playwright + Chromium)
// Tambahkan FOTO=/folder untuk menyimpan tangkapan layar.
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { cpus } from 'node:os';
import assert from 'node:assert/strict';
import { server } from '../serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const akar = new URL('../', import.meta.url), FOTO = process.env.FOTO;
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const UKURAN = { hp: [360, 640], hpBesar: [412, 915], hpMendatar: [780, 360], tablet: [768, 1024], tabletMendatar: [1024, 768] };
let gagal = 0;
const antre = [], uji = (nama, fn) => { antre.push([nama, fn]); };
const jalankan = async ([nama, fn]) => { try { await fn(); console.log('LULUS  ' + nama); } catch (e) { gagal++; console.log('GAGAL  ' + nama + '\n       ' + String(e.message).split('\n').slice(0, 12).join('\n       ')); } };
const buka = async (uk = 'hp', { jam = false, opsi = {} } = {}) => {
  const [width, height] = UKURAN[uk];
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, permissions: ['microphone'], ...opsi });
  const p = await ctx.newPage(); p.galat = []; p.luar = [];
  p.on('pageerror', e => p.galat.push(e.message)); p.on('console', m => m.type() === 'error' && p.galat.push(m.text()));
  p.on('request', r => { if (!r.url().startsWith(URL0) && !/^(blob|data):/.test(r.url())) p.luar.push(r.url()); });
  if (jam) await p.clock.install({ time: new Date('2026-06-01T09:00:00') });
  await p.goto(URL0); await p.waitForSelector('[data-u]'); return p;
};
const maju = async (p, ms) => { await p.clock.runFor(ms); await p.waitForTimeout(40); };
const mulai = async (p, u) => { await p.click(`[data-u="${u}"]`); await p.click('#mulai'); await p.waitForSelector('.panggung[data-id]'); };
const foto = async (p, n) => { if (FOTO) await p.screenshot({ path: `${FOTO}/${n}.png` }); };
const tahan = async (p, s, ms) => { await p.locator(s).dispatchEvent('pointerdown', { pointerId: 1 }); await maju(p, ms); };
const buat = async (p, tema, u, tiap) => { // menamatkan semua kegiatan layar
  for (const l of tema.usia[u].layar) {
    await p.waitForSelector(`.panggung[data-id="${l.id}"]`); await tiap?.(l);
    if (l.jenis === 'sentuh') for (let i = 0; i < 3; i++) { await p.locator('.tokoh').dispatchEvent('click'); await maju(p, 1900); }
    if (l.jenis === 'cocokkan') for (const r of l.ronde) { await p.locator(`.baris [data-k="${r[0]}"]`).click(); await maju(p, 1700); }
    if (l.jenis === 'urutkan') for (let i = 0; i < l.kartu.length; i++) await p.locator(`.kartu[data-i="${i}"]`).click();
    if (l.jenis === 'pilihan') await p.locator('.napas').click();
    await maju(p, 6200); await p.locator('.lanjut').click();
  }
};
const tema = JSON.parse(await readFile(new URL('content/tema/tahun-gajah.json', akar)));

uji('Konten: semua misi lengkap dan id sumber tercatat', async () => {
  const sumber = await readFile(new URL('content/sumber.md', akar), 'utf8'), klaim = tema.klaim.map(k => k.id);
  for (const k of klaim) assert.match(sumber, new RegExp(`\\| ${k} \\|.*BELUM DIVERIFIKASI USTADZ`), k);
  for (const u of Object.values(tema.usia)) {
    for (const m of u.misi) for (const k of ['id', 'judul', 'gambar', 'level', 'aspek', 'durasi', 'kemampuan', 'alat', 'langkah_ortu', 'lebih_mudah', 'lebih_menantang', 'keamanan', 'tanda_berhenti', 'id_sumber']) assert.ok(m[k] !== undefined && m[k].length !== 0 || k === 'id_sumber', `${m.id}.${k}`);
    for (const x of [...u.misi, ...(u.layar || [])]) for (const s of x.id_sumber) assert.ok(klaim.includes(s), `${x.id} memakai ${s}`);
  }
});
uji('Offline: daftar service worker memuat semua berkas aplikasi', async () => {
  const sw = await readFile(new URL('sw.js', akar), 'utf8');
  for (const d of ['js', 'css', 'ikon', 'content/tema']) for (const f of await readdir(new URL(d, akar))) assert.ok(sw.includes(`'${d}/${f}'`), `${d}/${f}`);
});
for (const uk of Object.keys(UKURAN)) for (const u of ['2-3', '3-4', '4-5']) uji(`Sesi ${u} tahun tamat, tanpa teks, target ≥ 72 px, tanpa terpotong (${uk})`, async () => {
  {
    const p = await buka(uk, { jam: true }); await mulai(p, u);
    const periksa = async l => {
      const h = await p.evaluate(() => ({
        teks: document.getElementById('app').innerText.trim(), gulir: document.documentElement.scrollWidth > innerWidth,
        kecil: [...document.querySelectorAll('.anak button')].filter(b => b.offsetParent && !b.hidden).map(b => { const r = b.getBoundingClientRect(); return [b.className, Math.round(r.width), Math.round(r.height), r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && (!b.closest('.panggung') || r.bottom <= b.closest('.panggung').getBoundingClientRect().bottom + 1)]; }).filter(x => x[1] < 72 || x[2] < 72 || !x[3])
      }));
      assert.equal(h.teks, '', 'teks: ' + h.teks); assert.equal(h.gulir, false); assert.deepEqual(h.kecil, [], l.id); await foto(p, `${uk}-${l.id}`);
    };
    await buat(p, tema, u, periksa);
    await p.waitForSelector('.tutup'); await periksa({ id: 'tutup-' + u }); await tahan(p, '.keluar', 1700);
    await p.waitForSelector('#taruh'); assert.deepEqual(p.galat, []); assert.deepEqual(p.luar, []); await p.context().close();
  }
});
uji('Timer: meredup di menit terakhir, batas keras tepat waktu', async () => {
  const p = await buka('hp', { jam: true }); await mulai(p, '2-3'); const gelap = () => p.locator('.senja').evaluate(e => +e.style.opacity);
  await maju(p, 170000); assert.equal(await gelap(), 0); await maju(p, 50000); assert.ok(await gelap() > .3); await foto(p, 'hp-senja');
  assert.equal(await p.locator('.tutup').count(), 0); await maju(p, 21000); assert.equal(await p.locator('.tutup').count(), 1); await p.context().close();
});
uji('Timer: kegiatan baru tidak dibuka pada 30 detik terakhir', async () => {
  const p = await buka('hp', { jam: true }); await mulai(p, '2-3'); for (let i = 0; i < 3; i++) { await p.locator('.tokoh').dispatchEvent('click'); await maju(p, 1900); }
  await maju(p, 206000); await p.locator('.lanjut').click(); await p.waitForSelector('.tutup'); await p.context().close();
});
uji('Timer: layar terkunci tetap dihitung', async () => {
  const p = await buka('hp', { jam: true }); await mulai(p, '2-3'); await p.clock.fastForward(600000); await maju(p, 600); await p.waitForSelector('.tutup'); await p.context().close();
});
uji('Batas harian: sesi kedua meminta gerbang, esok hari tidak', async () => {
  const p = await buka('hp', { jam: true }); await mulai(p, '2-3'); await p.reload(); await p.click('[data-u="3-4"]'); await p.click('#mulai');
  await p.waitForSelector('dialog[open]'); assert.equal(await p.locator('.panggung').count(), 0); await p.click('#g-batal');
  await p.clock.setSystemTime(new Date('2026-06-02T09:00:00')); await p.click('#mulai'); await p.waitForSelector('.panggung[data-id]'); await p.context().close();
});
uji('Gerbang: tekan singkat dan jawaban salah ditolak, jawaban benar diterima', async () => {
  const p = await buka('hp', { jam: true }); await p.click('#atur'); await p.click('#g-tahan'); assert.equal(await p.locator('dialog form').isVisible(), false);
  await tahan(p, '#g-tahan', 3100); await foto(p, 'hp-gerbang'); await p.fill('#g-jawab', '1'); await p.click('dialog form .tombol'); assert.equal(await p.locator('dialog[open]').count(), 1);
  const K = ['', '', '', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'], m = /Berapa (\w+) dikali (\w+)/.exec(await p.innerText('dialog label'));
  await p.fill('#g-jawab', String(K.indexOf(m[1]) * K.indexOf(m[2]))); await p.click('dialog form .tombol'); await p.waitForSelector('#hapus'); await foto(p, 'hp-atur');
  await p.uncheck('[data-s="wajah"]'); await p.click('[data-d="2-3"][data-n="3"]'); await p.reload(); await p.waitForSelector('[data-u]');
  assert.match(await p.innerText('[data-u="2-3"]'), /3 menit/); assert.equal(await p.locator('.hero .wajah').first().evaluate(e => getComputedStyle(e).display), 'none'); await p.context().close();
});
uji('Tombol kembali tidak memutus sesi anak', async () => {
  const p = await buka('hp', { jam: true }); await mulai(p, '2-3'); await p.evaluate(() => history.back()); await p.waitForTimeout(200); assert.equal(await p.locator('.panggung[data-id]').count(), 1); await p.context().close();
});
uji('Seret: kartu salah kembali, kartu benar masuk', async () => {
  const p = await buka('hp'); await mulai(p, '3-4'); await p.locator('.lanjut').click({ timeout: 8000 }); await p.waitForSelector('.sasaran');
  const seret = async k => { const a = await p.locator(`.baris [data-k="${k}"]`).boundingBox(), b = await p.locator('.sasaran').boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await p.mouse.up(); };
  await seret('burung'); await p.waitForTimeout(700); assert.equal(await p.locator('.sasaran .kartu').count(), 0); await seret('gajah'); assert.equal(await p.locator('.sasaran .kartu').count(), 1); assert.deepEqual(p.galat, []); await p.context().close();
});
uji('Rekaman: rekam, tersimpan setelah muat ulang, putar di layar anak, hapus', async () => {
  const p = await buka('hp'); await p.click('[data-u="2-3"]'); const li = p.locator('.naskah li').first(); await li.locator('.r').click(); await li.locator('.merah').waitFor(); await p.waitForTimeout(900); await li.locator('.merah').click(); await li.locator('.d').waitFor();
  await p.reload(); await p.click('[data-u="2-3"]'); await li.locator('.d').waitFor(); await foto(p, 'hp-siap');
  await p.click('#mulai'); await p.locator('.narasi').click(); await p.waitForTimeout(300); assert.deepEqual(p.galat, []);
  await p.reload(); await p.click('[data-u="2-3"]'); await li.locator('.h').click(); await li.locator('.d').waitFor({ state: 'detached' }); await p.context().close();
});
uji('Offline: muat ulang dan jalankan sesi tanpa jaringan', async () => {
  const p = await buka('hp'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.context().setOffline(true); await p.reload(); await p.waitForSelector('[data-u]'); await mulai(p, '2-3'); assert.deepEqual(p.galat, []);
  const q = await p.context().newPage(); await q.goto(URL0 + '?dari=ikon'); await q.waitForSelector('[data-u]'); await p.context().close();
});
uji('Mode 1–2 tahun: kartu, layar gelap, dan kembali', async () => {
  const p = await buka('hp', { jam: true }); await foto(p, 'hp-beranda'); await p.click('[data-u="1-2"]'); await foto(p, 'hp-kartu'); await p.click('[data-m="tg-12-langkah"]'); await foto(p, 'hp-misi'); await p.click('#taruh');
  assert.equal(await p.locator('#app svg').count(), 0); await tahan(p, '#bangun', 1300); await p.waitForSelector('#taruh'); await p.context().close();
});
uji('Layar orang tua: tidak melebar dan tombol ≥ 44 px di 360 px', async () => {
  const p = await buka('hp'); const cek = async n => { const h = await p.evaluate(() => ({ l: document.documentElement.scrollWidth, k: [...document.querySelectorAll('.ortu button')].filter(b => b.offsetParent).map(b => [b.innerText, b.getBoundingClientRect().height]).filter(x => x[1] < 44) })); assert.ok(h.l <= 360, `${n} ${h.l}`); assert.deepEqual(h.k, [], n); };
  await cek('beranda'); await p.click('.kaki-nav [data-ke]'); await cek('sumber'); await foto(p, 'hp-sumber'); await p.click('[data-kembali]'); await p.click('[data-u="4-5"]'); await cek('siap'); await p.context().close();
});
uji('Kurangi gerak: sesi tetap bisa ditamatkan', async () => {
  const p = await buka('hp', { jam: true, opsi: { reducedMotion: 'reduce' } }); await mulai(p, '3-4'); await buat(p, tema, '3-4'); await p.waitForSelector('.tutup'); assert.deepEqual(p.galat, []); await p.context().close();
});
// Tiap uji memakai konteks browser sendiri, jadi aman berjalan bersamaan.
await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (antre.length) await jalankan(antre.shift()); }));
if (FOTO) { const p = await buka('tabletMendatar'); await foto(p, 'tablet-beranda'); }
await browser.close(); server.close(); console.log(gagal ? `\n${gagal} uji gagal` : '\nSemua uji lulus'); process.exit(gagal ? 1 : 0);
