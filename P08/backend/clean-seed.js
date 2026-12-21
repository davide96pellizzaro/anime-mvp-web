import { openDb } from './src/db.js';
const d = openDb();
const del = d.prepare("DELETE FROM anime_cache WHERE anilist_id LIKE 'seed-%'").run();
console.log('deleted stale seed-XXX rows:', del.changes);
console.log('total now:', d.prepare('SELECT COUNT(*) c FROM anime_cache').get().c);
console.log('null cover now:', d.prepare('SELECT COUNT(*) c FROM anime_cache WHERE cover_image_url IS NULL').get().c);
const sample = d.prepare('SELECT anilist_id, title, cover_image_url, banner_image_url, studio, episodes FROM anime_cache LIMIT 3').all();
console.log('sample:', JSON.stringify(sample.map(r => ({ id: r.anilist_id, t: r.title, cover: !!r.cover_image_url, banner: !!r.banner_image_url, studio: r.studio, eps: r.episodes }))));
d.close();