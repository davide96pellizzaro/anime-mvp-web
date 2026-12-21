# PIANO — Modifica "browse pubblico + azioni gated" (guest mode)

> Datato 2026-06-06 · Target: `P08/mobile` (Expo/React Native + web) e `P08/backend` (Node)
> Stato: **PIANO — da approvare prima di implementare**

---

## 1. Richiesta e interpretazione

Davide (m03407): *non va bene far partire il sito direttamente con registrazione/accesso*; vuole **limitare certe funzionalità** obbligarisi a registrarsi/accedere **per quelle**, ma **lasciare visualize tutto il sito e l'app anche senza registrazione**.

**Interpretazione adottata (da confermare):** modello **"browse pubblico + azioni gated"** (come IMDb/Letterboxd):
- **Ospite (senza login):** può navigare e vedere TUTTO il contenuto read-only (catalogo, stagionali, ranking, community: leggere thread/commenti, dettaglio anime).
- **Azioni personali/interattive** (aggiungere alla libreria, votare, creare discussioni, commentare, profilo/preferenze, feed personalizzato) → **richiedono login/registrazione**; quando un ospite le Prova, l'app offre il login invece di fallire silenziosamente.

> ⚠️ **Punto da confermare:** la frase è ambigua. Se invece intendi "(A) obbligo login per TUTTE le funzionalità tranne la mera visualizzazione" equivale a quanto sopra; se intendi "(B) obligor TUTTO (anche la lettura) ma nascondi solo certainSEzioni", cambia lo scope. Il piano assume (A). Dimmi se (B).

---

## 2. Stato attuale (analisi code-base)

| Area | file | situazione oggi |
|---|---|---|
| Navigation | `P08/mobile/App.js` | `authed = hasSession()`; se **non** authed → **solo** `OnboardingScreen`; se authed → Tab(Home/Esplora/Libreria/Community)+Detail+Thread. **Gate硬**: niente da vedere senza login. |
| Auth client | `P08/mobile/src/api.js` | token **in memoria** (`accessToken/refreshToken`), `hasSession()=!!accessToken`; `request()` allega `Authorization` se presente. |
| Onboarding | `P08/mobile/src/screens/OnboardingScreen.js` | unico screen che chama `register/login/putPreferences`; chiama `onAuthed()` dopo login. |
| Backend | `P08/backend/src/server.js` | route **già separate**: public (catalog, community-read) vs `bearerUser` (/me/*, library, ratings, community-write). |

**Mappa endpoint per screen (verificata):**

- **PUBLIC (già senza auth):** `seasonal`, `catalogList`, `catalogDetail`, `rankings`, `communityThreads` (GET), `threadDetail` (GET).
- **AUTH (gated):** `feed` (`/me/feed`), `trackEvent`, `libraryList/Add/Update/Delete`, `rate`, `createThread`, `postComment`, `register/login/putPreferences`, `me`, `preferences`.

**Screen → chiamate:**
- `HomeScreen`: `seasonal`+`catalogList` (pub) **+** `feed` (auth) → per ospite il `feed` 401.
- `ExploreScreen`: `catalogList` (pub) + `trackEvent` (auth, già `.catch()`).
- `CommunityScreen`: `communityThreads` (pub) + form `createThread` (auth).
- `ThreadScreen`: `threadDetail` (pub) + `postComment` (auth).
- `DetailScreen`: `catalogDetail` (pub) + `libraryAdd/rate/libraryUpdate` (auth).
- `LibraryScreen`: `libraryList/Update/Delete` (tutto auth).

---

## 3. Obiettivo

Trasformare l'app da **"login obbligatorio all'avvio"** a **"browse pubblico + azioni gated"**:
1. L'utente apre l'app e **vede subito** contenuto (no gate).
2. Le azioni personali sono **nascoste o offeredUN login** quando l'ospite le prova.
3. Login/register diventa **opzionale e accessibile** (menu/profilo o on-demand), non più gate iniziale.
4. Sessione **persistita** (risolve la divergenza §8: token oggi solo in memoria).

---

## 4. Step per difficoltà (ognuno con sottostep)

### 🟢 TIER A — Difficoltà BASSA · Fondamenta e navigazione

**Step A1 — Stato auth globale riutilizzabile**
- A1a. Creare un piccolo **AuthStore/Context** (React context o hook `useAuth`) che espone `authed`, `login()`, `logout()`, `user`.
- A1b. Spostare la gestione token in un modulo dédié (base per la persistenza del Tier D).
- A1c. `App.js` legge lo stato dall'AuthStore invece di `hasSession()` locale.
- *Fatto quando:* `useAuth()` funziona e `App.js` non usa più `hasSession()` direttamente.

**Step A2 — Rimuovere il gate Onboarding iniziale**
- A2a. In `App.js`: rimuovere il branch `!authed ? Onboarding : Tabs` → **mo sempre i Tab** (+Detail/Thread).
- A2b. `OnboardingScreen` diventa uno **screen raggiungibile** (non gate): es. route `Auth` nello stack, o sheet/modal.
- A2c. Aggiungere un **accesso** all'auth: icona/profile in header tab, o tab "Profilo" che mostra login/register se ospite.
- *Fatto quando:* aprendo l'app siatine subito i Tab senza login; da lì si può aprire login/register.

### 🟢 TIER B — Difficoltà BASSA-MEDIA · Screen read-only per ospite

**Step B1 — Home senza feed auth**
- B1a. `HomeScreen`: `seasonal`+`catalogList` pub ; **`feed` solo se authed** (altrimenti nascondi la sezione "Per te" o mostra placeholder pubblica).
- B1b. Gestire l'assenza di feed senza errori (no 401 visible).
- *Fatto quando:* ospite vede stagionali+popolari senza errori; authed vede anche feed.

### 🟢 TIER B (continua)

**Step B2 — Explore publik稳定**
- B2a. `ExploreScreen`: `catalogList` pub OK; `trackEvent` già `.catch()` → lasciarlo best-effort (o disattivarlo per guest).
- *Fatto quando:* explorebrowse稳定 per guest.

**Step B3 — Community read-only per guest**
- B3a. `CommunityScreen`: lista `communityThreads` pub OK.
- B3b. **Nascondere/gated il form "Nuova discussione"** per guest (o renderlo ma con `createThread` che oferta login — vedi Tier C).
- *Fatto quando:* guest legge thread; form creation non agiscibile senza login.

**Step B4 — Thread read + Detail read**
- B4a. `ThreadScreen`: `threadDetail` pub OK;-comments read OK.
- B4b. `DetailScreen`: `catalogDetail` pub OK; le azione (library/rate) gated (Tier C).
- *Fatto quando:* guest apre thread e dettaglio senza errori.

**Step B5 — Library: stato "login required"**
- B5a. `LibraryScreen`: per guest mostrare **stato "accedi per vedere la tua libreria"** instead di chiamare `libraryList` (che 401).
- *Fatto quando:* tab Libreria per guest mostra prompt pulito, no errore.

### 🟡 TIER C — Difficoltà MEDIA · Meccanismo di gating + Onboarding ridisegno

**Step C1 — Componente "LoginRequired" riutilizzabile**
- C1a. Creare un **modal/sheet `LoginRequired`** (o helper `requireAuth`) che appare when guest prova un'azione gated, con bottoni "Accedi / Registrati".
- C1b. Helper `withAuth(actionFn)` o `<GatedButton>` che blocca e offerss login.
- *Fatto quando:* un'azione gated da guest apre il prompt login invece di fallire.

**Step C2 — Collegare le azioni gated**
- C2a. `DetailScreen`: `libraryAdd`, `rate`, `libraryUpdate` → gated (prompt se guest).
- C2b. `CommunityScreen`: `createThread` → gated.
- C2c. `ThreadScreen`: `postComment` → gated.
- C2d. `LibraryScreen`: ogni azione → gated (o tab intera gated).
- *Fatto quando:* tutte le azioni auth-triggeriano il prompt login da guest.

**Step C3 — Onboarding ridisegnato opzionale**
- C3a. `OnboardingScreen`: rimuovere l'assenza di "gate"; render come **screen login/register** reached from menu/profile.
- C3b. Dopo login: `onAuthed()` aggiorna AuthStore → UI diventa authed (feed, library, azioni).
- C3c. `putPreferences` (onboarding preferenze) reso **opzionale/post-login** (non bloccante).
- *Fatto quando:* login/register funziona da menu, aggiorna stato, preference optional.

### 🟠 TIER D — Difficoltà MEDIO-ALTA · Persistenza sessione

**Step D1 — Persistenza token (risolve divergenza §8)**
- D1a. Installare/collegare **AsyncStorage** (`@react-native-async-storage/async-storage`) per persistere `accessToken/refreshToken`.
- D1b. `api.js`: load token all'avvio da AsyncStorage; `setTokens/clearTokens` scrivono anche lì.
- D1c. Gestere il **refresh token** (rotateRefresh) e auto-login al riavvio.
- *Fatto quando:* dopo login+restart, sessione persistsene (no re-login ogni volta).

**Step D2 — Logout pulito**
- D2a. `logout()`: chiama backend,-clears token da memoria+AsyncStorage, aggiorna AuthStore → UI torna guest.
- *Fatto quando:* logout funziona e stato torna guest.

### 🔴 TIER E — Difficoltà ALTA · Backend, casi edge, test, deploy

**Step E1 — Backend: verificare/tweak public vs auth**
- E1a. Verificare che `catalog/*` e `community/*` (read) siano **pubbibci** (già lo sono) e non richiedano bearer.
- E1b. Assicurare che gli endpoint gated restituiscano **401 chiaro** (`unauthorized`) già gestito dal client.
- E1c. (Opzionale) valutare una **feed pubblica** se Davide la vuole visibble da guest (altrimenti feed resta auth-only).
- *Fatto quando:* test backend conferma public OK e gated 401 pulito.

**Step E2 — Stringhe/UI guest-mode**
- E2a. Aggiungere stringhe: "Accedi required", prompt login, labels guest-mode in `strings.js`.
- E2b. Styling del `LoginRequired` coerente col tema esistente (`tokens.js`).
- *Fatto quando:* UI guest-mode complet e coerente.

**Step E3 — Test端到端**
- E3a. Test **guest browse**: aprire app → Tab visible, catalog/community/detail read OK, no errori.
- E3b. Test **gated actions**: da guest provare library/rate/post → prompt login.
- E3c. Test **login/register flow**: login → stato authed → feed/library/azioni funzionano.
- E3d. Test **persistenza**: restart → sessione intact.
- E3e. Test su **web** (export GitHub Pages) e **native** (Android).
- *Fatto quando:* tutti i scenari passano.

**Step E4 — Deploy + verifica**
- E4a. Re-export web (`npx expo export --platform web`) + re-push su GitHub Pages (`.nojekyll` già presente).
- E4b. Verificare URL pubblico + chamada backend cross-origin.
- *Fatto quando:* link pubblico live e funzionante.

---

## 5. Ordine di esecuzione e dipendenze

```
A1 (AuthStore) → A2 (no gate) → B1..B5 (screen guest) → C1..C3 (gating+onboarding) → D1..D2 (persistenza) → E1..E4 (backend/test/deploy)
```
- A1 e A2 sono prerequisito di tutto il resto.
- B (screen guest) viene prima di C (gating) perché il gating presuppone screen che funzionano da guest.
- D (persistenza) può fare parallel ma è meglio dopo C (così il login già funziona).
- E (test/deploy) per ultimo.

## 6. Rischi e note

- **Divergenza §8 (token in memoria):** già segnalata nel code; Tier D la risolve.
- **Feed personalizzato:** hoy auth-only. Se Davide lo vuole pub per guest, serve una feed pubblica (decisione E1c).
- **Preferenze onboarding:** oggi obbligate after login; da rendere optional (C3c).
- **Web vs native:** il bootstrap web (`App.js`) già presente; le modifiche navigation valgono su entrambe.
- **Non rompere la build Android esistente:** ogni step va verificato su native + web.

---

## 7. cosa serve da Davide prima di iniziare

1. Conferma dell'interpretazione (A vs B della §1).
2. Decisione sulla **feed pub** per guest (E1c).
3. Se vuoi che implementi subito i Tier A/B (fondamenta) o aspetto tuo approvazione completa.