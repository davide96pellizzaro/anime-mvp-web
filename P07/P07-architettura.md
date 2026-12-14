# P07 — Architettura tecnica

**v1.0** · avvio 2026-12-13 · Fase 5 blueprint · Gate **G5** (architettura pronta al codice)
**Fonti input:** `P03/P03-fonti-dati-e-licenze.md` §6.3 · `P04/P04-scope-mvp.md` §5.2 · `P06/P06-ux-ui.md` §2–§7 · `blueprint.progetto.md` §Architettura tecnica + §Algoritmo.

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

**Obiettivo del punto:** architettura documentata e pronta al codice (stack, schema DB, API, algoritmo v1), conforme allo scope MVP v1.0 bloccato in P04 e ai vincoli dati di P03.

**Vincoli rigidi ereditati da P03 (dati):**
1. Sync layer (DECISIONE 2026-12-14): **dataset proprio come backbone** (seed locale P08 + completamento IA con guardrail verifica/deduplica) + **arricchimento esterno opportunistico**: MAL REST (`https://api.myanimelist.net/v2`, ≤1–2 req/s, Client ID gratuito) + Jikan (dev/test personale); AniList GraphQL (`https://graphql.anilist.co`) solo dopo autorizzazione email contact@anilist.co (Regola 5 ToU). ~~Kitsu~~ SCARTATO (ToS §1.3/§4; P03 §5.4); nel codice P08 lo step kitsu resta con `KITSU_ENABLED=false` (default) e la catena anilist→mal→kitsu→seed già ricade su seed (backbone).
2. Rate limit: AniList 90/minNormally ma **degradato a 30/min** (raise non accettati) → token bucket client/server-side; MAL **≤1–2 req/s** → throttle + richieste batch (fields + limit alti); Kitsu throttle conservativo (non pubblicato).
3. Cache: **TTL 24–48h** su metadati + URL cover; **NO mirroring permanente/hoarding** del catalogo; rimozione entro 24h su takedown MAL.
4. OAuth2: AniList (Authorization Code / Implicit / Auth Pin) per login utente + sync liste; MAL (Authorization Code Grant + **PKCE**) per update liste utente.
5. Immagini: **hotlink dai CDN provider** (AniList `coverImage.large/medium`; MAL `main_picture`) — nessun hosting proprio; thin cache layer solo per performance.
6. Cross-reference `idMal` (AniList) per lookup MAL; workaround batch con alias multipli.
7. Storage: DB proprio per dati utente (utenti, watchlist, progressi, voti, post/commenti, segnalazioni) + cache metadata-only catalogo; object storage opzionale (R2/B2, costi ~€0).
8. Compliance: clausola 5 AniList da chiarire con contact@anilist.co **prima del lancio** SE si usa AniList come arricchimento (se negativa → AniList esce dall'arricchimento; catalogo backbone dataset proprio invariato); no storage dati personali MAL; privacy GDPR.

**Vincoli ereditati da P04 (scope v1.0 BLOCCATO):**
- Must: F1 registrazione/profilo · F2 sync catalogo · F3 ricerca+filtri · F4 schede dettaglio · F5 watchlist · F6 tracking episodi · F7 valutazioni/review · F8 raccomandazioni v1 (limitate) · F11 community base · A2 moderazione minima · T3 analytics baseline.
- Should (decidono a freeze P08): F9 classifiche · F10 link streaming esterni · A1 anti-spoiler base · A3 lingua IT first.
- Could: A4 import liste esterne · A5 notifiche minime.
- **Confini permanenti W12/W13:** nessun player/player in-app (solo link esterno etichettato), nessuna monetizzazione dati B2B.
- Release 1 **FREE**: nessuna funzione premium nell'architettura MVP (slot futuri solo come token).
- Raccomandazioni v1 (spec ridotta): preferenze iniziali + valutazioni/progresso + similarità generi + anime simili (campo `recommendations` AniList); **NO utenti simili** (→ P12.2).
- Moderazione minima (A2): coda segnalazioni, hide/remove, ban. Analytics T3: click raccomandazioni, interazioni community, spoiler mark → metriche beta.

**Vincoli ereditati da P06 (design):**
- Token "Tokyo Night" (P06 §5.3) come design-tokens JSON/CSS variables; stringhe UI externalizzate IT (i18n-ready, A3).
- Screen S1–S9 (S5 = hub; deep link `animeId` → S5); componenti spec §5.6; rating numerico 1–10 separato dallo score sorgente; macchina stati Libreria Da vedere → In corso → Visti; thread community 1 thread per anime, commenti annidati 1 livello, spoiler flag + reveal behind click.
- Schema eventi T3 dal prototipo: `add_to_library`, `episode_track` (+undo), `rating_save`, `spoiler_reveal`, `spoiler_mark`, `report_submit`, `filter_apply`, `search_query`, eventi onboarding.
- Accessibilità WCAG 2.1 AA; cover hotlink → placeholder brand + lazy loading.
- Condizione aperta C-G4-1 (mini test utenti reali) fuori da P07 scope.

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [ ] P07.1 — Requisiti funzionali/non-funzionali (scala, performance, costi, privacy).
- [ ] P07.2 — Decisione stack: React Native + Expo (dal blueprint), backend, database, hosting — opzioni e scelta motivata.
- [ ] P07.3 — Modello dati/schema DB: utenti, catalogo, progressi, voti, post/commenti.
- [ ] P07.4 — Design API: endpoint, autenticazione, sincronia community.
- [ ] P07.5 — Algoritmo di raccomandazione v1: preferenze iniziali, valutazioni/progresso, anime simili, utenti simili (dal blueprint §algoritmo) — specifica implementabile in P08.
- [ ] P07.6 — Moduli community + moderazione + anti-spoiler (base per MVP, avanzato per P12).
- [ ] P07.7 — Pannello amministratore: gestione catalogo, segnalazioni, statistiche.
- [ ] P07.8 — Infrastruttura, servizi esterni, costi, scalabilità.

---

## 2. P07.1 — Requisiti funzionali/non-funzionali

### 2.1 Requisiti funzionali (dal scope v1.0 bloccato — P04 §5.1)

| ID | Funzionalità | Requisito architetturale derivato |
|---|---|---|
| F1 | Registrazione e profilo | Servizio auth (registrazione email/password, login, refresh token, logout); tab `users` + `preferences`; profilo con voti/review propri |
| F2 | Catalogo (sync AniList+MAL fallback) | Sync worker backbone-first: dataset proprio (seed+IA) con arricchimento esterno (MAL REST ≤1–2 req/s, Jikan dev; Kitsu scartato 2026-12-14; AniList post-autorizzazione), cache metadata-only con TTL 24–48h, rate limiter token bucket |
| F3 | Ricerca + filtri avanzati | Endpoint ricerca su catalogo in cache (testo, genere, stagione/anno, format, status, score minimo); filtri live (P06 §4.3) → query parametriche, paginate |
| F4 | Schede dettaglio (S5 hub) | Endpoint dettaglio con metadati, trama, relazioni (`anime_relations`), cover hotlink, link esterni "Dove vederlo" (F10) |
| F5 | Watchlist | Tab `watchlist_items` con macchina stati Da vedere → In corso → Visti (P06 §2.4); badge "In corso" sul tab Libreria |
| F6 | Tracking episodi | Incremento/undo idempotente (`+1 episodio`, toast+undo P06 §5.6); progresso = ep viste/totale o ep usciti in airing |
| F7 | Valutazioni e review | Voto numerico 1–10 + testo review; separazione sempre netta dal score sorgente (`averageScore`) — D2 P06 |
| F8 | Raccomandazioni v1 (limitate) | Servizio raccomandazioni (§6 di questo file) con spiegazione "Perché…" (chip trasparenza P06 S2) |
| F9 | Classifiche community (Should) | Endpoint aggregazione: rating propri + popularity sorgente, ordinate per titolo/anime |
| F10 | Discussioni streaming link esterni (Should) | Tab curata `streaming_links` (gestita da admin, §8); label obbligatoria "Link esterno — apre il servizio del partner" (confine W12) |
| F11 | Community base | Thread per anime, commenti annidati 1 livello, flag spoiler, segnala con motivo → coda A2 |
| A1 | Anti-spoiler base (Should) | Colonna `spoiler_flag` su commenti; contenuto hidden behind click (pattern P06 §5.6); evento `spoiler_mark`/`spoiler_reveal` |
| A2 | Moderazione minima (Must) | Coda segnalazioni con azioni hide/remove/ban, dialog conferma, audit log, autore informato (P06 S9) |
| A3 | Lingua italiana first (Should) | Stringhe UI externalizzate (i18n-ready), locale IT default, copy IT |
| T3 | Analytics baseline (trasversale) | Pipeline eventi pseudonomizzata con lo schema del prototipo P06 §6.1 (add_to_library, episode_track+undo, rating_save, spoiler_reveal, spoiler_mark, report_submit, filter_apply, search_query, onboarding) → metriche beta P02 §4.3 |
| A4/A5 | Could (import liste, notifiche minime) | Slot architetturali previsti non bloccanti: interfaccia import (fuori MVP), astrazione canale notifiche (push provider deciso a P08) |

### 2.2 Requisiti non-funzionali

| Categoria | Target | Nota |
|---|---|---|
| **Scala** | Beta: 1K–5K utenti registrati; designed per 10× senza redesign. Catalogo ~20–30K titoli in cache (2–5KB/titolo → ≤150MB metadata) | Le letture utente sono servite dalla nostra cache; le chiamate upstream restano budget-rate-limit (AniList 30/min degradato) |
| **Performance** | API p95 ≤300ms per letture da cache; cold start app ≤2.5s su device medio (Expo); immagini lazy + placeholder brand | Sync worker in batch (richieste poche e larghe: fields/limit alti) per rispettare MAL ≤1–2 req/s e AniList 30/min |
| **Costi** | Infra MVP ≤ **€40/mese** (P05 §5.4: base ~€10–40); fonti dati €0; nessun hosting immagini (hotlink) | Path di crescita documentato in §9 |
| **Disponibilità** | 99% mensile target MVP; degrado graduale: se upstream rate-limited → cache serve le letture + refresh in background | Catena fallback P03 §6.3; takedown MAL propagato entro 24h |
| **Sicurezza** | TLS ovunque; password hashati (argon2id o bcrypt); JWT access breve + refresh token; rate limit per user/IP; validazione input; segreti solo via env | — |
| **Privacy/GDPR** | Dati personali minimi (email, username, contenuti); **no storage dati personali MAL**; analytics pseudonomizzata; delete account + export dati su richiesta; privacy policy in P10.2 | Vincolo P03 §5.2 |
| **Accessibilità** | WCAG 2.1 AA: contrasto ≥4.5:1, target ≥44pt, screen-reader IT, dynamic type 200% | P06 §5.9 |
| **Osservabilità** | Log strutturati, health endpoint, error tracking (Sentry free tier o equivalente), metriche T3 | — |
| **Compliance dati** | Clausola 5 AniList da chiarire pre-lancio SE si usa AniList come arricchimento (email contact@anilist.co); se negativa → AniList esce dall'arricchimento, catalogo backbone invariato; Kitsu scartato definitivamente (2026-12-14: ToS verificati, non conformi) | P03 §6.5 action items |

> Verifica done-criteria P07.1: requisiti funzionali mappati a requisiti architetturali + NFR con target verificabili. ✅

---

## 3. P07.2 — Decisione stack

### 3.1 Opzioni considerate

**App mobile:**
- **A. React Native + Expo (managed workflow) + TypeScript** ← scelta
- B. React Native "bare" (config nativa manuale): più controllo ma più attrito su build/store (P10) e aggiornamenti.
- C. Flutter/Kotlin multiplatform: esclusi — il blueprint vincola React Native + Expo (§Architettura), e P06 §5.10 già handoff "P07 adotta i token stack (React Native + Expo)".

**Backend:**
- A. **Node.js 22 LTS + TypeScript + Fastify** ← scelta
- B. BaaS (Supabase/Firebase): auth+DB rapidi ma il sync layer con cache TTL, rate limiter e catena fallback (vincoli P03) è logic custom che il BaaS non copre; lock-in e costi crescenti al scale.
- C. Python (FastAPI/Django): valida tecnicamente, ma TypeScript unico su frontend+backend riduce contesto e shared types (contratti API condivisi).

**Database:**
- A. **PostgreSQL 16 (relazionale + JSONB)** ← scelta
- B. Mongo/Firestore: document-store poco adatto a relazioni (utenti↔watchlist↔voti↔thread) e query filtrate del catalogo.
- Redis 7 come cache hot + token bucket rate limit + sessioni (complementare, non sostitutivo).

**Hosting:**
- A. **VPS singolo (Hetzner/Contabo ~€4–10/mese) con Docker Compose** (backend + Postgres + Redis) ← scelta per MVP
- B. PaaS managed (Render/Railway/Fly + Neon): più comfort ops ma costi per servizio (≈€15–30/mese) dentro budget €40; migrazione documentata come path di crescita (§9).

**Pannello admin:** web React + Vite (ristretto, role admin) — coincide con S9 wireframe P06 (vista web).

### 3.2 Stack scelto e motivazione

| Layer | Scelta | Motivazione |
|---|---|---|
| App | React Native + Expo (SDK attuale) + TypeScript; React Navigation; TanStack Query per cache server-side; zustand per stato UI | Vincolo blueprint; Expo = build EAS + OTA updates → meno attrito verso P10; TS shared types con backend |
| Stile/UI | Token P06 §5 come `design-tokens.json` → tema RN; componenti §5.6 custom (niente UI kit esterno); font Space Grotesk/Inter via `@expo-google-fonts` | Handoff P06 §5.10; control pieno su spoiler-block, card anime, badge stato |
| Backend | Node.js 22 + TypeScript + Fastify; sync worker con BullMQ (Redis) per job di refresh catalogo | Controllo totale su sync/fallback/rate-limit/cache TTL (P03 §6.3); code splitting tra API user-facing e worker |
| DB | PostgreSQL 16: tabelle relationali per dati utente; `anime_cache` con JSONB metadata + `fetched_at` per TTL | Relazioni naturali; JSONB per metadati AniList/Mali eterogenei; 1 engine solo = minor costo/ops |
| Cache/queue | Redis 7: cache hot (TTL 24–48h allineato a P03), token bucket rate limiter per upstream, job queue sync | Vincoli P03: rate limit AniList 30/min degradato, MAL ≤1–2 req/s |
| Auth | JWT access (15 min) + refresh rotation (30 giorni); password hash argon2id; OAuth2 AniList/MAL per login+sync liste utente (opt-in) | P03 §6.3 punto 4; sicurezza §2.2 |
| Admin | Web React+Vite, stesso dominio backend, route protette role=admin | S9 P06; niente app admin separata |
| Analytics | Tabella `analytics_events` (Postgres, pseudonomizzata) + query aggregazione interne; no SDK third-party in MVP | T3 baseline P04; privacy minimization §2.2; event schema già definito da prototipo P06 §6.1 |
| CI/CD | GitHub Actions: lint+typecheck+test minimi, build EAS su tag (P08.1) | "CI minimale" da P08.1 |

**Reversibility note:** la scelta VPS→managed è reversibile (container Docker); la scelta Postgres è stabile (dati utente propri); Expo resta managed ma build EAS permite migrazione a bare se futuro bisogno (non previsto).

> Verifica done-criteria P07.2: opzioni considerate + scelta motivata per ogni layer, coerente con blueprint e vincoli P03/P06. ✅

---

## 4. P07.3 — Modello dati / schema DB

Convenzioni: PostgreSQL; chiavi interne `uuid` (dati utente), `anilist_id` integer come chiave naturale del catalogo (cross-ref `mal_id`); timestamps `timestamptz` UTC; enum come CHECK constraint o tipo enum PG.

### 4.1 Diagramma entità (relazioni principali)

```
users ──< watchlist_items >── anime_cache ──< anime_relations >── anime_cache
users ──< ratings       >── anime_cache          │
users ──< comments      >── threads >────────────┘   (1 thread per anime)
users ──< reports >── comments/users              anime_cache ──< streaming_links
users ──< analytics_events (pseudonomi)          anime_cache: JSONB metadata + fetched_at (TTL)
users ──1 user_preferences (chips generi ≤5, favoriti)
```

### 4.2 Tab

| Tabella | Colonne principali | Note |
|---|---|---|
| `users` | id uuid PK · email unique · username unique · password_hash (argon2id) · role ('user'\|'admin') · locale default 'it' · banned bool + banned_at · created_at | F1; dati personali minimi (§2.2) |
| `refresh_tokens` | id · user_id FK · token_hash · expires_at · revoked_at | JWT refresh con rotation |
| `user_preferences` | user_id PK/FK · genre_chips text[] (CHECK cardinality ≤5) · favorite_anilist_ids bigint[] · updated_at | Input onboarding F1/F8 (max 5 chip, P06 §5.6) |
| `anime_cache` | anilist_id PK · mal_id bigint (idx, cross-ref) · title_romaji · title_native · description · format · status · episodes int · season · year · genres text[] · average_score numeric(3,1) · popularity int · start_air_date · cover_url_large/medium · banner_url · source ('anilist'\|'mal'\|'kitsu') · metadata jsonb (campi extra grezzi) · fetched_at · last_access_at | **Metadata-only, TTL 24–48h**: riga scaduta → refresh dal sync worker all'accesso; NO mirroring permanente (P03): purge di righe stale non accessed >7gg |
| `anime_relations` | anilist_id FK · related_anilist_id FK · relation_type ('sequel','prequel','spin_off','side_story','character','summary') · note | Sezione "Relazioni" di S5 |
| `streaming_links` | id · anilist_id FK · provider_name · url · active bool · curated_by (admin) · created_at | F10 Should; label obbligatoria "Link esterno — apre il servizio del partner" applicata in UI (W12); niente player in-app |
| `watchlist_items` | id uuid · user_id FK · anilist_id FK · status enum('planned','watching','done') · episodes_watched int ≥0 · added_at · updated_at · UNIQUE(user_id, anilist_id) | Macchina stati P06 §2.4: Da vedere→In corso→Visti; progresso = episodes_watched/totale o ep uscite in airing |
| `ratings` | id uuid · user_id FK · anilist_id FK · score smallint CHECK 1..10 · review_text text null · created_at · updated_at · UNIQUE(user_id, anilist_id) | F7; voto proprio separato da `anime_cache.average_score` (D2 P06) |
| `threads` | id uuid · anilist_id FK UNIQUE (1 thread per anime, P06 §2.4) · hidden bool · last_activity_at · created_at | F11 |
| `comments` | id uuid · thread_id FK · user_id FK · body text · spoiler_flag bool · parent_id uuid null (annidamento 1 livello) · hidden bool (moderazione) · created_at · updated_at | A1: spoiler_flag → UI hidden behind click; `hidden` = azione moderazione |
| `reports` | id uuid · content_type ('comment'\|'user') · content_id · reporter_id FK · reason text · status ('pending','resolved','actioned') · resolution_note · resolved_by FK users(admin) · resolved_at · created_at | Coda A2 (P06 S9): filtro per stato, card con autore/motivo/tempo |
| `moderation_actions` | id uuid · actor_id FK(admin) · target_type · target_id · action ('hide','remove','ban') · reason · created_at | Audit log azioni distruttive (dialog conferma UI) |
| `analytics_events` | id bigserial · user_id uuid null (pseudonomo) · event_name text · payload jsonb · created_at | T3: schema da prototipo P06 §6.1 (`add_to_library`, `episode_track`+undo, `rating_save`, `spoiler_reveal`, `spoiler_mark`, `report_submit`, `filter_apply`, `search_query`, onboarding); idx (event_name, created_at); retention raw 90gg poi aggregati |
| `sync_log` | id · source · started_at · finished_at · status ('ok','partial','error') · items_synced · error_text | Ops/statistiche admin (§8): salute sync e budget rate-limit |

### 4.3 Regole di integrità e propagazione

- **Takedown 24h MAL / clausola AniList:** rimozione riga `anime_cache` + cascade su `watchlist_items`/`ratings`/`streaming_links`/`anime_relations` referenzianti (o marcatura `removed` per conservare storico voti anonimi — decision D-see §10). Propagazione entro 24h (vincolo P03).
- **Indici caldi:** `anime_cache(status, season, year)` per filtri Esplora; GIN su `genres`; `watchlist_items(user_id, status)` per badge Libreria; `comments(thread_id, created_at)`; `analytics_events(event_name, created_at)`.
- **Migrazioni:** SQL versionate (tool a scelta P08: Drizzle/Knex) — schema qui = contratto, implementazione in P08.2/P08.3.

> Verifica done-criteria P07.3: tabelle per utenti, catalogo, progressi, voti, post/commenti (+segnalazioni, moderazione, analytics) con chiavi, indici e regole TTL/takedown. ✅

---

## 5. P07.4 — Design API

**Convenzioni:** REST/JSON su TLS, base path `/api/v1`; auth JWT Bearer (access 15 min + refresh rotation); paginazione cursor (`?cursor=&limit=`, default 20, max 50); errori strutturati `{error, message, details?}`; rate limit per user/IP con header `X-RateLimit-*`; niente versioning di UI (stringhe client-side i18n). Deep link `animeId` → S5 (P06 §2.6) mappato su `GET /catalog/anime/{anilistId}`.

### 5.1 Auth e profilo

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| POST | `/auth/register` | no | email+username+password → user + tokens | F1 |
| POST | `/auth/login` | no | → access+refresh JWT | F1 |
| POST | `/auth/refresh` | refresh | rotation refresh token | F1 |
| POST | `/auth/logout` |Bearer | revoca refresh corrente | F1 |
| GET | `/auth/me` | Bearer | profilo + conteggi (libreria, voti) | F1 |
| PATCH | `/auth/me` | Bearer | username, locale (A3) | F1/A3 |
| DELETE | `/auth/me` | Bearer | delete account + dati (GDPR §2.2) | F1 |
| GET/PUT | `/me/preferences` | Bearer | chips generi (≤5), favoriti — onboarding F8 | F1/F8 |

### 5.2 Catalogo e scoperta

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| GET | `/catalog/anime` | no | ricerca+filtri: `q, genres, season, year, format, status, minScore, sort(popularity\|score\|title\|newest), cursor` | F3 |
| GET | `/catalog/anime/{anilistId}` | Bearer opzionale | dettaglio S5: metadati, trama, relazioni, streaming_links, score sorgente; se autenticato unisce stato utente (watchlist, voto proprio) | F4/F10 |
| GET | `/catalog/seasonal?season=&year=` | no | highlights stagionali (Home) | F2 |
| GET | `/catalog/rankings` | no | classifiche aggregate (rating propri + popularity sorgente) | F9 Should |

### 5.3 Libreria e tracking

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| GET | `/me/library?status=planned\|watching\|done` | Bearer | liste con progresso | F5 |
| POST | `/me/library` | Bearer | `{anilistId, status}` aggiunge | F5 |
| PATCH | `/me/library/{itemId}` | Bearer | transizione stato (macchina P06 §2.4) | F5 |
| POST | `/me/library/{itemId}/episodes/increment` | Bearer | `+1 episodio` con `clientEventId` idempotente | F6 |
| DELETE | `/me/library/{itemId}/episodes/latest` | Bearer | undo dell'ultimo incremento (toast+undo P06) | F6 |

### 5.4 Valutazioni e community

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| PUT | `/me/ratings/{anilistId}` | Bearer | `{score 1–10, review?}` upsert | F7 |
| DELETE | `/me/ratings/{anilistId}` | Bearer | rimuove voto/review | F7 |
| GET | `/catalog/anime/{id}/thread` | no | thread (1 per anime) + commenti (annidati 1 livello, `spoiler_flag` server-side markato) | F11/A1 |
| POST | `/catalog/anime/{id}/comments` | Bearer | `{body, spoilerFlag, parentCommentId?}` | F11/A1 |
| DELETE | `/me/comments/{id}` | Bearer | cancellazione del proprio commento | F11 |
| POST | `/reports` | Bearer | `{contentType, contentId, reason}` → coda A2 | A2 |

### 5.5 Raccomandazioni e analytics

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| GET | `/me/recommendations?limit=` | Bearer | feed "Per te" con `reasonCode` (trasparenza "Perché…" P06 S2) | F8 |
| POST | `/events` | Bearer opzionale | batch eventi T3 `{eventName, payload, clientTs}`; pseudonomi | T3 |

### 5.6 Admin (role=admin) e sync interno

| Metodo | Path | Auth | Descrizione | Feature |
|---|---|---|---|---|
| GET | `/admin/reports?status=pending` | admin | coda segnalazioni (S9) | A2 |
| POST | `/admin/reports/{id}/resolve` | admin | `{action: hide\|remove\|ban, note}` + audit | A2 |
| GET | `/admin/stats` | admin | utenti, eventi, salute sync/log | §8/T3 |
| CRUD | `/admin/streaming-links` | admin | curatela link esterni F10 | F10/W12 |
| POST | `/internal/sync/refresh` | service token | job refresh catalogo (worker only, non pubblico) | F2 |

### 5.7 Autenticazione upstream (OAuth2, opt-in utente)

- `GET /auth/providers/anilist/start` → redirect AniList Authorization Code (o Auth Pin); `GET /auth/providers/anilist/callback` → linkage account + sync liste (P03 §6.3 pt.4).
- MAL: Authorization Code Grant + **PKCE** (client_id 32 byte, secret 64 byte) analogo, per update liste utente.
- Kitsu: scartato (decisione 2026-12-14); Bearer OAuth mai richiesto.

### 5.8 Sincronia community

MVP: REST con cursor + pull-to-refresh (P06 §2.6); optimistic UI + undo locale; `last_activity_at` per thread come Etag-like revalidation. **WebSocket/real-time differito** (non in scope v1.0; evolve in P12.1 feed social).

> Verifica done-criteria P07.4: endpoint per auth/catalogo/libreria/voti/community/raccomandazioni/admin con auth, OAuth upstream e sincronia community definiti. ✅

---

## 6. P07.5 — Algoritmo di raccomandazione v1

**Base blueprint §Algoritmo + P04 carry-forward:** preferenze iniziali · valutazioni/progresso · generi/caratteristiche · anime simili (campo `recommendations` AniList) · ~~utenti simili~~ **fuori v1 → P12.2**. Obiettivo: feed "Per te" di Home (S2) con chip trasparenza "Perché…" (P06 §6.1 S2), implementabile in P08.5.

### 6.1 Input per utente

| Input | Fonte | Tabella/campo |
|---|---|---|
| Preferenze iniziali (chips generi ≤5, favoriti) | onboarding S1 | `user_preferences` |
| Valutazioni proprie 1–10 + review | F7 | `ratings` |
| Progresso di visione / stato | F5/F6 | `watchlist_items` |
| Generi/caratteristiche titolo | catalogo cache | `anime_cache.genres/format/status/season/year/popularity` |
| Anime simili (provider) | AniList `recommendations` | `anime_cache.metadata` (ricchiati dal sync worker) |

### 6.2 Candidate generation (2 sorgenti)

- **Sorgente A — "Anime simili" via provider:** per i top title dell'utente (voti ≥7 o `done` con voto ≥7, max 10 titoli) fetch `recommendations { edges { node { id } } }` da AniList in query batch con alias (budget 30/min: ≤10 titoli per ciclo refresh). Union dei risultati, escluso ciò già in libreria/votato.
- **Sorgente B — content-based sui generi:** candidati = titoli in `anime_cache` con ≥1 genere in comune con chip preferenziali o favoriti; ordinamento preliminare per `popularity`.

### 6.3 Funzione di scoring (deterministica, pesi in config)

```
score(u, a) = 0.40 · genreOverlap(chips(u), genres(a))          # [0..1] Jaccard
            + 0.30 · similarityToRated(u, a)                     # Jaccard generi di a vs generi dei title amati; +bonus se a ∈ recs(AniList) dell'utente
            + 0.15 · seasonalBoost(a)                            # in airing + recently popular stagionale
            + 0.15 · logPopularity(a)                             # prior di scoperta
            − penalty(a)
```

- `penalty`: title già in libreria o già votato → escluso dal feed (raccomandazione = scoperta); `dismissed` (azione hide futura) → escluso; review propria <4 → escluso.
- Pesi e soglie tuneabili via config (P08.5), nessuna ML: v1 = scoring + recs provider, come da P04 "spec ridotta".

### 6.4 Spiegabilità (chip "Perché…")

`reasonCode` associato a ogni item, primo matching vince: `preference_genre` (genere chip) → `similar_to_rated` (simile ai titoli amati) → `anilist_recommended` (raccomandazione provider) → `seasonal_hot` (stagionale). UI S2 mostra chip di trasparenza (P06).

### 6.5 Cold start e fallback

- Nuovo utente senza valutazioni: solo preferenze + stagionali + popolarità (Sorgente B + boost).
- Catalogo scarso per un genere: fallback a `seasonal_hot`/`logPopularity` (mai feed vuoto se cache >0).
- AniList rate-limitato: refresh recs in coda (BullMQ), feed servito dall'ultima compute cached.

### 6.6 Compute, cache e metriche

- Compute on-demand per utente con cache `user_feed_cache(user_id, payload jsonb, computed_at, reason_codes)` TTL 6h; precompute nightly opzionale per utenti attivi.
- Refresh `recommendations` provider: 1 volta per ciclo utente (budget rate-limit rispettato).
- **Metriche v1 (T3 → beta P02 §4.3):** CTR su card raccomandate, `add_to_library` da raccomandazione, copertura feed non-vuoto %. Aggancio eventi già nello schema P06 §6.1 (`filter_apply`, `search_query` come segnali indiretti).

### 6.7 Limiti v1 espliciti (confini da non oltrepassare in P08)

- NO utenti simili / no collaborative filtering puro → P12.2 (blueprint "filtri successivi").
- NO personalizzazioni premium (release 1 free, P04 §5.1).
- Pesi hardcoded-iniziali da validare con metriche beta; mutazioni dello scoring = change control scope (P04 §5.3).

> Verifica done-criteria P07.5: specifica implementabile (input, sorgenti candidati, scoring con pesi, spiegabilità, cold start, cache, metriche, limiti) conforme a blueprint §algoritmo e P04 carry-forward. ✅

---

## 7. P07.6 — Community, moderazione e anti-spoiler

### 7.1 Modulo community (F11 — base MVP)

- **Thread per anime** (`threads`, UNIQUE su anilist_id — P06 §2.4): ogni titolo ha un thread; ordinamento commenti `created_at` asc con cursor; `last_activity_at` per revalidazione (§5.8).
- **Commenti annidati 1 livello** (`comments.parent_id`): risposta diretta al post padre; niente tree profondo (semplicità MVP).
- **Composer**: toggle "Segna come spoiler" (A1) + limit caratteri + rate limit publish (anti-spam base: 1 commento/30s per utente, max 2000 char).
- **"⚑ Segnala" con motivo** → tabella `reports` (coda A2). Autore informato dopo azione moderativa (email per remove/ban; notify in-app per hide).

### 7.2 Anti-spoiler base (A1 — Should)

- Flag `spoiler_flag` server-side; il contenuto NON mai reso visibly-default: client applica il componente **Spoiler block** (P06 §5.6): container trattenuto/tintato + label "Contiene spoiler" + bottone "Mostra spoiler"; dopo reveal resta "Nascondi di nuovo".
- Regola H2 (P02): mai visibile per accidentale → reveal solo esplicito; evento `spoiler_mark` alla pubblicazione, `spoiler_reveal` al click (T3).
- Feed community: i post marcati come spoiler restano coperti in lista (nessuna anteprima).

### 7.3 Moderazione minima (A2 — Must)

- **Coda segnalazioni** (`reports.status pending→resolved/actioned`) con filtro stato (S9 P06).
- **Azioni**: hide (nascondi contenuto), remove (rimuovi), ban (utente) — azioni distruttive con **dialog conferma** (P06 §5.6) + audit `moderation_actions`.
- **Ban** ⇒ `users.banned` + revoca token; remove/hide ⇒ flag sul content.
- Nessun ML/moderazione automatica in MVP: coda guidata da segnalazioni utente + azioni admin (estensione avanzata → P12.3).

### 7.4 Path di evoluzione (documentato, fuori MVP)

P12.3: moderazione anti-spoiler avanzata (keyword/detect automatici, discussioni per episodio/stagione), moderation tooling avanzato, reporter automation. Schema già predisposto (`reports.content_type`, `moderation_actions.action` estensibili).

> Verifica done-criteria P07.6: modules community base + moderazione minima + anti-spoiler base specificati con pattern UI P06 e eventi T3; avanzato mappato a P12. ✅

---

## 8. P07.7 — Pannello amministratore

### 8.1 Forma e accesso

- Web app **React + Vite** (stesso repo backend monorepo), route protette `role=admin`; coincide con la vista web S9 del wireframe P06 (§4.9).
- Nessuna app admin separata; UI ristretta (poche pagine: coda, catalogo, stats).

### 8.2 Funzioni MVP

| Area | Funzione | Source |
|---|---|---|
| **Segnalazioni** | Coda con filtro stato; card report (autore, titolo, motivo, tempo); azioni Nascondi/Rimuovi/Ban con dialog conferma; autore informato | `reports` + `moderation_actions` (A2/S9) |
| **Gestione catalogo** | Consultazione voci `anime_cache`; stato sync (`sync_log`: esito ok/partial/error, items, ultimo errore); refresh forzato per id; curatela `streaming_links` (F10: URL + label obbligatoria W12) | sync worker + tab administrative |
| **Statistiche** | Utenti registrati/attivi (proxy eventi); conteggi T3 (report, track, ratings, spoiler reveal/mark); top search query (`search_query`); CTR raccomandazioni (§6.6) | `analytics_events` + aggregazioni |

### 8.3 Confine

- Release 1 free ⇒ **nessuna gestione premium/abbonamenti** nell'admin MVP (slot futuro: P05/P11).
- Catalogo non editing massivo: i metadati derivano dai provider (cache); l'admin curata solo link esterni e può forzare refresh, non alterare i dati sorgente (coerenza licenze P03).

> Verifica done-criteria P07.7: pannello admin con gestione catalogo, segnalazioni e statistiche specificato (web, role-restricted, aligned S9). ✅

---

## 9. P07.8 — Infrastruttura, servizi esterni, costi, scalabilità

### 9.1 Topologia MVP

```
[App Expo RN] ──HTTPS/JWT──► [Backend Fastify API] ──► [PostgreSQL 16]
        │                         │  ├── worker BullMQ (sync catalogo)
        │                         │  └── Redis 7 (cache TTL + rate bucket + code)
        │                         └──► [Admin web React/Vite] (stesso host, route /admin)
        ▼
[CDN provider per immagini: hotlink AniList/MAL — nessun hosting proprio]
[Upstream: AniList GraphQL (prima) → MAL REST (fallback) → seed locale (Kitsu scartato 2026-12-14)]
```

Tutto su **1 VPS (Docker Compose)**: backend + worker + Postgres + Redis + admin static. SSL via Let's Encrypt. Domain ~€10/anno.

### 9.2 Servizi esterni

| Servizio | Ruolo | Costo | Note |
|---|---|---|---|
| AniList GraphQL | Arricchimento catalogo (post-autorizzazione) + OAuth utente | €0 | 30/min degradato (raise non accettati); clausola 5 da chiarire pre-lancio se usato |
| MAL API v2 | Fallback + OAuth PKCE sync liste | €0 | ≤1–2 req/s; written authorization solo prima di revenue (P05/P11) |
| Kitsu | ~~Fallback condizionale~~ **SCARTATO (2026-12-14)** | €0 | ToS §1.3/§4 vietano estrazione; KITSU_ENABLED=false |
| CDN provider (AniList/MAL) | Immagini via hotlink | €0 | Nessun download/hosts proprio (P03 §4.2) |
| Email transazionale | Notify autore su remove/ban | Free tier (Resend/Breumont) | ~0 per MVP |
| Error tracking | Sentry free tier o equivalente | €0 | — |
| Push notifiche (A5 Could) | Deferred | — | Provider decided a P08 |

### 9.3 Stima costi MVP

| Voce | Mensile |
|---|---|
| VPS (Hetzner CPX11/Contabo analogo) | €4–10 |
| Domain + SSL | ~€1 |
| Data APIs + immagini | €0 (P03 §6.2: ~€0–5) |
| Email/error tracking free tier | €0 |
| **Totale** | **≈ €5–12/mese** — dentro budget P05 (~€10–40 base) |

Sensitivity: 10× utenti → stesso VPS regge (cache+indici); oltre soglia (§9.5) si scala.

### 9.4 Backup e recovery

- `pg_dump` nightly cifrato → object storage off-VPS (Backblaze B2/R2 free ≤10GB, €0); retention 30 giorni; restore testato in P08 (CI minimale).
- Cache `anime_cache` non è Critica da backup (ricostruibile dal sync) ma included per semplicità.

### 9.5 Scalabilità (path documentato, triggered)

| Trigger | Action |
|---|---|
| >10K utenti o p95 API >300ms | Backend stateless → istanza aggiuntiva dietro LB; worker separato |
| DB bottleneck | Postgres managed (Neon/RDS) + read replica per letture catalogo |
| Cache contention | Redis istanza dedicata; cache policy già TTL-based (P03) |
| Revenue attivi (P11) | Written authorization MAL §3(a)(xiv) prima di premium/ads monetizzati |

### 9.6 Ops e compliance runtime

- Health endpoint `/healthz` + log strutturati + `sync_log` monitorato (alert su error rate).
- Job takedown: rimozione/marcatura cache entro **24h** (vincolo P03/MAL).
- Privacy: dati personali minimi, no storage dati MAL, retention analytics 90gg raw, delete/export su richiesta (§2.2).
- Uptime target 99% mensile MVP (§2.2).

> Verifica done-criteria P07.8: infrastruttura, servizi esterni, costi stimati dentro budget, backup e path di scalabilità con trigger definiti. ✅

---

## 10. Decisioni ed esiti take-away

### 10.1 Decisioni di questo punto

- **D1 — Stack:** Expo (managed) + React Native + TypeScript per app; Node 22 + TypeScript + Fastify per backend; PostgreSQL 16 + Redis 7; single VPS Docker Compose per MVP. Motivazione: vincolo blueprint (RN+Expo), logic sync/cache/rate-limit custom richiesta da P03 (esclude BaaS), TypeScript condiviso frontend/backend, costo controllato ≤€40/mese (P05).
- **D2 — Dati:** immagini hotlink dai CDN provider + cache metadata-only TTL 24–48h, NO mirroring permanente (P03 §6.3). **Takedown:** marcatura tombstone `anime_cache` entro 24h (smetto di servire metadati pubblici); le righe utente-owned (watchlist/voti) restano dati dell'utente con UI "titolo non più disponibile" — a protezione dei dati utente senza ridistribuzione contenuti provider.
- **D3 — Raccomandazioni v1:** scoring deterministico (pesi config) + `recommendations` provider; NO utenti simili (→P12.2), nessuna ML in MVP (P04 spec ridotta).
- **D4 — Analytics:** tabella eventi Postgres pseudonomizzata con schema del prototipo P06 §6.1; nessun SDK third-party in MVP (privacy minimization + costo).
- **D5 — Admin:** web React+Vite stesso stack, role-restricted; nessuna gestione premium (release 1 free, P04 §5.1); catalogo non editabile manualmente (coerenza licenze P03).
- **D6 — Sincronia community:** REST + cursor + pull-to-refresh; WebSocket/real-time rinviato a P12.1 (feed social).

### 10.2 Esiti di P07 (cosa produce questo punto)

- §2 requisiti funzionali/non-funzionali con target verificabili.
- §3 decisione stack per layer con opzioni e motivazioni.
- §4 schema DB completo (14 tabelle + indici + regole TTL/takedown).
- §5 design API (~25 endpoint + OAuth upstream + sincronia community).
- §6 specifica algoritmo raccomandazioni v1 implementabile in P08.5.
- §7 moduli community/moderazione/anti-spoiler + §8 pannello admin.
- §9 infrastruttura, costi ≈€5–12/mese, backup, path scalabilità con trigger.

---

## 11. Mappatura criteri di done (ROADMAP §3 P07) e stato gate G5

| Sotto-fase ROADMAP §3 | Sezione in questo file | Stato |
|---|---|---|
| P07.1 Requisiti funzionali/non-funzionali | §2 | ✅ |
| P07.2 Decisione stack | §3 | ✅ |
| P07.3 Modello dati/schema DB | §4 | ✅ |
| P07.4 Design API | §5 | ✅ |
| P07.5 Algoritmo raccomandazione v1 | §6 | ✅ |
| P07.6 Community + moderazione + anti-spoiler | §7 | ✅ |
| P07.7 Pannello amministratore | §8 | ✅ |
| P07.8 Infrastruttura, servizi, costi, scalabilità | §9 | ✅ |

**Gate G5 — superato:** stack, schema DB, API e algoritmo v1 documentati (condizione ROADMAP §2).

**Carry-forward verso P08 (sviluppo MVP):** implementare sync layer (§3 D2/§4 cache), API (§5), scoring (§6), componenti/token P06 (§3.2), eventi T3 (§4); freeze decisioni Should/Could a P08 (P04 §5.3).

**Azioni pre-lancio non bloccanti G5 (da P03 §6.5):** chiarimento clausola 5 AniList (email contact@anilist.co; se negativa → AniList esce dall'arricchimento, backbone invariato), ~~verifica termini Kitsu~~ (risolta 2026-12-14: Kitsu scartato, ToS vietano estrazione), written authorization MAL solo prima di revenue (timing P05/P11), conferma policy immagini hotlink. Condizione C-G4-1 (test utenti reali) resta aperta verso P09.
