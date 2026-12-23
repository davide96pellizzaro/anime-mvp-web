// P08 mobile — AuthStore globale riutilizzabile (Step A1).
// Espone authed/user/login/register/logout via React Context + hook useAuth().
// La gestione token resta nel modulo session.js (A1b); qui solo stato + azioni di alto livello.
import * as React from 'react';
import { api, setTokens, clearTokens, hasSession, restoreSession, persistUser, onSessionLost } from './api.js';

const AuthContext = React.createContext(null);

export function AuthProvider({ children }) {
  const [authed, setAuthed] = React.useState(hasSession());
  const [user, setUser] = React.useState(null);

  // Step D1: al cold-start ripristina la sessione persistita (token + utente) da AsyncStorage.
  React.useEffect(() => {
    let cancelled = false;
    restoreSession().then((s) => {
      if (cancelled) return;
      if (s && s.authed) { setAuthed(true); setUser(s.user || null); }
    });
    return () => { cancelled = true; };
  }, []);

  // Se la sessione viene persa (es. refresh token fallito in api.js), allinea subito la UI:
  // le azioni gated tornano guest con il prompt LoginRequired invece di restare "morte".
  React.useEffect(() => onSessionLost(() => { setAuthed(false); setUser(null); }), []);

  // Segna l'utente come autenticato (da usare dopo un login/register riuscito).
  function signIn(nextUser) {
    setAuthed(true);
    setUser(nextUser || null);
    persistUser(nextUser || null);
  }

  // Step D2: logout pulito — chiama il backend (revoca il refresh token), poi pulisce
  // memoria+AsyncStorage e azera lo stato → la UI torna guest.
  async function signOut() {
    try { await api.logout(); } catch { /* best-effort: pulisci comunque localmente */ }
    clearTokens();
    setAuthed(false);
    setUser(null);
  }

  // Login completo via API: alle tokens + aggiorna stato.
  async function login(credentials) {
    const res = await api.login(credentials);
    const t = res.tokens || res;
    if (t && t.accessToken) setTokens(t.accessToken, t.refreshToken);
    persistUser(res.user || null);
    setAuthed(true);
    setUser(res.user || null);
    return res;
  }

  // Registrazione completa via API.
  async function register(body) {
    const res = await api.register(body);
    const t = res.tokens || res;
    if (t && t.accessToken) setTokens(t.accessToken, t.refreshToken);
    persistUser(res.user || null);
    setAuthed(true);
    setUser(res.user || null);
    return res;
  }

  const value = { authed, user, signIn, signOut, login, register, setUser };
  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve essere usato dentro <AuthProvider>');
  return ctx;
}