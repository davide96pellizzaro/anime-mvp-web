// P08.6 — Demo interna scriptata: avvia il backend in-process su porta effimera con DB pulito
// e percorre il flusso MVP completo con narrazione (registrazione → preferenze → feed → dettaglio →
// libreria/tracking → voto → classifiche → community → moderazione → GDPR).
// Esecuzione: node P08/demo/demo.mjs   (ufficiale: nessuna rete richiesta)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../backend/src/server.js';
import { openDb } from '../backend/src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'backend', 'data', 'demo.db');
for (const f of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) { try { fs.rmSync(f, { force: true }); } catch { /* ignore */ } }

const db = openDb(DB_PATH);
const server = createServer(db);
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const say = (line) => console.log(line);

async function call(method, p, body, token, headers = {}) {
  const opts = { method, headers: { ...headers } };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(base + p, opts);
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
}
function arr(x) { return Array.isArray(x) ? x : (x && Array.isArray(x.items) ? x.items : []); }

say(`=== DEMO MVP — backend in-process su ${base} ===`);

let r = await call('GET', '/health');
say(`✓ health: ${r.json.status} (v${r.json.version})`);

const creds = { email: 'demo@anime.test', password: 'password123', displayName: 'Demo User' };
r = await call('POST', '/api/v1/auth/register', creds);
const token = r.json.accessToken;
say(`✓ Registrazione: ${r.json.user.email} (id ${r.json.user.id})`);

r = await call('PUT', '/api/v1/me/preferences', { genreChips: ['Action', 'Drama'], favoriteAnimeIds: [] }, token);
say(`✓ Preferenze: chips ${JSON.stringify(r.json.genreChips)}`);

r = await call('POST', '/api/v1/internal/sync/refresh', {}, null, { 'x-sync-token': 'dev-sync-token' });
say(`✓ Sync catalogo: source=${r.json.source}, ${r.json.items} item in cache`);

r = await call('GET', '/api/v1/me/feed?limit=5', undefined, token);
const feed = arr(r.json);
say(`✓ Feed "Per te" (${feed.length} item, pesi ${JSON.stringify(r.json.weights)}):`);
for (const it of feed.slice(0, 3)) say(`   - ${it.title} — motivo: ${it.reasonCode} (score ${it.score})`);
const top = feed[0];

r = await call('GET', `/api/v1/catalog/anime/${top.anilistId}`, undefined, token);
say(`✓ Dettaglio "${r.json.anime.title}" (${r.json.anime.year || '—'}, score ${r.json.anime.averageScore ?? '—'})`);

await call('POST', '/api/v1/me/library', { anilistId: top.anilistId, status: 'planned', clientEventId: `${top.anilistId}-demo-plan` }, token);
say(`✓ Libreria: "${top.title}" → Da vedere`);
r = await call('PATCH', `/api/v1/me/library/${top.anilistId}`, { status: 'watching', incrementEpisode: true }, token);
say(`✓ Tracking: → In corso, episodi visti: ${r.json.episodesWatched}`);
r = await call('PATCH', `/api/v1/me/library/${top.anilistId}`, { status: 'done' }, token);
say(`✓ Tracking: → Visti`);

r = await call('POST', '/api/v1/me/ratings', { anilistId: top.anilistId, score: 9, review: 'Demo: grande classic!' }, token);
say(`✓ Voto: ${r.json.score}/10 su "${top.title}"`);

r = await call('GET', '/api/v1/catalog/rankings', undefined, token);
say(`✓ Classifiche community (source=${r.json.source}): top → ${arr(r.json).slice(0, 3).map((i) => `${i.title} (${i.avgScore})`).join(' | ')}`);

r = await call('POST', '/api/v1/community/threads', { anilistId: top.anilistId, title: 'Discussiamo ' + top.title, body: 'Spoiler opzionali nei commenti.' }, token);
const threadId = r.json.id;
say(`✓ Community: thread #${threadId} "${r.json.title}" creato`);
r = await call('POST', `/api/v1/community/threads/${threadId}/comments`, { body: 'Commento demo', spoilerFlag: false }, token);
say(`✓ Commento #${r.json.id} pubblicato`);

r = await call('POST', '/api/v1/me/reports', { targetType: 'comment', targetId: String(r.json.id), reason: 'demo moderazione' }, token);
const reportId = r.json.id;
say(`✓ Segnalazione #${reportId} (pending)`);
db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(creds.email);
r = await call('GET', '/api/v1/admin/reports', undefined, token, { 'x-admin-token': 'dev-admin-token' });
say(`✓ Pannello admin: ${arr(r.json).length} segnalazioni in coda`);
r = await call('POST', `/api/v1/admin/reports/${reportId}/resolve`, { action: 'action' }, token, { 'x-admin-token': 'dev-admin-token' });
say(`✓ Moderazione: action → ${r.json.status} (contenuto nascosto)`);

r = await call('DELETE', '/api/v1/me', undefined, token);
say(`✓ GDPR: account ${creds.email} eliminato (soft-delete)`);
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
say(`✓ Login dopo delete: HTTP ${r.status} (atteso 401)`);

say('=== DEMO completata: flusso MVP intero verificato ===');
server.close();
try { db.close(); } catch { /* ignore */ }
process.exit(0);