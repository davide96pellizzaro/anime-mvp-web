// P08 backend — auth: registration/login, JWT HS256 (node:crypto), refresh rotation 30gg, hashing scrypt.
// Deviazione da P07 §3: argon2id → scrypt (zero-dep offline); production: argon2id.
import crypto from 'node:crypto';
import { ApiError, unauthorized, conflict, badRequest } from './errors.js';
import { nowIso } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const ACCESS_TTL_SEC = 15 * 60;            // P07 §4: access 15 min
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // P07 §4: refresh 30 giorni con rotazione

const b64url = (input) => Buffer.from(input).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored).split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const calc = crypto.scryptSync(password, parts[1], 64);
  const expected = Buffer.from(parts[2], 'hex');
  return calc.length === expected.length && crypto.timingSafeEqual(calc, expected);
}

export function signJwt(payload, ttlSec = ACCESS_TTL_SEC) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = b64url(JSON.stringify({ ...payload, iat: now, exp: now + ttlSec }));
  const data = `${header}.${body}`;
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyJwt(token) {
  if (typeof token !== 'string' || !token.includes('.')) throw unauthorized('malformed_token');
  const [h, b, s] = token.split('.');
  if (!h || !b || !s) throw unauthorized('malformed_token');
  const data = `${h}.${b}`;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  const a = Buffer.from(s);
  const e = Buffer.from(expected);
  if (a.length !== e.length || !crypto.timingSafeEqual(a, e)) throw unauthorized('bad_signature');
  const payload = JSON.parse(Buffer.from(b, 'base64url').toString('utf8'));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) throw unauthorized('token_expired');
  return payload;
}

function issueTokenPair(db, userId) {
  const raw = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS).toISOString();
  db.prepare('INSERT INTO refresh_tokens (user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(userId, sha256(raw), expiresAt, nowIso());
  return { accessToken: signJwt({ sub: userId }), refreshToken: raw };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function registerUser(db, body) {
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const displayName = String(body.displayName || body.display_name || '').trim() || email.split('@')[0];
  if (!EMAIL_RE.test(email)) throw badRequest('invalid_email');
  if (password.length < 8) throw badRequest('password_too_short_min_8');
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) throw conflict('email_exists');
  const now = nowIso();
  const info = db.prepare('INSERT INTO users (email, display_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(email, displayName, hashPassword(password), 'user', now);
  const userId = Number(info.lastInsertRowid);
  db.prepare('INSERT INTO user_preferences (user_id, genre_chips, favorite_anime_ids, updated_at) VALUES (?, ?, ?, ?)')
    .run(userId, '[]', '[]', now);
  const tokens = issueTokenPair(db, userId);
  return { user: publicUser(db, userId), ...tokens };
}

export function loginUser(db, body) {
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const row = db.prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL').get(email);
  if (!row || !verifyPassword(password, row.password_hash)) throw unauthorized('invalid_credentials');
  const tokens = issueTokenPair(db, row.id);
  return { user: publicUser(db, row.id), ...tokens };
}

export function rotateRefresh(db, rawToken) {
  const row = db.prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?').get(sha256(String(rawToken || '')));
  if (!row || row.revoked) throw unauthorized('refresh_invalid');
  if (new Date(row.expires_at).getTime() < Date.now()) throw unauthorized('refresh_expired');
  db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE id = ?').run(row.id);
  const tokens = issueTokenPair(db, row.user_id);
  return { userId: row.user_id, ...tokens };
}

export function revokeRefresh(db, rawToken) {
  db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?').run(sha256(String(rawToken || '')));
  return true;
}

export function publicUser(db, userId) {
  const row = db.prepare('SELECT id, email, display_name, role, created_at FROM users WHERE id = ?').get(userId);
  if (!row) throw new ApiError(404, 'user_not_found', 'user_not_found');
  return { id: row.id, email: row.email, displayName: row.display_name, role: row.role, createdAt: row.created_at };
}