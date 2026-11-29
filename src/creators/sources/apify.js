// Apify (https://apify.com) — scraper Instagram siap pakai. Dipakai untuk:
//  1. menemukan akun dari keyword (Instagram search) & hashtag,
//  2. mengambil profil lengkap: followers, bio, link bio, kategori, postingan terbaru.
// Biaya mengikuti tarif actor Apify (pay-per-result); token: APIFY_TOKEN.

const BASE = 'https://api.apify.com/v2/acts';
const ACTORS = {
  profile: process.env.APIFY_PROFILE_ACTOR || 'apify~instagram-profile-scraper',
  search: process.env.APIFY_SEARCH_ACTOR || 'apify~instagram-search-scraper',
  hashtag: process.env.APIFY_HASHTAG_ACTOR || 'apify~instagram-hashtag-scraper',
};

export const apifyEnabled = () => Boolean(process.env.APIFY_TOKEN);

async function runActor(actor, input, { signal, timeoutSecs = 240 } = {}) {
  const url = `${BASE}/${actor}/run-sync-get-dataset-items?timeout=${timeoutSecs}&clean=true`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.APIFY_TOKEN}` },
    body: JSON.stringify(input),
    signal,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Apify ${actor.split('~')[1]} ${res.status}: ${body?.error?.message || 'permintaan gagal'}`);
  }
  const items = await res.json();
  return Array.isArray(items) ? items : [];
}

const clean = (u) => String(u || '').trim().replace(/^@/, '').toLowerCase();

// Cari username dari keyword (pencarian akun Instagram) + hashtag terkait.
export async function discoverApify(keyword, { limit = 40, signal } = {}) {
  const tag = keyword.toLowerCase().replace(/[^a-z0-9]/g, '');
  const jobs = [
    runActor(ACTORS.search, { search: keyword, searchType: 'user', searchLimit: Math.min(limit, 100) }, { signal }),
    tag.length >= 3
      ? runActor(ACTORS.hashtag, { hashtags: [tag], resultsLimit: Math.min(limit * 2, 150), resultsType: 'posts' }, { signal })
      : Promise.resolve([]),
  ];
  const [search, hashtag] = await Promise.allSettled(jobs);
  const names = new Set();
  const warnings = [];
  if (search.status === 'fulfilled') {
    for (const it of search.value) if (it.username) names.add(clean(it.username));
  } else warnings.push(`Pencarian akun Apify gagal: ${search.reason.message}`);
  if (hashtag.status === 'fulfilled') {
    for (const it of hashtag.value) if (it.ownerUsername) names.add(clean(it.ownerUsername));
  } else warnings.push(`Pencarian hashtag #${tag} gagal: ${hashtag.reason.message}`);
  if (!names.size && warnings.length === 2) throw new Error(warnings.join('; '));
  return { usernames: [...names].filter(Boolean), warnings };
}

export function normalizeApifyProfile(p) {
  const posts = (p.latestPosts || []).slice(0, 12).map((x) => ({
    caption: String(x.caption || '').slice(0, 400),
    likes: Number.isFinite(x.likesCount) && x.likesCount >= 0 ? x.likesCount : null,
    comments: Number.isFinite(x.commentsCount) ? x.commentsCount : null,
    timestamp: x.timestamp || null,
    url: x.url || null,
    hashtags: x.hashtags || [],
  }));
  return {
    username: clean(p.username),
    full_name: p.fullName || '',
    biography: p.biography || '',
    followers: p.followersCount ?? null,
    following: p.followsCount ?? null,
    posts_count: p.postsCount ?? null,
    verified: Boolean(p.verified),
    is_business: Boolean(p.isBusinessAccount),
    category: p.businessCategoryName || '',
    private: Boolean(p.private),
    links: [p.externalUrl, ...(p.externalUrls || []).map((l) => l?.url)].filter(Boolean),
    recent_posts: posts,
    related: (p.relatedProfiles || []).map((r) => clean(r.username)).filter(Boolean),
    source: 'Apify',
  };
}

export async function fetchProfilesApify(usernames, { signal } = {}) {
  const out = [];
  // Dipecah per 50 agar satu run tidak melewati batas waktu sinkron Apify.
  for (let i = 0; i < usernames.length; i += 50) {
    const items = await runActor(ACTORS.profile, { usernames: usernames.slice(i, i + 50) }, { signal });
    for (const it of items) if (it.username && !it.error) out.push(normalizeApifyProfile(it));
  }
  return out;
}
