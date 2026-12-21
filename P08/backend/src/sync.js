// P08 backend — sync layer catalogo (P03 §6.4/§6.6): catena AniList → MAL → Kitsu → seed offline.
// DECISIONE 2026-12-14 (P03 D7/§6.6): backbone = dataset proprio (seed + arricchimento IA); i provider
// esterni (MAL ≤1–2 req/s, Jikan dev/test; AniList solo dopo autorizzazione email Regola 5) sono
// ARRICHIMENTO opportunistico, non dipendenza: il DB proprio è il catalogo; provider limitato/offline → seed garantito.
// Rate limiting token-bucket per provider, cache TTL su anime_cache (upsert), fallback su errore di rete.
// Offline: i provider falliscono (rete non disponibile) → fallback seed garantito (demo funzionante).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nowIso } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_PATH = path.join(__dirname, '..', '..', 'seed', 'catalog-seed.json');

const ANILIST_URL = 'https://graphql.anilist.co';
const ANILIST_RATE_PER_SEC = 30 / 60; // degraded mode 30/min (P03: raise non accettato)
const MAL_URL = 'https://api.myanimelist.net/v2';
const MAL_RATE_PER_SEC = 1;           // ≤1-2 req/s (P03) → 1/s conservativo
const KITSU_ENABLED = process.env.KITSU_ENABLED === 'true'; // SCARTATO 2026-12-14 (P03 §5.4): ToS §1.3/§4 vietano estrazione; abilitare solo con termini API scritti da Kitsu

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class TokenBucket {
  constructor(perSec) {
    this.rate = perSec;
    this.capacity = Math.max(1, Math.ceil(perSec * 3));
    this.tokens = this.capacity;
    this.last = Date.now();
  }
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

const buckets = {
  anilist: new TokenBucket(ANILIST_RATE_PER_SEC),
  mal: new TokenBucket(MAL_RATE_PER_SEC),
  kitsu: new TokenBucket(2),
};

const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

export function seasonForDate(d) {
  const m = d.getMonth() + 1;
  if (m <= 3) return 'winter';
  if (m <= 6) return 'spring';
  if (m <= 9) return 'summer';
  return 'fall';
}

async function fetchJson(url, opts = {}, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!res.ok) throw new Error(`http_${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function upsertAnime(db, row) {
  const now = nowIso();
  db.prepare(`
    INSERT INTO anime_cache (anilist_id, mal_id, title, title_romaji, description, genres, season, year,
      format, status, average_score, popularity, cover_image_url, banner_image_url, trailer_id, trailer_site, studio, episodes, characters, raw, fetched_at, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(anilist_id) DO UPDATE SET
      mal_id = excluded.mal_id, title = excluded.title, title_romaji = excluded.title_romaji,
      description = excluded.description, genres = excluded.genres, season = excluded.season,
      year = excluded.year, format = excluded.format, status = excluded.status,
      average_score = excluded.average_score, popularity = excluded.popularity,
      cover_image_url = excluded.cover_image_url, banner_image_url = excluded.banner_image_url,
      trailer_id = excluded.trailer_id,
      trailer_site = excluded.trailer_site, studio = excluded.studio, episodes = excluded.episodes,
      characters = excluded.characters, raw = excluded.raw,
      fetched_at = excluded.fetched_at, source = excluded.source
  `).run(
    row.anilist_id, row.mal_id ?? null, row.title, row.title_romaji ?? null,
    row.description ?? '', JSON.stringify(row.genres || []), row.season ?? null, row.year ?? null,
    row.format ?? null, row.status ?? null, row.average_score ?? null, row.popularity ?? null,
    row.cover_image_url ?? null, row.banner_image_url ?? null,
    row.trailer_id ?? null, row.trailer_site ?? null,
    row.studio ?? null, row.episodes ?? null,
    row.characters ? JSON.stringify(row.characters) : null,
    row.raw ? JSON.stringify(row.raw) : null, now, row.source
  );
}

export function syncFromSeed(db) {
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  let n = 0;
  for (const a of seed.anime) {
    upsertAnime(db, { ...a, source: 'seed' });
    n += 1;
  }
  for (const [srcId, recs] of Object.entries(seed.provider_recommendations || {})) {
    for (const recId of recs) {
      db.prepare('INSERT OR IGNORE INTO anime_relations (anilist_id, relation_type, related_anilist_id) VALUES (?, ?, ?)')
        .run(srcId, 'recommendation', recId);
    }
  }
  return n;
}

async function syncFromAnilist(db) {
  await buckets.anilist.take();
  const season = seasonForDate(new Date());
  const year = new Date().getFullYear();
  const query = `query($season: MediaSeason, $year: Int) {
    Page(perPage: 20) {
      media(isAdult: false, season: $season, seasonYear: $year, sort: POPULARITY_DESC, type: ANIME) {
        id season seasonYear format status genres averageScore popularity description
        coverImage { large } bannerImage title { romaji }
        characters(sort: ROLE, isMain: true) { edges { node { name { full } image { large } } } }
        studios(isMain: true) { nodes { name } }
      }
    }
  }`;
  const data = await fetchJson(ANILIST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { season, year } }),
  });
  const media = (data && data.Page && data.Page.media) || [];
  if (!media.length) throw new Error('anilist_empty_response');
  for (const m of media) {
    const characters = (m.characters && m.characters.edges || []).map((e) => ({
      name: (e.node && e.node.name && e.node.name.full) || '',
      image: (e.node && e.node.image && e.node.image.large) || null,
    })).filter((c) => c.name);
    const studioNodes = (m.studios && m.studios.nodes) || [];
    upsertAnime(db, {
      anilist_id: String(m.id),
      title: (m.title && m.title.romaji) || `anime-${m.id}`,
      title_romaji: (m.title && m.title.romaji) || null,
      description: stripHtml(m.description),
      genres: m.genres || [],
      season: (m.season || '').toLowerCase() || null,
      year: m.seasonYear || null,
      format: m.format || null,
      status: m.status || null,
      average_score: m.averageScore ?? null,
      popularity: m.popularity ?? null,
      cover_image_url: (m.coverImage && m.coverImage.large) || null, // hotlink CDN provider (P03/P07)
      banner_image_url: m.bannerImage || null,
      studio: studioNodes.length ? studioNodes[0].name : null,
      characters,
      source: 'anilist',
    });
  }
  return media.length;
}

async function syncFromMal(db) {
  const clientId = process.env.MYANIMLIST_CLIENT_ID;
  if (!clientId) throw new Error('mal_client_id_missing'); // P07 §3: written authorization prima di revenue
  await buckets.mal.take();
  const data = await fetchJson(`${MAL_URL}/anime?limit=20&fields=id,title,main_picture,mean,synopsis,genres,start_date`, {
    headers: { 'X-MAL-API-Key': clientId },
  });
  const list = (data && data.data) || [];
  if (!list.length) throw new Error('mal_empty_response');
  for (const entry of list) {
    const a = entry.node;
    const startDate = a.start_date ? new Date(a.start_date) : null;
    upsertAnime(db, {
      anilist_id: `mal-${a.id}`, // chiave sintetica per item MAL-only (divergenza documentata §8)
      mal_id: a.id,
      title: a.title,
      description: stripHtml(a.synopsis),
      genres: (a.genres || []).map((g) => g.name),
      season: startDate ? seasonForDate(startDate) : null,
      year: startDate ? startDate.getFullYear() : null,
      average_score: a.mean ?? null,
      cover_image_url: (a.main_picture && a.main_picture.large) || null,
      source: 'mal',
    });
  }
  return list.length;
}

async function syncFromKitsu(db) {
  if (!KITSU_ENABLED) throw new Error('kitsu_disabled_terms_unverified'); // P03 §6.4: termini non verificati
  await buckets.kitsu.take();
  const data = await fetchJson('https://kitsu.io/api/edge/anime?sort=-popularUserRating&page%5Bsize%5D=20&fields%5Banime%5D=slug,titles,averageRating,posterImage,synopsis,seasonYear');
  const list = (data && data.data) || [];
  if (!list.length) throw new Error('kitsu_empty_response');
  for (const item of list) {
    const attrs = item.attributes || {};
    const titles = attrs.titles || {};
    upsertAnime(db, {
      anilist_id: `kitsu-${item.id}`,
      title: titles.en || titles.en_ja || `kitsu-${item.id}`,
      description: stripHtml(attrs.synopsis),
      genres: [],
      year: toYearNumber(attrs.seasonYear),
      average_score: attrs.averageRating ? Number(attrs.averageRating) : null,
      cover_image_url: (attrs.posterImage && attrs.posterImage.large) || null,
      source: 'kitsu',
    });
  }
  return list.length;
}

function toYearNumber(v) { const n = Number(v); return Number.isFinite(n) ? n : null; }

export async function syncCatalog(db) {
  const chain = [
    { name: 'anilist', fn: syncFromAnilist },
    { name: 'mal', fn: syncFromMal },
    { name: 'kitsu', fn: syncFromKitsu },
    { name: 'seed', fn: syncFromSeed },
  ];
  const started = nowIso();
  const logInfo = db.prepare('INSERT INTO sync_log (source, started_at, status) VALUES (?, ?, ?)').run('chain', started, 'running');
  const logId = Number(logInfo.lastInsertRowid);
  const errors = [];
  for (const src of chain) {
    try {
      const items = await src.fn(db);
      db.prepare('UPDATE sync_log SET source = ?, finished_at = ?, items_upserted = ?, status = ?, error = ? WHERE id = ?')
        .run(src.name, nowIso(), items, 'success', null, logId);
      return { source: src.name, items };
    } catch (e) {
      errors.push(`${src.name}: ${e && e.message ? e.message : String(e)}`);
    }
  }
  db.prepare('UPDATE sync_log SET finished_at = ?, items_upserted = 0, status = ?, error = ? WHERE id = ?')
    .run(nowIso(), 'failed', errors.join(' | '), logId);
  return { source: 'none', items: 0, errors };
}