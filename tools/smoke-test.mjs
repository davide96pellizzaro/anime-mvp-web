// Smoke test P08 — verifica end-to-end auth/libreria/voto/commenti.
// Uso: node tools/smoke-test.mjs [BASE_URL]  (default http://127.0.0.1:3000/api/v1)
// Zero-dep: fetch nativo Node >= 18.
const BASE = process.argv[2] || 'http://127.0.0.1:3000/api/v1';
const results = [];
let failures = 0;

async function call(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
}

function check(name, ok, detail) {
  results.push(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

const stamp = Date.now();
const email = `smoke_${stamp}@test.local`;

// 1. Registrazione + login
const reg = await call('POST', '/auth/register', { email, password: 'SmokeTest1!', displayName: 'Smoke' });
check('register', reg.status === 200 || reg.status === 201, `status ${reg.status}`);
const login = await call('POST', '/auth/login', { email, password: 'SmokeTest1!' });
const token = login.json && (login.json.accessToken || (login.json.tokens && login.json.tokens.accessToken));
check('login', login.status === 200 && !!token, `status ${login.status}`);
if (!token) {
  console.log(results.join('\n'));
  console.log(`\n${failures} FAILURE(S) — interrompo.`);
  process.exit(1);
}

// 2. Catalogo: prendo un anilistId reale
const seasonal = await call('GET', '/catalog/seasonal');
const items = (seasonal.json && seasonal.json.items) || [];
const anilistId = items.length ? String(items[0].anilistId) : null;
check('seasonal con items', items.length > 0, `${items.length} item`);
if (!anilistId) { console.log(results.join('\n')); process.exit(1); }

// 3. Libreria: add + update episodesWatched + list
const add = await call('POST', '/me/library', { anilistId, status: 'watching', clientEventId: `smoke-add-${stamp}` }, token);
check('library add', add.status === 200 || add.status === 201, `status ${add.status}`);
const upd = await call('PATCH', `/me/library/${encodeURIComponent(anilistId)}`, { episodesWatched: 2, clientEventId: `smoke-ep-${stamp}` }, token);
check('library update episodes', upd.status === 200, `status ${upd.status}`);
const lib = await call('GET', '/me/library', undefined, token);
check('library list', lib.status === 200 && Array.isArray(lib.json.items) && lib.json.items.length > 0, `${(lib.json.items || []).length} item`);

// 4. Voto a stelle (score 8)
const rate = await call('POST', '/me/ratings', { anilistId, score: 8, review: '' }, token);
check('rate (voto)', rate.status === 200 && rate.json && rate.json.ok, `status ${rate.status} ${JSON.stringify(rate.json).slice(0, 120)}`);
const myRatings = await call('GET', '/me/ratings', undefined, token);
const hasRating = (myRatings.json.items || []).some((r) => String(r.anilistId) === String(anilistId) && r.score === 8);
check('rating visibile in /me/ratings', myRatings.status === 200 && hasRating, `status ${myRatings.status}`);
// voto invalido deve essere respinto
const badRate = await call('POST', '/me/ratings', { anilistId, score: 99 }, token);
check('rate invalid respinto', badRate.status === 400, `status ${badRate.status}`);

// 5. Thread community + commento
const thread = await call('POST', '/community/threads', { anilistId, title: 'Smoke test thread', body: 'Corpo di prova automatico.' }, token);
const threadId = thread.json && thread.json.id;
check('create thread', (thread.status === 200 || thread.status === 201) && !!threadId, `status ${thread.status}`);
if (threadId) {
  const detail = await call('GET', `/community/threads/${threadId}`);
  check('thread detail', detail.status === 200 && detail.json.thread, `status ${detail.status}`);
  const comment = await call('POST', `/community/threads/${threadId}/comments`, { body: 'Commento di smoke test.', spoilerFlag: false }, token);
  check('post comment su thread', (comment.status === 200 || comment.status === 201) && comment.json.ok, `status ${comment.status}`);
  const detail2 = await call('GET', `/community/threads/${threadId}`);
  const count = (detail2.json.comments || []).length;
  check('commento presente nel thread', detail2.status === 200 && count > 0, `${count} commenti`);
}

// 6. Commento episodio
const epComment = await call('POST', '/me/episode-comments', { anilistId, episodeNumber: 1, body: 'Smoke ep1.', spoilerFlag: false }, token);
check('post episode comment', (epComment.status === 200 || epComment.status === 201) && epComment.json.ok, `status ${epComment.status}`);
const epList = await call('GET', `/community/episode-comments?anilistId=${encodeURIComponent(anilistId)}&episode=1`);
const epCount = (epList.json.items || []).length;
check('episode comment leggibile', epList.status === 200 && epCount > 0, `${epCount} commenti`);

// 7. Dettaglio anime (banner + state)
const detail = await call('GET', `/catalog/anime/${encodeURIComponent(anilistId)}`);
check('detail anime', detail.status === 200 && detail.json.anime, `status ${detail.status}`);

console.log(results.join('\n'));
console.log(`\n${failures === 0 ? 'TUTTO OK' : failures + ' FAILURE(S)'} su ${BASE}`);
process.exit(failures === 0 ? 0 : 1);