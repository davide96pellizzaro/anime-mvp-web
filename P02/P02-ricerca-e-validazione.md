# P02 — Ricerca di mercato e validazione

**Punto:** P02 · **Fase blueprint:** 2 · **File:** `P02/P02-ricerca-e-validazione.md`
**Stato:** ✅ COMPLETATO — tutte le sotto-fasi eseguite; verdetto GO-CONDIZIONALE registrato in §6
**Gate:** G1 — SUPERATO: P01+P02 completati, opportunità reale verificata con differenziazione (registrazione in §8 e nel tracker ROADMAP §8)
**Timing:** Mese 1–2 (ROADMAP §5)
**Input:** P01 (`P01/P01-visione-e-prodotto.md`) + ricerca internet (fonti citate nei paragrafi).

---

## 0. Contesto e vincoli (autocontenuto — Regola 6 ROADMAP)

- **Obiettivo P02:** verificare che l'opportunità è **reale e colmabile**.
- **Input da P01 (Product Charter v1):** visione = scoperta anime + tracking + valutazioni + discussione strutturata, community-driven, evoluzione verso ecosistema (servizi + shop ufficiale licensato).
- **Personas:** Giulia (occasionale ~25 anni, 4–6 titoli/stagione, vuole consigli senza sforzo), Marco (hardcore ~30, 30+ titoli/anno, tracker su MAL/AniList, soffre di tool sparsi e spoiler), Sara (seguace stagioni ~22, discussioni al volo, spoiler sui social).
- **Pain point documentati:** scoperta (liste generiche, paralisi da migliaia di opzioni), tracking disperso tra tool, community non strutturata (Discord/Reddit/social), spoiler senza controllo, raccomandazioni non personali, nessun canale merchandise ufficiale.
- **I 6 differenzianti di P01 sono IPOTESI** da validare qui (saranno testate con utenti reali in P09 beta / P11 attivazione, come previsto dal ROADMAP): 1) community nativa strutturata per anime/stagione/episodio; 2) raccomandazioni legate al progresso reale di visione; 3) anti-spoiler by design; 4) piattaforma unica scoperta+tracking+community(+shop futuro); 5) percorso verso shop ufficiale licensato (assente chez MAL/AniList/Trakt); 6) angolo localizzazione italiano/EU.
- **Metodo:** ricerca secondaria via internet (`web_search`/`web_fetch`, fonti citate) + ragionamento. Nessun dato di mercato inventato: tutti i numeri provengono da fonti citate; i dati non verificabili sono marcati «da verificare».
- **Criterio di done (ROADMAP §3):** verdetto registrato e motivato (go / no-go / go-condizionale con condizioni scritte).
- **Gate G1 (ROADMAP §8):** P01+P02 completati + opportunità reale con differenziazione dai concorrenti → registrato in questo file e aggiornato nel tracker §8 di ROADMAP.md.

## 1. Sotto-fasi

- [x] P02.1 Mappa concorrenti (MyAnimeList, AniList, Anime-Planet, Simkl, Trakt + altri) con scheda per ciascuno
- [x] P02.2 Matrice comparative funzionalità vs gap
- [x] P02.3 Bisogni degli utenti: ricerca secondaria + ipotesi da testare (piano per P09/P11)
- [x] P02.4 Opportunità e posizionamento
- [x] P02.5 Verdetto go/no-go/go-condizionale con condizioni scritte

## 2. P02.1 — Mappa concorrenti (schede)

### 2.1 MyAnimeList (MAL)
- **Profilo:** fondato nel 2004, il più grande database anime/manga al mondo; ora sotto Gaudiy (CEO Atsushi Mizoguchi). Fonte: xtrend.nikkei.com/atcl/contents/18/01221/00008.
- **Utenza/dati:** ~19,5–20 milioni utenti registrati (ago–set 2025), 240 paesi/regioni, oltre 1,2 miliardi di record di visione/lettura; 99% del traffico estero (USA ~25%, crescita UK/Canada/Asia/BR). Fonte: animebox.jp/458497.
- **Funzionalità:** database anime+manga; liste (watching/completed/planned/dropped); forum + club; voti/recensioni; raccomandazioni; app ufficiale Android (net.myanimelist.app, lanciata febbraio 2018, closed beta per MAL Supporters a pagamento).
- **Monetizzazione:** ads + B2B «MAL dashboard powered by GEM» (dashboard dati per aziende, lancio 19/09/2025); MAL Supporters (abbonamento). Il valore monetizzato è rivolto a aziende, non agli utenti.
- **Punti forti:** scala ed effetti di rete (database dominante); community storica ampia; multilingua.
- **Debolezze/gap:** UI datata e buggy (utenti: «relic del 2001»); app ufficiale ritenuta debole — recensioni 2025: «decent only for keeping track, useful features only on website», navigazione/interfaccia da migliorare; controversy sull'API e acquisizione criticata dagli utenti; nessuno shop ufficiale; monetizzazione data-oriented.

### 2.2 AniList
- **Profilo:** tracker anime/manga moderno, «best social layer of the trackers» (confronto unstore.io 2026).
- **Utenza:** ~1,1M utenti (aprile 2021 — forum ufficiale anilist.co/thread/2948: 1.109.731); la stima ~1,4M è **non ufficiale** (commento su forum MAL, ott 2021) e va verificata; nessun conteggio ufficiale pubblicato. Molto più piccola di MAL (~20M).
- **Funzionalità:** DB esteso (recensioni, tag, struttura dettagliata); liste customizzate; UI moderna, dark mode, esperienza mobile lodata; API GraphQL ufficiale gratuita per sviluppatori (docs.anilist.co); ecosistema di bot Discord.
- **Monetizzazione:** solo donazioni opzionali (nessun premium) → domanda sulla sostenibilità.
- **Punti forti:** miglior interfaccia e layer social tra i tracker; API developer-friendly.
- **Debolezze/gap:** base utenti piccola (effetto rete limitato); moderazione criticata (thread forum MAL dic 2025; lemmy); nessuna app ufficiale (ecosistema di tool di terze parti); nessun auto-tracking; nessuno shop.

### 2.3 Anime-Planet
- **Profilo:** nata ~2002; «most popular destination for legal streaming anime from industry partners» (ANN 2020).
- **Utenza:** ~5–6 milioni utenti mensili (Animation Magazine; ANN 2020).
- **Funzionalità:** catalogazione Watched / Want to Watch / Won't Watch; raccomandazioni sui rating; forum come colonna portante (moderazione dei dati da parte della community); aggregazione di streaming legale; reading portal manga/webtoon/OEL con supporto publisher (J-Novel Club 2020); webtoon popolari (Lezhin).
- **Monetizzazione:** ads + partnership con publisher.
- **Punti forti:** aggregazione streaming legale (rara tra i tracker); lettura manga/webtoon integrata; community amichevole.
- **Debolezze/gap:** team piccolo → evoluzione lentissima («changes take years»); UI datata; qualità della moderazione della community contestata.

### 2.4 Simkl
- **Profilo:** tracker multi-media gratuito (film/TV/anime/manga) con scrobbler ufficiali (auto-update). Fonte: docs.simkl.org.
- **Funzionalità:** tracking/scrobbler automatico; sync bidirezionale con MyAnimeList (VIP); sync calendar; automazione liste; liste custom; copertura anime+manga.
- **Monetizzazione:** abbonamento VIP: no ads, backup automatici, sync, calendar sync, automazione liste (review achriom.com/blog/simkl-vip, 10/09/2026).
- **Punti forti:** automazione (feature più forte tra i tracker); multi-media.
- **Debolezze/gap:** anime secondario rispetto a film/TV; community/social layer debole; il VIP paywall limita le automazioni di base; nessuno shop.

### 2.5 Trakt
- **Profilo:** focus film/TV (~2–3M utenti — stime non ufficiali: forum Trakt 2025 ~2M, blog milestones fino a 3M, review 2026 «1M+»; il dato «14M+» precedente non è verificato), API ampia per sviluppatori.
- **Funzionalità:** indicizza 1M+ show/film; auto-tracking dei servizi streaming; sync media center (Plex ecc.); import da IMDb/Plex/Letterboxd/TV Time; «find where to stream» (indicizza centinaia di servizi in tutto il mondo); tracking/filtri robusti + tag custom; Trakt VIP; freemium con limiti d'uso.
- **Debolezze/gap:** anime mescolato con live-action/Western animation nelle stesse liste (lamentele utenti nel forum 2025, thread 41641) → non anime-first; community anime quasi inesistente; limiti d'uso nel piano free.

### 2.6 Altri player verificati
- **Kitsu:** si definisce «largest social anime tracker» (page Bluestacks 2025); raccomandazioni community, curation della libreria, reazioni per episodio, filtri avanzati; streaming in-app limitato agli USA. Più piccola di MAL/AniList.
- **Zlvox Anime Finder (blog 03/2026):** tool di discovery personalizzato «pick 3 anime che ami» → raccomandazioni. Conferma il pain point della scoperta («paralizzati da migliaia di opzioni» scorrendo MAL/Reddit). Tool a funzione singola, non piattaforma.
- **Status quo community (Reddit/Discord):** le discussioni per episodio di r/anime sono il valore principale (bot); l'exodus da Reddit (thread Lemmy) conferma il bisogno di discussione strutturata per stagione/episodio, ma anche il problema degli spoiler per episodi non ancora in onda («spoiler tagging not ideal»). Discord sparpagliato tra server. → Community sociale esiste ma è **non strutturata e senza controllo spoiler**: è uno spazio bianco.

## 3. P02.2 — Matrice comparative (funzionalità vs gap)

Legenda: ✅ piena · ⚠️ parziale/limitata · ❌ assente · ❓ da verificare

| Funzione | MAL | AniList | Anime-Planet | Simkl | Trakt | Altri / status quo |
|---|---|---|---|---|---|---|
| DB anime+manga | ✅ enorme (1,2 mld record) | ✅ esteso | ✅ (+webtoon/OEL) | ✅ multi-media | ⚠️ anime parziale | Kitsu ✅ / Zlvox ❌ |
| Liste di visione | ✅ | ✅ custom | ✅ (Watched/Want/Won't) | ✅ | ✅ | — |
| Progresso per episodio | ⚠️ | ✅ | ✅ | ✅ automatico | ✅ (generico, non anime-first) | — |
| Auto-tracking / scrobbler | ❌ | ❌ | ❌ | ✅ ufficiale | ✅ streaming+media center | — |
| Raccomandazioni personalizzate | ✅ (voti/liste) | ✅ | ✅ (rating) | ⚠️ | ⚠️ | Zlvox ✅ mono-funzione / Kitsu ✅ community |
| Raccomandazioni legate al progresso reale | ⚠️ (da voti/liste, non progresso) | ⚠️ (da liste/voti, non progresso) | ⚠️ (da rating, non progresso) | ⚠️ parziale (auto) | ⚠️ | ❌ → **GAP** |
| Community nativa strutturata | ⚠️ forum/club datati | ✅ feed/recensioni (il migliore) | ✅ forum | ❌ | ⚠️ minimo | Reddit/Discord esterni, non strutturati |
| Discussione strutturata per stagione/episodio | ❌ | ⚠️ feed | ⚠️ thread forum | ❌ | ❌ | Reddit thread settimanale (spoiler non controllati) → **GAP** |
| Controllo anti-spoiler | ❓ (meccanismi forum da verificare) | ❌ | ❌ | ❌ | ❌ | ❌ tagging «not ideal» → **GAP** |
| Aggregazione streaming legale | ❓ | ❌ | ✅ partner industry | ⚠️ | ✅ centinaia di servizi | Kitsu ⚠️ solo USA |
| Lettura manga/webtoon | ⚠️ solo DB | ⚠️ solo DB | ✅ reading portal + publisher | ⚠️ | ❌ | — |
| API per sviluppatori | ⚠️ (controversia) | ✅ GraphQL gratuita | ❓ | ✅ | ✅ ampia | Kitsu ⚠️ / Zlvox ❌ |
| Qualità app mobile | ⚠️ ufficiale ma debole («features only on website») | ⚠️ nessuna ufficiale; UI/mobile lodata, tool di terze parti | ⚠️ | ❓ | ⚠️ | — |
| Shop ufficiale merchandise licensato | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ → **spazio bianco** (differenziante futuro P01) |
| Localizzazione community italiana/EU | ⚠️ sito multilingua | ❌ | ❌ | ❌ | ❌ | ❌ → angolo da testare |

> Nota correzione (audit G1, 2026-12-12): le celle ❌ significano «funzione integrata mancante»; meccanismi parziali o adiacenti possono esistere (es. tagging nei forum, raccomandazioni su liste/favoriti) e vanno riverificati cella-per-cella in P04/P06 prima delle scelte di design. Il gap strutturale (anti-spoiler per episodio integrato col tracking; raccomandazioni sul progresso reale di visione) resta difendibile.

### Gap emergenti (spazi bianchi)
1. **Community nativa strutturata per stagione/episodio con controllo anti-spoiler by design:** nessuno la ha (status quo = Reddit/Discord non strutturati e spoiler-non-controllati). Differenzianti P01 n. 1 e 3.
2. **Raccomandazioni legate al progresso reale di visione:** nessuno le lega al progresso reale di visione (MAL/AniList raccomandano da voti/liste; Simkl/Trakt dall'auto-tracking ma non anime-first). Differenziante P01 n. 2.
3. **Piattaforma unica anime-first** (scoperta+tracking+community+manga): ogni competitor è o database-dominante (MAL), social-dominante ma piccola (AniList), streaming-orientata (AP), multi-media (Simkl/Trakt) o mono-funzione (Zlvox). Differenziante P01 n. 4.
4. **Percorso verso shop ufficiale licensato:** assente in tutti i competitor. Differenziante P01 n. 5 (persona futura: collezionisti).
5. **Community localizzata italiana/EU:** nessun competitor domina l'angolo locale; l'anime in Italia cresce (La Stampa 01/2026) → differenziante P01 n. 6, ipotesi da testare.

I gap 1–3 sono i differenzianti centrali: verranno approfonditi in P02.3 (bisogni) e testati con utenti reali in P09/P11. I gap 4–5 diventano condizioni nel verdetto P02.5.

---

## 4. P02.3 — Bisogni degli utenti: ricerca secondaria + ipotesi da testare

### 4.1 Bisogni che emergono dalla ricerca secondaria (fonte per ciascuno)
1. **Esperienza mobile moderna**: AniList preferita per interfaccia/mobile/dark mode; MAL percepito datato («relic del 2001»), app ufficiale debole («useful features only on website», navigazione da migliorare — recensioni Google Play 2025). → gli utenti vogliono un'app di qualità; l'UI è un differenziante reale contro MAL.
2. **Controllo anti-spoiler per episodio**, decisivo per i seguaci di stagioni: thread Lemmy post-exodus da Reddit — le discussioni per episodio sono il valore principale, ma gli spoiler per episodi non ancora in onda sono il problema e il tagging è «not ideal». → bisogno strutturato di anti-spoiler, reale e non coperto da nessuno.
3. **Paralisi della scoperta** → raccomandazioni personalizzate: il tool Zlvox esiste proprio perché scorrere MAL/Reddit paralizza («migliaia di opzioni»); le raccomandazioni legate al progresso reale mancano a tutti (riga GAP della matrice). → bisogno di scoperta personalizzata.
4. **Community frammentata** → discussione strutturata per stagione/episodio: valore dei bot di discussione episodi di r/anime; thread settimanale desiderato ma non gestito; Discord sparpagliato. → community nativa strutturata = bisogno.
5. **Auto-tracking/scrobbler come comodità**: i punti forti apprezzati di Simkl (scrobbler ufficiale) e Trakt (auto-tracking streaming) sono l'assenza chez MAL/AniList. → bisogno di comodità (priorità media).
6. **Integrazione manga+anime**: il reading portal di Anime-Planet e il multi-media di Simkl coprono gli utenti cross-media; i tracker puramente anime lasciano scoperti i lettori di manga. → bisogno cross-media (priorità media).
7. **API/utenti power**: l'API GraphQL gratuita di AniList è lodata e developer-friendly; la controversy sull'API di MAL crea sfiducia. → ecosistema/API aperto è segnale di fiducia per gli hardcore (Marco).
8. **Affidamento e moderazione**: moderazione criticata sia su MAL che su AniList; moderazione community di AP contestata. → regole community chiare e moderazione attiva sono un gap di fiducia sfruttabile.
9. **Disponibilità a pagare dimostrata**: il VIP di Simkl (no ads, automazioni) e il freemium+VIP di Trakt mostrano disponibilità a pagare per automazione/no-ads; MAL monetizza dati B2B (non utenti). → modello premium sostenibile; evitare la fragilità delle donazioni (AniList).
10. **Angolo locale italiano**: «grande rinascita» dell'anime in Italia (La Stampa 01/2026), successi al cinema, community «curiosa e onnivora» (dati AJA), incassi anime in Italia tracciati → ipotesi di domanda locale non servita, da testare.

### 4.2 Ipotesi da testare con utenti reali (piano P09 beta / P11 attivazione)
- **H1 — Piattaforma unica**: un'unica app che combina scoperta+tracking+community batte i tool sparsi. Test (P09): retention dei beta-user che usano tutti e tre i moduli vs moduli singoli; interviste sulla frammentazione attuale.
- **H2 — Anti-spoiler**: il controllo spoiler per episodio è decisivo per i seguaci di stagioni. Test (P09): survey + uso dei tag spoiler in beta; metrica P11: numero di spoiler-report (target: vicino a zero).
- **H3 — Raccomandazioni sul progresso**: raccomandazioni legate al progresso reale di visione aumentano la retention vs raccomandazioni basate sui voti. Test (P09): A/B sul click-through delle raccomandazioni; correlazione con retention D7/D30.
- **H4 — Community locale**: la community italiana/EU ha domanda non servita. Test (P09/P11): formazione di community language-specific in beta; quota DI italiani nel DAU.
- **H5 — Premium**: disponibilità a pagare per feature avanzate (statistiche, automazione, no-ads). Test (P09): survey prezzi/pre-order; validazione economica in P05.
- **H6 — Shop ufficiale**: interesse per shop merchandise licensato (persona Sara/collezionisti futura). Test: survey interesse + test affiliazioni prima del licensing.

### 4.3 Metriche per P09/P11 (da misurare in beta/attivazione)
- Rapporto DAU/WAU; % utenti con interazione community (post/risposte per settimana); spoiler-report (target ~0); click-through delle raccomandazioni; intent di conversione premium; quota utenti italofoni; retention D7/D30.

Nota: il ROADMAP prevede questi test in P09 (beta) e P11 (attivazione) — le ipotesi restano **aperte** fino ad allora; questo file le registra come piano di validazione.

---

## 5. P02.4 — Opportunità e posizionamento

### 5.1 Opportunità di mercato (dati verificati)
- Spesa anime mondiale 2025 = ¥4,45T (+15,8% vs 2024 = crescita annua più rapida della storia del settore); revenue internazionale $16,1B (+17,2%) = 57,1% del totale; mercato totale ~$28B (dati AJA sull'anno fiscale 2025, presentati al TIFFCOM e riportati da Variety il 29/10/2026 e Cartoonbrew l'01/11/2026; la citazione precedente «ott 2025» era errata nell'anno). → L'opportunità è **reale e in crescita**; la componente internazionale è la maggioranza (giustifica l'angolo globale/EU).
- I pain point sono documentati dagli utenti stessi (recensioni Google Play, forum MAL/AniList, thread Lemmy, confronti 2026) → bisogni non inventati.
- Modelli di monetizzazione già provati dai competitor: VIP Simkl (automazione/no-ads), freemium+limiti Trakt, dashboard B2B MAL → esistono vie di ricavo multiple.

### 5.2 Dove si vince (gap × differenzianti P01)
**Posizionamento:** «l'unica piattaforma anime-first che unisce scoperta personalizzata, tracking e community strutturata anti-spoiler, con un percorso verso shop ufficiale licensato».
- Gap 1 (community strutturata + anti-spoiler): nessuno la ha; lo status quo (Reddit/Discord) è non strutturato e spoiler-non-controllato → differenziante P01 n. 1 e 3.
- Gap 2 (raccomandazioni sul progresso reale): non implementata da nessuno → differenziante P01 n. 2.
- Gap 3 (piattaforma unica anime-first): ogni competitor è database-dominante (MAL), social ma piccola (AniList), streaming-orientata (AP), multi-media (Simkl/Trakt) o mono-funzione (Zlvox) → differenziante P01 n. 4.
- Gap 4 (percorso shop ufficiale licensato): assente in tutti → differenziante futuro P01 n. 5 (monetizzazione indipendente dalla vendita dati, come MAL).
- Gap 5 (localizzazione italiana/EU): nessun competitor domina l'angolo locale; mercato italiano in crescita → differenziante P01 n. 6.

### 5.3 Segmenti target e beachhead
- **Ancora: Marco (hardcore)** — uso quotidiano, bisogno tracker, power-user API; è il nucleo di retention.
- **Driver community: Sara (seguace stagioni)** — discussione settimanale, controllo spoiler; genera i contenuti community.
- **Volume: Giulia (occasionale)** — scoperta senza sforzo; funnel d'ingresso via raccomandazioni.
- **Beachhead (nicchia iniziale):** seguaci di stagioni italiani + hardcore — abbastanza piccola da attivare una community densa, abbastanza grande da trattenere; testare H4 prima dell'espansione globale.

### 5.4 Rischi (e mitigazioni)
- **Effetti di rete / moat dati:** MAL ha ~20M utenti e 1,2 mld record → NON competere testa sulla dimensione del DB; competere su UX, community, integrazione (strategia dati da validare in P03).
- **Cold-start community:** community vuota uccide il prodotto → piano di attivazione prima del lancio (P11.2); seed dai beachhead.
- **Sostenibilità monetizzazione:** modello donazioni di AniList fragile → scegliere premium/ads/partnership (validare in P05); evitare la monetizzazione B2B dati che allontana gli utenti (lettura della percezione su MAL).
- **Dependenza dai dati:** catalogazione/immagini devono venire da fonti lecite/licenziate → vincolo duro per P03 (se non fattibile, il prodotto non è realizzabile come immaginato).
- **Ipotesi non ancora testate:** H1–H6 restano aperte fino a P09/P11 → il verdetto è condizionale (vedi §6).

### 5.5 Statement di posizionamento (da testare in P09)
«L'unica piattaforma anime-first che combina scoperta personalizzata, tracking e community strutturata anti-spoiler, con un percorso verso shop ufficiale licensato — costruita per gli appassionati di anime italiani/EU prima.»
Test: messaging della beta P09 + interviste; se H1–H3 falliscono → trigger di riposizionamento (vedi §6).

---

## 6. P02.5 — Verdetto di validazione

**Verdetto: GO-CONDIZIONALE** (procedere con condizioni scritte sotto).

### Perché go (opportunità reale e colmabile)
1. Mercato reale e in crescita: ¥4,45T nel 2025 (+15,8%, crescita annua più rapida della storia del settore), ~$28B totale, internazionale 57,1% (§5.1, fonti citate).
2. Pain point documentati dagli utenti stessi (§4.1) — bisogni non inventati.
3. Esistono 5 spazi bianchi (§3), nessuno coperto da un player dominante integrato: i competitor più vicini hanno limiti strutturali (MAL datato e monetizza dati B2B; AniList piccola e senza monetizzazione; AP lenta; Simkl/Trakt non anime-first; Zlvox mono-funzione).
4. Modelli di monetizzazione già provati (VIP Simkl, freemium Trakt, B2B MAL) → vie di ricavo multiple.
5. Differenziazione dai competitor documentata per ogni differenziante P01 (§5.2).

### Condizioni (da verificare prima del lancio)
- **C1 — Fattibilità dati (vincolo duro):** catalogazione e immagini da fonti lecite/licenziate devono essere verificate in P03. Se non fattibile → il prodotto non è realizzabile come immaginato (trigger no-go/pivot).
- **C2 — Differenziazione validata con utenti reali:** ipotesi H1–H3 (piattaforma unica, anti-spoiler, raccomandazioni sul progresso) testate nella beta P09 con le metriche §4.3; se falliscono → trigger di riposizionamento (§5.5).
- **C3 — Piano di attivazione community prima del lancio (P11.2)** per evitare il cold-start; beachhead = seguaci di stagioni italiani + hardcore (§5.3).
- **C4 — Modello economico sostenibile verificato in P05:** premium/ads/partnership coprono i costi; evitare la fragilità donazioni (AniList) e la monetizzazione dati B2B (percezione negativa verso MAL).
- **C5 — Non competere testa a testa con MAL sulla dimensione del DB:** competere su UX, community, integrazione; strategia dati definita in P03.

### Trigger (se le condizioni falliscono)
- C1 fallisce → no-go o pivot verso un modello senza catalogo proprietario (es. tool community-only su dati utente) — decisione in P03.
- C2 fallisce (H2 anti-spoiler o H3 raccomandazioni non apprezzate) → riposizionamento senza quei pilastri, re-test in beta.
- C3 fallisce (community non si forma nel beachhead) → pivot verso prodotto tracker-first, community secondaria.

### Gate G1
- G1 richiede: P01+P02 completati + opportunità reale con differenziazione dai concorrenti. P01 ✅ (Product Charter v1), P02 ✅ (questo file, verdetto registrato). Opportunità verificata reale (§5.1) e differenziata (§3, §5.2). → **G1 superato**, registrato qui e aggiornato nel tracker §8 di ROADMAP.md.

## 7. Decisioni ed esiti
- **D1:** verdetto = GO-CONDIZIONALE (non go incondizionato): le ipotesi differenziante H1–H6 restano da testare con utenti reali; condizioni C1–C5 scritte sopra.
- **D2:** beachhead = seguaci di stagioni italiani + hardcore; espansione globale dopo il test H4.
- **D3:** non competere sulla dimensione del DB contro MAL; differenziare su UX anime-first + community strutturata + anti-spoiler + raccomandazioni sul progresso.
- **D4:** percorso monetizzazione = premium/ads/partnership (validare in P05); shop come percorso futuro licensato (evoluzione P01); evitare la vendita dati B2B.
- **Esito:** P02 completato; file autocontenuto; tutte le sotto-fasi P02.1–P02.5 spuntate; gate G1 registrato.

## 8. Mappatura criteri di done (ROADMAP) + registrazione G1
- Criterio di done (ROADMAP §3): «verdetto registrato e motivato» → ✅ soddisfatto da §6 (GO-CONDIZIONALE motivato + condizioni C1–C5).
- P02.1 scheda per ciascun concorrente → ✅ §2 (MAL, AniList, Anime-Planet, Simkl, Trakt + Kitsu, Zlvox, status quo Reddit/Discord).
- P02.2 matrice funzionalità vs gap → ✅ §3 (15 funzioni, 5 gap emergenti).
- P02.3 bisogni + ipotesi da testare (piano P09/P11) → ✅ §4 (10 bisogni con fonti, H1–H6, metriche).
- P02.4 opportunità e posizionamento → ✅ §5.
- P02.5 verdetto con condizioni scritte → ✅ §6.
- Gate G1 (ROADMAP §8): P01+P02 completati + opportunità reale con differenziazione → ✅ registrato qui e aggiornato nel tracker §8 di ROADMAP.md (P02 → ✅).
- Nota: le ipotesi H1–H6 restano **aperte** fino ai test in P09/P11 (il ROADMAP prevede quei test); questo file è il record di riferimento per P02.