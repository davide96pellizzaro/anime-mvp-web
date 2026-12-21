// P08 E2E guest-auth test — mappato sul §E3 del piano auth-ospite:
//   E3a guest browse (read pubblico, no token), E3b azioni gated da guest (401 pulito),
//   E3c flusso login/register + azioni authed, E3d persistenza/sessione (refresh + re-login).
// E3e (web/native) resta verifica a runtime dell'app, fuori da questo test API-level.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../src/server.js';
import { openDb } from '../src/db.js';
import { syncFromSeed } from '../src/sync.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'test-guest-auth.db');
for (const f of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) { try { fs.rmSync(f, { force: true }); } catch { /* ignore */ } }

const db = openDb(DB_PATH);
syncFromSeed(db); // carica il catalogo demo (seed-001…) così le read pubbliche hanno dati
const server = createServer(db);
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

let failures = 0;
function check(name, cond, extra = '') {
  if (cond) { console.log(`PASS ${name}`); } else { failures += 1; console.log(`FAIL ${name} ${extra}`); }
}

async function call(method, p, body, token) {
  const opts = { method, headers: {} };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(base + p, opts);
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
}

// ---------- E3a: guest browse — read pubblico OK, nessun errore ----------
console.log('--- E3a guest browse (read pubblico, no token) ---');
let r = await call('GET', '/health');
check('E3a health 200', r.status === 200 && r.json && r.json.status === 'ok');
r = await call('GET', '/api/v1/catalog/seasonal');
check('E3a seasonal public 200', r.status === 200 && Array.isArray(r.json.items));
r = await call('GET', '/api/v1/catalog/rankings');
check('E3a rankings public 200', r.status === 200 && Array.isArray(r.json.items) && r.json.items.length > 0);
r = await call('GET', '/api/v1/catalog/anime?limit=5');
check('E3a catalog list public 200', r.status === 200 && Array.isArray(r.json.items) && r.json.items.length > 0);
r = await call('GET', '/api/v1/catalog/anime/seed-001');
check('E3a catalog detail public 200', r.status === 200 && r.json.anime && r.json.anime.title === 'Cowboy Bebop');
r = await call('GET', '/api/v1/community/threads');
check('E3a community threads public 200', r.status === 200 && Array.isArray(r.json.items));

// ---------- E3b: azioni gated da guest → 401 chiaro (unauthorized) ----------
console.log('--- E3b azioni gated da guest (401 unauthorized) ---');
r = await call('POST', '/api/v1/community/threads', { anilistId: 'seed-001', title: 'x', body: 'y' });
check('E3b thread create guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');
r = await call('POST', '/api/v1/me/library', { anilistId: 'seed-001', status: 'planned' });
check('E3b library add guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');
r = await call('GET', '/api/v1/me/library');
check('E3b library list guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');
r = await call('POST', '/api/v1/me/ratings', { anilistId: 'seed-001', score: 8 });
check('E3b rating guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');
r = await call('GET', '/api/v1/me/feed');
check('E3b feed guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');
r = await call('GET', '/api/v1/me');
check('E3b me guest 401', r.status === 401 && r.json && r.json.error === 'unauthorized');

// ---------- E3c: flusso login/register → authed → azioni funzionano ----------
console.log('--- E3c login/register flow + azioni authed ---');
const creds = { email: 'e2e-guest@anime.test', password: 'password123', displayName: 'E2E Guest' };
r = await call('POST', '/api/v1/auth/register', creds);
check('E3c register 201 + tokens', r.status === 201 && !!r.json.accessToken && !!r.json.refreshToken && r.json.user && r.json.user.email === creds.email);
let accessToken = r.json.accessToken;
let refreshToken = r.json.refreshToken;
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
check('E3c login 200 + tokens', r.status === 200 && !!r.json.accessToken && !!r.json.refreshToken);
accessToken = r.json.accessToken;
refreshToken = r.json.refreshToken;
r = await call('POST', '/api/v1/me/library', { anilistId: 'seed-002', status: 'planned' }, accessToken);
check('E3c library add authed 200', r.status === 200 && r.json.ok === true);
r = await call('POST', '/api/v1/me/ratings', { anilistId: 'seed-001', score: 9 }, accessToken);
check('E3c rating authed 200', r.status === 200 && r.json.score === 9);
r = await call('POST', '/api/v1/community/threads', { anilistId: 'seed-001', title: 'E2E thread', body: 'body' }, accessToken);
check('E3c thread create authed 201', r.status === 201 && r.json.id > 0);
const threadId = r.json.id;
r = await call('POST', `/api/v1/community/threads/${threadId}/comments`, { body: 'comment' }, accessToken);
check('E3c comment authed 201', r.status === 201 && r.json.id > 0);
r = await call('GET', '/api/v1/me/feed', undefined, accessToken);
check('E3c feed authed 200 items array', r.status === 200 && Array.isArray(r.json.items));
// il guest (no token) ora può leggere la thread pubblicamente creata
r = await call('GET', `/api/v1/community/threads/${threadId}`);
check('E3c thread detail public 200 (guest read)', r.status === 200 && r.json.thread && r.json.thread.id === threadId && Array.isArray(r.json.comments));

// ---------- E3d: persistenza / sessione intact ----------
console.log('--- E3d persistenza sessione ---');
r = await call('POST', '/api/v1/auth/refresh', { refreshToken });
check('E3d refresh rotation 200', r.status === 200 && !!r.json.accessToken && !!r.json.refreshToken);
const newAccess = r.json.accessToken;
const newRefresh = r.json.refreshToken;
r = await call('POST', '/api/v1/auth/refresh', { refreshToken }); // old refresh now revoked
check('E3d old refresh revoked 401', r.status === 401);
r = await call('POST', '/api/v1/auth/login', { email: creds.email, password: creds.password });
check('E3d re-login after restart 200', r.status === 200 && !!r.json.accessToken);
r = await call('GET', '/api/v1/me/library', undefined, newAccess);
check('E3d library intact after refresh', r.status === 200 && Array.isArray(r.json.items) && r.json.items.some((i) => i.anilistId === 'seed-002'));

console.log(failures === 0 ? 'E2E-GUEST-AUTH OK (all steps passed)' : `E2E-GUEST-AUTH FAILED (${failures} failures)`);
process.exit(failures === 0 ? 0 : 1);