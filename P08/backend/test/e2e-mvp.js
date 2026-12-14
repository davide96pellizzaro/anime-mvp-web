// P08.6 — E2E del flusso MVP completo su DB pulito:
// register → preferenze → feed "Per te" → dettaglio → libreria (planned→watching+1 ep→done) → voto →
// classifiche community → thread+commento → segnalazione → moderazione admin → GDPR delete.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../src/server.js';
import { openDb } from '../src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'test-e2e.db');
for (const f of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) { try { fs.rmSync(f, { force: true }); } catch { /* ignore */ } }

const db = openDb(DB_PATH);
const server = createServer(db);
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

let failures = 0;
function step(name, cond, extra = '') {
  if (cond) { console.log(`PASS ${name}`); } else { failures += 1; console.log(`FAIL ${name} ${extra}`); }
}
function arr(x) { return Array.isArray(x) ? x : (x && Array.isArray(x.items) ? x.items : []); }

async function call(method, p, body, token, headers = {}) {
  const opts = { method, headers: { ...headers } };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(base + p, opts);
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
}

const creds = { email: 'e2e@anime.test', password: 'password123', displayName: 'E2E User' };
let token = null;
let refreshToken = null;

// 1. health
let r = await call('GET', '/health');
step('health 200', r.status === 200 && r.json && r.json.status === 'ok');

// 2. register
r = await call('POST', '/api/v1/auth/register', creds);
step('register 201 + tokens', r.status === 201 && !!r.json.accessToken && !!r.json.refreshToken);
token = r.json.accessToken; refreshToken = r.json.refreshToken;

// 3. preferenze (chips Action/Drama)
r = await call('PUT', '/api/v1/me/preferences', { genreChips: ['Action', 'Drama'], favoriteAnimeIds: [] }, token);
step('preferences PUT 200', r.status === 200);

// 3b. sync seed offline (popola anime_cache per feed/dettaglio/classifiche)
r = await call('POST', '/api/v1/internal/sync/refresh', {}, null, { 'x-sync-token': 'dev-sync-token' });
step('sync seed fallback ≥12 item', r.status === 200 && r.json.items >= 12 && ['seed', 'anilist', 'mal', 'kitsu'].includes(r.json.source));

// 4. feed "Per te" non vuoto con reasonCode validi
r = await call('GET', '/api/v1/me/feed?limit=10', undefined, token);
step('feed items>0 reasonCode validi', r.status === 200 && arr(r.json).length > 0 && arr(r.json).every((i) => ['preference_genre', 'similar_to_rated', 'anilist_recommended', 'seasonal_hot'].includes(i.reasonCode)));
const feedTop = arr(r.json)[0];

// 5. dettaglio del primo item del feed
r = await call('GET', `/api/v1/catalog/anime/${feedTop.anilistId}`, undefined, token);
step('detail feed item 200', r.status === 200 && !!r.json);

// 6. libreria: planned → watching (+1 episodio) → done
r = await call('POST', '/api/v1/me/library', { anilistId: feedTop.anilistId, status: 'planned', clientEventId: `${feedTop.anilistId}-e2e-plan` }, token);
step('library add planned 200', r.status === 200);
r = await call('GET', '/api/v1/me/library', undefined, token);
step('library contiene item planned', arr(r.json).some((i) => i.anilistId === feedTop.anilistId && i.status === 'planned'));
r = await call('PATCH', `/api/v1/me/library/${feedTop.anilistId}`, { status: 'watching', incrementEpisode: true }, token);
step('library watching +1 episodio', r.status === 200 && r.json.episodesWatched === 1);
r = await call('PATCH', `/api/v1/me/library/${feedTop.anilistId}`, { status: 'done' }, token);
step('library done 200', r.status === 200);

// 7. voto 8 + review → riflesso in detail e in "le mie valutazioni"
r = await call('POST', '/api/v1/me/ratings', { anilistId: feedTop.anilistId, score: 8, review: 'Recensione E2E' }, token);
step('rating 200', r.status === 200);
r = await call('GET', `/api/v1/catalog/anime/${feedTop.anilistId}`, undefined, token);
step('detail riflette userRating 8', r.status === 200 && r.json.userRating && r.json.userRating.score === 8);
r = await call('GET', '/api/v1/me/ratings', undefined, token);
step('myRatings contiene il titolo votato', arr(r.json).some((i) => i.anilistId === feedTop.anilistId));

// 8. classifiche: sorgente community con la valutazione corrente
r = await call('GET', '/api/v1/catalog/rankings', undefined, token);
step('rankings source=community con ratingCount≥1', r.status === 200 && r.json.source === 'community' && arr(r.json).some((i) => i.anilistId === feedTop.anilistId && i.ratingCount >= 1));

// 9. community: thread + commento + detail
r = await call('POST', '/api/v1/community/threads', { anilistId: feedTop.anilistId, title: 'Discussion E2E', body: 'Testo della discussione E2E' }, token);
step('thread create 201', r.status === 201 && !!r.json.id);
const threadId = r.json.id;
r = await call('POST', `/api/v1/community/threads/${threadId}/comments`, { body: 'Commento E2E' }, token);
step('comment 201', r.status === 201 && !!r.json.id);
const commentId = r.json.id;
r = await call('GET', `/api/v1/community/threads/${threadId}`, undefined, token);
step('thread detail con 1 commento', r.status === 200 && arr(r.json.comments).length === 1);

// 10. segnalazione + moderazione admin (ruolo admin impostato via DB come nel smoke)
r = await call('POST', '/api/v1/me/reports', { targetType: 'comment', targetId: String(commentId), reason: 'test spam' }, token);
step('report pending 201', r.status === 201 && r.json.status === 'pending');
const reportId = r.json.id;
db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(creds.email);
r = await call('GET', '/api/v1/admin/reports', undefined, token, { 'x-admin-token': 'dev-admin-token' });
step('admin vede la segnalazione pending', r.status === 200 && arr(r.json).some((x) => x.id === reportId && x.status === 'pending'));
r = await call('POST', `/api/v1/admin/reports/${reportId}/resolve`, { action: 'action' }, token, { 'x-admin-token': 'dev-admin-token' });
step('moderazione actioned 200', r.status === 200);
r = await call('GET', `/api/v1/community/threads/${threadId}`, undefined, token);
step('commento hidden rimosso dal thread', r.status === 200 && arr(r.json.comments).length === 0);

// 11. stagionali
r = await call('GET', '/api/v1/catalog/seasonal', undefined, token);
step('seasonal 200', r.status === 200);

// 12. logout (revoca refresh) + GDPR delete → login 401
r = await call('POST', '/api/v1/auth/logout', { refreshToken }, token);
step('logout 200', r.status === 200);
r = await call('POST', '/api/v1/auth/refresh', { refreshToken });
step('refresh revocato 401', r.status === 401);
r = await call('DELETE', '/api/v1/me', undefined, token);
step('GDPR delete 200', r.status === 200);
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
step('login dopo delete 401', r.status === 401);

console.log(failures === 0 ? 'E2E OK (all steps passed)' : `E2E FAILED (${failures} failures)`);
process.exit(failures === 0 ? 0 : 1);