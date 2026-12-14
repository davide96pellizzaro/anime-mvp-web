# P09 — Prep prima del test/beta: sblocco con soluzioni gratuite

> Documento di **preparazione** (non è il report ufficiale P09, che si aprirà in chat dedicata). Creator: lead, 2026-12-14.
> Obiettivo:.resolutione di TUTTI i blocchi elencati per procedere con P09, usando **solo soluzioni gratuite**. Cosa ha già fatto l'agent vs cosa deve fare Davide personalmente.

## Tabella sblocco

| # | Blocco | Soluzione gratuita | Chi cosa |
|---|---|---|---|
| 1 | Build installabile (APK/IPA) | Expo Build free tier ($0/mese) **oppure** build locale con Android Studio (gratis) sulla PC di Davide | Davide: `npm install` + build (rete qui assente) |
| 2 | Backend raggiungibile dai tester | Cloudflare Tunnel (gratis, Quick Tunnel senza account; Protected con --allowed-mail; 1.000 named tunnels gratis) **oppure** Oracle Cloud Always Free VM (gratis a vita) | Davide: setup tunnel/VM (comandi sotto) |
| 3 | Sync dati live (AniList/MAL/Kitsu) | AniList GraphQL pubblico (no key per query); MAL Client ID gratuito self-service; Kitsu.pubblioch senza key ma ToS da verificare | Davide: registra client ID MAL + email AniList |
| 4 | Clausola 5 AniList | Risolto: uso commerciale < $150/riceviture/mese **gratis senza permesso**; per servizi tracker "may be authorized on request" → email autorizzazione (template sotto) | Davide: invia email a contact@anilist.co |
| 5 | Terminii Kitsu | Tenere Kitsu **disabilitato** (default `KITSU_ENABLED=false` già in P08) finché Davide non verifica le ToS su kitsu.io | Davide: lettura ToS (opzionale) |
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
- **MAL**: Client ID gratuito — login su myanimelist.net → **API → Create ID** → crea app (type web/other, redirect anche `http://localhost`) → copia il Client ID (secret non serve per read-only) → header `X-MAL-CLIENT-ID` ([guida plugin](https://github.com/detain/phlix-plugin-myanimelist/blob/master/README.md)).
- **Kitsu**: dati pubblici senza key ([cors.dev](https://cors.dev/guides/free-anime-api)); ToS ufficiali da verificare a mano → **tenere disabilitato** finché verificato (default già false).

## 4. Clausola 5 AniList — risolta

Dai [Terms of Use AniList](https://docs.anilist.co/guide/terms-of-use): uso non commerciale gratis; uso commerciale **< $150 di revenue/mese gratis senza permesso esplicito**; > $150 serve licenza commerciale (contact@anilist.co). I servizi "competing"/tracker *possono essere autorizzati su richiesta se fornisano integrazione/sync significativa e continuativa con API e account utenti AniList* → per il nostro tracker (che sincronizza) conviene chiedere l'autorizzazione via email.

**Template email (da inviare Davide a contact@anilist.co):**
> Subject: Authorization request — anime tracking app syncing with the AniList API
> Hello, I'm developing an anime tracking/list application. Per your Terms of Use, services of this nature may be authorized on request when they provide significant sustained integration and syncing with the AniList API and AniList user accounts — which describes our app (catalog sync + user list synchronization via GraphQL/OAuth). During beta and early launch our revenue is below $150/month, covered by the free commercial tier. Could you please confirm authorization to use the AniList API for synchronization? Thank you. — [Nome], [eventuale sito]

## 5–6. Kitsu e MAL pre-revenue

- Kitsu: bleibt disabilitato (`KITSU_ENABLED=false`) fino a verifica ToS manuale su kitsu.io (risultati web ambigui: i termini su vfx.kitsu.cloud/kitsu.cloud riguardano altri prodotti).
- MAL written authorization: richiesta solo **prima di generare revenue** (P10/P11); la registrazione del Client ID ora è gratuita e self-service.

## 7–9. C-G4-1, C2, C3 — kit pronto

- **C-G4-1**: `P09/prep/c-g4-1-test-script.md` — protocolo 9 task mappati su S1–S9, metriche (completion rate, tempo, satisfaction), template note. Reclutamento free in `recruitment-kit.md`.
- **C2 (H1–H3)**: eventi analytics T3 già in P08 (search, feed_view, add_to_library, episode_track, dedup client_event_id) + `P09/prep/analytics-report.js` **verificato** (es. su DB smoke: 8 eventi, 2 utenti attivi, threads 1, commenti 2, 1 segnalazione). Uso: `node P09/prep/analytics-report.js <db beta>`.
- **C3**: piano community Discord (canali, 3 rituali, moderazione dal giorno 1, roadmap 30 giorni) in `P09/prep/recruitment-kit.md`.

## 10. Distribuzione beta (free)

Firebase App Distribution (gratis, crash report inclusi) o APK diretto (GitHub Releases/link). NO Play Console ($25 one-off) né Apple ($99/anno) per la beta inicial: vie free sufficienti ([confronto](https://appinstitute.com/mobile-app-testing-tools/)).

---

## Checklist — cosa deve fare Davide personalmente (in ordine)

1. **Su una PC con rete**: `cd P08/mobile && npm install` → poi build: `npx eas build --platform android --profile preview` (account Expo gratis) oppure Android Studio + `npx expo run:android`.
2. **Accountgratis**: Expo (expo.dev), Cloudflare (per tunnel), Oracle Cloud (se vuoi VM 24/7), Firebase (App Distribution), Google (Forms).
3. **MAL**: login su myanimelist.net → API → Create ID → copia Client ID → impostalo nel backend (env/server sync config).
4. **AniList**: invia l'email di autorizzazione (template sopra) a contact@anilist.co; nel frattempo la sync anonima resta legale per < $150/mese revenue.
5. **Backend per tester**: avvia `node P08/backend/src/server.js` + `cloudflared tunnel --url http://localhost:3000` (o VM Oracle Always Free) → Distribuisci l'URL ai tester con `EXPO_PUBLIC_API_URL`.
6. **Recluta 5+ tester** (Discord/Reddit/Forms — template in `recruitment-kit.md`) e esegui il mini-test C-G4-1 (`c-g4-1-test-script.md`).
7. **Durante beta**: raccogli feedback + esegui `node P09/prep/analytics-report.js <db>` settimanalmente → output per P09.4.
8. **Kitsu**: verifica ToS su kitsu.io prima di abilitarlo (o lascialo disabilitato).

## Cosa ha già fatto l'agent (questo chat)

- Verifica rete/ambiente: tutti gli endpoint dati irraggiungibili da qui; Android SDK/Java assenti → build/npm install demandabili solo sulla PC di Davide (documentato).
- Ricerca web soluzioni gratuite con fonti (sopra).
- Kit beta creato e verificato: `P09/prep/c-g4-1-test-script.md`, `P09/prep/analytics-report.js` (testato su DB smoke), `P09/prep/recruitment-kit.md`.
- Risoluzione clausola 5 AniList con template email pronto.

**STOP**: official P09 (P09.1–P09.5) si apre in chat dedicata con questo doc come input; nessuna azione su P09 da parte di questa chat oltre alla prep.