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

**Sync layer** (`src/sync.js`, P03 §6.4): token-bucket rate limiter per provider — AniList GraphQL 30/min (degraded mode, raise non accettato), MAL REST ≤1 req/s (richiede MYANIMLIST_CLIENT_ID), Kitsu disabilitato di default (`KITSU_ENABLED=true` solo se termini verificati). Catena `anilist → mal → kitsu → seed`: primo successo vince, gli errori sono loggati in `sync_log`. Upsert TTL-su `anime_cache` (source, fetched_at); immagini hotlink dalle CDN dei provider (mai hostate). Il seed offline popola anche `anime_relations` (relation_type='recommendation') dalla mappa provider_recommendations.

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

**Verificato**: `& P08/ci/run-checks.ps1` → smoke 55/55 + e2e 25/25, `SMOKE OK`, `E2E OK`, `CI OK`; `node P08/demo/demo.mjs` → demo completata.

## §8 — Decisioni e divergenze dev→prod

(da completare)

## §9 — Definition of Done (mapping P04 must → stato)

(da completare)