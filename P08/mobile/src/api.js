// P08 mobile — client API verso backend P08 (zero-dep: fetch nativo RN).
// Base URL: EXPO_PUBLIC_API_URL (env Expo) o default quick-tunnel Cloudflare.
// Override runtime: api-config.json (stesso origin della web app) consente di aggiornare
// la URL del tunnel senza ricostruire il bundle (il default resta il fallback).
const FALLBACK_API_BASE = 'https://doctrine-king-retain-something.trycloudflare.com/api/v1';
let API_BASE = process.env.EXPO_PUBLIC_API_URL || FALLBACK_API_BASE;
let apiConfigDone = false;
async function ensureApiConfig() {
  if (apiConfigDone) return;
  apiConfigDone = true;
  try {
    const res = await fetch('api-config.json', { cache: 'no-store' });
    if (res.ok) {
      const cfg = await res.json();
      if (cfg && typeof cfg.apiBase === 'string' && cfg.apiBase) API_BASE = cfg.apiBase;
    }
  } catch { /* nessuna config disponibile: usa il default */ }
}

// Step A1b: la gestione token vive ora nel modulo dedicado session.js (base per Tier D).
// Re-export qui per backward-compat (OnboardingScreen importa { api, setTokens } da api.js).
import { setTokens, clearTokens, hasSession, getAccessToken, getRefreshToken, restoreSession, persistUser, onSessionLost } from './session.js';
export { setTokens, clearTokens, hasSession, restoreSession, persistUser, onSessionLost };

export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

async function request(method, path, body, retried = false) {
  await ensureApiConfig();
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
    const code = (json && json.error) || 'http_error';
    // Token scaduto (401 token_expired): tenta un refresh automatico con il refresh token,
    // poi ritenta la richiesta originale UNA volta sola. Se il refresh fallisce, pulisci
    // la sessione per far tornare l'utente guest (dovrà rieffettuare il login).
    if (res.status === 401 && code === 'token_expired' && !retried && getRefreshToken()) {
      try {
        const refreshed = await fetch(API_BASE + '/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: getRefreshToken() }),
        });
        const out = await refreshed.json();
        if (refreshed.ok && out && out.accessToken) {
          setTokens(out.accessToken, out.refreshToken);
          return request(method, path, body, true);
        }
        clearTokens();
      } catch { /* refresh di rete fallito: mantieni la sessione originale */ }
    }
    throw new ApiError(res.status, code, (json && json.message) || res.statusText || `HTTP ${res.status}`);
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
  // v2 redesign: recensioni community pubbliche (filtro opzionale per anime)
  communityReviews(params = {}) { return request('GET', `/community/reviews${qs(params)}`); },
  submitReport(body) { return request('POST', '/me/reports', body); },
  feed(limit = 10) { return request('GET', `/me/feed${qs({ limit })}`); },
  trackEvent(eventType, payload = {}, clientEventId = null) { return request('POST', '/me/events', { eventType, payload, clientEventId }); },
};
