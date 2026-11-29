// Mendeteksi apakah sebuah akun sudah punya produk digital / link jualan di bio.
// Status yang dihasilkan:
//   no_link          — bio tanpa link sama sekali                       → prospek utama
//   link_no_product  — ada link, tapi bukan produk digital (sosmed, WA,
//                      toko fisik, kontak endorse)                      → prospek
//   link_unchecked   — ada link agregator/halaman yang tidak bisa dibaca → perlu cek manual
//   has_digital      — sudah jual produk digital                         → bukan prospek
import { lookup } from 'node:dns/promises';
import net from 'node:net';

// Platform yang hampir pasti dipakai untuk menjual produk digital/kelas.
export const DIGITAL_PLATFORMS = [
  'gumroad.com', 'mayar.id', 'mayar.link', 'myr.id', 'karyakarsa.com', 'payhip.com', 'stan.store',
  'sellfy.com', 'teachable.com', 'kajabi.com', 'thinkific.com', 'podia.com', 'lemonsqueezy.com',
  'scalev.id', 'kelas.work', 'skillacademy.com', 'myskill.id', 'udemy.com', 'skool.com',
  'payment.lynk.id', 'shop.lynk.id', 'ko-fi.com/s/', 'creativemarket.com', 'notion.so/templates',
  'kelase.id', 'tokoproduk.digital', 'sejoli', 'berdu.id', 'lakoe.id', 'myskill', 'kursus.id',
];

// Halaman berisi banyak link: isinya harus dibuka untuk tahu ada produk atau tidak.
export const AGGREGATORS = [
  'linktr.ee', 'lynk.id', 's.id', 'bio.link', 'beacons.ai', 'taplink.cc', 'taplink.at', 'msha.ke',
  'linkin.bio', 'heylink.me', 'campsite.bio', 'carrd.co', 'solo.to', 'lnk.bio', 'allmylinks.com',
  'tap.bio', 'linkbio.co', 'bit.ly', 'tinyurl.com', 'linkfly.to', 'milkshake.app', 'snipfeed.co',
  'link.me', 'koji.to', 'withkoji.com', 'hoo.be', 'flow.page', 'direct.me', 'linkpop.com', 'many.link',
];

// Link yang jelas BUKAN produk digital.
const NON_PRODUCT = [
  'wa.me', 'api.whatsapp.com', 'whatsapp.com', 'youtube.com', 'youtu.be', 'tiktok.com', 'facebook.com',
  'fb.me', 'twitter.com', 'x.com', 'threads.net', 'instagram.com', 't.me', 'spotify.com', 'open.spotify.com',
  'shopee.co.id', 'shp.ee', 'tokopedia.com', 'tokopedia.link', 'lazada.co.id', 'blibli.com', 'bukalapak.com',
  'trakteer.id', 'saweria.co', 'sociabuzz.com', 'pinterest.com', 'linkedin.com', 'gofood.link', 'grab.com',
];

const DIGITAL_WORDS = [
  'ebook', 'e-book', 'e book', 'ecourse', 'e-course', 'kelas online', 'online class', 'kelas video',
  'webinar', 'masterclass', 'bootcamp', 'template', 'preset', 'printable', 'digital planner', 'planner digital',
  'kursus', 'course', 'modul', 'membership', 'produk digital', 'digital product', 'akses kelas', 'join kelas',
  'beli ebook', 'download pdf', 'pdf guide', 'panduan pdf', 'workbook', 'mentoring', 'private class',
  'meal plan', 'program diet', 'workout plan', 'lightroom', 'canva template', 'notion template', 'resep pdf',
];

const hostOf = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};
const matches = (url, list) => {
  const lower = url.toLowerCase();
  const host = hostOf(url);
  return list.find((d) => (d.includes('/') ? lower.includes(d) : host === d || host.endsWith(`.${d}`) || (!d.includes('.') && lower.includes(d))));
};
export const findWords = (text) => {
  const t = ` ${String(text || '').toLowerCase().replace(/\s+/g, ' ')} `;
  return DIGITAL_WORDS.filter((w) => t.includes(w));
};

// Instagram membungkus link bio dengan l.instagram.com/?u=...
export function unwrapUrl(u) {
  let url = String(u || '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'l.instagram.com' && parsed.searchParams.get('u')) return unwrapUrl(parsed.searchParams.get('u'));
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}

// Link "telanjang" yang ditulis di teks bio (mis. "lynk.id/nama").
export function linksInText(text) {
  const re = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s)]*)?)/gi;
  return [...String(text || '').matchAll(re)]
    .map((m) => m[1])
    .filter((s) => /\//.test(s) || [...AGGREGATORS, ...DIGITAL_PLATFORMS].some((d) => s.toLowerCase().startsWith(d)))
    .map(unwrapUrl)
    .filter(Boolean);
}

// ---------- membuka halaman link (agregator) dengan aman ----------
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') ||
    (v.startsWith('::ffff:') && isPrivateIp(v.slice(7)));
}

async function assertPublic(url) {
  const { hostname, protocol } = new URL(url);
  if (!['http:', 'https:'].includes(protocol)) throw new Error('protokol tidak didukung');
  const host = hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(host) ? [host] : (await lookup(host, { all: true })).map((r) => r.address);
  if (!ips.length || ips.some(isPrivateIp)) throw new Error('alamat tidak publik');
}

// Ambil teks & daftar link dari sebuah halaman (maks 600 KB, 3 redirect, 8 detik).
export async function fetchPage(url, { signal, timeoutMs = 8000 } = {}) {
  let current = url;
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(current);
    const res = await fetch(current, {
      redirect: 'manual',
      signal: combined,
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; RisetSelebgram/1.0)', accept: 'text/html,*/*' },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      current = new URL(res.headers.get('location'), current).href;
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    while (size < 600_000) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    reader.cancel().catch(() => {});
    return { finalUrl: current, ...extractPage(Buffer.concat(chunks).toString('utf8')) };
  }
  throw new Error('terlalu banyak redirect');
}

export function extractPage(html) {
  const hrefs = [...html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  // Agregator modern (Linktree, Beacons, dst.) menaruh daftar link di JSON dalam <script>.
  const jsonBits = [];
  for (const m of html.matchAll(/<script[^>]*(?:application\/(?:ld\+)?json|__NEXT_DATA__)[^>]*>([\s\S]*?)<\/script>/gi)) {
    for (const kv of m[1].matchAll(/"(?:title|url|name|label|text|description)"\s*:\s*"((?:[^"\\]|\\.){1,300})"/g)) jsonBits.push(kv[1]);
  }
  const text = html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&amp;|&#\d+;/g, ' ');
  const urls = [...hrefs, ...jsonBits.filter((b) => /^https?:\\?\/\\?\//.test(b))]
    .map((u) => unwrapUrl(u.replace(/\\\//g, '/')))
    .filter(Boolean);
  return { text: `${text} ${jsonBits.join(' ')}`.replace(/\s+/g, ' ').slice(0, 20000), urls: [...new Set(urls)] };
}

// ---------- klasifikasi ----------
/**
 * @param {{biography?: string, links?: string[]}} profile
 * @param {{inspect?: boolean, fetcher?: Function, signal?: AbortSignal}} opts
 */
export async function classifyPresence(profile, { inspect = true, fetcher = fetchPage, signal } = {}) {
  const links = [...new Set([...(profile.links || []).map(unwrapUrl), ...linksInText(profile.biography)].filter(Boolean))];
  const evidence = [];
  const bioWords = findWords(profile.biography);

  for (const url of links) {
    const p = matches(url, DIGITAL_PLATFORMS);
    if (p) evidence.push(`Link ke platform produk digital (${p}): ${url}`);
  }
  // Kata kunci produk di bio dihitung bukti hanya bila disertai ajakan beli/link (bukan sekadar topik konten).
  if (bioWords.length && (links.length || /\b(order|beli|daftar|join|dm|klik|link)\b/i.test(profile.biography || '')))
    evidence.push(`Bio menyebut produk digital: ${bioWords.join(', ')}`);
  if (evidence.length) return { status: 'has_digital', links, evidence };

  if (!links.length) return { status: 'no_link', links, evidence: ['Tidak ada link di bio'] };

  const toInspect = links.filter((u) => !matches(u, NON_PRODUCT));
  if (!toInspect.length)
    return { status: 'link_no_product', links, evidence: ['Link hanya ke sosmed/WA/marketplace fisik, tanpa produk digital'] };

  if (!inspect) return { status: 'link_unchecked', links, evidence: ['Ada link yang belum diperiksa isinya'] };

  const failed = [];
  for (const url of toInspect.slice(0, 3)) {
    try {
      const page = await fetcher(url, { signal });
      const platform = page.urls.map((u) => matches(u, DIGITAL_PLATFORMS)).find(Boolean);
      const words = findWords(page.text);
      if (platform || words.length >= 2) {
        return {
          status: 'has_digital',
          links,
          evidence: [`Halaman ${hostOf(url)} memuat ${platform ? `link ke ${platform}` : ''}${platform && words.length ? ' dan ' : ''}${words.length ? `kata: ${words.slice(0, 4).join(', ')}` : ''}`],
        };
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      failed.push(`${hostOf(url)} (${err.message})`);
    }
  }
  if (failed.length === toInspect.slice(0, 3).length)
    return { status: 'link_unchecked', links, evidence: [`Halaman link tidak bisa dibuka: ${failed.join(', ')}`] };
  return { status: 'link_no_product', links, evidence: ['Isi link bio sudah diperiksa: tidak ditemukan produk digital'] };
}

export const STATUS_LABEL = {
  no_link: 'Tanpa link bio',
  link_no_product: 'Link tanpa produk digital',
  link_unchecked: 'Link perlu dicek manual',
  has_digital: 'Sudah punya produk digital',
};
