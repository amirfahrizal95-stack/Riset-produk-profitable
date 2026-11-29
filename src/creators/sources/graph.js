// Instagram Graph API — Business Discovery (resmi & gratis).
// Syarat: akun Instagram Business/Creator milik Anda yang terhubung ke Facebook Page,
// token akses (IG_GRAPH_TOKEN) dan ID akun IG tersebut (IG_BUSINESS_ID).
// Batasan Meta: hanya bisa membaca akun target yang juga Business/Creator, dan butuh username persis
// (tidak bisa mencari akun dari keyword).

const VERSION = process.env.IG_GRAPH_VERSION || 'v23.0';
export const graphEnabled = () => Boolean(process.env.IG_GRAPH_TOKEN && process.env.IG_BUSINESS_ID);

const FIELDS =
  'username,name,biography,website,followers_count,follows_count,media_count,' +
  'media.limit(12){caption,like_count,comments_count,timestamp,permalink}';

async function fetchOne(username, signal) {
  const url = new URL(`https://graph.facebook.com/${VERSION}/${process.env.IG_BUSINESS_ID}`);
  url.search = new URLSearchParams({
    fields: `business_discovery.username(${username}){${FIELDS}}`,
    access_token: process.env.IG_GRAPH_TOKEN,
  });
  const res = await fetch(url, { signal });
  const body = await res.json().catch(() => ({}));
  // Jangan pernah meneruskan URL (berisi token) ke pesan error.
  if (!res.ok) throw new Error(body?.error?.message || `HTTP ${res.status}`);
  const d = body.business_discovery;
  if (!d) throw new Error('akun tidak ditemukan');
  const posts = (d.media?.data || []).map((m) => ({
    caption: String(m.caption || '').slice(0, 400),
    likes: m.like_count ?? null,
    comments: m.comments_count ?? null,
    timestamp: m.timestamp || null,
    url: m.permalink || null,
    hashtags: [...String(m.caption || '').matchAll(/#([\p{L}\p{N}_]+)/gu)].map((x) => x[1]),
  }));
  return {
    username: d.username.toLowerCase(),
    full_name: d.name || '',
    biography: d.biography || '',
    followers: d.followers_count ?? null,
    following: d.follows_count ?? null,
    posts_count: d.media_count ?? null,
    verified: false,
    is_business: true,
    category: '',
    private: false,
    links: d.website ? [d.website] : [],
    recent_posts: posts,
    related: [],
    source: 'Instagram Graph API',
  };
}

export async function fetchProfilesGraph(usernames, { signal } = {}) {
  const profiles = [];
  const failed = [];
  for (const name of usernames) {
    try {
      profiles.push(await fetchOne(name, signal));
    } catch (err) {
      if (signal?.aborted) throw err;
      failed.push(`@${name}: ${err.message}`);
    }
  }
  return { profiles, failed };
}
