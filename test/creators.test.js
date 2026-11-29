// Menguji riset selebgram tanpa jaringan: deteksi link bio, niche, skor, dan pipeline lengkap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { classifyPresence, linksInText, unwrapUrl, extractPage } from '../src/creators/links.js';
import { detectNiche } from '../src/creators/niche.js';
import { runCreatorResearch, computeMetrics, prospectScore } from '../src/creators/pipeline.js';

const fixture = JSON.parse(await readFile(new URL('./creators-fixture.json', import.meta.url), 'utf8'));
const fetcher = async (url) => {
  if (!fixture.pages[url]) throw new Error('tidak bisa dibuka');
  return fixture.pages[url];
};
const query = { keyword: '', usernames: [], market: 'Indonesia', minFollowers: 20000, maxResults: 30, includeUnchecked: false, inspectLinks: true, offer: { name: 'Amir', service: 'bikin produk digital siap jual' } };

test('unwrapUrl & linksInText', () => {
  assert.equal(unwrapUrl('https://l.instagram.com/?u=https%3A%2F%2Flinktr.ee%2Fabc&e=x'), 'https://linktr.ee/abc');
  assert.equal(unwrapUrl('javascript:alert(1)'), '');
  assert.deepEqual(linksInText('Order ebook 👉 lynk.id/rina | email rina@gmail.com'), ['https://lynk.id/rina']);
});

test('classifyPresence membedakan status link bio', async () => {
  assert.equal((await classifyPresence({ biography: 'Resep harian', links: [] })).status, 'no_link');
  assert.equal((await classifyPresence({ biography: '', links: ['https://wa.me/62812'] })).status, 'link_no_product');
  assert.equal((await classifyPresence({ biography: '', links: ['https://gumroad.com/x'] })).status, 'has_digital');
  assert.equal((await classifyPresence({ biography: 'Beli ebook resep di link', links: [] })).status, 'has_digital');
  // Menyebut topik tanpa ajakan beli/link bukan bukti jualan.
  assert.equal((await classifyPresence({ biography: 'Ngonten template canva gratis', links: [] })).status, 'no_link');
  const page = (text, urls = []) => async () => ({ text, urls });
  assert.equal((await classifyPresence({ links: ['https://linktr.ee/a'] }, { fetcher: page('YouTube TikTok') })).status, 'link_no_product');
  assert.equal((await classifyPresence({ links: ['https://linktr.ee/a'] }, { fetcher: page('Kelas online & ebook') })).status, 'has_digital');
  assert.equal((await classifyPresence({ links: ['https://linktr.ee/a'] }, { fetcher: page('x', ['https://mayar.id/a']) })).status, 'has_digital');
  assert.equal((await classifyPresence({ links: ['https://linktr.ee/a'] }, { fetcher: async () => { throw new Error('403'); } })).status, 'link_unchecked');
  assert.equal((await classifyPresence({ links: ['https://linktr.ee/a'] }, { inspect: false })).status, 'link_unchecked');
});

test('fetchPage menolak alamat privat (SSRF)', async () => {
  const r = await classifyPresence({ links: ['http://127.0.0.1:9/x'] });
  assert.equal(r.status, 'link_unchecked');
  assert.match(r.evidence[0], /tidak publik/);
});

test('extractPage membaca link dari JSON agregator', () => {
  const html = '<a href="https://youtube.com/x">YT</a><script id="__NEXT_DATA__" type="application/json">{"links":[{"title":"E-book Resep","url":"https:\\/\\/mayar.id\\/abc"}]}</script>';
  const out = extractPage(html);
  assert.ok(out.urls.includes('https://mayar.id/abc'));
  assert.match(out.text, /E-book Resep/);
});

test('detectNiche per kata utuh', () => {
  assert.equal(detectNiche({ biography: 'Tips CV & interview kerja' }).niche.id, 'career');
  assert.equal(detectNiche({ biography: 'catatan moment harian' }).niche.id, 'lifestyle'); // "cat"/"mom" tidak boleh cocok
  assert.equal(detectNiche({ biography: '', captions: ['resep ayam #resep', 'masak sambal'] }).niche.id, 'kuliner');
});

test('computeMetrics & prospectScore', () => {
  const now = Date.parse('2026-11-29T00:00:00Z');
  const m = computeMetrics({ followers: 10000, recent_posts: [{ likes: 300, comments: 20, timestamp: '2026-11-27T00:00:00Z' }, { likes: null, comments: 5, timestamp: null }] }, now);
  assert.deepEqual(m, { engagement_rate: 3.2, avg_interactions: 320, last_post_days: 2 });
  const s = prospectScore({ followers: 60000, metrics: m, presence: 'no_link', potential: 'high' });
  assert.equal(s.score, 100);
  assert.equal(prospectScore({ followers: 60000, metrics: m, presence: 'has_digital', potential: 'high' }).score, 80);
});

test('pipeline (mode contoh, tanpa AI): saringan & rekomendasi template', async () => {
  const events = [];
  const out = await runCreatorResearch(query, (e) => events.push(e), undefined, { profiles: fixture.profiles, fetcher, client: null });
  assert.equal(out.stats.candidates, 12);
  assert.equal(out.stats.private, 1);
  assert.equal(out.stats.below_min, 1);
  assert.equal(out.stats.has_digital, 2);
  assert.equal(out.stats.unchecked_hidden, 1);
  assert.equal(out.prospects.length, 7);
  const names = out.prospects.map((p) => p.username);
  assert.ok(!names.includes('contoh_presetbyraka'), 'akun dengan Gumroad dibuang');
  assert.ok(!names.includes('contoh_englishwithnadia'), 'akun dengan s.id → mayar dibuang');
  for (let i = 1; i < out.prospects.length; i++) assert.ok(out.prospects[i - 1].score >= out.prospects[i].score);
  for (const p of out.prospects) {
    assert.equal(p.analysis.products.length, 3);
    assert.match(p.analysis.outreach_dm, /Amir/);
    assert.equal(p.analysis.generated_by, 'template');
  }
  assert.ok(events.some((e) => e.type === 'status'));

  const withUnchecked = await runCreatorResearch({ ...query, includeUnchecked: true }, () => {}, undefined, { profiles: fixture.profiles, fetcher, client: null });
  assert.equal(withUnchecked.prospects.length, 8);
});

test('pipeline memakai hasil Claude & jatuh ke template bila gagal', async () => {
  let calls = 0;
  const client = {
    messages: {
      stream: (params) => ({
        finalMessage: async () => {
          calls++;
          assert.ok(params.output_config.format, 'memakai structured output');
          const accounts = JSON.parse(params.messages[0].content.match(/<akun>\n([\s\S]*)\n<\/akun>/)[1]);
          if (accounts.some((a) => a.username === 'contoh_hijabstylezahra')) throw new Error('overloaded');
          const out = accounts.map((a) => ({
            username: `@${a.username}`, niche: 'AI niche', sub_niche: 's', audience: 'a', pain_points: ['p'],
            products: [{ name: 'Produk AI', format: 'E-book', price_idr: 'Rp99.000', why: 'w' }],
            landing_page: { headline: 'h', subheadline: 's', sections: ['x'], cta: 'c' }, outreach_dm: 'Halo',
          }));
          return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ accounts: out }) }] };
        },
      }),
    },
  };
  const out = await runCreatorResearch({ ...query, maxResults: 10 }, () => {}, undefined, { profiles: fixture.profiles, fetcher, client });
  assert.equal(calls, 2, '7 prospek → 2 batch');
  const byAi = out.prospects.filter((p) => p.analysis.generated_by === 'claude');
  const byTpl = out.prospects.filter((p) => p.analysis.generated_by === 'template');
  assert.equal(byAi.length + byTpl.length, 7);
  assert.ok(byAi.length >= 1 && byTpl.length >= 1);
  assert.ok(byAi.every((p) => p.analysis.niche === 'AI niche' && !p.analysis.username.startsWith('@')));
  assert.ok(out.caveats.some((c) => /Analisis AI gagal/.test(c)));
});
