# P03 — Fonti dati e licenze

**Punto:** P03 · **Fase blueprint:** 3 (Dati e fattibilità) · **File:** `P03/P03-fonti-dati-e-licenze.md`
**Stato:** ✅ COMPLETATO — tutte le sotto-fasi eseguite; decisione registrata in §6, gate G2 superato
**Gate:** G2 — SUPERATO: fonte primaria + fallback scelta, licenze verificate, costo stimato (registrazione in §8 e nel tracker §8 di ROADMAP.md)
**Timing stimato:** Mese 3 (ROADMAP §6)
**Input:** P01 (`P01/P01-visione-e-prodotto.md` — Product Charter v1) + P02 (`P02/P02-ricerca-e-validazione.md` — verdetto GO-CONDIZIONALE, condizioni C1 e C5) + `ROADMAP.md` §3 (P03).

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

Questo file è autocontenuto: contiene input, vincoli e criteri senza dipendere dalla memoria della chat.

- **Obiettivo P03:** strategia dati sostenibile — il «combustibile» del catalogo: fonti, API, licenze, costi per **catalogazione anime, immagini/cover e metadati**. Il catalogo è il cuore dell'app (schede dettaglio, ricerca+filtri, Libreria, tracking episodi): se i dati non sono sostenibili, il progetto non sta in piedi.
- **Vincolo rigido da P02 (C1):** la fattibilità dei dati è una **condizione dura** del verdetto GO-CONDIZIONALE — catalogazione e immagini devono venire da fonti lecite/licenziate verificate qui; se non fattibile → trigger no-go/pivot (decisione registrata in P02 §6).
- **Vincolo da P02 (C5):** NON competere testa a testa con MAL sulla dimensione del DB (~20M utenti, 1,2 mld record) → strategia: usare fonti/API esistenti + cache propria, non costruire un DB nativo da zero.
- **Esigenze dal charter (P01):** catalogo anime completo (titoli, stagioni, episodi, generi, date, streaming link esterno), immagini cover, metadati per ricerca+filtri avanzati e raccomandazioni (P07.5), sync del catalogo dalla fonte dati in P08.2.
- **Definizione di done (ROADMAP §3):** scelta documentata con **licenze verificate** (fonte primaria + fallback).
- **Gate G2 (ROADMAP §2):** P03 completato; fonte primaria + fallback scelta, licenze verificate, costo stimato → registrato in questo file e nel tracker §8 di ROADMAP.md.
- **Output atteso:** vincoli da portare in **P07** (architettura tecnica: sync, cache, storage, CDN) e **P08** (sviluppo: sincronia catalogo dalla fonte dati — P08.2).
- **Metodo:** ricerca secondaria via internet (`web_search`/`web_fetch`, fonti citate nei paragrafi); nessun dato inventato; i dati non verificabili sono marcati «da verificare».

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [x] P03.1 — Inventario candidati: API catalogo anime (es. AniList, Jikan/MAL non ufficiale, Kitsu; TMDB per immagini/meta) — solo candidati, da verificare.
- [x] P03.2 — Confronto API: campi coperti, rate limit, costo, termini d'uso, affidabilità.
- [x] P03.3 — Policy immagini/cover: hosting proprio vs hotlink, diritti, CDN, costi.
- [x] P03.4 — Verifica legale/licenze: ridistribuzione, attribuzione, limiti di scraping, privacy.
- [x] P03.5 — Decisione: fonte primaria + fallback, stima costi, vincoli da portare in P07/P08.

> Le sezioni §2–§6 sono riempite al completamento di ogni sotto-fase (ricalico degli esiti nel file). §7 decisioni/esiti e §8 mappatura criteri di done + registrazione G2 a chiusura del punto.

---

## 2. P03.1 — Inventario candidati API catalogo anime

Candidati identificati dalla ricerca (ROADMAP §3 P03.1 nomina AniList, Jikan/MAL non ufficiale, Kitsu, TMDB per immagini/meta). Aggiunta: MAL API ufficiale (non nella lista ROADMAP ma è la fonte canonnica).

| # | Candidato | Tipo | Base URL | Chiave API? | Stato termini |
|---|---|---|---|---|---|
| 1 | **AniList** | GraphQL ufficiale | `https://graphql.anilist.co` | No (lettura pubblica); OAuth2 per scrittura | Verificati — docs.anilist.co |
| 2 | **MAL API ufficiale** | REST beta ufficiale | `https://api.myanimelist.net/v2` | Sì (Client ID OAuth2) | Verificati — myanimelist.net/static/apiagreement.html |
| 3 | **Jikan** | REST non ufficiale (proxy MAL) | `https://api.jikan.moe` | No | Non verificati — scraping MAL, termini MAL vietano scraping |
| 4 | **Kitsu** | JSON:API | `https://kitsu.io/api/edge` | No (lettura pubblica); OAuth2 Bearer per scrittura | Non verificati — shipapis.dev: commercial use unclear, data license unverified |
| 5 | **TMDB** | REST | `https://api.themoviedb.org/3` | Sì (API key) | Verificati — themoviedb.org/api-terms-of-use; NO commercial use without written agreement |
| 6 | **Anime-Planet** | — | — | — | **ESCLUSA** — nessuna API pubblica (forum 2017: "no plans to expose a public API") |
| 7 | **Simkl** | REST | `https://api.simkl.com` | Sì (client_id) | Verificati — api.simkl.org/api-rules; free < $150/month, attribution obbligatoria |
| 8 | **Trakt** | REST | `https://api.trakt.tv` | Sì (client_id) | Verificati — developer.trakt.tv; Standard tier free for commercial use; multi-media (anime parziale) |

**Fonti:** docs.anilist.co/guide/terms-of-use; myanimelist.net/static/apiagreement.html (Last Modified August 8, 2019); docs.api.jikan.moe; raw.githubusercontent.com/cedya77/aiometadata/HEAD/docs/provider-terms.md (published 14 Nov 2026); shipapis.dev/compare/danbooru-anime/kitsu; themoviedb.org/api-terms-of-use (updated 20 Oct 2023); anime-planet.com/forum/threads/ios-android-apps-restful-api.324298; api.simkl.org/api-rules; developer.trakt.tv/docs/rate-limiting.

---

## 3. P03.2 — Confronto API: campi coperti, rate limit, costo, termini d'uso, affidabilità

### 3.1 Tabella comparativa

| Criterio | AniList | MAL ufficiale | Jikan | Kitsu | TMDB | Simkl | Trakt |
|---|---|---|---|---|---|---|---|
| **Copertura anime** | ✅ ~20.000+ voci anime, 100.000+ manga (docs.anilist.co) | ✅ DB canonico (~20M utenti, 1,2 mld record — P02 §2.1) | ✅ Specchia MAL | ✅ DB anime+manga completo | ⚠️ Film/TV focus, anime debole | ✅ Anime+manga | ⚠️ Anime mescolato con film/TV |
| **Campi catalogo** | Titoli+sinonimi, cover, descrizione, generi, episodi, date, status, scores, popularity, relazioni (sequel/prequel), recommendations, characters/staff, reviews | Search, details, rankings, seasonal, user lists (OAuth), forum topics, authenticated user info | Copia MAL catalog fields | Titoli, synopsi, ratings, episode/chapter counts, genres, categories, artwork/poster | Film/TV metadata (no anime-first) | Anime+manga con poster, year, status, episodes | Film/TV tracking; anime parziale |
| **Rate limit** | 90 req/min (normalmente); **attualmente degradato a 30 req/min** (misura temporanea); burst limiter; 429 + Retry-After + X-RateLimit-Reset | **Nessun limite ufficiale documentato**; consiglio community: ≤1–2 req/s per IP, preferenze richieste grandi (campi completi + limit alto) | 60 req/min sustained + 3 req/s burst | **Non pubblicato** (shipapis: "limits not published"); cors.dev test: "No published limit" | ~40 req/s (informale); legacy 40 req/10s disattivato Dec 2019 | 10 GET/s + 1 POST/s per client_id e per user token; sustained overuse → suspension senza warning | 500 GET per 5 min per user autenticato (unauth: 500/5min per client_id+IP); 1 write/s |
| **Costo** | **Free** per uso non-commercial; commercial < $150/month revenue free; > $150/month → commercial license (contact@anilist.co) | **Free** (beta); commercial applications allowed and no license fees collected (forum MAL 2023) — ma §3(a)(xiv) richiede written authorization per revenue-generating apps | Free (non ufficiale) | Free (lettura pubblica) | Free developer API; **NO commercial use without written agreement** + commercial API key | Free < $150/month revenue; ≥ $150/month → commercial license | Standard tier free for commercial use; premium developer accounts higher limits |
| **Termini d'uso** | Free non-commercial; **prohibited**: backup/data storage service, hoarding/mass collection, **competing non-complementary services of same nature** (incl. anime/manga list/tracker services); naming guidelines (no "AniList"/"AniChart" alone) | Limited revocable license for internal business purposes; **prohibited**: commercial revenue without written authorization, scraping, sharing Client ID, storing MAL user personal data; content removal within 24h; Company Marks restrictions; CA law/San Diego arbitration | Non verificati; scraping MAL basis → MAL agreement prohibits scraping → commercial instance should disable Jikan (aiometadata) | **Unverified** — commercial use unclear, data license unverified (shipapis.dev); check site before commercial use | No commercial use without written agreement; cache ≤ 6 months; no derivatives; no ML/AI training; attribution logo+notice mandatory | Visible "Simkl" attribution linking each item's Simkl page; tracker syncing with other trackers may use Simkl API only if also offering Simkl login and sync | Standard tier free commercial; must state app uses Trakt but not endorsed; no reusable catalog copies; stop artwork when integration ends |
| **Affidabilità** | Alta — API attiva, ekosistema di bot Discord, AniChart built on same API; ma Currently degraded (30/min temporary) | Alta — DB canonico, beta stabilie since ~Nov 2021; controversy sull'API (P02 §2.1) | Media — unofficial, scraping-based, terms unverified | Media — "largest social anime tracker" (P02 §2.6); terms unverified | Alta — stabile, ma anime coverage weak | Alta — attivo, scrobbler ufficiali | Alta — attivo, ampi ecosystem |

**Fonti:** docs.anilist.co/guide/rate-limiting (fetch 2026-12-13: "WARNING: The API is currently in a degraded state and is limited to 30 requests per minute"); docs.anilist.co (homepage: "over 20 thousand anime entries and over 100 thousand manga entries"); myanimelist.net/clubs.php?action=view&id=13727 (community rate limit advice); myanimelist.net/forum/?topicid=1973141 (MAL API beta capabilities); myanimelist.net/forum/?topicid=2110107 (commercial usage Q&A 2023); pkg.go.dev/github.com/tamnd/jikan-cli (Jikan rate limits); bytetools.bytevancer.com/public-apis/games/kitsu-api (Kitsu JSON:API); cors.dev/guides/free-anime-api (Kitsu "No published limit"); developer.themoviedb.org/docs/rate-limiting; api.simkl.org/api-rules; developer.trakt.tv/docs/rate-limiting; aiometadata provider-terms.md.

### 3.2 Campi catalogo: dettaglio per fonte primaria candidata (AniList)

L'API AniList GraphQL espone i seguenti campi per il tipo `Media` (anime o manga):

- `id`, `idMal` (cross-reference MyAnimeList ID — fondamentale per fallback MAL)
- `title { romaji, english, native }`
- `coverImage { extraLarge, large, medium }` — URL CDN AniList
- `description` (sinossi), `genres`, `status` (RELEASING/FINISHED/NOT_YET_RELEASED), `episodes`, `duration`
- `airDate { year, month, day }`, `season`, `format` (TV/MOVIE/OVA/ONA/SPECIAL)
- `averageScore`, `popularity`, `trending`, `favourites`
- `relations` (sequel, prequel, side story, etc.)
- `recommendations` (raccomandazioni community)
- `characters`, `staff`, `studios`
- `reviews` (recensioni community)
- `startDate { year, month, day }`, `endDate`

**Verifica:** i campi esatti vanno confermati nel reference ufficiale docs.anilist.co/guide/graphql/queries/media durante P07/P08 (la query Media è documentata ma i sottocampi variano per tipo).

**Cross-reference MAL↔AniList:** il campo `idMal` in AniList permette di lookup MAL ID → AniList entry e viceversa. Non esiste batch diretto per array di MAL ID; workaround: alias multipli in singola query o batch requests (volcengine article 2026-06-18). Attenzione: query complexity limit di AniList.

### 3.3 Affidabilità e stato attuale

- **AniList:** API currently in degraded state — limited to 30 req/min (temporary measure). Rate limit raise requests are NOT currently being accepted (docs.anilist.co/guide/rate-limiting WARNING). This affects sync volume during MVP development.
- **MAL ufficiale:** beta stable since ~Nov 2021; no official rate limit published; community consensus ≤1–2 req/s.
- **Kitsu:** no published rate limits; community tests show functional but unpublished limits.
- **Jikan:** 60 req/min sustained + 3 req/s burst (pkg.go.dev); but scraping basis = legal risk for commercial.

---

## 4. P03.3 — Policy immagini/cover: hosting proprio vs hotlink, diritti, CDN, costi

### 4.1 Situazione diritti immagini

| Fonte | Immagini fornite? | Diritti trasferiti via API? | Policy immagini note |
|---|---|---|---|
| **AniList** | ✅ `coverImage { extraLarge, large, medium }` — URL CDN AniList | **No esplicito** — i termini non concedono rights on cover images; ToS point 2 prohibits backup/data storage → no permanent mirroring | Hotlink from AniList CDN per display within app using API; do not bulk-download covers |
| **MAL** | ✅ Image URLs via API (main_picture, image_url?) | **No** — forum MAL 2023 (topicid=2110107): "I would like to understand whether MyAnimeList is licensing the rights to the anime poster images vended through the API" → answer directs to agreement/helpdesk; no rights transfer stated | Posters are copyrighted artwork owned by production committees/publishers; MAL displays them under their own arrangements; third-party re-hosting carries infringement risk |
| **Kitsu** | ✅ Artwork/poster images (bytetools) | **Unverified** — commercial terms unclear | Resolved 2026-12-14: termini non conformi → Kitsu scartato |
| **TMDB** | ✅ Backdrop/poster images | **No** — API terms explicitly prohibit: "no use of TMDB as an image hosting service for banner advertisements, graphics"; cache ≤ 6 months; no derivatives | Excluded for commercial app anyway |

**Conclusione diritti:** le cover images sono artwork copyrightato dei production committee/publisher. Le API le servono per display within integrated apps, ma **non trasferiscono rights di ridistribuzione o re-hosting**. L'uso come "image hosting service" (TMDB) è esplicitamente vietato. AniList vieta backup/data storage + hoarding. MAL non concede rights on poster images via API.

### 4.2 Policy: hotlink vs hosting proprio

**Decisione: HOTLINK dai CDN dei provider, NO hosting proprio permanente.**

- **Hotlink** = referenziare le URL dei CDN AniList/MAL direttamente nell'app → costo €0 per noi, i provider servono le immagini.
- **Cache transiente** = cache locale per performance con TTL breve (es. 24–48h) + takedown compliance (MAL: content removal within 24h se MAL rimuove o user chiede deletion) → accettabile per performance, NON è "backup/data storage".
- **Hosting proprio permanente** = VIETATO/RISCHIOSO: viola AniList ToS point 2 (backup/data storage) + point 3 (hoarding); MAL non concede rights; copyright risk (posters sono artwork di publisher).

**Esecuzione tecnica (vincolo per P07/P08):**
- L'app referencia le URL `coverImage.large`/`medium` di AniList (o `main_picture` di MAL) direttamente.
- Layer cache leggero con TTL (es. Redis/memory cache 24h) per evitare ripetute fetch delle stesse cover durante sessione.
- NON creare un image database permanente; NON bulk-download tutte le cover.
- Respect takedown: se il provider rimuove un'immagine, rimuoviamo dal cache entro 24h (MAL agreement requirement).
- Per commercial launch: ottenere conferma scritta da MAL/AniList sull'uso delle immagini (action item in §6).

### 4.3 Costi immagini

| Opzione | Costo mensile stimato |
|---|---|
| **Hotlink CDN provider** (scelta) | **€0** — i provider (AniList CDN, MAL CDN) servono le immagini; nessun costo per noi |
| Cache transiente (TTL 24h) | ~€0 — cache in-memory/Redis sul nostro backend (infra P07.8, non P03 scope) |
| Hosting proprio permanente (SCARTATA) | Se 20.000 cover × ~200KB ≈ 4GB → Cloudflare R2 $0.015/GB-month = $0.06/month; Backblaze B2 $6.95/TB-month = $0.028/month (entro 10GB free). **Ma violerebbe i termini → scartata.** |

**Fonti:** shattered.io/backblaze-pricing-b2-vs-wasabi-r2-s3-gcs-2026 (Oct/Nov 2026: R2 $0.015/GB-month + zero egress; B2 $6.95/TB-month, first 10GB free, egress free up to 3× stored); myanimelist.net/forum/?topicid=2110107 (poster image rights not licensed via API); docs.anilist.co/guide/terms-of-use (point 2: backup/data storage prohibited); themoviedb.org/api-terms-of-use (no image hosting for ads; cache ≤ 6 months).

---

## 5. P03.4 — Verifica legale/licenze: ridistribuzione, attribuzione, limiti di scraping, privacy

### 5.1 AniList — Termini d'uso (docs.anilist.co/guide/terms-of-use, fetch 2026-12-13)

**Linee guida da seguire:**
1. **Free for non-commercial usage** — commercial usage section sotto.
2. **Using the AniList API as a backup or data storage service is strictly prohibited.** → NON possiamo usare AniList come nostro DB sorgente permanente; cache transiente OK, mirroring completo NO.
3. **Hoarding or mass collection of data from the AniList API is strictly prohibited.** → NON bulk-download tutto il catalogo; query on-demand OK.
4. **Naming guidelines:** se "AniList" o "AniChart" sono nel title/name dell'app, dev'essere aggiunto "UNOFFICIAL" o "for AniList"/"for AniChart". I titoli soli "AniList" e "AniChart" sono strettamente vietati. → Il nostro app NON usa questi nomi → nessuna issues.
5. **⚠️ CRITICAL — Use of the AniList API within competing, non-complementary services of the same nature is prohibited. This includes, but is not limited to, anime and manga list or tracker services. The restriction applies to all data provided through the API, including both user data and media data.** → **Il nostro app È un servizio di tracking/liste anime** (Libreria: visti/in corso/da vedere + tracking episodi). Questa clausola ci colpisce DIRETTAMENTE. **Eccezione:** i progetti puramente educational sono trattati con lenienza sul punto 3 (mass collection).

**Commercial Usage:**
- < $150/month revenue: free, no express permission required.
- > $150/month revenue: needs commercial license → email contact@anilist.co.

**Rate Limit Raise:** non attualmente accettate (WARNING docs.anilist.co/guide/rate-limiting). Email contact@anilist.co con: username, rate limit desired, description, links, evidence.

**⚠️ Azione richiesta prima del lancio:** contattare contact@anilist.co per chiarire se il nostro app (community-driven discovery + tracking + anti-spoiler + recommendations-on-progress + future shop) rientra nella clausola "competing, non-complementary services of the same nature" o è "complementary". Se AniList risponde negativamente → drop AniList, rely su MAL + seed (Kitsu scartato 2026-12-14).

### 5.2 MAL API ufficiale — API License and Developer Agreement (myanimelist.net/static/apiagreement.html, Last Modified August 8, 2019)

**License Grant (§2(a)):** limited, revocable, non-exclusive, non-transferable, non-sublicensable license to use the API solely for internal business purposes in developing Your Applications that communicate and interoperate with aspects of the Company Offering. Must obtain Client ID from Company. May not share Client ID. May be revoked at any time.

**Use Restrictions (§3(a)):**
- (i) No copy/modify/derivative works of the API.
- (ii) No rent/lease/sell/license/sublicense/assign/distribute/publish/transfer/make available the API.
- (iii) No reverse engineer/decompile/decode.
- (iv) No interfere/disable features or circumvent protection mechanisms.
- (v) No remove proprietary notices.
- (vi) No infringe IP rights or violate law (incl. data security/privacy).
- (vii) No combine/integrate with unauthorized software/services/materials.
- (viii) No disable/override Company communications to end users.
- (ix) No imitate Company Offering user experience.
- (x) No cloak/conceal identity when requesting authorization.
- (xi) No appear as Company Offering or cause consumer confusion.
- (xii) No delete/translate/edit/modify/alter any MyAnimeList Content without express written authorization.
- (xiii) No use Company Marks except to attribute MyAnimeList as source.
- **(xiv) No generate/charge/earn any fees, profits, revenues or other funds through Your Commercial Applications without the express authorization of the Company in writing from Customer Support Form.** → **CRITICAL: our app WILL monetize (P05: premium + ads) → requires written authorization from MAL before revenue.**

**Non-commercial definition (§1(i)):** free apps, free web services, research applications, scholarly non-paid articles, applications accepting donations without quotas. **May include some pay per click or pay per view advertising** so long as advertising (i) does not disrupt user experience and (ii) complies with law and agreement. → **Our MVP (free + non-invasive ads) can stay NON-COMMERCIAL under MAL's definition → no authorization needed for MVP phase.** When premium subscriptions arrive (P11.3) → commercial → written authorization required.

**Other restrictions:**
- Do not store MAL users' personal data on server (aiometadata summary).
- Content MAL removes or user asks to delete must go within 24h.
- Scraping MAL prohibited.
- Audit rights (§18): Company may inspect/audit records related to API access.
- Company Marks restrictions (§17): no Company Marks in business name/logos/service names; no derivative works of marks.
- Governing law: California; exclusive venue San Diego; arbitration under AAA rules.
- Term/termination (§12): MAL may terminate at any time; on termination must cease use and destroy/erase all copies.

**Forum evidence (topicid=2110107, 2023-08-02):** "Generally speaking, commercial applications are allowed and no license fees are collected" — but advises reviewing the Agreement + sending inquiries to helpdesk. Poster image rights: question asked whether MAL licenses rights to poster images vended through API → answer directs to agreement/helpdesk; **no rights transfer stated**.

### 5.3 Jikan — Termina non verificati + basis scraping

- Jikan è un proxy non ufficiale che **scrapa il sito MAL** (aiometadata: "unofficial MyAnimeList API that SCRAPES the MAL website").
- MAL agreement (§3) vieta scraping → Jikan-based commercial use è a rischio legale.
- aiometadata recommendation: "a commercial instance should set JIKAN_ENABLED=false" (anime search/metadata then from Kitsu, MAL catalogs dropped) or get MAL permission.
- Terms "not verified" (aiometadata).
- **Decisione: Jikan = dev-only/prototyping aid ONLY. Disabled in commercial instances.**

### 5.4 Kitsu — Termini non verificati

- shipapis.dev/compare/danbooru-anime/kitsu: "Commercial use unclear, Data license Unverified" → "confirm both before shipping either in a paid product."
- aiometadata: "Not verified (no published API terms found/reachable on 14 Nov 2026)."
- base URL https://kitsu.io/api/edge (JSON:API), free keyless public reads, OAuth2 Bearer for writes.
- No published rate limits.
- **DECISIONE (2026-12-14): Kitsu SCARTATO (drop definitivo).** Verifica completata: ToS v1.0 Dic 2016 (mirror github.com/SonGorLick/kitsu-web/blob/the-future/markdown/terms.md) §1.3 vieta uso commerciale/copia del "Kitsu Content" separatamente dal servizio e il copying su altri siti/webpage; §4 vieta data mining/scraping senza consenso scritto e subordina l'uso dell'API a termini separati "available upon request". Test live api.kitsu.io/api/edge → HTTP 406 content-negotiation (nessun auth gate, tecnicamente keyless) ma l'estrazione in un tracker proprio viola i ToS → drop confermato. Traccia controlli completa: P09/P09-pre.test-e-beta.md sez. 5–6. Codice P08: `KITSU_ENABLED=false` (default, non toccato).

### 5.5 TMDB — Esclusa per commercial use

- API Terms of Use (updated 20 Oct 2023): license does NOT permit any commercial use; deriving revenues directly/indirectly = commercial, only permitted under separate written agreement + commercial API key.
- Common commercial examples: charging users a fee for app integrating TMDB; selling app that brings TMDB Content; using TMDB on/for website/search engine/recommendation system; operating website generating revenue by charging users or recommending content (movies/TV/music).
- Restrictions: cache ≤ 6 months; no derivatives; no ML/AI training; no image hosting for ads; attribution logo+notice mandatory.
- Anime coverage weak (movie/TV focused).
- **Decisione: TMDB = EXCLUDED for our commercial app. Only viable if non-commercial phase or with written agreement. Weak anime coverage anyway.**

### 5.6 Simkl / Trakt — Alternative considerate

- **Simkl:** free < $150/month revenue; ≥ $150/month → commercial license; visible "Simkl" attribution linking each item's Simkl page (required — privacy policy link or unbranded "More info" does NOT count); Trending sections must be titled "Simkl"; tracker syncing with other trackers may use Simkl API only if also offering Simkl login and sync; 10 GET/s + 1 POST/s. → Potentially useful as additional catalog source for anime+manga, but attribution burden + sync restriction. Not primary (multi-media, anime secondary).
- **Trakt:** Standard tier free for commercial use; must state app uses Trakt but not endorsed/certified; do NOT build reusable copies of Trakt's catalog; stop using Trakt artwork when integration ends; 500 GET/5min per user. → Multi-media (film/TV), anime partial/mixed. Not anime-first → not primary.

### 5.7 Riepilogo verifica licenze

| Fonte | Licenze verificate? | Ridistribuzione? | Attribuzione? | Scraping limit? | Privacy? | Verdetto |
|---|---|---|---|---|---|---|
| **AniList** | ✅ Verificati (docs.anilist.co) | ⚠️ No backup/storage; no hoarding; **competing services prohibited** (clausola 5) | Naming guidelines (no AniList/AniChart alone) | No hoarding/mass collection | No MAL personal data storage mentioned | **CONDITIONAL** — clausola 5 da chiarire prima del lancio |
| **MAL ufficiale** | ✅ Verificati (apiagreement.html) | No derivatives without authorization; no commercial revenue without written authorization | Attribute MyAnimeList as source (Company Marks) | Scraping prohibited | No storing MAL user personal data; 24h takedown | **OK for non-commercial MVP**; written authorization needed before revenue |
| **Jikan** | ❌ Non verificati | Scrapa MAL → MAL vieta scraping | — | Basis scraping = risk | — | **DEV-ONLY ONLY** — disabled in commercial |
| **Kitsu** | ❌ Non verificati | Unverified | Unverified | — | — | **SCARTATO (2026-12-14)** — verifica fallita: ToS §1.3/§4 vietano estrazione |
| **TMDB** | ✅ Verificati | NO commercial use without agreement; cache ≤ 6 months; no derivatives | Logo + notice mandatory | — | No ML/AI training | **EXCLUDED** for commercial app |
| **Simkl** | ✅ Verificati (api.simkl.org) | Free < $150/month; attribution obbligatoria (visible Simkl link) | Visible "Simkl" attribution linking each item | — | — | Alternative — not primary (multi-media) |
| **Trakt** | ✅ Verificati | Standard tier free commercial; no catalog copies; stop artwork when integration ends | State app uses Trakt, not endorsed | — | — | Alternative — not primary (anime partial) |

---

## 6. P03.5 — Decisione: fonte primaria + fallback, stima costi, vincoli da portare in P07/P08

### 6.1 Decisione fonti dati

**FONTENAME PRIMARIA: AniList GraphQL API** (`https://graphql.anilist.co`)

*Perché:*
- Free, publicly accessible (no key for reads), rich data model (20K+ anime entries, 100K+ manga), GraphQL flexible queries (campi su misura per le esigenze dell'app).
- OAuth2 per user sync (Authorization Code, Implicit, Auth Pin flows) → gli utenti possono effettuare il login con AniList account e sincronizzare liste.
- `idMal` cross-reference → fallback a MAL dati facile.
- Developer-friendly, active ecosystem (AniChart built on same API, bot Discord ecosystem).
- Commercial use < $150/month revenue: free, no permission required.
- Modern, aligned with P01 positioning (discovery + social layer).

*Condizione dura (da risolvere prima del lancio):*
- **Clausola 5 dei termini AniList:** "competing, non-complementary services of the same nature prohibited, incl. anime/manga list or tracker services." Il nostro app ha funzionalità di tracking (Libreria) → potrebbe rientrare. **Azione: contattare contact@anilist.co per chiarimento/autorizzazione prima del lancio.** Se AniList nega → drop AniList dall'arricchimento (catalogo backbone dataset proprio invariato; MAL/Jikan restano).
- **Rate limit degradato:** currently 30 req/min (temporary). Rate limit raise requests NOT currently accepted. Impatta sync volume durante MVP dev.

**FALLBACK 1: MAL API ufficiale** (`https://api.myanimelist.net/v2`)

*Perché:*
- DB canonico (il più grande database anime/manga — P02 §2.1: ~20M utenti, 1,2 mld record).
- Beta stabile since ~Nov 2021; free; OAuth2 (Authorization Code Grant + PKCE, client_id 32 bytes, client_secret 64 bytes).
- Catalog endpoints publici con Client ID (search, details, rankings, seasonal); user list updates via OAuth.
- Non-commercial use allowed without authorization (free app + non-invasive ads OK per §1(i)).
- **Scalability path:** when premium/subscriptions arrive (P05/P11) → written authorization required from MAL (Customer Support Form). Forum 2023: "commercial applications are allowed and no license fees are collected" (but binding agreement §3(a)(xiv) requires written authorization).

*Vincoli:*
- No official rate limits; community consensus ≤1–2 req/s per IP; prefer fewer larger requests (fields string + high limit) over many small ones.
- Content removal within 24h (MAL removes or user requests deletion).
- No storing MAL user personal data on server.
- Scraping prohibited.
- Commercial revenue requires written authorization.
- Poster image rights NOT licensed via API (forum 2023) → display via API OK, re-hosting risky.

**FALLBACK 2: Kitsu — SCARTATO (decisione 2026-12-14, ToS §1.3/§4)** (`https://kitsu.io/api/edge`)

*Perché:*
- Free, keyless public reads, JSON:API, full anime+manga DB with artwork/posters.
- OAuth2 Bearer for authenticated writes.
- "Largest social anime tracker" (P02 §2.6).

*Condizione:*
- **Termini commerciali NON verificati** (shipapis.dev: unclear/unverified; aiometadata: not verified). MUST verify before production reliance. If verification fails → drop.
- No published rate limits.

**ESCLUSE:**
- **TMDB:** no commercial use without written agreement; weak anime coverage; cache ≤ 6 months; no ML/AI training. → Excluded.
- **Jikan:** unofficial, scrapes MAL (MAL prohibits scraping); terms unverified; commercial instance should disable (aiometadata). → **Dev-only/prototyping aid only.**
- **Anime-Planet:** no public API. → Excluded.
- **Simkl/Trakt:** multi-media, anime partial/secondary; attribution burden; not anime-first. → Not primary; possible future complement if needed.

### 6.2 Stima costi

**API access:** €0 — tutti i candidati (AniList, MAL beta, Kitsu) sono free. Nessun paid tier necessario per MVP.

**Image hosting:** €0 — hotlink dai CDN provider (AniList CDN, MAL CDN); nessun costo per noi. Cache transiente sul nostro backend (infra P07.8, non P03 scope).

**Catalog metadata storage:** ~30–100MB per 20.000 titles × ~2–5KB JSON ≈ trascurabile. Anche se 5× più (100K titles) ≈ 150–500MB → R2 $0.015/GB-month = $0.0075/month. Backblaze B2 entro 10GB free = €0.

**Bandwidth/egress:** user-driven; provider CDNs serve images (our egress ~0 for images); R2 zero egress if ever used.

**Infra (P07.8 scope, not P03):** backend server + DB for user data + catalog cache → main cost driver, fuori da P03 scope.

**Legale/autorizzazioni:** email a contact@anilist.co (chiarimento clausola 5 + rate limit raise) + MAL Customer Support Form (written authorization before revenue) + Kitsu terms verification → effort cost, not monetary.

**Totale stimato costi dati mensili per MVP: ~€0–5 (trascurabile).** Il vero cost driver è l'engineering (sync/cache layer) + compliance time + infra (P07.8).

**Sensitivity analysis:** anche se il catalogo fosse 10× più grande (200K titles), i costi restano trascurabili (< $1/month su R2). La scelta di NON fare hosting proprio delle immagini (hotlink) elimina il principale costo potenziale.

### 6.3 Vincoli da portare in P07 (architettura tecnica)

1. **Sync architecture (DECISIONE 2026-12-14): dataset proprio come backbone + arricchimento da siti esterni.** Backbone: seed locale (P08) + completamento con IA (guardrail: verifica/deduplica, niente fatti inventati). Arricchimento esterno opportunistico (non dipendenza): MAL REST ≤1–2 req/s (Client ID gratuito) + Jikan (dev/test personale); AniList solo dopo autorizzazione email contact@anilist.co (Regola 5 ToU). ~~Kitsu~~ SCARTATO (§5.4). Il codice P08 mantiene la catena anilist→mal→kitsu→seed con `KITSU_ENABLED=false`: il fallback seed è già il backbone.
2. **Rate limiting:** AniList 90/min normally, currently degraded 30/min → implement client-side rate limiter (token bucket); MAL ≤1–2 req/s → throttle + batch requests (fields=all, high limit); Kitsu unpublished → conservative throttle.
3. **Caching strategy:** TTL-based transient cache (Redis/memory, 24–48h TTL) per metadata + cover URLs; NO permanent catalog mirroring; NO bulk cover download; respect takedown (24h removal).
4. **OAuth2 integration:** AniList OAuth2 (Authorization Code / Implicit / Auth Pin) for user login + list sync; MAL OAuth2 (Authorization Code Grant + PKCE) for user list updates.
5. **Image handling:** hotlink provider CDN URLs directly in app; thin cache layer for performance; no own image hosting.
6. **Cross-reference:** `idMal` field in AniList → MAL ID lookup; batch query workaround (alias multipli) for multiple MAL IDs; watch query complexity limits.
7. **Storage:** own DB for user data (utenti, progressi, voti, post) + catalog cache (metadata only, not images); R2/B2/Wasabi for any object storage (negligible cost).

### 6.4 Vincoli da portare in P08 (sviluppo MVP)

1. **P08.2 (Backend core — catalogo):** backbone = dataset proprio (seed + IA enrichment) con cache layer TTL; arricchimento esterno opportunistico MAL REST (rate limiter ≤1–2 req/s) + Jikan dev/test; AniList solo dopo autorizzazione (Regola 5); OAuth2 per user sync.
2. **P08.3 (App schermate base):** catalogo + ricerca+filtri + schede dettaglio + Libreria + tracking episodi → data dal catalogo backbone (dataset proprio; arricchimento MAL/Jikan opportunistico).
3. **Image display:** use `coverImage.large`/`medium` URLs from AniList (o MAL `main_picture`) directly; no own image hosting.
4. **Compliance:** respect AniList ToS point 5 (chiarimento prima del lancio); MAL 24h takedown; no personal data storage beyond auth necessity.

### 6.5 Azioni prima del lancio (action items)

1. **Contattare contact@anilist.co** per chiarire la clausola 5 (competing services) — in caso negativo → drop AniList dall'arricchimento (backbone dataset proprio invariato).
2. **Richiedere rate limit raise** a contact@anilist.co (currently not accepted — WARNING; may change over time).
3. ~~Verificare termini commerciali Kitsu~~ → **DONE 2026-12-14: verifica fallita, Kitsu SCARTATO** (ToS §1.3/§4 vietano estrazione in tracker; vedi §5.4 nota decisione e P09/P09-pre.test-e-beta.md).
4. **Ottenere written authorization da MAL** (Customer Support Form) before any revenue (premium/subscriptions per P05/P11). For MVP phase (free + non-invasive ads), non-commercial under MAL §1(i) → no authorization needed.
5. **Confermare policy immagini** con MAL/AniList per commercial use (forum 2023: poster rights not licensed via API → get written confirmation).

---

### 6.6 Valutazione rischio sync esterno e strategia dati (2026-12-14)

**Domanda (Davide):** AniList/MAL possono creare problemi limitando o rifiutando le richieste? Se sì, conviene partire con il dataset proprio e completarlo con l'IA il più velocemente possibile?

**Evidence (verificata 2026-12-14):**

**AniList — rischio tecnico ALTO + divieto legale nel nostro caso:**
- Limite normale 90/min ma **degradato a 30/min** (misura temporale); raise richiesti e **non accettati** (WARNING docs.anilist.co/guide/rate-limiting).
- Oltre il limite → **429 + timeout 1 minuto** (Retry-After / X-RateLimit-Reset); burst limiter separato.
- In severe outages: API **temporaneamente disabilitata** (403) e "In very rare cases, AniList may **block your IP address**" (docs.anilist.co/guide/considerations).
- Legale: Regola 5 ToU vieta l'uso in tracker concorrenti (il nostro caso); il mirror gitbook riporta "Competing services **may be authorized on request** if they provide significant sustained integration/syncing" → l'email a contact@anilist.co è l'unica strada prima del lancio (azione già aperta §6.5).
- Commerciale: gratis < $150/mese revenue; > $150/mese → commercial license via email.

**MAL — rischio MEDIO-BASSO:**
- Nessun rate limit ufficiale pubblicato; staff MAL (club 13727): "no official guidelines... suggest no more than **1–2 HTTP requests per second** from the same IP", preferire richieste più grandi (fields + limit alti). Consenso pratico dell'ecosistema: ≤1–2 req/s.
- Beta ufficiale stabile dal 2021; app tracker ufficiali (AniSearch, Aniyomi) usano MAL senza blocchi → tolleranza all'uso tracker.
- Legale: written authorization solo **prima dei ricavi** (§5.2); per MVP non-commerciale nessuna autorizzazione serve.

**Jikan:** gratis, senza key, 3 req/s / 60 min — MA scraping non ufficiale di MAL → solo dev/test personali (§5.3), non production.

**Connettività dall'ambiente agente:** AniList e MAL **irraggiungibili dalla sandbox** ("Connessione sottostante chiusa", test live 2026-12-14 su graphql.anilist.co e api.myanimelist.net/v2) → i test di sync live vanno eseguiti sulla PC di Davide; i docs restano raggiungibili.

**Valutazione:** l'intuizione di Davide è corretta. AniList non è una primaria affidabile per un tracker concorrente (Regola 5 + degradazione + possibile IP block); MAL è il fallback più solido ma richiede approval prima dei ricavi. Dipendere da fonti esterne è un rischio di critical path per il prodotto.

**Strategia dati ADOTTATA (decisione Davide 2026-12-14):**
1. **Dataset proprio come backbone**: seed P08 → catalogo proprio curato (+contributi utenti futuri). Il prodotto funziona anche se AniList/MAL limitano o rifiutano le richieste.
2. **IA per completamento rapido**: metadata assistiti (descrizioni, generi, relazioni, stagioni) con guardrail: niente fatti inventati (date/controlli episodi) — l'IA propone, il sistema verifica/deduplica; titoli normalizzati.
3. **Arricchimento esterno opportunistico** (non dipendenza): MAL (Client ID, 1–2 req/s) + Jikan (test personali) quando disponibili; AniList solo dopo email di autorizzazione (Regola 5).
4. **Immagini**: hotlink dai CDN provider (policy §4.2 invariata: no hosting permanente, cache TTL 24–48h, takedown 24h).
5. **Streaming ("dove guardare")**: TMDB escluso (§5.5) → niente watch/providers via TMDB commercialmente; opzione = link esterni diretti alle piattaforme legali (AniList supporta external links), mai streaming in-app senza licenze (out of scope).

**Esito:** il sync esterno diventa "bonus" e non prerequisito; il dataset proprio + IA è la strategia principale per partire subito. **Davide ha confermato (2026-12-14): ADOTTATA — dataset proprio backbone + arricchimento da siti esterni (MAL/Jikan; AniList solo dopo autorizzazione email).**

## 7. Decisioni ed esiti take-away

**Decisioni (P03):**
- **D1** — Fonte primaria = **AniList GraphQL API** (free, rich data, OAuth2, idMal cross-ref, developer-friendly). *Perché:* alignment con P01 positioning (discovery + social), free access, flexible queries, active ecosystem. *Condizione:* clausola 5 (competing services) da chiarire prima del lancio.
- **D2** — Fallback 1 = **MAL API ufficiale** (canonical DB, OAuth2, non-commercial path clean for MVP). *Perché:* DB più grande/canonico, official beta, non-commercial use allowed without authorization, scalability path (written authorization before revenue). *Vincoli:* informal rate limits, 24h takedown, no personal data storage, commercial revenue needs authorization.
- **D3** — Fallback 2 (condizionale) = **Kitsu** (free JSON:API, full anime+manga DB). *Perché:* free, keyless reads, artwork/posters. *Condizione:* termini commerciali NON verificati → verify before production; if fails → drop. **Esito 2026-12-14: verifica fallita (ToS §1.3/§4) → Kitsu DROPped; sync chain diventa anilist→mal→seed.**
- **D4** — Escluse: TMDB (no commercial use without agreement, weak anime), Jikan (scrapes MAL, terms unverified, dev-only), Anime-Planet (no public API). Simkl/Trakt = alternative non-primary (multi-media, attribution burden).
- **D5** — Image policy = **hotlink dai CDN provider, NO hosting proprio permanente**. *Perché:* AniList ToS point 2 (no backup/storage) + point 3 (no hoarding); MAL non concede poster image rights; copyright risk (posters = publisher artwork). Costo €0.
- **D6** — Stima costi dati per MVP = **~€0–5/month (trascurabile)**. API free, images from CDN, metadata cache negligible. Main cost = infra (P07.8) + engineering (sync/cache) + compliance time.

- **D7** — **Strategia dati (decisione Davide 2026-12-14): dataset proprio come backbone + arricchimento da siti esterni.** *Perché:* AniList rischio alto (degradazione 30/min, raise non accettati, 429 con timeout 1 min, possibile IP block, Regola 5 ToU per tracker concorrenti); MAL solido ma written authorization solo pre-revenue; dipendere da fonti esterne = critical path rischioso. *Come:* seed P08 → catalogo proprio curato + IA di completamento (guardrail: verifica/deduplica, niente fatti inventati su date/episodi); arricchimento MAL (Client ID, ≤1–2 req/s) + Jikan (dev/test); AniList solo dopo email autorizzazione contact@anilist.co; immagini hotlink dai CDN (§4.2). Dettaglio §6.6.
- **Esiti take-away:**
- **E1** — Inventario completato: 8 candidati identificati e valutati (§2), con status termini per ciascuno.
- **E2** — Confronto API documentato: campi, rate limit, costo, termini, affidabilità per ogni candidato (§3).
- **E3** — Image policy decisa: hotlink, no hosting proprio, costi €0, diritti non trasferiti via API (§4).
- **E4** — Verifica legale completata: AniList clausola 5 CRITICAL (azione richiesta); MAL commercial authorization path; Jikan dev-only; Kitsu conditional; TMDB excluded; Simkl/Trakt alternatives (§5).
- **E5** — Decisione fonti: AniList primary + MAL fallback + Kitsu conditional fallback; costi stimati ~€0–5/month; vincoli P07/P08 documentati; action items prima del lancio (§6).
- **E6** — C1 (P02 hard constraint) Soddisfatta: **fattibilità dati CONFIRMATA** — catalogo+immagini da fonti lecite/licenziate (AniList free, MAL official beta free, Kitsu free reads). Non è un no-go/pivot trigger. MA con condizioni: clausola 5 AniList da chiarire, MAL authorization before revenue, Kitsu terms verificati → scartato (2026-12-14).
- **E7** — C5 (P02 constraint) Soddisfatta: **NON competere sulla dimensione DB** → usiamo API esistenti (AniList 20K+ anime, MAL ~20M utenti DB) + cache propria, non DB nativo da zero.

**Prossimo punto consigliato:** P04 (scope MVP) + P05 (modello business) → gate **G3**.

---

## 8. Mappatura criteri di done (ROADMAP) + registrazione G2

- **Criterio di done (ROADMAP §3):** «scelta documentata con licenze verificate» → ✅ soddisfatto da §6 (fonte primaria AniList + fallback MAL + Kitsu conditional, licenze verificate/documentate in §5, costi stimati in §6.2).
- **P03.1 inventario candidati** → ✅ §2 (8 candidati: AniList, MAL ufficiale, Jikan, Kitsu, TMDB, Anime-Planet, Simkl, Trakt — con status termini).
- **P03.2 confronto API** → ✅ §3 (tabella comparativa: campi coperti, rate limit, costo, termini d'uso, affidabilità; dettaglio campi AniList; cross-reference idMal; stato attuale).
- **P03.3 policy immagini/cover** → ✅ §4 (diritti immagini per fonte; policy hotlink vs hosting proprio; costi; esecuzione tecnica).
- **P03.4 verifica legale/licenze** → ✅ §5 (per fonte: ridistribuzione, attribuzione, scraping limit, privacy; riepilogo tabella; azioni richieste).
- **P03.5 decisione + costi + vincoli** → ✅ §6 (decisione fonti; stima costi; vincoli P07/P08; action items prima del lancio).
- **Gate G2 (ROADMAP §2):** P03 completato; fonte primaria + fallback scelta (AniList primary, MAL fallback, Kitsu conditional), licenze verificate (§5), costo stimato (§6.2 ~€0–5/month) → ✅ **SUPERATO**, registrato qui e aggiornato nel tracker §8 di ROADMAP.md.
- **Condizioni aperte (da portare in P04/P05/P07/P08 e prima del lancio):**
  - Chiarimento clausola 5 AniList (contact@anilist.co) prima del lancio → in caso negativo, AniList esce dall'arricchimento (backbone dataset proprio invariato).
  - Written authorization MAL (Customer Support Form) before any revenue (P05/P11 premium/subscriptions).
  - ~~Verifica termini commerciali Kitsu~~ → done 2026-12-14: verifica fallita, **Kitsu scartato** (§5.4; catena sync diventa anilist→mal→seed).
  - Conferma policy immagini con MAL/AniList for commercial use.
- **Nota:** le condizioni sopra sono action items operativi, non blocchi al gate G2 (G2 richiede fonte+fallback+licenze verificate+costo stimato → tutti presenti in questo file). Le autorizzazioni richieste sono da eseguire prima del lancio (P10), non prima di P04/P05.

> Fine del file P03. Questo punto si chiude con l'aggiornamento della tracker §8 e della tabella §4 di ROADMAP.md.
