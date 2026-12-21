// Arricchisce il seed offline con immagini personaggi + banner da AniList (Strada A).
// Hotlink CDN AniList: nessuna chiave, nessuna attribuzione. Rate 30/min token-bucket.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_PATH = path.join(__dirname, '..', 'seed', 'catalog-seed.json');
const ANILIST_URL = 'https://graphql.anilist.co';
const RATE_PER_SEC = 30 / 60;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
class TokenBucket {
  constructor(perSec) { this.rate = perSec; this.capacity = Math.max(1, Math.ceil(perSec * 3)); this.tokens = this.capacity; this.last = Date.now(); }
  async take() {
    for (;;) {
      const now = Date.now();
      this.tokens = Math.min(this.capacity, this.tokens + ((now - this.last) / 1000) * this.rate);
      this.last = now;
      if (this.tokens >= 1) { this.tokens -= 1; return; }
      await sleep(Math.ceil(((1 - this.tokens) / this.rate) * 1000));
    }
  }
}
const bucket = new TokenBucket(RATE_PER_SEC);

async function gql(query, variables) {
  await bucket.take();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(ANILIST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`http_${res.status}`);
    return await res.json();
  } finally { clearTimeout(timer); }
}

const SEARCH_QUERY = `query($search: String) {
  Page(perPage: 1) {
    media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
      id bannerImage
      characters(sort: ROLE, role: MAIN) { edges { node { name { full } image { large } } } }
    }
  }
}`;

async function main() {
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  let enriched = 0, skipped = 0;
  for (const a of seed.anime) {
    const title = a.title_romaji || a.title;
    if (!title) { skipped++; continue; }
    try {
      const resp = await gql(SEARCH_QUERY, { search: title });
      const hit = resp && resp.data && resp.data.Page && resp.data.Page.media && resp.data.Page.media[0];
      if (!hit) { console.log('NO HIT for', title, '->', JSON.stringify(resp).slice(0, 120)); skipped++; continue; }
      const chars = (hit.characters && hit.characters.edges || [])
        .map((e) => ({ name: (e.node && e.node.name && e.node.name.full) || '', image: (e.node && e.node.image && e.node.image.large) || null }))
        .filter((c) => c.name);
      a.characters = chars.length ? chars : a.characters;
      if (hit.bannerImage) a.banner_image_url = hit.bannerImage;
      enriched++;
    } catch (e) {
      skipped++;
      console.log('SKIP', title, '->', e && e.message ? e.message : String(e));
    }
  }
  seed.meta.enriched_at = new Date().toISOString();
  fs.writeFileSync(SEED_PATH, JSON.stringify(seed, null, 2));
  console.log(`ENRICHED ${enriched}, SKIPPED ${skipped}, TOTAL ${seed.anime.length}`);
}

main().catch((e) => { console.error('ERR', e && e.message ? e.message : String(e)); process.exit(1); });