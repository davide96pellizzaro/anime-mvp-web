// P08 backend — storage dev locale: SQLite (node:sqlite) con schema conforme a P07 §4 (14 tabelle),
// adattato a SQLite (JSONB→TEXT JSON, timestamps ISO da JS). Production: PostgreSQL 16 (P07 §3, divergenza documented in §8 del .md).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.join(__dirname, '..', 'data', 'dev.db');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL,
  deleted_at TEXT
);
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  genre_chips TEXT NOT NULL DEFAULT '[]',
  favorite_anime_ids TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS anime_cache (
  anilist_id TEXT PRIMARY KEY,
  mal_id INTEGER,
  title TEXT NOT NULL,
  title_romaji TEXT,
  description TEXT,
  genres TEXT NOT NULL DEFAULT '[]',
  season TEXT,
  year INTEGER,
  format TEXT,
  status TEXT,
  average_score REAL,
  popularity INTEGER,
  cover_image_url TEXT,
  banner_image_url TEXT,
  trailer_id TEXT,
  trailer_site TEXT,
  studio TEXT,
  episodes INTEGER,
  characters TEXT,
  raw TEXT,
  fetched_at TEXT NOT NULL,
  source TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_anime_season_year ON anime_cache(season, year);
CREATE TABLE IF NOT EXISTS anime_relations (
  id INTEGER PRIMARY KEY,
  anilist_id TEXT NOT NULL,
  relation_type TEXT NOT NULL,
  related_anilist_id TEXT NOT NULL,
  UNIQUE(anilist_id, relation_type, related_anilist_id)
);
CREATE TABLE IF NOT EXISTS streaming_links (
  id INTEGER PRIMARY KEY,
  anilist_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  url TEXT NOT NULL,
  label TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  UNIQUE(anilist_id, provider, url)
);
CREATE TABLE IF NOT EXISTS watchlist_items (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  anilist_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('planned','watching','done')),
  episodes_watched INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  UNIQUE(user_id, anilist_id)
);
CREATE INDEX IF NOT EXISTS idx_watchlist_user ON watchlist_items(user_id);
CREATE TABLE IF NOT EXISTS ratings (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  anilist_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
  review TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(user_id, anilist_id)
);
CREATE INDEX IF NOT EXISTS idx_ratings_anime ON ratings(anilist_id);
CREATE TABLE IF NOT EXISTS threads (
  id INTEGER PRIMARY KEY,
  anilist_id TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY,
  thread_id INTEGER NOT NULL REFERENCES threads(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  parent_comment_id INTEGER,
  body TEXT NOT NULL,
  spoiler_flag INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS episode_comments (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  anilist_id TEXT NOT NULL,
  episode_number INTEGER NOT NULL,
  body TEXT NOT NULL,
  spoiler_flag INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_epicomm_anime_ep ON episode_comments(anilist_id, episode_number);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY,
  reporter_id INTEGER NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','resolved','actioned')),
  created_at TEXT NOT NULL,
  resolved_at TEXT,
  resolved_by INTEGER
);
CREATE TABLE IF NOT EXISTS moderation_actions (
  id INTEGER PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES users(id),
  action_type TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  event_type TEXT NOT NULL,
  payload TEXT,
  client_event_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_type ON analytics_events(event_type);
CREATE TABLE IF NOT EXISTS sync_log (
  id INTEGER PRIMARY KEY,
  source TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  items_upserted INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'running',
  error TEXT
);
`;

export function openDb(dbPath) {
  const p = dbPath || process.env.DB_PATH || DEFAULT_DB_PATH;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const db = new DatabaseSync(p);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  migrate(db);
  return db;
}

// Migrazione additive per DB esistenti: aggiunge le colonne M4 se mancanti.
function migrate(db) {
  const cols = db.prepare('PRAGMA table_info(anime_cache)').all();
  const have = new Set(cols.map(c => c.name));
  const adds = [
    ['trailer_id', 'TEXT'], ['trailer_site', 'TEXT'], ['studio', 'TEXT'],
    ['episodes', 'INTEGER'], ['characters', 'TEXT'], ['banner_image_url', 'TEXT']
  ];
  for (const [name, type] of adds) {
    if (!have.has(name)) db.exec(`ALTER TABLE anime_cache ADD COLUMN ${name} ${type};`);
  }
}

export const nowIso = () => new Date().toISOString();