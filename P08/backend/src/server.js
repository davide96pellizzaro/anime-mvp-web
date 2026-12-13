// P08 backend — server + route P08.2 (auth/profilo, catalogo, sync). phases P08.3+ aggiungeranno libreria/tracking, ratings/community, admin.
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { openDb, nowIso } from './db.js';
import { ApiError, badRequest, unauthorized, notFound } from './errors.js';
import { registerUser, loginUser, rotateRefresh, revokeRefresh, verifyJwt, publicUser } from './auth.js';
import { syncCatalog, seasonForDate } from './sync.js';

const VERSION = '0.3.0';
const SYNC_TOKEN = process.env.SYNC_TOKEN || 'dev-sync-token';

const SORTS = {
  popularity: 'popularity DESC',
  score: 'average_score DESC',
  title: 'title COLLATE NOCASE ASC',
  year: 'year DESC',
};

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 1e6) reject(badRequest('body_too_large')); });
    req.on('end', () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch { reject(badRequest('invalid_json')); }
    });
    req.on('error', reject);
  });
}

function bearerUser(req, db) {
  const header = req.headers['authorization'] || '';
  const m = /^Bearer\s+(.+)$/i.exec(String(header));
  if (!m) throw unauthorized('missing_token');
  const payload = verifyJwt(m[1]);
  const row = db.prepare('SELECT id, email, display_name, role, deleted_at FROM users WHERE id = ?').get(payload.sub);
  if (!row || row.deleted_at) throw unauthorized('user_unavailable');
  return row;
}

function optionalUser(req, db) {
  try { return bearerUser(req, db); } catch { return null; }
}

function mapAnimeRow(r) {
  let genres = [];
  try { genres = JSON.parse(r.genres || '[]'); } catch { genres = []; }
  return {
    anilistId: r.anilist_id,
    malId: r.mal_id,
    title: r.title,
    titleRomaji: r.title_romaji,
    description: r.description,
    genres,
    season: r.season,
    year: r.year,
    format: r.format,
    status: r.status,
    averageScore: r.average_score,
    popularity: r.popularity,
    coverImageUrl: r.cover_image_url,
    source: r.source,
    fetchedAt: r.fetched_at,
  };
}

function parseGenresParam(s) {
  return String(s || '').split(',').map((x) => x.trim().replace(/"|%|\\"/g, '')).filter(Boolean);
}

export function createServer(db) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;
    try {
      if (pathname === '/health' && req.method === 'GET') {
        return send(res, 200, { status: 'ok', service: 'anime-mvp-backend', version: VERSION });
      }

      // ---- auth / profilo (P08.2) ----
      if (pathname === '/api/v1/auth/register' && req.method === 'POST') {
        return send(res, 201, registerUser(db, await readBody(req)));
      }
      if (pathname === '/api/v1/auth/login' && req.method === 'POST') {
        return send(res, 200, loginUser(db, await readBody(req)));
      }
      if (pathname === '/api/v1/auth/refresh' && req.method === 'POST') {
        const body = await readBody(req);
        const out = rotateRefresh(db, body.refreshToken);
        return send(res, 200, { userId: out.userId, accessToken: out.accessToken, refreshToken: out.refreshToken });
      }
      if (pathname === '/api/v1/auth/logout' && req.method === 'POST') {
        bearerUser(req, db);
        const body = await readBody(req);
        revokeRefresh(db, body.refreshToken);
        return send(res, 200, { ok: true });
      }
      if (pathname === '/api/v1/me' && req.method === 'GET') {
        const user = bearerUser(req, db);
        return send(res, 200, publicUser(db, user.id));
      }
      if (pathname === '/api/v1/me' && req.method === 'PATCH') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const name = String(body.displayName || '').trim();
        if (!name) throw badRequest('display_name_required');
        db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(name, user.id);
        return send(res, 200, publicUser(db, user.id));
      }
      if (pathname === '/api/v1/me' && req.method === 'DELETE') {
        const user = bearerUser(req, db);
        db.prepare('UPDATE users SET deleted_at = ? WHERE id = ?').run(nowIso(), user.id);
        db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?').run(user.id);
        return send(res, 200, { deleted: true }); // GDPR soft-delete; righe user-owned restano private (P07 §4)
      }
      if (pathname === '/api/v1/me/preferences' && req.method === 'GET') {
        const user = bearerUser(req, db);
        const row = db.prepare('SELECT genre_chips, favorite_anime_ids, updated_at FROM user_preferences WHERE user_id = ?').get(user.id);
        if (!row) throw notFound('preferences_not_found');
        return send(res, 200, { genreChips: JSON.parse(row.genre_chips), favoriteAnimeIds: JSON.parse(row.favorite_anime_ids), updatedAt: row.updated_at });
      }
      if (pathname === '/api/v1/me/preferences' && req.method === 'PUT') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const chips = Array.isArray(body.genreChips) ? body.genreChips.map(String) : null;
        const favorites = Array.isArray(body.favoriteAnimeIds) ? body.favoriteAnimeIds.map(String) : null;
        if (!chips || !favorites) throw badRequest('genreChips_and_favoriteAnimeIds_required');
        if (chips.length > 5) throw badRequest('max_5_genre_chips');
        db.prepare(`
          INSERT INTO user_preferences (user_id, genre_chips, favorite_anime_ids, updated_at) VALUES (?, ?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET genre_chips = excluded.genre_chips, favorite_anime_ids = excluded.favorite_anime_ids, updated_at = excluded.updated_at
        `).run(user.id, JSON.stringify(chips), JSON.stringify(favorites), nowIso());
        return send(res, 200, { ok: true, genreChips: chips, favoriteAnimeIds: favorites });
      }

      // ---- catalogo (P08.2, pubbliche) ----
      if (pathname === '/api/v1/catalog/anime' && req.method === 'GET') {
        const where = [];
        const args = [];
        const q = url.searchParams.get('q');
        if (q) { where.push('(title LIKE ? OR title_romaji LIKE ?)'); args.push(`%${q}%`, `%${q}%`); }
        const genresRaw = url.searchParams.get('genres');
        if (genresRaw) {
          const gs = parseGenresParam(genresRaw);
          if (gs.length) {
            where.push(`(${gs.map(() => 'genres LIKE ?').join(' OR ')})`);
            gs.forEach((g) => args.push(`%"${g}"%`));
          }
        }
        const season = url.searchParams.get('season');
        if (season) { where.push('season = ?'); args.push(String(season).toLowerCase()); }
        const year = url.searchParams.get('year');
        if (year && /^\d{4}$/.test(year)) { where.push('year = ?'); args.push(Number(year)); }
        const format = url.searchParams.get('format');
        if (format) { where.push('format = ?'); args.push(String(format)); }
        const status = url.searchParams.get('status');
        if (status) { where.push('status = ?'); args.push(String(status)); }
        const minScore = Number(url.searchParams.get('minScore'));
        if (Number.isFinite(minScore) && url.searchParams.get('minScore')) { where.push('average_score >= ?'); args.push(minScore); }
        const sortKey = url.searchParams.get('sort') || 'popularity';
        const orderBy = SORTS[sortKey] || SORTS.popularity;
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 20));
        const cursor = Math.max(0, Number(url.searchParams.get('cursor')) || 0);
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const rows = db.prepare(`SELECT anilist_id, mal_id, title, title_romaji, description, genres, season, year, format, status,
          average_score, popularity, cover_image_url, source, fetched_at FROM anime_cache ${whereSql}
          ORDER BY ${orderBy} LIMIT ? OFFSET ?`).all(...args, limit, cursor);
        const total = db.prepare(`SELECT COUNT(*) AS c FROM anime_cache ${whereSql}`).get(...args).c;
        const items = rows.map(mapAnimeRow);
        const nextCursor = cursor + rows.length < total ? String(cursor + rows.length) : null;
        return send(res, 200, { items, total, nextCursor, sort: sortKey, limit });
      }

      const detailMatch = /^\/api\/v1\/catalog\/anime\/([^/]+)$/.exec(pathname);
      if (detailMatch && req.method === 'GET') {
        const id = decodeURIComponent(detailMatch[1]);
        const row = db.prepare('SELECT * FROM anime_cache WHERE anilist_id = ?').get(id);
        if (!row) throw notFound('anime_not_found');
        const user = optionalUser(req, db);
        const wl = user ? db.prepare('SELECT status, episodes_watched FROM watchlist_items WHERE user_id = ? AND anilist_id = ?').get(user.id, id) : null;
        const rating = user ? db.prepare('SELECT score, review FROM ratings WHERE user_id = ? AND anilist_id = ?').get(user.id, id) : null;
        const recTitles = db.prepare("SELECT related_anilist_id AS rid FROM anime_relations WHERE anilist_id = ? AND relation_type = 'recommendation'")
          .all(id)
          .map((r) => db.prepare('SELECT anilist_id, title FROM anime_cache WHERE anilist_id = ?').get(r.rid))
          .filter(Boolean)
          .map((a) => ({ anilistId: a.anilist_id, title: a.title }));
        return send(res, 200, {
          anime: mapAnimeRow(row),
          state: wl ? { watchlistStatus: wl.status, episodesWatched: wl.episodes_watched } : null,
          userRating: rating ? { score: rating.score, review: rating.review } : null,
          recommendations: recTitles,
        });
      }

      if (pathname === '/api/v1/catalog/seasonal' && req.method === 'GET') {
        const now = new Date();
        const season = seasonForDate(now);
        const year = now.getFullYear();
        let rows = db.prepare('SELECT anilist_id, mal_id, title, title_romaji, description, genres, season, year, format, status, average_score, popularity, cover_image_url, source, fetched_at FROM anime_cache WHERE season = ? AND year = ? ORDER BY popularity DESC LIMIT 20')
          .all(season, year);
        let fallback = false;
        if (!rows.length) {
          rows = db.prepare('SELECT anilist_id, mal_id, title, title_romaji, description, genres, season, year, format, status, average_score, popularity, cover_image_url, source, fetched_at FROM anime_cache ORDER BY popularity DESC LIMIT 20').all();
          fallback = true;
        }
        return send(res, 200, { season, year, fallbackToPopular: fallback, items: rows.map(mapAnimeRow) });
      }

      if (pathname === '/api/v1/catalog/rankings' && req.method === 'GET') {
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 50));
        const community = db.prepare(`SELECT c.anilist_id, c.title, AVG(r.score) AS avg_score, COUNT(r.id) AS rating_count, c.popularity
          FROM ratings r JOIN anime_cache c ON c.anilist_id = r.anilist_id
          GROUP BY r.anilist_id ORDER BY avg_score DESC, rating_count DESC LIMIT ?`).all(limit);
        if (community.length) {
          return send(res, 200, {
            source: 'community',
            items: community.map((r) => ({ anilistId: r.anilist_id, title: r.title, avgScore: Number(r.avg_score.toFixed(2)), ratingCount: r.rating_count, popularity: r.popularity })),
          });
        }
        const provider = db.prepare('SELECT anilist_id, title, average_score, popularity FROM anime_cache ORDER BY average_score DESC, popularity DESC LIMIT ?').all(limit);
        return send(res, 200, {
          source: 'provider', // fallback finché non ci sono valutazioni community (P08.5)
          items: provider.map((r) => ({ anilistId: r.anilist_id, title: r.title, avgScore: r.average_score, ratingCount: 0, popularity: r.popularity })),
        });
      }

      // ---- libreria / tracking episodi (P08.3) ----
      if (pathname === '/api/v1/me/library' && req.method === 'GET') {
        const user = bearerUser(req, db);
        const rows = db.prepare(`SELECT w.anilist_id, w.status, w.episodes_watched, w.updated_at,
          c.title, c.average_score, c.cover_image_url, c.genres, c.season, c.year
          FROM watchlist_items w LEFT JOIN anime_cache c ON c.anilist_id = w.anilist_id
          WHERE w.user_id = ? ORDER BY w.updated_at DESC`).all(user.id);
        return send(res, 200, {
          items: rows.map((r) => {
            let genres = [];
            try { genres = JSON.parse(r.genres || '[]'); } catch { genres = []; }
            return { anilistId: r.anilist_id, title: r.title, status: r.status, episodesWatched: r.episodes_watched, updatedAt: r.updated_at, averageScore: r.average_score, coverImageUrl: r.cover_image_url, genres, season: r.season, year: r.year };
          }),
        });
      }
      if (pathname === '/api/v1/me/library' && req.method === 'POST') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const anilistId = String(body.anilistId || '');
        const status = String(body.status || '');
        if (!anilistId) throw badRequest('anilistId_required');
        if (!['planned', 'watching', 'done'].includes(status)) throw badRequest('invalid_status');
        db.prepare(`INSERT INTO watchlist_items (user_id, anilist_id, status, episodes_watched, updated_at) VALUES (?, ?, ?, 0, ?)
          ON CONFLICT(user_id, anilist_id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`)
          .run(user.id, anilistId, status, nowIso());
        const clientEventId = body.clientEventId ? String(body.clientEventId) : null;
        const dup = clientEventId ? db.prepare('SELECT id FROM analytics_events WHERE client_event_id = ? LIMIT 1').get(clientEventId) : null;
        if (!dup) {
          db.prepare('INSERT INTO analytics_events (user_id, event_type, payload, client_event_id, created_at) VALUES (?, ?, ?, ?, ?)')
            .run(user.id, 'add_to_library', JSON.stringify({ anilistId, status }), clientEventId, nowIso());
        }
        return send(res, 200, { ok: true, anilistId, status });
      }
      const libMatch = /^\/api\/v1\/me\/library\/([^/]+)$/.exec(pathname);
      if (libMatch && req.method === 'PATCH') {
        const user = bearerUser(req, db);
        const id = decodeURIComponent(libMatch[1]);
        const body = await readBody(req);
        const row = db.prepare('SELECT * FROM watchlist_items WHERE user_id = ? AND anilist_id = ?').get(user.id, id);
        if (!row) throw notFound('library_item_not_found');
        let status = row.status;
        let eps = row.episodes_watched;
        if (body.status !== undefined) {
          if (!['planned', 'watching', 'done'].includes(body.status)) throw badRequest('invalid_status');
          status = body.status;
        }
        if (body.incrementEpisode) {
          eps += 1;
          const clientEventId = body.clientEventId ? String(body.clientEventId) : null;
          const dup = clientEventId ? db.prepare('SELECT id FROM analytics_events WHERE client_event_id = ? LIMIT 1').get(clientEventId) : null;
          if (!dup) {
            db.prepare('INSERT INTO analytics_events (user_id, event_type, payload, client_event_id, created_at) VALUES (?, ?, ?, ?, ?)')
              .run(user.id, 'episode_track', JSON.stringify({ anilistId: id, episodesWatched: eps }), clientEventId, nowIso());
          }
        }
        if (Number.isInteger(body.episodesWatched) && body.episodesWatched >= 0) eps = body.episodesWatched;
        db.prepare('UPDATE watchlist_items SET status = ?, episodes_watched = ?, updated_at = ? WHERE id = ?').run(status, eps, nowIso(), row.id);
        return send(res, 200, { ok: true, anilistId: id, status, episodesWatched: eps });
      }
      if (libMatch && req.method === 'DELETE') {
        const user = bearerUser(req, db);
        const id = decodeURIComponent(libMatch[1]);
        const info = db.prepare('DELETE FROM watchlist_items WHERE user_id = ? AND anilist_id = ?').run(user.id, id);
        if (!info.changes) throw notFound('library_item_not_found');
        return send(res, 200, { ok: true, deleted: true });
      }

      // ---- sync interno (P08.2, service token) ----
      if (pathname === '/api/v1/internal/sync/refresh' && req.method === 'POST') {
        const token = req.headers['x-sync-token'];
        if (token !== SYNC_TOKEN) throw unauthorized('invalid_sync_token');
        const out = await syncCatalog(db);
        return send(res, 200, out);
      }

      throw notFound();
    } catch (e) {
      if (e instanceof ApiError) return send(res, e.status, { error: e.code, message: e.message });
      console.error(e);
      send(res, 500, { error: 'internal_error', message: e && e.message ? e.message : 'unknown' });
    }
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const db = openDb();
  const port = Number(process.env.PORT || 3000);
  createServer(db).listen(port, () => {
    console.log(`backend listening on :${port} (version ${VERSION})`);
  });
}