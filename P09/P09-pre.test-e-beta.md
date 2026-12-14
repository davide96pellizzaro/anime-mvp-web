# P09 — Prep prima del test/beta: sblocco con soluzioni gratuite

> Documento di **preparazione** (non è il report ufficiale P09, che si aprirà in chat dedicata). Creator: lead, 2026-12-14.
> Obiettivo:.resolutione di TUTTI i blocchi elencati per procedere con P09, usando **solo soluzioni gratuite**. Cosa ha già fatto l'agent vs cosa deve fare Davide personalmente.

## Tabella sblocco

| # | Blocco | Soluzione gratuita | Chi cosa |
|---|---|---|---|
| 1 | Build installabile (APK/IPA) | Expo Build free tier ($0/mese) **oppure** build locale con Android Studio (gratis) sulla PC di Davide | Davide: `npm install` + build (rete qui assente) |
| 2 | Backend raggiungibile dai tester | Cloudflare Tunnel (gratis, Quick Tunnel senza account; Protected con --allowed-mail; 1.000 named tunnels gratis) **oppure** Oracle Cloud Always Free VM (gratis a vita) | Davide: setup tunnel/VM (comandi sotto) |
| 3 | Sync dati live (AniList/MAL; Kitsu scartato) | AniList GraphQL pubblico (no key per query); MAL Client ID gratuito self-service; Kitsu scartato (ToS verificati: vietano estrazione) | Davide: registra client ID MAL (arricchimento); email AniList solo se si vuole AniList come arricchimento (Regola 5) |
| 4 | Clausola 5 AniList | ToU verificato testualmente: Regola 5 VIETA l'uso in tracker concorrenti (no clausola "autorizzati su richiesta"); commerciale < $150/mese gratis senza permesso ma non solleva la Regola 5 → email autorizzazione PRIMA del lancio pubblico. Test personali: evitare AniList (seed/MAL/Kitsu/Jikan) | Davide: email solo prima del lancio pubblico |
| 5 | Termini Kitsu | **Verificato (ToS completo trovato e letto)**: §1.3 vieta uso commerciale/copia del "Kitsu Content" separatamente dal servizio e il copying su altri siti/webpage; §4 vieta data mining/scraping senza consenso scritto e l'uso dell'API è soggetto a termini separati "available upon request" → Kitsu **NON utilizzabile gratis per il nostro tracker**. Default `KITSU_ENABLED=false` corretto: scartare Kitsu (o chiedere termini API scritti a Kitsu — gratis ma richiede approval) | Agent: verificato; **Davide ha confermato: Kitsu SCARTATO (2026-12-14)** |
| 6 | Autorizzazione MAL pre-revenue | Solo prima dei ricavi (P10/P11): registrazione Client ID ora è gratuita e libera | Davide: niente ora; dopo, eventuale richiesta approval |
| 7 | C-G4-1 mini-test utenti reali | Kit pronto: `P09/prep/c-g4-1-test-script.md` (protocolo + template note) | Davide: recluta 5+ utenti e执行 il test |
| 8 | C2 metriche H1–H3 | Analytics T3 già costruito in P08 + report pronto: `P09/prep/analytics-report.js` (verificato) | Agent: fatto; Davide: esegue il report sul DB beta |
| 9 | C3 piano community | Kit recruitment + piano Discord: `P09/prep/recruitment-kit.md` | Davide: crea server Discord + form |
| 10 | Distribuzione beta APK | Firebase App Distribution (gratis) o download APK diretto | Davide: upload + link ai tester |

## 1. Build installabile (free)

- **Via Expo Build (ex EAS)**: piano Free $0/mese ([expo.dev/pricing](https://expo.dev/pricing.md#1)); attention: build limit (2h max, minutaggio inferiore su free — [limitations](https://github.com/expo/expo/blob/97172ac0/docs/pages/build-reference/limitations.mdx)). Serve account Expo (gratis) e rete sulla PC di Davide:
  ```
  cd P08/mobile
  npm install
  npx expo login        # account gratuito expo.dev
  npx eas build --platform android --profile preview   # APK download link
  ```
- **Via build locale (gratis, senza cloud)**: installa Android Studio (SDK + build-tools) sulla PC → `npx expo run:android` genera APK installabile su telefono. Java/SDK qui assenti (verificato), quindi da fare sulla PC di Davide.
- iOS: richiede Mac + Xcode (o account Apple $99/anno per TestFlight) → **fuori scope free**: la beta inicial parte da Android.

## 2. Backend raggiungibile dai tester (free)

- **Opzione A — Cloudflare Tunnel (consigliata per test iniziali)**: sul PC con il backend attivo:
  ```
  node P08/backend/src/server.js          # porta 3000
  cloudflared tunnel --url http://localhost:3000     # URL pubblico trycloudflare.com (gratis, no account)
  ```
  Con account Cloudflare (gratis): named tunnels (1.000 gratis) o Protected Quick Tunnels con `--allowed-mail` per restringere agli email dei tester ([docs](https://developers.cloudflare.com/cloudflare-network/tunnel/quick-tunnel/), [shattered.io guide](https://shattered.io/ngrok-alternative-cloudflare-quick-tunnels-2026/)). Caveat: PC deve restare accesa.
- **Opzione B — Oracle Cloud Always Free VM (24/7 gratis)**: VM Compute Always Free nella home region, per la vita dell'account ([docs.oracle.com](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)); installa Node ≥22, copia `P08/backend`, avvia il server, esponi con tunnel o porta aperta.
- **Opzione C — Render/Zeabur/Coolify free tier** ([Awesome-Web-Hosting-2026](https://github.com/iSoumyaDey/Awesome-Web-Hosting-2026)): caveat sleep + disco ephemeral → il SQLite della beta può resettare; accettabile solo per test brevi con seed.
- Production definitiva (P07 §9, VPS Docker ~€5–12/mese) resta a pagamento: rinviata oltre la beta.

## 3. Sync dati live

- Rete verso AniList/MAL/Kitsu **irraggiungibile da questo ambiente** (verificato 2026-12-14: "Connessione sottostante chiusa") → sync live va provato sulla PC di Davide. La catena sync (anilist→mal→kitsu→seed, rate limiter, fallback) è già implementata e testata offline in P08.
- **AniList**: GraphQL pubblico `https://graphql.anilist.co`, query senza API key (rate limit gentleman); OAuth solo per mutazioni collegate a utenti AniList.
- **MAL**: Client ID gratuito — login su myanimelist.net → **API → Create ID** → crea app (type web/other, redirect anche `http://localhost`) → copia il Client ID (secret non serve per read-only) → header `X-MAL-CLIENT-ID` ([guida plugin](https://github.com/detain/phlix-plugin-myanimelist/blob/master/README.md)). Registration self-service gratuita, niente pagamento, niente approval per uso read-only personale (l'approval scritta serve solo prima dei ricavi, cfr. P03).
- **Jikan (alternativa gratis senza registrazione)**: proxy non ufficiale di MAL, `https://api.jikan.moe/v4`, niente API key né auth, rate limit 3 req/s / 60 req/min ([jikan.moe](https://jikan.moe), [skill docs](https://skillhub.cstcloud.cn/skills/69c4729c7f1a8d2a6dfbd5b7#1)) → utile per test personali senza alcuna registrazione; da usare solo in fase privata (non ufficiale: da non promuovere pubblicamente come fonte primaria).
- **Kitsu**: API pubblicamente raggiungibile senza key (verificato live: `https://kitsu.io/api/edge/anime` risponde con 406 content-negotiation — niente gate di autenticazione; richiede header `Accept: application/vnd.api+json`) — **ma i ToS (v1.0, 2016, testo completo su [github.com/SonGorLick/kitsu-web](https://github.com/SonGorLick/kitsu-web/blob/the-future/markdown/terms.md)) vietano l'estrazione per il nostro caso**: §1.3 vieta uso commerciale/copia del Kitsu Content separatamente dal servizio e il copying su altri siti; §4 vieta data mining/scraping senza consenso scritto e subordina l'uso API a termini separati "available upon request" → **tenere disabilitato** (`KITSU_ENABLED=false`, default P08) o richiedere termini API scritti a Kitsu.

## 4. Clausola 5 AniList — verifica finale (ToU testato testualmente)

Dal [Terms of Use AniList](https://docs.anilist.co/guide/terms-of-use) (testo verificato testualmente):
- **Regola 1**: uso gratuito per uso non-commerciale.
- **Regola 5**: *"Use of the AniList API within competing, non-complementary services of the same nature is prohibited. This includes, but is not limited to, anime and manga list or tracker services."* → il nostro app **è** un tracker: l'uso di AniList dentro un servizio concorrente è **proibito** (nel testo attuale non esiste una clausola di "autorizzazione su richiesta" per i tracker; la benignità citata nei Considerations vale solo per la regola 3/hoarding nei progetti educativi).
- **Commercial usage**: app commerciali **sotto $150 di revenue/mese** gratis senza permesso esplicito; sopra $150 licenza commerciale via contact@anilist.co. Questa sezione non solleva la Regola 5.

**Conseguenza pratica**: prima del lancio pubblico (e a maggior ragione con revenue) l'uso di AniList in un tracker richiede un confronto/autorizzazione via email a contact@anilist.co (template qui sotto). **Durante i test personali (solo te) conviene evitare AniList** e usare la catena fallback già implemented: seed locale → MAL (Client ID gratuito) → **Jikan** (Kitsu scartato) (proxy MAL non ufficiale, gratis, senza registrazione né auth: api.jikan.moe, 3 req/s, 60 req/min).

**Template email (da inviare Davide a contact@anilist.co PRIMA del lancio pubblico):**
> Subject: Authorization request — anime tracking app syncing with the AniList API
> Hello, I'm developing an anime tracking/list application. Your Terms of Use state that use of the AniList API within competing services of the same nature (including anime list or tracker services) is prohibited, yet also that commercial applications below $150/month revenue may use the API free of charge. Our app syncs catalog and user lists via the AniList API (GraphQL/OAuth) and operates below that revenue threshold during beta. Could you clarify whether authorization for synchronization use can be granted, or what path you recommend? Thank you. — [Nome], [eventuale sito]

## 5–6. Kitsu e MAL pre-revenue

- Kitsu: **verIFICATO (2026-12-14)** — ToS completo reperito ([testo v1.0 Dic 2016, mirror github.com/SonGorLick/kitsu-web](https://github.com/SonGorLick/kitsu-web/blob/the-future/markdown/terms.md)): §1.3 "You may not, under any circumstances, make commercial use of, copy, access or otherwise use Kitsu content... separate or apart from your use of Kitsu Services" e vietata la copia "to any other website or web page"; §4 "You may not use data mining, robots, screen scraping, or similar data gathering and extraction tools on this site, except with our express written consent" e "To the extent Kitsu permits the use of Kitsu's API, such use will be subject to a separate set of terms available upon request". Technicamente l'API è pubblica senza key (test live: 406 content-negotiation, nessun auth gate; richiede `Accept: application/vnd.api+json`), **ma legalmente l'estrazione in un tracker proprio viola i ToS** →keep disabilitato (`KITSU_ENABLED=false`) o richiesta di termini API scritti (gratis, ma da ottenere).
- MAL written authorization: richiesta solo **prima di generare revenue** (P10/P11); la registrazione del Client ID ora è gratuita e self-service.

## 7–9. C-G4-1, C2, C3 — kit pronto

- **C-G4-1**: `P09/prep/c-g4-1-test-script.md` — protocolo 9 task mappati su S1–S9, metriche (completion rate, tempo, satisfaction), template note. Reclutamento free in `recruitment-kit.md`.
- **C2 (H1–H3)**: eventi analytics T3 già in P08 (search, feed_view, add_to_library, episode_track, dedup client_event_id) + `P09/prep/analytics-report.js` **verificato** (es. su DB smoke: 8 eventi, 2 utenti attivi, threads 1, commenti 2, 1 segnalazione). Uso: `node P09/prep/analytics-report.js <db beta>`.
- **C3**: piano community Discord (canali, 3 rituali, moderazione dal giorno 1, roadmap 30 giorni) in `P09/prep/recruitment-kit.md`.

## 10. Distribuzione beta (free)

Firebase App Distribution (gratis, crash report inclusi) o APK diretto (GitHub Releases/link). NO Play Console ($25 one-off) né Apple ($99/anno) per la beta inicial: vie free sufficienti ([confronto](https://appinstitute.com/mobile-app-testing-tools/)).

---

## Scenario personale (app che provi solo tu, al momento)

Risposta verificata alle domande "servono autorizzazioni anche se la provo solo io?":
- **Nessuna autorizzazione serve per i test personali.** Il backend P08 funziona offline con dati seed (catena fallback anilist→mal→kitsu→seed già implemented e testata: smoke 61/61, e2e 25/25) → puoi provare l'app da solo senza registrazioni, senza pagamenti, senza email ad aniuni.
- **Fonti dati senza registrazione**: Jikan (proxy MAL non ufficiale, gratis, zero auth) o il seed locale bastano per un test privato; l'API ufficiale MAL richiede solo il Client ID (gratis, self-service, mai un pagamento). Kitsu: tecnicamente keyless ma **da evitare** — l'estrazione viola i suoi ToS (§1.3/§4, vedi sezione 5–6).
- **Cosa diventa obbligatoria (non subito)**: email/ad AniList PRIMA del lancio pubblico (Regola 5 ToU vieta l'uso in tracker concorrenti, anche con revenue < $150/mese); approval scritta MAL solo PRIMA dei ricavi (P03); Kitsu: ufficialmente SCARTATO (decisione Davide 2026-12-14) — estrazione vietata dai ToS (§1.3/§4); se mai si volesse usarlo servirebbero i termini API scritti "available upon request" da Kitsu (gratis ma da ottenere).
- **Nessun servizio a pagamento è necessario** in tutta la catena free: EAS free tier, Cloudflare Tunnel, Oracle Always Free, Firebase App Distribution, Discord/Reddit/Google Forms, analytics locale.

## Checklist — cosa deve fare Davide personalmente (in ordine)

1. **Su una PC con rete**: `cd P08/mobile && npm install` → poi build: `npx eas build --platform android --profile preview` (account Expo gratis) oppure Android Studio + `npx expo run:android`.
2. **Accountgratis**: Expo (expo.dev), Cloudflare (per tunnel), Oracle Cloud (se vuoi VM 24/7), Firebase (App Distribution), Google (Forms).
3. **MAL** (opzionale nei test personali — seed/Jikan bastano): login su myanimelist.net → API → Create ID → copia Client ID → impostalo nel backend (env/server sync config). Gratis e istantaneo.
4. **AniList**: NON serve per i test personali (Regola 5 ToU vieta l'uso in tracker concorrenti → durante le prove private evita AniList e usa seed/MAL/Jikan). Invia l'email di autorizzazione (template sopra) solo PRIMA del lancio pubblico o della monetizzazione.
5. **Backend per tester**: avvia `node P08/backend/src/server.js` + `cloudflared tunnel --url http://localhost:3000` (o VM Oracle Always Free) → Distribuisci l'URL ai tester con `EXPO_PUBLIC_API_URL`.
6. **Recluta 5+ tester** (Discord/Reddit/Forms — template in `recruitment-kit.md`) e esegui il mini-test C-G4-1 (`c-g4-1-test-script.md`).
7. **Durante beta**: raccogli feedback + esegui `node P09/prep/analytics-report.js <db>` settimanalmente → output per P09.4.
8. **Kitsu**: già verificato — i ToS vietano l'estrazione dei contenuti (§1.3) e il data mining/scraping senza consenso scritto (§4) → **SCARTATO ufficialmente (decisione Davide 2026-12-14)**, lasciato disabilitato (default `KITSU_ENABLED=false`); se mai si volesse usarlo, richiedere a Kitsu i termini API scritti ("available upon request", gratis ma da ottenere).

## Cosa ha già fatto l'agent (questo chat)

- Verifica rete/ambiente: tutti gli endpoint dati irraggiungibili da qui; Android SDK/Java assenti → build/npm install demandabili solo sulla PC di Davide (documentato).
- Ricerca web soluzioni gratuite con fonti (sopra).
- Kit beta creato e verificato: `P09/prep/c-g4-1-test-script.md`, `P09/prep/analytics-report.js` (testato su DB smoke), `P09/prep/recruitment-kit.md`.
- Risoluzione clausola 5 AniList con template email pronto.

**STOP**: official P09 (P09.1–P09.5) si apre in chat dedicata con questo doc come input; nessuna azione su P09 da parte di questa chat oltre alla prep.