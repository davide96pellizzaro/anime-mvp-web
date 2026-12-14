// P08 smoke/E2E test — P08.2: auth, profilo, preferenze, sync seed fallback, catalogo (list/filter/detail/seasonal/rankings), logout, GDPR delete.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../src/server.js';
import { openDb } from '../src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'test-smoke.db');
for (const f of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) { try { fs.rmSync(f, { force: true }); } catch { /* ignore */ } }

const db = openDb(DB_PATH);
const server = createServer(db);
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

let failures = 0;
function check(name, cond, extra = '') {
  if (cond) { console.log(`PASS ${name}`); } else { failures += 1; console.log(`FAIL ${name} ${extra}`); }
}

async function call(method, p, body, token, headers = {}) {
  const opts = { method, headers: { ...headers } };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(base + p, opts);
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
}

const creds = { email: 'demo@anime.test', password: 'password123', displayName: 'Demo User' };
let accessToken = null;
let refreshToken = null;

// 1. health
let r = await call('GET', '/health');
check('health 200 ok', r.status === 200 && r.json && r.json.status === 'ok');

// 2. register
r = await call('POST', '/api/v1/auth/register', creds);
check('register 201 + tokens', r.status === 201 && !!r.json.accessToken && !!r.json.refreshToken && r.json.user.email === creds.email);
accessToken = r.json.accessToken; refreshToken = r.json.refreshToken;

// 3. duplicate register → 409
r = await call('POST', '/api/v1/auth/register', creds);
check('duplicate register 409', r.status === 409);

// 4. login wrong password → 401
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: 'wrongpass1' });
check('wrong password 401', r.status === 401);

// 5. login ok → 200
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
check('login 200 + tokens', r.status === 200 && !!r.json.accessToken);
accessToken = r.json.accessToken;

// 6. GET /me
r = await call('GET', '/api/v1/me', undefined, accessToken);
check('me 200', r.status === 200 && r.json.email === creds.email);

// 7. PATCH /me
r = await call('PATCH', '/api/v1/me', { displayName: 'Nuovo Nome' }, accessToken);
check('patch me 200', r.status === 200 && r.json.displayName === 'Nuovo Nome');

// 8. preferences PUT/GET
r = await call('PUT', '/api/v1/me/preferences', { genreChips: ['Action', 'Drama'], favoriteAnimeIds: ['seed-001'] }, accessToken);
check('prefs PUT 200', r.status === 200 && r.json.ok === true);
r = await call('GET', '/api/v1/me/preferences', undefined, accessToken);
check('prefs GET reflects', r.status === 200 && Array.isArray(r.json.genreChips) && r.json.genreChips.length === 2);
r = await call('PUT', '/api/v1/me/preferences', { genreChips: ['a','b','c','d','e','f'], favoriteAnimeIds: [] }, accessToken);
check('prefs >5 chips 400', r.status === 400);

// 9. refresh rotation
r = await call('POST', '/api/v1/auth/refresh', { refreshToken });
check('refresh rotation 200', r.status === 200 && !!r.json.accessToken && !!r.json.refreshToken);
const oldRefresh = refreshToken;
refreshToken = r.json.refreshToken; accessToken = r.json.accessToken;
r = await call('POST', '/api/v1/auth/refresh', { refreshToken: oldRefresh });
check('old refresh revoked 401', r.status === 401);

// 10. sync refresh: senza token → 401; con dev token → seed fallback (rete offline)
r = await call('POST', '/api/v1/internal/sync/refresh', {});
check('sync without token 401', r.status === 401);
r = await call('POST', '/api/v1/internal/sync/refresh', {}, null, { 'x-sync-token': 'dev-sync-token' });
check('sync 200 seed fallback >=12 items', r.status === 200 && r.json.items >= 12 && ['seed', 'anilist', 'mal', 'kitsu'].includes(r.json.source));

// 11. catalog list default
r = await call('GET', '/api/v1/catalog/anime?limit=5');
check('catalog list 200 items<=5', r.status === 200 && r.json.items.length <= 5 && r.json.total >= 12);

// 12. catalog q filter
r = await call('GET', '/api/v1/catalog/anime?q=cowboy');
check('catalog q=cowboy finds 1', r.status === 200 && r.json.items.length === 1 && r.json.items[0].title === 'Cowboy Bebop');

// 13. genres filter
r = await call('GET', '/api/v1/catalog/anime?genres=Action&limit=100');
check('genres=Action all contain Action', r.status === 200 && r.json.items.length > 0 && r.json.items.every((i) => i.genres.includes('Action')));

// 14. seasonal
r = await call('GET', '/api/v1/catalog/seasonal');
check('seasonal 200 with season field', r.status === 200 && ['winter','spring','summer','fall'].includes(r.json.season) && Array.isArray(r.json.items));

// 15. rankings
r = await call('GET', '/api/v1/catalog/rankings');
check('rankings 200 items>0', r.status === 200 && r.json.items.length > 0);

// 16. detail + auth merge
r = await call('GET', '/api/v1/catalog/anime/seed-001', undefined, accessToken);
check('detail seed-001 200', r.status === 200 && r.json.anime.title === 'Cowboy Bebop' && Array.isArray(r.json.recommendations));
r = await call('GET', '/api/v1/catalog/anime/seed-999');
check('detail unknown 404', r.status === 404);

// 16b. library + tracking episodi (P08.3)
r = await call('POST', '/api/v1/me/library', { anilistId: 'seed-002', status: 'planned' }, accessToken);
check('library add planned 200', r.status === 200 && r.json.ok === true);
r = await call('POST', '/api/v1/me/library', { anilistId: 'seed-002', status: 'bogus' }, accessToken);
check('library invalid status 400', r.status === 400);
r = await call('GET', '/api/v1/me/library', undefined, accessToken);
check('library list contains seed-002 planned', r.status === 200 && r.json.items.some((i) => i.anilistId === 'seed-002' && i.status === 'planned'));
r = await call('PATCH', '/api/v1/me/library/seed-002', { incrementEpisode: true, clientEventId: 'evt-ep-1' }, accessToken);
check('episode increment -> 1', r.status === 200 && r.json.episodesWatched === 1);
r = await call('PATCH', '/api/v1/me/library/seed-002', { status: 'done' }, accessToken);
check('status done 200', r.status === 200 && r.json.status === 'done');
r = await call('DELETE', '/api/v1/me/library/seed-002', undefined, accessToken);
check('library delete 200', r.status === 200 && r.json.deleted === true);
r = await call('PATCH', '/api/v1/me/library/seed-002', { status: 'done' }, accessToken);
check('patch deleted item 404', r.status === 404);

// 16c. ratings + community + moderazione (P08.4)
r = await call('POST', '/api/v1/me/ratings', { anilistId: 'seed-001', score: 9 }, accessToken);
check('rating upsert 200', r.status === 200 && r.json.score === 9);
r = await call('POST', '/api/v1/me/ratings', { anilistId: 'seed-001', score: 11 }, accessToken);
check('rating invalid score 400', r.status === 400);
r = await call('GET', '/api/v1/catalog/anime/seed-001', undefined, accessToken);
check('detail reflects userRating 9', r.status === 200 && r.json.userRating && r.json.userRating.score === 9);
r = await call('GET', '/api/v1/me/ratings', undefined, accessToken);
check('my ratings list contains seed-001', r.status === 200 && r.json.items.some((i) => i.anilistId === 'seed-001'));
r = await call('DELETE', '/api/v1/me/ratings/seed-001', undefined, accessToken);
check('rating delete 200', r.status === 200 && r.json.deleted === true);
r = await call('DELETE', '/api/v1/me/ratings/seed-001', undefined, accessToken);
check('rating delete again 404', r.status === 404);
r = await call('POST', '/api/v1/community/threads', { anilistId: 'seed-001', title: 'Discussion test', body: 'Body test' });
check('thread senza auth 401', r.status === 401);
r = await call('POST', '/api/v1/community/threads', { anilistId: 'seed-001', title: 'Discussion test', body: 'Body test' }, accessToken);
check('thread create 201', r.status === 201 && r.json.id > 0);
const threadId = r.json.id;
r = await call('GET', '/api/v1/community/threads?anilistId=seed-001');
check('thread list contiene nuova thread', r.status === 200 && r.json.items.some((t) => t.id === threadId));
r = await call('POST', `/api/v1/community/threads/${threadId}/comments`, { body: 'Primo commento' }, accessToken);
check('comment post 201', r.status === 201 && r.json.id > 0);
r = await call('POST', `/api/v1/community/threads/${threadId}/comments`, { body: 'Spoiler mask', spoilerFlag: true }, accessToken);
check('spoiler comment 201', r.status === 201 && r.json.spoilerFlag === true);
const spoilerCommentId = r.json.id;
r = await call('GET', `/api/v1/community/threads/${threadId}`);
check('thread detail mostra 2 commenti', r.status === 200 && r.json.comments.length === 2 && r.json.comments[1].spoilerFlag === true);
r = await call('POST', '/api/v1/me/reports', { targetType: 'comment', targetId: String(spoilerCommentId), reason: 'test report' }, accessToken);
check('report submit 201 pending', r.status === 201 && r.json.status === 'pending');
r = await call('GET', '/api/v1/admin/reports', undefined, accessToken, { 'x-admin-token': 'wrong-token' });
check('admin wrong token 401', r.status === 401);
db.prepare("UPDATE users SET role = 'admin' WHERE email = 'demo@anime.test'").run();
r = await call('GET', '/api/v1/admin/reports', undefined, accessToken, { 'x-admin-token': 'dev-admin-token' });
check('admin reports list pending', r.status === 200 && r.json.items.some((x) => x.status === 'pending'));
const reportId = (r.json.items.find((x) => x.status === 'pending') || {}).id;
r = await call('POST', `/api/v1/admin/reports/${reportId}/resolve`, { action: 'action' }, accessToken, { 'x-admin-token': 'dev-admin-token' });
check('moderation actioned 200', r.status === 200 && r.json.status === 'actioned');
r = await call('GET', `/api/v1/community/threads/${threadId}`);
check('comment hidden rimosso dalla thread', r.status === 200 && r.json.comments.length === 1);

// 16d. feed raccomandazioni v1 (P08.5)
r = await call('GET', '/api/v1/me/feed?limit=10', undefined, accessToken);
check('feed 200 items>0 reasonCode validi', r.status === 200 && r.json.items.length > 0 && r.json.items.every((i) => ['preference_genre', 'similar_to_rated', 'anilist_recommended', 'seasonal_hot'].includes(i.reasonCode)));
check('feed pesi P07 §6.3 (0.40/0.30/0.15/0.15)', r.status === 200 && r.json.weights.genreOverlap === 0.4 && r.json.weights.similarity === 0.3 && r.json.weights.seasonal === 0.15 && r.json.weights.popularity === 0.15);
check('feed chips → almeno un preference_genre', r.json.items.some((i) => i.reasonCode === 'preference_genre'));
r = await call('POST', '/api/v1/me/library', { anilistId: 'seed-003', status: 'planned' }, accessToken);
check('library add seed-003 per esclusioni', r.status === 200);
r = await call('GET', '/api/v1/me/feed?limit=20', undefined, accessToken);
check('feed esclude item in libreria', r.status === 200 && !r.json.items.some((i) => i.anilistId === 'seed-003'));
await call('DELETE', '/api/v1/me/library/seed-003', undefined, accessToken);
r = await call('POST', '/api/v1/auth/register', { email: 'cold@anime.test', password: 'password123' });
check('cold start register 201', r.status === 201);
r = await call('GET', '/api/v1/me/feed', undefined, r.json.accessToken);
check('cold start feed mai vuoto', r.status === 200 && r.json.items.length > 0);

// 16e. analytics baseline T3: ingestion generico + dedup + eventi search/feed_view
r = await call('POST', '/api/v1/me/events', { eventType: 'beta_click', payload: { surface: 'home' }, clientEventId: 'evt-smoke-1' }, accessToken);
check('event ingest 201', r.status === 201 && r.json.deduplicated === false);
r = await call('POST', '/api/v1/me/events', { eventType: 'beta_click', payload: { surface: 'home' }, clientEventId: 'evt-smoke-1' }, accessToken);
check('event dedup client_event_id', r.status === 201 && r.json.deduplicated === true);
check('event stored once', db.prepare("SELECT COUNT(*) AS c FROM analytics_events WHERE client_event_id = 'evt-smoke-1'").get().c === 1);
r = await call('GET', '/api/v1/catalog/anime?q=cowboy&limit=5', undefined, accessToken);
check('search event recorded (q autenticato)', r.status === 200 && db.prepare("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'search'").get().c >= 1);
check('feed_view event recorded', db.prepare("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'feed_view'").get().c >= 1);
r = await call('POST', '/api/v1/me/events', { payload: {} }, accessToken);
check('event senza eventType 400', r.status === 400);

// 17. logout then refresh revoked
r = await call('POST', '/api/v1/auth/logout', { refreshToken }, accessToken);
check('logout 200', r.status === 200 && r.json.ok === true);
r = await call('POST', '/api/v1/auth/refresh', { refreshToken });
check('revoked refresh 401', r.status === 401);

// 18. GDPR delete → login poi fallisce
r = await call('DELETE', '/api/v1/me', undefined, accessToken);
check('delete me 200', r.status === 200 && r.json.deleted === true);
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
check('deleted user login 401', r.status === 401);

server.close();
db.close?.();
console.log(failures === 0 ? 'SMOKE OK (all steps passed)' : `SMOKE FAIL (${failures} steps failed)`);
process.exit(failures === 0 ? 0 : 1);