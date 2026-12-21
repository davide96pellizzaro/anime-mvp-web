// P08 mobile — client API verso backend P08 (zero-dep: fetch nativo RN).
// Base URL: EXPO_PUBLIC_API_URL (env Expo) o default.
// Default = quick-tunnel Cloudflare che espone il PC (backend :3000) su una URL pubblica HTTPS.
const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'https://identifies-nokia-consoles-controls.trycloudflare.com/api/v1';

// Step A1b: la gestione token vive ora nel modulo dedicado session.js (base per Tier D).
// Re-export qui per backward-compat (OnboardingScreen importa { api, setTokens } da api.js).
import { setTokens, clearTokens, hasSession, getAccessToken, getRefreshToken, restoreSession, persistUser } from './session.js';
export { setTokens, clearTokens, hasSession, restoreSession, persistUser };

export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const accessToken = getAccessToken();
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
  logout() { return request('POST', '/auth/logout', { refreshToken: getRefreshToken() }); },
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
  // M1: commenti per episodio (puntata per puntata)
  episodeComments(anilistId, episode) { return request('GET', `/community/episode-comments${qs({ anilistId, episode })}`); },
  postEpisodeComment(anilistId, episodeNumber, body, spoilerFlag) { return request('POST', '/me/episode-comments', { anilistId, episodeNumber, body, spoilerFlag }); },
  submitReport(body) { return request('POST', '/me/reports', body); },
  feed(limit = 10) { return request('GET', `/me/feed${qs({ limit })}`); },
  trackEvent(eventType, payload = {}, clientEventId = null) { return request('POST', '/me/events', { eventType, payload, clientEventId }); },
};
