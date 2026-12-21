// P08 backend — M1: commenti per episodio (puntata per puntata) + spoiler.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../src/server.js';
import { openDb } from '../src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'test-epicomm.db');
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

// register + login
const creds = { email: 'epi@anime.test', password: 'password123', displayName: 'Epi User' };
let reg = await call('POST', '/api/v1/auth/register', creds);
check('register 201', reg.status === 201 && reg.json && reg.json.accessToken);
let accessToken = reg.json.accessToken;

// 1. guest POST episode comment -> 401
let g = await call('POST', '/api/v1/me/episode-comments', { anilistId: 'seed-001', episodeNumber: 1, body: 'x' });
check('guest post episode comment 401', g.status === 401);

// 2. auth POST episode comment (non-spoiler) -> 201
let a = await call('POST', '/api/v1/me/episode-comments', { anilistId: 'seed-001', episodeNumber: 1, body: 'Bellissimo episodio!', spoilerFlag: false }, accessToken);
check('auth post episode comment 201', a.status === 201 && a.json && a.json.ok);

// 3. auth POST spoiler comment -> 201
let sp = await call('POST', '/api/v1/me/episode-comments', { anilistId: 'seed-001', episodeNumber: 1, body: 'Finale scioccante', spoilerFlag: true }, accessToken);
check('auth post spoiler comment 201', sp.status === 201 && sp.json && sp.json.spoilerFlag === true);

// 4. public GET episode comments -> 200, both present, spoilerFlag surfaced
let pub = await call('GET', '/api/v1/community/episode-comments?anilistId=seed-001&episode=1');
check('public get episode comments 200', pub.status === 200 && pub.json && Array.isArray(pub.json.items));
const items = (pub.json && pub.json.items) || [];
check('episode comments count 2', items.length === 2, `got ${items.length}`);
check('non-spoiler present', items.some((c) => c.spoilerFlag === false && c.body.includes('Bellissimo')));
check('spoiler present + flagged', items.some((c) => c.spoilerFlag === true));

// 5. invalid episode -> 400
let bad = await call('POST', '/api/v1/me/episode-comments', { anilistId: 'seed-001', episodeNumber: 0, body: 'x' }, accessToken);
check('invalid episode 400', bad.status === 400);

// 6. empty body -> 400
let empty = await call('POST', '/api/v1/me/episode-comments', { anilistId: 'seed-001', episodeNumber: 1, body: '   ' }, accessToken);
check('empty body 400', empty.status === 400);

console.log(failures === 0 ? 'E2E-EPISODE-COMMENTS OK (all steps passed)' : `E2E-EPISODE-COMMENTS FAILED (${failures})`);
process.exit(failures === 0 ? 0 : 1);