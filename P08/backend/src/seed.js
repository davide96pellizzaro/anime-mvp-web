// P08 backend — script seed: carica il catalogo offline demo in anime_cache (+relations recommendations).
import { openDb } from './db.js';
import { syncFromSeed } from './sync.js';

const db = openDb();
const n = syncFromSeed(db);
console.log(`seed loaded: ${n} anime (source=seed)`);
db.close?.();