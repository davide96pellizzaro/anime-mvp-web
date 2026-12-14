// P08 mobile — client API verso backend P08 (zero-dep: fetch nativo RN).
// Base URL: EXPO_PUBLIC_API_URL (env Expo) o default dev. Android emulator → 10.0.2.2 = hostlocalhost; iOS sim → localhost.
const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000/api/v1';

let accessToken = null;
let refreshToken = null;

export function setTokens(access, refresh) { accessToken = access; refreshToken = refresh; }
export function clearTokens() { accessToken = null; refreshToken = null; }
export function hasSession() { return !!accessToken; }

export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch { /* risposta non-JSON */ }
  if (!res.ok) {
    throw new ApiError(res.status, (json && json.error) || 'http_error', (json && json.message) || res.statusText || `HTTP ${res.status}`);
  }
  return json;
}

function qs(params) {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export const api = {
  register(body) { return request('POST', '/auth/register', body); },
  login(body) { return request('POST', '/auth/login', body); },
  logout() { return request('POST', '/auth/logout', { refreshToken }); },
  me() { return request('GET', '/me'); },
  getPreferences() { return request('GET', '/me/preferences'); },
  putPreferences(body) { return request('PUT', '/me/preferences', body); },
  catalogList(params = {}) { return request('GET', `/catalog/anime${qs(params)}`); },
  catalogDetail(anilistId) { return request('GET', `/catalog/anime/${encodeURIComponent(anilistId)}`); },
  seasonal() { return request('GET', '/catalog/seasonal'); },
  rankings() { return request('GET', '/catalog/rankings'); },
  libraryList() { return request('GET', '/me/library'); },
  libraryAdd(anilistId, status, clientEventId) { return request('POST', '/me/library', { anilistId, status, clientEventId }); },
  libraryUpdate(anilistId, patch) { return request('PATCH', `/me/library/${encodeURIComponent(anilistId)}`, patch); },
  libraryDelete(anilistId) { return request('DELETE', `/me/library/${encodeURIComponent(anilistId)}`); },
  rate(anilistId, score, review) { return request('POST', '/me/ratings', { anilistId, score, review }); },
  myRatings() { return request('GET', '/me/ratings'); },
  deleteRating(anilistId) { return request('DELETE', `/me/ratings/${encodeURIComponent(anilistId)}`); },
  communityThreads(params = {}) { return request('GET', `/community/threads${qs(params)}`); },
  threadDetail(threadId) { return request('GET', `/community/threads/${encodeURIComponent(threadId)}`); },
  createThread(body) { return request('POST', '/community/threads', body); },
  postComment(threadId, body) { return request('POST', `/community/threads/${encodeURIComponent(threadId)}/comments`, body); },
  submitReport(body) { return request('POST', '/me/reports', body); },
  feed(limit = 10) { return request('GET', `/me/feed${qs({ limit })}`); },
  trackEvent(eventType, payload = {}, clientEventId = null) { return request('POST', '/me/events', { eventType, payload, clientEventId }); },
};