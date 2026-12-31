// Penyimpanan di perangkat saja: pengaturan (localStorage) dan rekaman (IndexedDB).
{
  const KUNCI = 'sirah-bergerak-v1';
  const bawaan = { suara: true, wajah: true, batasHarian: true, durasi: {}, hari: '', sesi: 0 };
  let data = { ...bawaan };
  try { data = { ...bawaan, ...JSON.parse(localStorage.getItem(KUNCI) || '{}') }; } catch { /* pakai bawaan */ }
  const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch { /* mode privat */ } };
  // Tanggal lokal perangkat, bukan UTC.
  const hariIni = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };

  let janjiDb;
  const db = () => janjiDb ||= new Promise((ok, gagal) => {
    const r = indexedDB.open('sirah-rekaman', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('audio');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { janjiDb = null; gagal(r.error); };
  });
  const jalankan = async (mode, fn) => {
    const d = await db();
    return new Promise((ok, gagal) => {
      const t = d.transaction('audio', mode), r = fn(t.objectStore('audio'));
      t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => gagal(t.error);
    });
  };
  Sirah.simpan = {
    ambil: k => data[k],
    atur(k, v) { data[k] = v; tulis(); },
    sesiHariIni: () => data.hari === hariIni() ? data.sesi : 0,
    catatSesi() { const n = this.sesiHariIni(); data.hari = hariIni(); data.sesi = n + 1; tulis(); },
    async hapusSemua() { data = { ...bawaan, durasi: {} }; try { localStorage.removeItem(KUNCI); } catch { /* */ } await jalankan('readwrite', s => s.clear()); },
    rekaman: {
      ambil: id => jalankan('readonly', s => s.get(id)).catch(() => undefined),
      simpan: (id, blob) => jalankan('readwrite', s => s.put(blob, id)),
      hapus: id => jalankan('readwrite', s => s.delete(id)),
      daftar: () => jalankan('readonly', s => s.getAllKeys()).catch(() => [])
    }
  };
}
