import { openDb } from './src/db.js';

const db = openDb();
const all = db.prepare('SELECT anilist_id, title, characters FROM anime_cache').all();
let issues = [];

all.forEach(a => {
  if (!a.characters) return;
  try {
    const chars = JSON.parse(a.characters);
    chars.forEach(c => {
      const n = c.name || c;
      if (n && n.length > 2) {
        // Check for reversed names (surname first when should be given name first)
        const parts = n.split(' ');
        if (parts.length > 1 && parts[0].length > parts[parts.length - 1].length * 2) {
          issues.push(`${a.title}: ${n}`);
        }
        // Check for double spaces
        if (/\s{2,}/.test(n)) {
          issues.push(`${a.title}: DOUBLE-SPACE: ${n}`);
        }
        // Check for truncation (ends with incomplete word)
        if (n.endsWith('...') || n.endsWith('…')) {
          issues.push(`${a.title}: TRUNCATED: ${n}`);
        }
      }
    });
  } catch (e) {
    issues.push(`${a.title}: PARSE ERROR: ${e.message}`);
  }
});

console.log(`Total anime checked: ${all.length}`);
console.log(`Issues found: ${issues.length}`);
issues.slice(0, 20).forEach(i => console.log(' ', i));

// Specifically verify One Piece
const op = db.prepare('SELECT title, characters FROM anime_cache WHERE anilist_id = ?').get('21');
if (op) {
  const chars = JSON.parse(op.characters || '[]');
  console.log('\n=== ONE PIECE VERIFICATION ===');
  console.log(`Title: ${op.title}`);
  console.log(`Characters (${chars.length}):`);
  chars.forEach(c => console.log(`  - ${c.name}`));
}

db.close();