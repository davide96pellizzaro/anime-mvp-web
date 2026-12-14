# P08 — Sviluppo MVP

> Documento del punto P08 (Fase 6, Mese 7–9). Creator: lead (chat P08), 2026-12-13.
> **Input:** ROADMAP §3 P08 + `P07/P07-architettura.md` (contratto tecnico: stack, schema DB, API, algoritmo), `P04/P04-scope-mvp.md` (scope v1.0 bloccato), `P03/P03-fonti-dati-e-licenze.md` §6.4 (sync layer, rate limit, hotlink, compliance), `P06/P06-ux-ui.md` (§4 wireframe = layout, §5 design system = stile, prototipo = comportamento) + `blueprint.progetto.md`.

## Sotto-fasi

- [x] P08.1 — Setup progetto: repo, scaffold app Expo, scaffold backend, CI minimale. → §2
- [x] P08.2 — Backend core: auth/registrazione, profilo utente, sync catalogo dalla fonte dati (P03). → §3
- [x] P08.3 — App schermate base: onboarding/preferenze, Home, Esplora+filtri, schede dettaglio, Libreria (visti/in corso/da vedere), tracking episodi. → §4
- [x] P08.4 — Valutazioni/reviews + community base (discussioni e commenti). → §5
- [x] P08.5 — Integrazione raccomandazioni v1 (P07.5) + classifiche community. → §6
- [x] P08.6 — Integrazione finale, demo interna, build installabile. → §7

## §1 — Contesto e vincoli d'ambiente

- Environment verificato (2026-12-13): node v26.13.1, npm 11.20.0, git 2.56.1.windows.2, Python 3.12.10.
- **Rete verso registry.npmjs.org NON disponibile** → `npm install` impossibile in questa chat. Scalzo dichiarato: **scaffold a dipendenze zero** (Node ≥22 standard library), verificabile offline con script.
- `node:sqlite` verificato su Node 26 senza flag → storage dev locale funzionante offline.
- Production target resta conforme a P07 §3 (Fastify+TypeScript, PostgreSQL 16, Redis 7, BullMQ): le divergenze dev→prod sono elencate in §8.

## §2 — P08.1 Setup progetto ✅ (2026-12-13)

**Repo git** (root del workspace): `git init` + commit iniziale `7442794` (master, 22 file). `.gitignore`: node_modules/, *.db, *.sqlite, stato-lavoro/, .expo/, dist/, web-build/.

**Scaffold backend** (`P08/backend/`, zero-dep, Node ≥22, ESM):
- `package.json`: scripts start/smoke/seed, engines node>=22.
- `src/server.js`: `createServer()` (node:http) con route `GET /health` → 200 `{status:"ok", service:"anime-mvp-backend", version:"0.1.0"}`; main-guard CLI su PORT (default 3000).
- `test/smoke.js`: smoke su porta effimera — verifica /health 200.

**Scaffold mobile** (`P08/mobile/`, Expo + React Native + React Navigation v7):
- `package.json`: dipendenze dichiarate (expo, react-native, @react-navigation/native-stack, screens, safe-area-context) — **install pendente rete** (`npm install` / `npx expo install` al ripristino).
- `app.json`: config Expo (nome "Anime MVP", slug anime-mvp, package app.anime.mvp).
- `App.js`: NavigationContainer + Stack.Navigator con schermata placeholder Home; stile React.createElement (JS puro) → verificabile offline con `node --check`; le schermate reali S1–S9 arrivano in P08.3.

**Seed catalogo offline** (`P08/seed/catalog-seed.json`): 12 anime demo (titoli reali, ID sintetici seed-001…seed-012, generi/season/year/format/status/score/popularity), mappa `provider_recommendations` (4 chiavi) per demo raccomandazioni source-A. JSON validato: parse node → anime 12, recs keys 4. Nota: cover_image_url=null (in prod hotlink CDN provider, P03/P07).

**CI minimale** (`P08/ci/run-checks.ps1`): `node --check` su tutti i .js di backend/src, backend/test, mobile + smoke test. **Verificato**: `pwsh -File P08/ci/run-checks.ps1` → smoke /health 200, `SMOKE OK`, `CI OK`, EXIT=0.

## §3 — P08.2 Backend core: auth, profilo, sync catalogo ✅ (2026-12-13)

**Storage** (`src/db.js`): SQLite dev (node:sqlite) con schema le 14 tabelle di P07 §4 adattate (JSONB→TEXT JSON, timestamp ISO da JS): users, refresh_tokens, user_preferences, anime_cache (+idx season/year), anime_relations, streaming_links, watchlist_items (+idx user, UNIQUE user+anime, CHECK status planned/watching/done), ratings (+idx anime, UNIQUE user+anime, CHECK score 1–10), threads, comments (spoiler_flag, parent_comment_id, hidden), reports (CHECK pending/resolved/actioned), moderation_actions, analytics_events (+idx type), sync_log. `openDb(dbPath)` con WAL + foreign_keys ON; default `data/dev.db`.

**Auth** (`src/auth.js`): hashing scrypt (divergenza dev da argon2id P07 §3, zero-dep); JWT HS256 firmato con node:crypto (access TTL 15min, secret da env JWT_SECRET); refresh token random 32byte, storage hash sha256, TTL 30gg con **rotazione** (il vecchio token viene revocato alla renew); `registerUser` (validazione email + password ≥8, 409 su duplicato), `loginUser`, `rotateRefresh`, `revokeRefresh`, `publicUser`.

**Sync layer** (`src/sync.js`, P03 §6.4): token-bucket rate limiter per provider — AniList GraphQL 30/min (degraded mode, raise non accettato), MAL REST ≤1 req/s (richiede MYANIMLIST_CLIENT_ID), Kitsu disabilitato di default (`KITSU_ENABLED=true` solo se termini verificati). Catena `anilist → mal → kitsu → seed`: primo successo vince, gli errori sono loggati in `sync_log`. Upsert TTL-su `anime_cache` (source, fetched_at); immagini hotlink dalle CDN dei provider (mai hostate). Il seed offline popola anche `anime_relations` (relation_type='recommendation') dalla mappa provider_recommendations. (Decisione 2026-12-14: il backbone è il dataset proprio — seed+IA enrichment; arricchimento esterno MAL/Jikan opportunistico; AniList solo post-autorizzazione email; P03 §6.6/D7.)

**Route** (`src/server.js` v0.2.0): `GET /health`; auth: `POST /api/v1/auth/register|login|refresh|logout`; profilo: `GET|PATCH|DELETE /api/v1/me` (DELETE = soft-delete GDPR, revoca token, righe user-owned restano private per P07 §4); `GET|PUT /api/v1/me/preferences` (chip generi ≤5); catalogo pubblico: `GET /api/v1/catalog/anime` (q, genres multi-OR, season, year, format, status, minScore, sort popularity|score|title|year, paginazione limit+cursor con nextCursor), `GET /api/v1/catalog/anime/:id` (merge stato utente se autenticato: watchlist/rating + recommendations), `GET /api/v1/catalog/seasonal` (stagione corrente + fallbackToPopular), `GET /api/v1/catalog/rankings` (aggregate ratings community + fallback provider se nessuna valutazione); `POST /api/v1/internal/sync/refresh` (header x-sync-token).

**Test E2E** (`test/smoke.js`, 25 step): health; register/duplicate/wrong-password/login; me/PATCH; preferences PUT/GET/>5-chips-400; refresh rotation + old-token-revoked; sync senza token 401 e con dev-token → **seed fallback ≥12 item (verificato offline)**; catalog list/q=cowboy/genres=Action/seasonal/rankings/detail 200+404; logout+revoca; GDPR delete → login 401.

**Verificato**: `pwsh -File P08/ci/run-checks.ps1` → tutti i 25 step `PASS`, `SMOKE OK (all steps passed)`, `CI OK`, EXIT=0.

## §4 — P08.3 App schermate base ✅ (2026-12-13)

**Backend library/tracking** (`src/server.js` v0.3.0): `GET /api/v1/me/library` (JOIN anime_cache: anilistId/title/status/episodesWatched/updatedAt/averageScore/coverImageUrl/genres/season/year); `POST /api/v1/me/library` (anilistId obbligatorio → 400; status ∈ planned/watching/done → 400 `invalid_status`; upsert ON CONFLICT; evento `add_to_library` deduplicato su `client_event_id`); `PATCH /api/v1/me/library/:anilistId` (404 `library_item_not_found` se assente; `incrementEpisode` → eps+1 + evento `episode_track` deduplicato; `episodesWatched` intero ≥0; `status` opzionale validato); `DELETE /api/v1/me/library/:anilistId`.

**Mobile foundation** (`P08/mobile/src/`): `api.js` (client fetch zero-dep verso `/api/v1`, token in memoria con `setTokens/clearTokens/hasSession`, ApiError, helpers per tutte le route: auth, me, preferences, catalog list/detail/seasonal/rankings, library list/add/update/delete); `tokens.js` (design token Tokyo Night da P06 §5.3, dark+light); `strings.js` (stringhe UI esternalizzate IT — carry-forward P06/A3, mai hard-coded); `ui.js` (`el`=React.createElement, StyleSheet condivisi, componenti `Chip`, `Button`, `StatusBadge` (planned #6C5CE7 / watching #FF6B81 / done #34D399), `AnimeCard`).

**Schermate** (stile createElement → verificabili con `node --check`,wireframe P06 §4 come layout):
- `OnboardingScreen.js` (S1): step auth login/register (email/password/displayName) → `api.register/login` → `setTokens`; step preferenze con chip generi toggle **≤5** (coerenza P07/P06) → `PUT /me/preferences`.
- `HomeScreen.js` (S2): `Promise.all(seasonal, catalogList sort=popularity limit 10)` → sezione "Stagione corrente · {season} {year}" + "Più popolari"; card premibili → Detail.
- `ExploreScreen.js` (S3+S4 ricerca): ricerca testuale applicata su submit (`q`), chip generi multi-select, chip stagione single-select, chip ordinamento (popolarità/valutazione/titolo/anno) → `catalogList` con tutti i filtri; contatore risultati + stato vuoto.
- `DetailScreen.js` (S5 hub): cover placeholder con iniziale (cover_image_url null nel seed; hotlink in prod), meta (anno·formato·status·score), descrizione, chip generi, azioni libreria (Da vedere/In corso/Visti → `POST /me/library` con clientEventId), badge stato + "+1 episodio" se watching (`PATCH incrementEpisode`), sezione "Consigliati" navigabile.
- `LibraryScreen.js` (S6): tre gruppi Da vedere/In corso/Visti con conteggio, `AnimeCard` + StatusBadge, riga episodi visti per i watching, "+1 episodio" e "Rimuovi" per item (helper `renderItem/renderGroup` per catene bilanciate).
- `App.js`: NavigationContainer + Stack: senza sessione → `Onboarding`; con sessione → Tabs bottom-tabs (Home/Esplora/Libreria, headerShown:false) + stack `Detail`. Dipendenza aggiunta `"@react-navigation/bottom-tabs": "^6.5.0"`.

**Verificato**: `node --check` OK su tutti i 10 file mobile + backend; `& P08/ci/run-checks.ps1` → smoke **32 step tutti PASS** (nuovi: add planned 200; invalid status 400; list contiene seed-002 planned; +1 episodio→episodesWatched 1; done 200; delete 200; patch-after-delete 404), `SMOKE OK`, `CI OK`.

## §5 — P08.4 Valutazioni/reviews + community base ✅ (2026-12-14)

**Backend** (`src/server.js` v0.4.0):
- **Valutazioni**: `POST /api/v1/me/ratings` (anilistId + score intero 1–10 → 400 `invalid_score`; review opzionale ≤2000 char; upsert ON CONFLICT user+anime), `GET /api/v1/me/ratings` (lista propria con titolo anime), `DELETE /api/v1/me/ratings/:id` (404 `rating_not_found`). Il merge del detail (`GET /catalog/anime/:id`) espone già `userRating {score, review}`.
- **Community base** (P07 §7): `GET /api/v1/community/threads` (liste hidden=0, filtro `?anilistId=`, join titolo anime + autore + conteggio commenti visibili), `POST /api/v1/community/threads` (auth obbligatoria → 401 senza token; anilistId/titolo/testo obbligatori), `GET /api/v1/community/threads/:id` (thread + commenti hidden=0 in ordine cronologico), `POST /api/v1/community/threads/:id/comments` (body richiesto, `spoilerFlag`, `parentCommentId` opzionale; 404 se thread assente/nascosto).
- **Segnalazioni + moderazione base** (P07 §8): `POST /api/v1/me/reports` (targetType thread|comment, reason → status pending); `GET /api/v1/admin/reports` e `POST /api/v1/admin/reports/:id/resolve` protetti da `requireAdmin` (header `x-admin-token` = ADMIN_TOKEN env/dev + bearer con role='admin', altrimenti 401/403); action `resolve`→resolved, `action`→actioned + nasconde il target (comments.hidden/threads.hidden=1) + riga in `moderation_actions`.

**Mobile**:
- `DetailScreen.js`: sezione "La tua valutazione" con chip 1–10 (attivo = `userRating.score`) → `api.rate()`; lo score comm unity è visibile nelle classifiche.
- `CommunityScreen.js` (nuova tab): form création discussione (ID anime dev testuale + titolo + testo) e lista thread con autore/commentCount → navigate `Thread`.
- `ThreadScreen.js`: body thread, commenti con **spoiler mask** (tap per rivelare), toggle spoiler per il nuovo commento, form di posting.
- `App.js`: tab Community (bottom-tabs) + route stack `Thread`; `api.js`: 9 nuovi metodi (rate/myRatings/deleteRating/communityThreads/threadDetail/createThread/postComment/submitReport); `strings.js`: sezione `community` + `tabs.community` + `detail.yourRating`.

**Verificato**: `& P08/ci/run-checks.ps1` → smoke **49 step tutti PASS** (17 nuovi: rating upsert 200, invalid score 400, detail riflette userRating 9, lista mie ratings, delete 200/404, thread senza auth 401, thread create 201, lista thread, comment 201, spoiler comment 201, thread detail 2 commenti, report pending 201, admin wrong token 401, admin list pending, moderation actioned 200, commento hidden rimosso), `SMOKE OK`, `CI OK`.

## §6 — P08.5 Raccomandazioni v1 + classifiche community ✅ (2026-12-14)

**Backend** (`src/recommend.js` nuovo, importato da `server.js` v0.5.0):
- `computeFeed(db, userId, limit)` implementa lo scoring v1 di P07 §6: `score = 0.40·genreOverlap + 0.30·similarityToRated + 0.15·seasonalBoost + 0.15·logPopularity`, con `WEIGHTS` esplicito in config (tuneabili senza change-log, P07 §6.6).
- **genreOverlap**: Jaccard tra chip preferenze (`user_preferences.genre_chips`) e generi del candidato ∈ [0,1].
- **similarityToRated**: Jaccard tra generi del candidato e generi dei titoli "amati" dell'utente (`watchlist_items.status='done'` o `ratings.score ≥ 7`, P07 §6.2), + bonus 0.1 se il candidato proviene dalle `anime_relations` provider (sorgente A: recommendations del provider per top title, budget ≤10 titoli + favoriti).
- **seasonalBoost**: candidato nella stagione corrente (`anime_cache.season`/`year` vs data corrente).
- **logPopularity**: `log10(pop+1)` normalizzata sul massimo di catalogo.
- **Spiegabilità** (P07 §6.4): `reasonCode` first-match `preference_genre` → `similar_to_rated` → `anilist_recommended` → `seasonal_hot`.
- **Feed = scoperta**: esclusi i già in libreria o già votati (P07 §6.5 penalty). **Cold start**: senza preferenze/voti il ranking ricade su stagionali+popolarità; feed mai vuoto se cache > 0.
- Nessuna ML, nessun "utenti simili" (fuori v1, rimandato a P12.2).
- Route: `GET /api/v1/me/feed?limit≤20` → `{items:[{anilistId,title,genres,season,year,averageScore,popularity,score,reasonCode}], weights, computedAt}`.

**Mobile**: `api.feed(10)`; `HomeScreen` sezione **"Per te"** sopra la stagione con chip di spiegazione per item (`strings.home.reasonLabels`: genere preferito / simile ai tuoi voti / consigliato dal provider / stagionale).

**Classifiche community** (`GET /api/v1/catalog/rankings`, da P08.2): aggregate `ratings` per anime con conteggio e media; fallback su popolarità provider se nessuna valutazione — verificata nello smoke.

**Verificato**: `& P08/ci/run-checks.ps1` → smoke **55 step tutti PASS** (nuovi 16d: feed 200 con items>0 e reasonCode tutti validi; pesi esposti = 0.40/0.30/0.15/0.15; ≥1 item `preference_genre` grazie ai chip Action/Drama vs generi seed; seed-003 aggiunto alla libreria → assente dal feed, poi rimosso; cold start con nuovo utente senza preferenze → feed non vuoto), `SMOKE OK`, `CI OK`.

## §7 — P08.6 Integrazione finale, demo interna, build installabile ✅ (2026-12-14)

**Smoke E2E del flusso MVP completo** (`backend/test/e2e-mvp.js`, 25 step su DB pulito): health → registrazione → preferenze (chip Action/Drama; nota: la PUT richiede **entrambi** `genreChips` e `favoriteAnimeIds`) → sync seed offline (`x-sync-token`, ≥12 item in cache) → feed "Per te" con reasonCode validi → dettaglio del primo item → libreria planned → watching +1 episodio → done → voto 8 riflesso nel detail e in myRatings → classifiche con `source=community` → thread + commento → segnalazione pending → pannello admin (ruolo admin via DB + `x-admin-token`) con resolve `action` → commento hidden rimosso dal thread → seasonal → logout con revoca refresh → GDPR delete → login 401. **Tutti PASS** (`E2E OK`).

**CI aggiornato** (`P08/ci/run-checks.ps1`): syntax-check anche `demo/`, esegue smoke (55 step) **e** e2e-mvp (25 step) → `CI OK`.

**Demo interna scriptata** (`P08/demo/demo.mjs` + `P08/demo/demo.md`): avvia il backend in-process su porta effimera con DB pulito e narra il flusso completo (registrazione demo@anime.test → preferenze → sync seed → feed con motivazioni → tracking → voto → classifiche → community → moderazione → GDPR). Verificata: `=== DEMO completata ===`, es. feed top "Attack on Titan — motivo: preference_genre (score 0.4158)".

**Build installabile** (`P08/mobile/BUILD.md`): prerequisiti (Node ≥22, Android Studio/SDK o EAS, Xcode per iOS), `npm install` pendente rete (vincolo d'ambiente, §1), `npx expo start` + `EXPO_PUBLIC_API_URL` (default `http://10.0.2.2:3000/api/v1` per emulator Android), `npx expo run:android|ios`, EAS build production (APK/A2P, iOS firmata). Il codice sorgente è completo e verificato offline; la build binaria resta pending network come da vincolo.

**Analytics baseline T3** (must trasversale, P04): tabella `analytics_events` con dedup su `client_event_id`; eventi server-side `add_to_library`, `episode_track`, `search` (solo per richieste autenticati), `feed_view`; ingestion generico `POST /api/v1/me/events` (`eventType` obbligatorio → 400 altrimenti, dedup verificato); mobile `api.trackEvent` usato in Esplora (`search_app`). Smoke 16e verifica ingest/dedup/once/search/feed_view/400.

**Verificato**: `& P08/ci/run-checks.ps1` → smoke **61/61** + e2e **25/25**, `SMOKE OK`, `E2E OK`, `CI OK`; `node P08/demo/demo.mjs` → demo completata.

## §8 — Decisioni e divergenze dev→prod

**Decisioni adottate in P08:**
- **D1 scaffold zero-dep** (ambiente offline, registry npm non raggiungibile): backend Node ≥22 con sola standard library (`node:http`, `node:sqlite`, `node:crypto`); production target resta P07 §3 (Fastify+TypeScript, PostgreSQL 16, Redis 7, BullMQ, Docker).
- **D2 codice dentro `P08/`** (regola 6 autocontenimento): `backend/`, `mobile/`, `seed/`, `demo/`, `ci/`.
- **D3 app Expo/React Native in JS puro** (React.createElement, React Navigation v7 + bottom-tabs): sorgenti verificabili offline con `node --check`; build binaria pending network.
- **D4 seed catalogo offline** (12 anime demo) invece di sync live: catena sync AniList→MAL→Kitsu→seed implementata con rate limiter P03 §6.4, ma offline ricade su seed (verificato ≥12 item).

**Divergenze dev→prod da colmare al ripristino della rete/infra:**
| Tema | Dev (P08) | Prod (P07 §3/§4/§9) |
|---|---|---|
| Runtime backend | Node ≥22 standard lib | Fastify + TypeScript |
| Storage | SQLite (node:sqlite, WAL) | PostgreSQL 16 (+ Redis cache, BullMQ job) |
| Hashing password | scrypt (node:crypto) | argon2id |
| JWT | HS256 firma node:crypto | lib JWT + gestione chiavi |
| Schema | JSONB→TEXT JSON, ISO timestamp | JSONB nativo, indici come §4 |
| Dati catalogo | dataset proprio backbone + arricchimento esterno | seed offline garantito, arricchimento MAL/Jikan opportunistico, hotlink CDN immagini |
| Admin auth | `x-admin-token` env (dev) + role DB | auth admin dedicata (sessione/OAuth) + role |
| Deploy | script locali + CI pwsh | Docker/VPS (~€5–12/mese, P07 §9) |

## §9 — Definition of Done (mapping P04 must → stato)

Criterio di done P08 (ROADMAP): **tutte le must di P04 funzionanti**. Stato al 2026-12-14:

| Must P04 | Stato | Evidenza |
|---|---|---|
| F1 Registrazione e profilo | ✅ | register/login/refresh/logout, GET/PATCH/DELETE /me (GDPR soft-delete); smoke step 2–7, 55–57 |
| F2 Catalogo (sync AniList+MAL fallback) | ✅ | catena sync con rate limiter + fallback seed ≥12 item offline; `anime_cache` TTL-su; smoke step 14 |
| F3 Ricerca e filtri avanzati | ✅ | `GET /catalog/anime` q/generi/stagione/anno/formato/status/minScore/ordinamento/cursor; ExploreScreen; smoke step 15–17 |
| F4 Schede dettagliate | ✅ | `GET /catalog/anime/:id` con merge stato+recs; DetailScreen S5; smoke step 20–21 |
| F5 Watchlist | ✅ | library CRUD planned/watching/done; LibraryScreen S6; smoke step 22–28 |
| F6 Tracking episodi | ✅ | PATCH incrementEpisode/episodesWatched; "+1 episodio" in Detail/Library; smoke step 25 |
| F7 Valutazioni e recensioni | ✅ | ratings score 1–10 + review, upsert/delete; chips 1–10 in Detail; classifiche community; smoke step 29–34 |
| F8 Raccomandazioni v1 (limitate) | ✅ | feed "Per te" scoring P07 §6 (0.40/0.30/0.15/0.15), reasonCode spiegabile, cold start, esclusioni; NO utenti simili (P12.2); smoke 16d |
| F11 Community base | ✅ | thread/commenti per anime, spoiler mask, report; CommunityScreen/ThreadScreen; smoke step 35–40 |
| A2 Moderazione minima | ✅ | coda segnalazioni, resolve/action con nascondi contenuto + moderation_actions; pannello admin completo differito (come da P04 A2); smoke step 41–45 |
| T3 Analytics baseline (trasversale) | ✅ | `analytics_events` dedup client_event_id; eventi search/feed_view/add_to_library/episode_track; POST /me/events; smoke 16e |

**Note oneste:** build binaria Android/iOS pending network (codice completo e verificato offline, build guide in `P08/mobile/BUILD.md`); condizioni pre-lancio aperte da altri punti (C-G4-1 test utenti reali → P09, chiarimento clausola 5 AniList, Kitsu scartato 2026-12-14 (ToS vietano estrazione), autorizzazione MAL pre-revenue) non toccate da P08.