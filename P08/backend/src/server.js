// P08 backend — server + route (P08.2 auth/profilo/sync, P08.3 libreria/tracking, P08.4 ratings/community/moderazione).
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { openDb, nowIso } from './db.js';
import { ApiError, badRequest, unauthorized, forbidden, notFound } from './errors.js';
import { registerUser, loginUser, rotateRefresh, revokeRefresh, verifyJwt, publicUser } from './auth.js';
import { syncCatalog, seasonForDate } from './sync.js';
import { computeFeed } from './recommend.js';

const VERSION = '0.5.0';
const SYNC_TOKEN = process.env.SYNC_TOKEN || 'dev-sync-token';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'dev-admin-token';

const SORTS = {
  popularity: 'popularity DESC',
  score: 'average_score DESC',
  title: 'title COLLATE NOCASE ASC',
  year: 'year DESC',
};

function send(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-Sync-Token',
  });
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

function requireAdmin(req, db) {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_TOKEN) throw unauthorized('invalid_admin_token');
  const user = bearerUser(req, db);
  if (user.role !== 'admin') throw forbidden('admin_role_required');
  return user;
}

// Upgrade qualita' immagine: i DB older hanno copertine 'medium'; servesi 'large' (stesso CDN, URL pattern).
function hiResCover(url) {
  if (!url) return url;
  return String(url).replace('/cover/medium/', '/cover/large/').replace('/cover/small/', '/cover/large/');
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
    coverImageUrl: hiResCover(r.cover_image_url),
    bannerImageUrl: r.banner_image_url || null,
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
    // CORS preflight: rispondi subito a OPTIONS con 204.
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-Sync-Token',
        'Access-Control-Max-Age': '86400',
      });
      return res.end();
    }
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
          average_score, popularity, cover_image_url, banner_image_url, source, fetched_at FROM anime_cache ${whereSql}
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
        // v2 redesign: stats community (voto medio + conteggio + distribuzione 1-10).
        const statsRow = db.prepare('SELECT COUNT(*) AS n, AVG(score) AS avg FROM ratings WHERE anilist_id = ?').get(id);
        const distRows = db.prepare('SELECT score, COUNT(*) AS c FROM ratings WHERE anilist_id = ? GROUP BY score').all(id);
        const distribution = [];
        for (let sc = 1; sc <= 10; sc++) {
          const d = distRows.find((x) => x.score === sc);
          distribution.push(d ? d.c : 0);
        }
        const communityStats = {
          avgScore: statsRow.n ? Number(statsRow.avg.toFixed(2)) : null,
          ratingCount: statsRow.n,
          distribution,
        };
        const recTitles = db.prepare("SELECT related_anilist_id AS rid FROM anime_relations WHERE anilist_id = ? AND relation_type = 'recommendation'")
          .all(id)
          .map((r) => db.prepare('SELECT anilist_id, title FROM anime_cache WHERE anilist_id = ?').get(r.rid))
          .filter(Boolean)
          .map((a) => ({ anilistId: a.anilist_id, title: a.title }));
        return send(res, 200, {
          anime: mapAnimeRow(row),
          state: wl ? { watchlistStatus: wl.status, episodesWatched: wl.episodes_watched } : null,
          userRating: rating ? { score: rating.score, review: rating.review } : null,
          communityStats,
          recommendations: recTitles,
        });
      }

      if (pathname === '/api/v1/catalog/seasonal' && req.method === 'GET') {
        const now = new Date();
        const season = seasonForDate(now);
        const year = now.getFullYear();
        let rows = db.prepare('SELECT anilist_id, mal_id, title, title_romaji, description, genres, season, year, format, status, average_score, popularity, cover_image_url, banner_image_url, source, fetched_at FROM anime_cache WHERE season = ? AND year = ? ORDER BY popularity DESC LIMIT 20')
          .all(season, year);
        let fallback = false;
        if (!rows.length) {
          rows = db.prepare('SELECT anilist_id, mal_id, title, title_romaji, description, genres, season, year, format, status, average_score, popularity, cover_image_url, banner_image_url, source, fetched_at FROM anime_cache ORDER BY popularity DESC LIMIT 20').all();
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
          c.title, c.average_score, c.cover_image_url, c.banner_image_url, c.genres, c.season, c.year
          FROM watchlist_items w LEFT JOIN anime_cache c ON c.anilist_id = w.anilist_id
          WHERE w.user_id = ? ORDER BY w.updated_at DESC`).all(user.id);
        return send(res, 200, {
          items: rows.map((r) => {
            let genres = [];
            try { genres = JSON.parse(r.genres || '[]'); } catch { genres = []; }
            return { anilistId: r.anilist_id, title: r.title, status: r.status, episodesWatched: r.episodes_watched, updatedAt: r.updated_at, averageScore: r.average_score, coverImageUrl: hiResCover(r.cover_image_url), bannerImageUrl: r.banner_image_url || null, genres, season: r.season, year: r.year };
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

      // ---- valutazioni / reviews (P08.4) ----
      if (pathname === '/api/v1/me/ratings' && req.method === 'GET') {
        const user = bearerUser(req, db);
        const rows = db.prepare(`SELECT r.anilist_id, r.score, r.review, r.updated_at, c.title
          FROM ratings r LEFT JOIN anime_cache c ON c.anilist_id = r.anilist_id
          WHERE r.user_id = ? ORDER BY r.updated_at DESC`).all(user.id);
        return send(res, 200, {
          items: rows.map((r) => ({ anilistId: r.anilist_id, title: r.title, score: r.score, review: r.review, updatedAt: r.updated_at })),
        });
      }
      if (pathname === '/api/v1/me/ratings' && req.method === 'POST') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const anilistId = String(body.anilistId || '');
        const score = Number(body.score);
        if (!anilistId) throw badRequest('anilistId_required');
        if (!Number.isInteger(score) || score < 1 || score > 10) throw badRequest('invalid_score');
        const review = body.review ? String(body.review).slice(0, 2000) : null;
        db.prepare(`INSERT INTO ratings (user_id, anilist_id, score, review, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id, anilist_id) DO UPDATE SET score = excluded.score, review = excluded.review, updated_at = excluded.updated_at`)
          .run(user.id, anilistId, score, review, nowIso(), nowIso());
        return send(res, 200, { ok: true, anilistId, score, review });
      }
      const ratingMatch = /^\/api\/v1\/me\/ratings\/([^/]+)$/.exec(pathname);
      if (ratingMatch && req.method === 'DELETE') {
        const user = bearerUser(req, db);
        const id = decodeURIComponent(ratingMatch[1]);
        const info = db.prepare('DELETE FROM ratings WHERE user_id = ? AND anilist_id = ?').run(user.id, id);
        if (!info.changes) throw notFound('rating_not_found');
        return send(res, 200, { ok: true, deleted: true });
      }

      // ---- community base: discussioni + commenti (P08.4, P07 §7) ----
      if (pathname === '/api/v1/community/threads' && req.method === 'GET') {
        const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 20));
        const animeId = url.searchParams.get('anilistId');
        const where = ['t.hidden = 0'];
        const args = [];
        if (animeId) { where.push('t.anilist_id = ?'); args.push(String(animeId)); }
        const rows = db.prepare(`SELECT t.id, t.anilist_id, t.title, t.body, t.created_at,
          c.title AS anime_title, u.display_name AS author,
          (SELECT COUNT(*) FROM comments cm WHERE cm.thread_id = t.id AND cm.hidden = 0) AS comment_count
          FROM threads t LEFT JOIN anime_cache c ON c.anilist_id = t.anilist_id
          LEFT JOIN users u ON u.id = t.user_id
          WHERE ${where.join(' AND ')} ORDER BY t.created_at DESC LIMIT ?`).all(...args, limit);
        return send(res, 200, {
          items: rows.map((r) => ({ id: r.id, anilistId: r.anilist_id, animeTitle: r.anime_title, title: r.title, body: r.body, author: r.author, commentCount: r.comment_count, createdAt: r.created_at })),
        });
      }
      if (pathname === '/api/v1/community/threads' && req.method === 'POST') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const anilistId = String(body.anilistId || '');
        const title = String(body.title || '').trim();
        const text = String(body.body || '').trim();
        if (!anilistId || !title || !text) throw badRequest('anilistId_title_body_required');
        const info = db.prepare('INSERT INTO threads (anilist_id, user_id, title, body, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(anilistId, user.id, title.slice(0, 200), text.slice(0, 5000), nowIso());
        return send(res, 201, { ok: true, id: info.lastInsertRowid, anilistId, title });
      }
      const threadMatch = /^\/api\/v1\/community\/threads\/([^/]+)$/.exec(pathname);
      if (threadMatch && req.method === 'GET') {
        const id = Number(decodeURIComponent(threadMatch[1]));
        const row = db.prepare(`SELECT t.id, t.anilist_id, t.title, t.body, t.created_at, t.hidden,
          c.title AS anime_title, u.display_name AS author
          FROM threads t LEFT JOIN anime_cache c ON c.anilist_id = t.anilist_id
          LEFT JOIN users u ON u.id = t.user_id WHERE t.id = ?`).get(id);
        if (!row) throw notFound('thread_not_found');
        const comments = db.prepare(`SELECT cm.id, cm.user_id, cm.body, cm.spoiler_flag, cm.parent_comment_id, cm.created_at, u.display_name AS author
          FROM comments cm LEFT JOIN users u ON u.id = cm.user_id
          WHERE cm.thread_id = ? AND cm.hidden = 0 ORDER BY cm.created_at ASC`).all(id);
        return send(res, 200, {
          thread: { id: row.id, anilistId: row.anilist_id, animeTitle: row.anime_title, title: row.title, body: row.body, author: row.author, createdAt: row.created_at },
          comments: comments.map((cm) => ({ id: cm.id, author: cm.author, body: cm.body, spoilerFlag: !!cm.spoiler_flag, parentCommentId: cm.parent_comment_id, createdAt: cm.created_at })),
        });
      }
      const commentsMatch = /^\/api\/v1\/community\/threads\/([^/]+)\/comments$/.exec(pathname);
      if (commentsMatch && req.method === 'POST') {
        const user = bearerUser(req, db);
        const threadId = Number(decodeURIComponent(commentsMatch[1]));
        const thread = db.prepare('SELECT id, hidden FROM threads WHERE id = ?').get(threadId);
        if (!thread || thread.hidden) throw notFound('thread_not_found');
        const body = await readBody(req);
        const text = String(body.body || '').trim();
        if (!text) throw badRequest('body_required');
        const spoiler = !!body.spoilerFlag;
        const parent = Number.isInteger(body.parentCommentId) ? body.parentCommentId : null;
        const info = db.prepare('INSERT INTO comments (thread_id, user_id, parent_comment_id, body, spoiler_flag, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(threadId, user.id, parent, text.slice(0, 2000), spoiler ? 1 : 0, nowIso());
        return send(res, 201, { ok: true, id: info.lastInsertRowid, threadId, spoilerFlag: spoiler });
      }

      // ---- commenti per episodio (M1, P07 §7) ----
      if (pathname === '/api/v1/community/episode-comments' && req.method === 'GET') {
        const anilistId = url.searchParams.get('anilistId');
        const episode = Number(url.searchParams.get('episode')) || 1;
        if (!anilistId) throw badRequest('anilistId_required');
        const rows = db.prepare(`SELECT ec.id, ec.body, ec.spoiler_flag, ec.created_at, u.display_name AS author
          FROM episode_comments ec LEFT JOIN users u ON u.id = ec.user_id
          WHERE ec.anilist_id = ? AND ec.episode_number = ? AND ec.hidden = 0
          ORDER BY ec.created_at ASC LIMIT 200`).all(anilistId, episode);
        return send(res, 200, {
          anilistId, episode,
          items: rows.map((r) => ({ id: r.id, author: r.author, body: r.body, spoilerFlag: !!r.spoiler_flag, createdAt: r.created_at })),
        });
      }
      // ---- recensioni community (pubbliche, v2 redesign) ----
      if (pathname === '/api/v1/community/reviews' && req.method === 'GET') {
        const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 20));
        const anilistId = url.searchParams.get('anilistId');
        const where = [];
        const args = [];
        if (anilistId) { where.push('r.anilist_id = ?'); args.push(String(anilistId)); }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const rows = db.prepare(`SELECT r.anilist_id, r.score, r.review, r.updated_at, c.title, c.cover_image_url, u.display_name AS author
          FROM ratings r LEFT JOIN anime_cache c ON c.anilist_id = r.anilist_id LEFT JOIN users u ON u.id = r.user_id
          ${whereSql} ORDER BY r.updated_at DESC LIMIT ?`).all(...args, limit);
        return send(res, 200, {
          items: rows.map((r) => ({
            anilistId: r.anilist_id, title: r.title, coverImageUrl: r.cover_image_url,
            author: r.author, score: r.score, review: r.review, createdAt: r.updated_at,
          })),
        });
      }
      if (pathname === '/api/v1/me/episode-comments' && req.method === 'POST') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const anilistId = String(body.anilistId || '');
        const episode = Number(body.episodeNumber) || 1;
        const text = String(body.body || '').trim();
        if (!anilistId || !text) throw badRequest('anilistId_body_required');
        const spoiler = !!body.spoilerFlag;
        const info = db.prepare('INSERT INTO episode_comments (anilist_id, episode_number, user_id, body, spoiler_flag, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(anilistId, episode, user.id, text.slice(0, 2000), spoiler ? 1 : 0, nowIso());
        return send(res, 201, { ok: true, id: info.lastInsertRowid, anilistId, episode, spoilerFlag: spoiler });
      }

      // ---- segnalazioni + moderazione base (P08.4, P07 §7/§8) ----
      if (pathname === '/api/v1/me/reports' && req.method === 'POST') {
        const user = bearerUser(req, db);
        const body = await readBody(req);
        const targetType = String(body.targetType || '');
        const targetId = String(body.targetId || '');
        const reason = String(body.reason || '').trim();
        if (!['thread', 'comment'].includes(targetType)) throw badRequest('invalid_target_type');
        if (!targetId || !reason) throw badRequest('targetId_reason_required');
        const info = db.prepare("INSERT INTO reports (reporter_id, target_type, target_id, reason, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)")
          .run(user.id, targetType, targetId, reason.slice(0, 500), nowIso());
        return send(res, 201, { ok: true, id: info.lastInsertRowid, status: 'pending' });
      }
      if (pathname === '/api/v1/admin/reports' && req.method === 'GET') {
        requireAdmin(req, db);
        const rows = db.prepare(`SELECT r.id, r.target_type, r.target_id, r.reason, r.status, r.created_at, u.email AS reporter_email
          FROM reports r LEFT JOIN users u ON u.id = r.reporter_id ORDER BY r.created_at DESC LIMIT 100`).all();
        return send(res, 200, {
          items: rows.map((r) => ({ id: r.id, targetType: r.target_type, targetId: r.target_id, reason: r.reason, status: r.status, createdAt: r.created_at, reporterEmail: r.reporter_email })),
        });
      }
      const adminResolveMatch = /^\/api\/v1\/admin\/reports\/([^/]+)\/resolve$/.exec(pathname);
      if (adminResolveMatch && req.method === 'POST') {
        const admin = requireAdmin(req, db);
        const id = Number(decodeURIComponent(adminResolveMatch[1]));
        const body = await readBody(req);
        const action = String(body.action || 'resolve');
        if (!['resolve', 'action'].includes(action)) throw badRequest('invalid_action');
        const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);
        if (!report) throw notFound('report_not_found');
        const status = action === 'action' ? 'actioned' : 'resolved';
        db.prepare('UPDATE reports SET status = ?, resolved_at = ?, resolved_by = ? WHERE id = ?').run(status, nowIso(), admin.id, id);
        if (action === 'action') {
          if (report.target_type === 'comment') {
            db.prepare('UPDATE comments SET hidden = 1 WHERE id = ?').run(Number(report.target_id));
          } else if (report.target_type === 'thread') {
            db.prepare('UPDATE threads SET hidden = 1 WHERE id = ?').run(Number(report.target_id));
          }
          db.prepare('INSERT INTO moderation_actions (admin_id, action_type, target_type, target_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(admin.id, 'hide_content', report.target_type, String(report.target_id), report.reason, nowIso());
        }
        return send(res, 200, { ok: true, id, status });
      }

      // ---- feed "Per te" — raccomandazioni v1 (P08.5, P07 §6) ----
      if (pathname === '/api/v1/me/feed' && req.method === 'GET') {
        const user = bearerUser(req, db);
        const limit = Math.min(20, Math.max(1, Number(url.searchParams.get('limit')) || 10));
        return send(res, 200, computeFeed(db, user.id, limit));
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