const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat().filter((c) => c != null && c !== '' && c !== false));
  return node;
};

const HISTORY_KEY = 'rsg.history.v1';
const LEADS_KEY = 'rsg.leads.v1';
const OFFER_KEY = 'rsg.offer.v1';
const CODE_KEY = 'rpp.accessCode';
const LEAD = { new: 'Baru', contacted: 'Dihubungi', interested: 'Tertarik', deal: 'Deal', rejected: 'Tidak tertarik' };
const PRESENCE_CLASS = { no_link: 'good', link_no_product: 'good', link_unchecked: 'warn', has_digital: 'bad' };

let current = null;
let controller = null;
let timer = null;
let lastQuery = null;
let view = { lead: 'all', niche: 'all', sort: 'score' };

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
const leads = store.get(LEADS_KEY, {});
const leadOf = (u) => leads[u] || { status: 'new', note: '' };
const saveLead = (u, patch) => {
  leads[u] = { ...leadOf(u), ...patch, updated: new Date().toISOString() };
  store.set(LEADS_KEY, leads);
};

const num = (n) => (n == null ? '–' : new Intl.NumberFormat('id-ID').format(n));
const compact = (n) => (n == null ? '–' : new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(n));
const safeHref = (u) => {
  try {
    return ['http:', 'https:'].includes(new URL(u).protocol) ? u : null;
  } catch {
    return null;
  }
};

// ---------- status sumber ----------
async function loadConfig() {
  try {
    const cfg = await (await fetch('/api/config')).json();
    const c = cfg.creators || {};
    const chip = (label, on, title) => el('span', { className: `dot-chip ${on ? 'on' : 'off'}`, title }, label);
    $('sourcesStatus').replaceChildren(
      chip('Apify', c.apify, c.apify ? 'Data profil Instagram langsung' : 'Isi APIFY_TOKEN di .env (disarankan)'),
      chip('IG Graph API', c.igGraph, c.igGraph ? 'Aktif' : 'Opsional: IG_GRAPH_TOKEN + IG_BUSINESS_ID'),
      chip('Claude AI', c.claude, c.claude ? 'Rekomendasi & DM ditulis AI' : 'Tanpa AI: rekomendasi memakai template per niche'),
    );
  } catch {
    /* hanya informatif */
  }
}

// ---------- riwayat ----------
function renderHistory() {
  const items = store.get(HISTORY_KEY, []);
  $('history').hidden = items.length === 0;
  $('historyList').replaceChildren(
    ...items.map((r) =>
      el('button', { type: 'button', title: new Date(r.meta.generated_at).toLocaleString('id-ID'), onclick: () => showResult(r) }, titleOf(r.meta)),
    ),
  );
}
function saveHistory(result) {
  if (result.meta.mock) return;
  let items = [result, ...store.get(HISTORY_KEY, []).filter((r) => r.meta.generated_at !== result.meta.generated_at)].slice(0, 5);
  while (items.length && !store.set(HISTORY_KEY, items)) items = items.slice(0, -1); // kuota penuh: buang yang lama
  renderHistory();
}
const titleOf = (meta) => (meta.mock ? 'Contoh' : meta.usernames_input ? `${meta.usernames_input} username` : meta.keyword);

// ---------- progres ----------
function log(kind, text) {
  $('log').append(el('li', {}, el('b', {}, kind), el('span', {}, text)));
  $('log').scrollTop = $('log').scrollHeight;
}
function setBusy(busy, label) {
  for (const b of $('form').querySelectorAll('button[type=submit], #demo')) b.disabled = busy;
  $('progress').hidden = !busy;
  clearInterval(timer);
  if (!busy) return;
  $('progressTitle').textContent = `Meriset ${label}…`;
  $('log').replaceChildren();
  const start = Date.now();
  const tick = () => {
    const s = Math.floor((Date.now() - start) / 1000);
    $('elapsed').textContent = `Berjalan ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.`;
  };
  tick();
  timer = setInterval(tick, 1000);
}
function showError(message) {
  $('error').textContent = message;
  $('error').hidden = false;
}
function askAccessCode() {
  return new Promise((resolve) => {
    const dialog = $('accessDialog');
    $('accessInput').value = '';
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok' ? $('accessInput').value : null), { once: true });
    dialog.showModal();
  });
}

// ---------- riset ----------
async function research(query, { fresh = false } = {}) {
  lastQuery = query;
  $('error').hidden = true;
  $('results').hidden = true;
  setBusy(true, query.demo ? 'data contoh' : query.usernames ? 'daftar username' : `“${query.keyword}”`);
  controller = new AbortController();
  try {
    let res;
    for (;;) {
      res = await fetch('/api/creators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Access-Code': sessionStorage.getItem(CODE_KEY) || '' },
        body: JSON.stringify({ ...query, offer: store.get(OFFER_KEY, {}), fresh }),
        signal: controller.signal,
      });
      if (res.status !== 401) break;
      const code = await askAccessCode();
      if (code == null) throw new Error('Kode akses diperlukan.');
      sessionStorage.setItem(CODE_KEY, code);
    }
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Server error ${res.status}`);

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    let done = false;
    while (!done) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buffer += chunk.value;
      const frames = buffer.split('\n\n');
      buffer = frames.pop();
      for (const frame of frames) {
        const line = frame.split('\n').find((l) => l.startsWith('data: '));
        if (!line) continue;
        const ev = JSON.parse(line.slice(6));
        if (ev.type === 'status') log('info', ev.message);
        else if (ev.type === 'search') log('cari', ev.query);
        else if (ev.type === 'fetch') log('buka', ev.url);
        else if (ev.type === 'error') throw new Error(ev.message);
        else if (ev.type === 'result') {
          saveHistory(ev.data);
          showResult(ev.data, ev.cached);
          done = true;
        }
      }
    }
    if (!done) throw new Error('Koneksi terputus sebelum riset selesai. Coba lagi.');
  } catch (err) {
    if (err.name !== 'AbortError') showError(err.message);
  } finally {
    setBusy(false);
    controller = null;
  }
}

// ---------- kartu prospek ----------
async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = el('textarea', { value: text });
    document.body.append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  const old = button.textContent;
  button.textContent = 'Tersalin ✓';
  setTimeout(() => (button.textContent = old), 1500);
}

function prospectCard(p, rank) {
  const a = p.analysis;
  const lead = leadOf(p.username);
  const profileUrl = `https://www.instagram.com/${encodeURIComponent(p.username)}/`;
  const fact = (label, value, title) => el('div', { title: title || '' }, el('dt', {}, label), el('dd', {}, value));
  const meterFill = el('i');
  meterFill.style.width = `${p.score}%`;

  const statusSelect = el('select', { ariaLabel: `Status lead @${p.username}` },
    ...Object.entries(LEAD).map(([k, v]) => el('option', { value: k, selected: k === lead.status }, v)));
  statusSelect.addEventListener('change', () => {
    saveLead(p.username, { status: statusSelect.value });
    card.dataset.lead = statusSelect.value;
    renderLeadFilter();
  });
  const note = el('textarea', { rows: 2, placeholder: 'Catatan (mis. sudah follow, balas tgl…)', value: lead.note || '' });
  note.addEventListener('change', () => saveLead(p.username, { note: note.value }));

  const dmText = el('textarea', { className: 'dm', rows: 6, value: a.outreach_dm, ariaLabel: 'Draft DM' });
  const copyBtn = el('button', { type: 'button', className: 'ghost' }, 'Salin DM');
  copyBtn.addEventListener('click', () => copy(dmText.value, copyBtn));

  const product = (x, i) =>
    el('li', { className: i === 0 ? 'main' : '' },
      i === 0 ? el('span', { className: 'tag' }, 'Rekomendasi utama') : null,
      el('strong', {}, x.name),
      el('span', { className: 'meta' }, `${x.format} · ${x.price_idr}`),
      el('p', {}, x.why),
    );

  const links = p.presence.links.map((u) => safeHref(u)).filter(Boolean);
  const card = el('article', { className: 'card prospect' },
    el('div', { className: 'rank', ariaHidden: 'true' }, String(rank).padStart(2, '0')),
    el('div', { className: 'card-head' },
      el('div', {},
        el('h3', {}, el('a', { href: profileUrl, target: '_blank', rel: 'noopener noreferrer' }, `@${p.username}`), p.full_name ? el('span', { className: 'fullname' }, ` · ${p.full_name}`) : null),
        el('div', { className: 'badges' },
          el('span', { className: 'badge niche' }, a.niche),
          el('span', { className: `badge presence-${PRESENCE_CLASS[p.presence.status]}`, title: p.presence.evidence.join('; ') }, p.presence.label),
          p.verified ? el('span', { className: 'badge' }, 'Terverifikasi') : null,
          p.unverified ? el('span', { className: 'badge presence-warn', title: 'Followers/bio dari pencarian web' }, 'Data perkiraan') : null,
          a.generated_by === 'template' ? el('span', { className: 'badge', title: 'Rekomendasi dari template niche (Claude API tidak aktif)' }, 'Template') : null,
        ),
      ),
      el('div', { className: 'score', title: p.score_breakdown.map((b) => `${b.label}: ${b.points}/${b.max}`).join('\n') },
        el('small', {}, 'Skor prospek'),
        el('strong', {}, String(p.score)),
        el('div', { className: 'meter', role: 'img', ariaLabel: `Skor prospek ${p.score} dari 100` }, meterFill),
      ),
    ),
    el('div', { className: 'card-body' },
      el('dl', { className: 'facts' },
        fact('Followers', num(p.followers)),
        fact('Engagement', p.metrics.engagement_rate == null ? '–' : `${p.metrics.engagement_rate.toLocaleString('id-ID')}%`, 'Rata-rata (like + komentar) postingan terbaru ÷ followers'),
        fact('Interaksi/post', compact(p.metrics.avg_interactions)),
        fact('Post terakhir', p.metrics.last_post_days == null ? '–' : p.metrics.last_post_days === 0 ? 'hari ini' : `${p.metrics.last_post_days} hari lalu`),
      ),
      p.biography ? el('blockquote', { className: 'bio' }, p.biography) : null,
      el('p', { className: 'presence-note' },
        el('b', {}, 'Link bio: '),
        links.length ? links.map((u, i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener noreferrer nofollow' }, u.replace(/^https?:\/\/(www\.)?/, ''))]) : 'tidak ada',
        el('span', { className: 'muted' }, ` — ${p.presence.evidence.join('; ')}`),
      ),
      el('p', { className: 'why' }, el('b', {}, 'Audiens: '), a.audience, a.sub_niche ? el('span', { className: 'muted' }, ` (sub-niche: ${a.sub_niche})`) : null),
      el('ul', { className: 'ideas' }, ...a.products.map(product)),
      el('details', {},
        el('summary', {}, 'Kerangka landing page'),
        el('div', { className: 'lp' },
          el('p', { className: 'lp-head' }, a.landing_page.headline),
          el('p', { className: 'muted' }, a.landing_page.subheadline),
          el('ol', {}, ...a.landing_page.sections.map((s) => el('li', {}, s))),
          el('p', {}, el('b', {}, 'CTA: '), a.landing_page.cta),
        ),
        a.pain_points?.length ? el('p', {}, el('b', {}, 'Masalah audiens'), a.pain_points.join(' · ')) : null,
      ),
      el('details', { open: lead.status === 'new' },
        el('summary', {}, 'DM penawaran'),
        dmText,
        el('div', { className: 'dm-actions' },
          copyBtn,
          el('a', { className: 'button ghost', href: `https://ig.me/m/${encodeURIComponent(p.username)}`, target: '_blank', rel: 'noopener noreferrer' }, 'Buka DM Instagram ↗'),
        ),
      ),
      el('div', { className: 'lead-row' },
        el('label', { className: 'select' }, el('span', {}, 'Status lead'), statusSelect),
        note,
      ),
    ),
  );
  card.dataset.lead = lead.status;
  card.dataset.niche = a.niche;
  return card;
}

function renderLeadFilter() {
  const counts = { all: current.prospects.length };
  for (const p of current.prospects) {
    const s = leadOf(p.username).status;
    counts[s] = (counts[s] || 0) + 1;
  }
  $('leadFilter').replaceChildren(
    ...[['all', 'Semua'], ...Object.entries(LEAD)]
      .filter(([k]) => k === 'all' || counts[k])
      .map(([k, v]) =>
        el('button', { type: 'button', role: 'tab', ariaSelected: String(view.lead === k), onclick: () => { view.lead = k; renderCards(); } }, `${v} (${counts[k] || 0})`),
      ),
  );
}

function renderCards() {
  renderLeadFilter();
  const sorters = {
    score: (a, b) => b.score - a.score,
    followers: (a, b) => (b.followers || 0) - (a.followers || 0),
    er: (a, b) => (b.metrics.engagement_rate ?? -1) - (a.metrics.engagement_rate ?? -1),
  };
  const list = current.prospects
    .filter((p) => view.lead === 'all' || leadOf(p.username).status === view.lead)
    .filter((p) => view.niche === 'all' || p.analysis.niche === view.niche)
    .sort(sorters[view.sort]);
  $('cards').replaceChildren(
    ...(list.length
      ? list.map((p, i) => prospectCard(p, i + 1))
      : [el('div', { className: 'empty' }, current.prospects.length ? 'Tidak ada prospek untuk filter ini.' : 'Tidak ada akun yang lolos saringan. Coba turunkan batas followers, centang “tampilkan link yang perlu dicek manual”, atau pakai keyword lain.')]),
  );
}

function showResult(result, cached = false) {
  current = result;
  view = { lead: 'all', niche: 'all', sort: $('sort').value };
  const { meta, stats } = result;
  $('resultMeta').textContent = [
    new Date(meta.generated_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    meta.data_source,
    `min. ${num(meta.min_followers)} followers`,
    meta.ai ? 'rekomendasi AI' : 'rekomendasi template',
    cached ? 'dari cache' : null,
  ].filter(Boolean).join(' · ');
  $('resultTitle').textContent = meta.mock
    ? `Contoh: ${result.prospects.length} prospek (data fiktif)`
    : `${result.prospects.length} prospek ${meta.usernames_input ? 'dari daftar username' : `untuk “${meta.keyword}”`}`;

  const stat = (label, value, cls = '') => el('div', { className: `stat ${cls}` }, el('strong', {}, num(value)), el('span', {}, label));
  $('stats').replaceChildren(
    stat('profil dibaca', stats.candidates),
    stat(`≥ ${compact(meta.min_followers)} followers`, stats.qualified),
    stat('sudah punya produk digital', stats.has_digital, 'muted'),
    stat('prospek siap dihubungi', stats.prospects, 'accent'),
  );

  const niches = [...new Set(result.prospects.map((p) => p.analysis.niche))].sort();
  $('nicheFilter').replaceChildren(el('option', { value: 'all' }, 'Semua niche'), ...niches.map((n) => el('option', { value: n }, n)));
  renderCards();

  $('excludedTitle').textContent = `Akun yang disaring (${result.excluded.length})`;
  $('excluded').replaceChildren(
    ...result.excluded.map((x) =>
      el('li', {}, el('a', { href: `https://www.instagram.com/${encodeURIComponent(x.username)}/`, target: '_blank', rel: 'noopener noreferrer' }, `@${x.username}`), ` (${compact(x.followers)}) — ${x.kind === 'unchecked' ? 'perlu dicek manual: ' : ''}${x.reason}`),
    ),
  );
  $('excludedPanel').hidden = result.excluded.length === 0;
  $('caveats').replaceChildren(...result.caveats.map((c) => el('li', {}, c)));
  $('caveatsPanel').hidden = result.caveats.length === 0;

  $('error').hidden = true;
  $('results').hidden = false;
  lastQuery = meta.mock ? { demo: true } : lastQuery;
  $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- ekspor ----------
function download(name, mime, content) {
  const a = el('a', { href: URL.createObjectURL(new Blob([content], { type: mime })), download: name });
  a.click();
  URL.revokeObjectURL(a.href);
}
function toCsv() {
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // cegah formula injection di Excel/Sheets
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = ['Username', 'Nama', 'URL profil', 'Followers', 'Engagement %', 'Post terakhir (hari)', 'Skor', 'Status link bio', 'Link bio', 'Niche', 'Sub-niche', 'Audiens',
    'Produk utama', 'Format', 'Harga', 'Ide produk lain', 'Headline landing page', 'Struktur landing page', 'DM penawaran', 'Status lead', 'Catatan'];
  const rows = current.prospects.map((p) => {
    const a = p.analysis;
    const lead = leadOf(p.username);
    return [
      `@${p.username}`, p.full_name, `https://www.instagram.com/${p.username}/`, p.followers, p.metrics.engagement_rate, p.metrics.last_post_days, p.score,
      p.presence.label, p.presence.links.join(' | '), a.niche, a.sub_niche, a.audience,
      a.products[0]?.name, a.products[0]?.format, a.products[0]?.price_idr, a.products.slice(1).map((x) => `${x.name} (${x.price_idr})`).join(' | '),
      a.landing_page.headline, a.landing_page.sections.join(' > '), a.outreach_dm, LEAD[lead.status], lead.note,
    ];
  });
  return '﻿' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
const slug = () => (current.meta.mock ? 'contoh' : (current.meta.keyword || 'daftar').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || 'riset';

// ---------- form ----------
const mode = () => new FormData($('form')).get('mode');
function syncMode() {
  const list = mode() === 'list';
  $('keywordRow').hidden = list;
  $('listRow').hidden = !list;
  $('examples').querySelectorAll('button:not(.demo)').forEach((b) => (b.hidden = list));
}
function countUsernames() {
  const n = new Set($('usernames').value.split(/[\s,;]+/).map((t) => t.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0].toLowerCase()).filter((t) => /^[a-z0-9._]{1,30}$/.test(t))).size;
  $('listCount').textContent = `${n} username${n > 200 ? ' (maks. 200 diproses)' : ''}`;
}
function formQuery() {
  const f = new FormData($('form'));
  const base = {
    minFollowers: Number(f.get('minFollowers')),
    maxResults: Number(f.get('maxResults')),
    market: f.get('market'),
    inspectLinks: f.get('inspectLinks') === 'on',
    includeUnchecked: f.get('includeUnchecked') === 'on',
  };
  return mode() === 'list' ? { ...base, usernames: f.get('usernames') } : { ...base, keyword: String(f.get('keyword')).trim() };
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = formQuery();
  if (q.usernames != null ? q.usernames.trim() : q.keyword.length >= 2) research(q);
  else showError(q.usernames != null ? 'Tempel minimal satu username.' : 'Isi niche/keyword minimal 2 karakter.');
});
$('form').addEventListener('change', (e) => e.target.name === 'mode' && syncMode());
$('usernames').addEventListener('input', countUsernames);
$('examples').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  if (e.target.id === 'demo') return research({ ...formQuery(), demo: true });
  $('keyword').value = e.target.textContent;
  $('form').requestSubmit();
});
$('cancel').addEventListener('click', () => controller?.abort());
$('refresh').addEventListener('click', () => lastQuery && research(lastQuery, { fresh: true }));
$('exportCsv').addEventListener('click', () => download(`prospek-selebgram-${slug()}.csv`, 'text/csv;charset=utf-8', toCsv()));
$('exportJson').addEventListener('click', () => download(`prospek-selebgram-${slug()}.json`, 'application/json', JSON.stringify(current, null, 2)));
$('nicheFilter').addEventListener('change', () => { view.niche = $('nicheFilter').value; renderCards(); });
$('sort').addEventListener('change', () => { view.sort = $('sort').value; renderCards(); });

const offer = store.get(OFFER_KEY, {});
$('offerName').value = offer.name || '';
$('offerService').value = offer.service || '';
for (const id of ['offerName', 'offerService'])
  $(id).addEventListener('change', () => store.set(OFFER_KEY, { name: $('offerName').value.trim(), service: $('offerService').value.trim() }));

syncMode();
loadConfig();
renderHistory();
