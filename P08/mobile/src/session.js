// P08 mobile — modulo dedicado di gestione token/sessione.
// Step A1b: token in memoria. Step D1: persistenza su AsyncStorage (blob JSON con
// accessToken/refreshToken/user) — restoreSession() al cold-start, setTokens/clearTokens
// scrivono/puliscono lo storage. api.js/auth.js non cambiano la firma delle loro funzioni.
import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'anime.session.v1';

let accessToken = null;
let refreshToken = null;
let persistedUser = null;

// Listener per "sessione persa" (es. refresh token fallito): AuthProvider si allinea
// così la UI mostra subito il prompt di login invece di azioni gated che non funzionano.
const sessionLostListeners = new Set();
export function onSessionLost(fn) {
  sessionLostListeners.add(fn);
  return () => sessionLostListeners.delete(fn);
}
function emitSessionLost(reason) {
  sessionLostListeners.forEach((fn) => { try { fn(reason); } catch { /* listener rotto: ignore */ } });
}

function writeBlob() {
  try {
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify({
      accessToken, refreshToken, user: persistedUser,
    })).catch(() => { /* storage non disponibile: resta in memoria */ });
  } catch { /* niente */ }
}

export function setTokens(access, refresh) { accessToken = access; refreshToken = refresh; writeBlob(); }
export function clearTokens() {
  accessToken = null; refreshToken = null; persistedUser = null;
  try { AsyncStorage.removeItem(SESSION_KEY).catch(() => {}); } catch { /* niente */ }
  emitSessionLost('cleared');
}
export function hasSession() { return !!accessToken; }
export function getAccessToken() { return accessToken; }
export function getRefreshToken() { return refreshToken; }

// Persiste l'utente correndo (per Profile/offline) senza toccare i token.
export function persistUser(user) { persistedUser = user || null; writeBlob(); }

// Cold-start: richiamo i token (e l'utente) da AsyncStorage in memoria.
// Ritorna { authed, user } o null se non c'è sessione salvata.
export async function restoreSession() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw) || {};
    accessToken = obj.accessToken || null;
    refreshToken = obj.refreshToken || null;
    persistedUser = obj.user || null;
    return { authed: !!accessToken, user: persistedUser };
  } catch { return null; }
}