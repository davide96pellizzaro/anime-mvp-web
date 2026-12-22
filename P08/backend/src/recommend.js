// P08 backend — raccomandazioni v1 feed "Per te" (P07 §6): scoring deterministico con pesi in config,
// spiegabilità reasonCode (preference_genre → similar_to_rated → anilist_recommended → seasonal_hot),
// cold start (preferenze + stagionali + popolarità), esclusione libreria/votati (feed = scoperta).
// NO collaborative filtering / utenti simili (fuori v1 → P12.2, P07 §6.7).
import { nowIso } from './db.js';

export const WEIGHTS = { genreOverlap: 0.40, similarity: 0.30, seasonal: 0.15, popularity: 0.15 };
export const REASON_CODES = ['preference_genre', 'similar_to_rated', 'anilist_recommended', 'seasonal_hot'];

function parseGenres(v) {
  try { const g = JSON.parse(v || '[]'); return Array.isArray(g) ? g : []; } catch { return []; }
}

function jaccard(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter += 1;
  const union = sa.size + sb.size - inter;
  return union > 0 ? inter / union : 0;
}

function currentSeasonYear() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const season = m <= 3 ? 'winter' : m <= 6 ? 'spring' : m <= 9 ? 'summer' : 'fall';
  return { season, year: now.getFullYear() };
}

export function computeFeed(db, userId, limit = 10) {
  const pref = db.prepare('SELECT genre_chips, favorite_anime_ids FROM user_preferences WHERE user_id = ?').get(userId);
  const chips = parseGenres(pref ? pref.genre_chips : '[]');
  let favorites = [];
  try {
    const f = JSON.parse((pref && pref.favorite_anime_ids) || '[]');
    if (Array.isArray(f)) favorites = f;
  } catch { favorites = []; }

  // Titoli "amati": done oppure voto >=7 (input sorgente A, P07 §6.2)
  const lovedRows = db.prepare(`SELECT w.anilist_id FROM watchlist_items w
    LEFT JOIN ratings r ON r.user_id = w.user_id AND r.anilist_id = w.anilist_id
    WHERE w.user_id = ? AND (w.status = 'done' OR r.score >= 7)`).all(userId);
  const lovedIds = lovedRows.map((r) => r.anilist_id);
  const genreStmt = db.prepare('SELECT genres FROM anime_cache WHERE anilist_id = ?');
  const lovedGenreSet = [];
  for (const id of lovedIds) {
    const row = genreStmt.get(id);
    if (row) lovedGenreSet.push(...parseGenres(row.genres));
  }

  // Sorgente A: recommendations provider (anime_relations) per top title (budget ≤10) + favoriti
  const providerRecs = new Set();
  const relStmt = db.prepare("SELECT related_anilist_id FROM anime_relations WHERE anilist_id = ? AND relation_type = 'recommendation'");
  let budget = 0;
  for (const id of lovedIds) {
    if (budget >= 10) break;
    for (const r of relStmt.all(id)) providerRecs.add(r.related_anilist_id);
    budget += 1;
  }
  for (const id of favorites) {
    for (const r of relStmt.all(id)) providerRecs.add(r.related_anilist_id);
  }

  // Penalty/esclusioni: già in libreria o già votato → fuori dal feed (scoperta)
  const excluded = new Set();
  for (const r of db.prepare('SELECT anilist_id FROM watchlist_items WHERE user_id = ?').all(userId)) excluded.add(r.anilist_id);
  for (const r of db.prepare('SELECT anilist_id FROM ratings WHERE user_id = ?').all(userId)) excluded.add(r.anilist_id);

  const { season: curSeason, year: curYear } = currentSeasonYear();
  const catalog = db.prepare('SELECT anilist_id, title, genres, season, year, average_score, popularity, cover_image_url FROM anime_cache').all();
  const maxPop = catalog.reduce((m, r) => Math.max(m, r.popularity || 0), 0);
  const popDenom = Math.log10(maxPop + 1) || 1;
  const chipSet = new Set(chips);

  const items = [];
  for (const a of catalog) {
    if (excluded.has(a.anilist_id)) continue;
    const genres = parseGenres(a.genres);
    const overlap = jaccard(chips, genres);
    const simRaw = jaccard(genres, lovedGenreSet);
    const providerBonus = providerRecs.has(a.anilist_id) ? 0.1 : 0;
    const simTerm = Math.min(1, simRaw + providerBonus);
    const seasonalBoost = (a.season === curSeason && a.year === curYear) ? 1 : 0;
    const popNorm = Math.min(1, Math.log10((a.popularity || 0) + 1) / popDenom);
    const score = WEIGHTS.genreOverlap * overlap
      + WEIGHTS.similarity * simTerm
      + WEIGHTS.seasonal * seasonalBoost
      + WEIGHTS.popularity * popNorm;
    // Spiegabilità: primo matching vince (P07 §6.4)
    let reasonCode = 'seasonal_hot';
    if (genres.some((g) => chipSet.has(g))) reasonCode = 'preference_genre';
    else if (simRaw > 0) reasonCode = 'similar_to_rated';
    else if (providerRecs.has(a.anilist_id)) reasonCode = 'anilist_recommended';
    items.push({
      anilistId: a.anilist_id, title: a.title, genres,
      season: a.season, year: a.year, averageScore: a.average_score, popularity: a.popularity,
      coverImageUrl: a.cover_image_url,
      score: Number(score.toFixed(4)), reasonCode,
    });
  }
  items.sort((x, y) => y.score - x.score);
  let out = items.slice(0, limit);

  // Cold start / fallback: mai feed vuoto se la cache non è vuota (P07 §6.5)
  if (!out.length) {
    out = catalog
      .filter((a) => !excluded.has(a.anilist_id))
      .sort((x, y) => (y.popularity || 0) - (x.popularity || 0))
      .slice(0, limit)
      .map((a) => ({
        anilistId: a.anilist_id, title: a.title, genres: parseGenres(a.genres),
        season: a.season, year: a.year, averageScore: a.average_score, popularity: a.popularity,
        coverImageUrl: a.cover_image_url,
        score: 0, reasonCode: 'seasonal_hot',
      }));
  }

  return { items: out, weights: WEIGHTS, computedAt: nowIso() };
}