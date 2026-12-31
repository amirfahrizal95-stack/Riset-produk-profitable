// Ilustrasi SVG orisinal. Hanya alam, hewan, dan benda. Tidak ada sosok manusia.
window.Sirah = window.Sirah || {};
{
  const gajahIsi = `
    <g class="g-gajah">
      <path d="M36 82c-10 6-14 18-12 32" fill="none" stroke="#6d7f9b" stroke-width="6" stroke-linecap="round"/>
      <g class="kaki kaki-b"><rect x="66" y="112" width="26" height="50" rx="11" fill="#6d7f9b"/><rect x="128" y="112" width="26" height="50" rx="11" fill="#6d7f9b"/></g>
      <g class="kaki kaki-a"><rect x="42" y="112" width="28" height="52" rx="12" fill="#8b9cb8"/><rect x="106" y="112" width="28" height="52" rx="12" fill="#8b9cb8"/>
        <path d="M47 160q9-7 18 0M111 160q9-7 18 0" stroke="#dbe2ee" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      <path d="M30 100c0-38 28-58 66-58 40 0 64 22 64 56 0 28-22 40-64 40-44 0-66-10-66-38z" fill="#8b9cb8"/>
      <path d="M44 74c10-16 28-24 52-24" stroke="#a9b7ce" stroke-width="7" fill="none" stroke-linecap="round"/>
      <g class="kepala">
        <g class="belalai"><path d="M186 84c18 8 22 28 16 46-3 10 4 18 14 14" fill="none" stroke="#8b9cb8" stroke-width="19" stroke-linecap="round"/>
          <path d="M199 101l10-4M203 114l11-1M199 129l11 2" stroke="#7587a4" stroke-width="3" stroke-linecap="round"/></g>
        <circle cx="166" cy="72" r="37" fill="#8b9cb8"/>
        <path d="M184 100c6 10 16 13 26 8" stroke="#fff6e3" stroke-width="8" fill="none" stroke-linecap="round"/>
        <g class="telinga"><path d="M148 38c-28-8-46 12-42 38 3 22 18 34 34 28 16-7 22-52 8-66z" fill="#6d7f9b"/><path d="M142 50c-16-3-25 9-23 26 2 14 10 20 18 17 9-5 13-33 5-43z" fill="#d9a7a0"/></g>
        <g class="wajah"><circle cx="180" cy="66" r="4.6" fill="#26324a"/><circle cx="181.500" cy="64.500" r="1.500" fill="#fff"/><ellipse cx="172" cy="84" rx="7" ry="4.500" fill="#d9a7a0" opacity=".75"/></g>
      </g>
    </g>`;
  const burungIsi = `
    <g class="g-burung">
      <path d="M62 104L22 92l10 18-12 14 44-6z" fill="#3f6f86"/>
      <path d="M50 108c4-34 34-50 66-46 26 3 40 18 40 36 0 26-24 42-54 42-28 0-50-10-52-32z" fill="#5c93aa"/>
      <path d="M92 138c30 2 58-10 62-36 4 28-22 48-62 36z" fill="#f6dfb2"/>
      <path d="M154 84l28 9-27 11z" fill="#e79a3c"/>
      <g class="sayap"><path d="M70 98C62 62 74 34 96 18c4 26 22 40 24 66 1 16-12 26-28 24-10-1-18-4-22-10z" fill="#34607a"/><path d="M84 92c-4-22 2-38 10-50" stroke="#7fb0c3" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <g class="wajah"><circle cx="138" cy="82" r="5" fill="#1d3140"/><circle cx="139.500" cy="80.500" r="1.600" fill="#fff"/></g>
    </g>`;
  const kabahIsi = `
      <ellipse cx="118" cy="160" rx="100" ry="10" fill="#000" opacity=".12"/>
      <path d="M44 52l66 16v96l-66-20z" fill="#23262f"/><path d="M110 68l84-18v92l-84 22z" fill="#343946"/>
      <path d="M44 52l82-16 68 14-84 18z" fill="#4d5464"/>
      <path d="M44 72l66 17v11L44 83z" fill="#e2b04a"/><path d="M110 89l84-19v11l-84 19z" fill="#f3c964"/>
      <path d="M130 112l24-6v46l-24 6z" fill="#e2b04a"/><path d="M135 116l14-3.500v36l-14 3.500z" fill="#c8922f"/>`;
  const kardusIsi = `
      <ellipse cx="120" cy="162" rx="88" ry="9" fill="#000" opacity=".1"/>
      <rect x="38" y="92" width="86" height="70" rx="5" fill="#d39a5b"/><rect x="72" y="92" width="16" height="70" fill="#efd0a0"/>
      <rect x="130" y="104" width="70" height="58" rx="5" fill="#c1864a"/><rect x="157" y="104" width="14" height="58" fill="#efd0a0"/>
      <rect x="82" y="34" width="66" height="56" rx="5" fill="#e0ac6f"/><rect x="108" y="34" width="14" height="56" fill="#f6dfb8"/>`;
  const bintangIsi = `<path class="g-bintang" d="M120 22l21 43 47 7-34 33 8 47-42-22-42 22 8-47-34-33 47-7z" fill="#f4c04e" stroke="#f4c04e" stroke-width="12" stroke-linejoin="round"/><path d="M104 74l12-26" stroke="#ffe7a8" stroke-width="7" stroke-linecap="round"/>`;
  const isi = { gajah: gajahIsi, burung: burungIsi, kabah: kabahIsi, kardus: kardusIsi, bintang: bintangIsi };

  const objek = (nama, kelas = '') => `<svg class="objek ${kelas}" viewBox="0 0 240 180" aria-hidden="true" focusable="false">${isi[nama]}</svg>`;
  const taruh = (nama, x, y, s, balik) => `<g transform="translate(${x} ${y}) scale(${balik ? -s : s} ${s})">${isi[nama]}</g>`;

  let nomor = 0;
  const langit = {
    pagi: ['#bfe3ea', '#fbe9c4', '#efc983', '#e2ad62', '#cf9350'],
    siang: ['#8fcbe0', '#e4f2e2', '#f0cd8b', '#e4b46b', '#d29a56'],
    senja: ['#f2a56b', '#fbd9a0', '#d98f5a', '#bd7148', '#9c593d'],
    malam: ['#1f3263', '#5b6ea6', '#8c7a86', '#6b5f77', '#4d4866']
  };
  const latar = (waktu, atas = '') => {
    const c = langit[waktu], id = 'lgt' + (++nomor);
    const benda = waktu === 'malam'
      ? '<path transform="translate(-52 0)" d="M322 40a26 26 0 1 0 20 42 30 30 0 0 1-20-42z" fill="#ffeab6"/>' + [[40, 40], [92, 74], [140, 30], [196, 62], [360, 80], [270, 92], [372, 34], [60, 112]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.4 : 3.6}" fill="#fff3cf"/>`).join('')
      : `<circle cx="286" cy="62" r="27" fill="#fff0bd"/><circle cx="286" cy="62" r="40" fill="#fff0bd" opacity=".3"/><g fill="#fff" opacity=".8"><rect x="42" y="54" width="82" height="17" rx="8"/><rect x="62" y="42" width="40" height="22" rx="11"/><rect x="196" y="34" width="62" height="13" rx="6"/></g>`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#${id})"/>${benda}
      <path d="M0 176c60-32 116-30 176-8s140 14 224-20v152H0z" fill="${c[2]}"/>${atas}
      <path d="M0 238c90-26 150-14 214 2s126 8 186-12v72H0z" fill="${c[3]}"/><path d="M0 276c80-14 210-14 400 2v22H0z" fill="${c[4]}"/>`;
  };
  const adegan = {
    kabah: () => latar('pagi', taruh('kabah', 92, 80, .9)),
    'gajah-datang': () => latar('siang') + taruh('gajah', -26, 112, .38) + taruh('gajah', 38, 126, .46) + taruh('gajah', 132, 122, .76),
    'burung-datang': () => latar('senja') + [[18, 40, .3], [80, 14, .24], [92, 84, .4], [164, 38, .34], [176, 116, .5], [232, 60, .38], [40, 130, .36], [306, 118, .32], [312, 14, .24]].map(a => taruh('burung', ...a)).join(''),
    'kabah-malam': () => latar('malam', taruh('kabah', 92, 80, .9)),
    lebar: () => latar('siang') + taruh('gajah', 176, 158, .4) + taruh('gajah', 252, 142, .58),
    dataran: () => latar('siang'),
    pagi: () => latar('pagi'),
    senja: () => latar('senja')
  };
  const gambarAdegan = (nama, cara = 'slice', kelas = '') => `<svg class="adegan ${kelas}" viewBox="${nama === 'lebar' ? '0 104 400 156' : '0 0 400 300'}" preserveAspectRatio="xMidYMid ${cara}" aria-hidden="true" focusable="false">${adegan[nama]()}</svg>`;

  const garis = d => `<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ikon = {
    lanjut: garis('<path d="M10 24h28M26 11l13 13-13 13"/>'),
    kembali: garis('<path d="M38 24H10M22 11L9 24l13 13"/>'),
    suara: garis('<path d="M8 19v10h7l10 8V11l-10 8zM32 18c4 4 4 8 0 12M37 12c8 7 8 17 0 24"/>'),
    bisu: garis('<path d="M8 19v10h7l10 8V11l-10 8zM33 19l9 10M42 19l-9 10"/>'),
    putar: garis('<path d="M16 10l22 14-22 14z" fill="currentColor"/>'),
    rumah: garis('<path d="M8 23L24 9l16 14M13 20v19h22V20M21 39V29h6v10"/>'),
    rekam: garis('<rect x="18" y="6" width="12" height="22" rx="6"/><path d="M11 22c0 9 5 13 13 13s13-4 13-13M24 35v7"/>'),
    berhenti: garis('<rect x="13" y="13" width="22" height="22" rx="4" fill="currentColor"/>'),
    hapus: garis('<path d="M10 14h28M19 14V8h10v6M14 14l2 26h16l2-26"/>'),
    gir: garis('<path d="M8 14h20M36 14h4M8 24h6M22 24h18M8 34h16M32 34h8"/><circle cx="32" cy="14" r="4"/><circle cx="18" cy="24" r="4"/><circle cx="28" cy="34" r="4"/>')
  };
  Sirah.gambar = { objek, adegan: gambarAdegan, ikon };
}
