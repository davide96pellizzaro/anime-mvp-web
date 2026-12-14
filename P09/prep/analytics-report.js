// P09 prep — Report analytics baseline T3 per la beta (ipotesi H1–H3 di P02).
// Uso: node P09/prep/analytics-report.js <percorso DB sqlite del backend>
// Esempio: node P09/prep/analytics-report.js P08/backend/data/test-smoke.db
import { DatabaseSync } from 'node:sqlite';

const dbPath = process.argv[2];
if (!dbPath) {
  console.error('Uso: node analytics-report.js <db path>');
  process.exit(1);
}
const db = new DatabaseSync(dbPath);

function all(sql) {
  try { return db.prepare(sql).all(); } catch { return []; }
}
function one(sql, fallback = 0) {
  try { const r = db.prepare(sql).get(); return r ? Object.values(r)[0] : fallback; } catch { return fallback; }
}

console.log('=== Analytics baseline T3 (beta H1–H3) ===');
console.log(`DB: ${dbPath}`);

const totalEvents = one('SELECT COUNT(*) AS c FROM analytics_events');
const users = one('SELECT COUNT(DISTINCT user_id) AS c FROM analytics_events');
console.log(`Eventi totali: ${totalEvents} | utenti attivi: ${users} | eventi/utente: ${users ? (totalEvents / users).toFixed(2) : '—'}`);

console.log('\n— Eventi per tipo —');
for (const r of all('SELECT event_type, COUNT(*) AS c FROM analytics_events GROUP BY event_type ORDER BY c DESC')) {
  console.log(`  ${r.event_type}: ${r.c}`);
}

console.log('\n— H1 (interaction community/engagement) —');
const feedViews = one("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'feed_view'");
const searches = one("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type IN ('search','search_app')");
console.log(`  feed_view: ${feedViews} | search(+search_app): ${searches}`);
const threads = one('SELECT COUNT(*) AS c FROM threads');
const comments = one('SELECT COUNT(*) AS c FROM comments');
console.log(`  threads: ${threads} | commenti: ${comments}`);

console.log('\n— H3 (raccomandazioni sul progresso) —');
const added = one("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'add_to_library'");
const tracked = one("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'episode_track'");
console.log(`  add_to_library: ${added} | episode_track: ${tracked}`);
for (const r of all('SELECT status, COUNT(*) AS c FROM watchlist_items GROUP BY status')) {
  console.log(`  libreria ${r.status}: ${r.c}`);
}

console.log('\n— Voti —');
const ratings = one('SELECT COUNT(*) AS c FROM ratings');
const avg = one('SELECT AVG(score) AS c FROM ratings', 0);
console.log(`  valutazioni: ${ratings} | score medio: ${avg ? Number(avg).toFixed(2) : '—'}`);

console.log('\n— Moderazione —');
const reports = one('SELECT COUNT(*) AS c FROM reports');
console.log(`  segnalazioni: ${reports}`);

db.close();
console.log('=== report completato ===');