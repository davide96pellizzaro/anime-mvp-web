# P04 — Scope dell'MVP

**Punto:** P04 · **Fase blueprint:** 1 (checklist "Definire le funzionalità della prima versione") · **File:** `P04/P04-scope-mvp.md`
**Stato:** ✅ COMPLETATO — tutte le sotto-fasi P04.1–P04.4 eseguite e riportate in questo file (scope v1.0 bloccato). Gate G3 in attesa di P05.
**Gate:** G3 — **non superabile da P04 da solo**: G3 richiede P04 + P05 completati (scope bloccato + modello business v1). Questo file blocca lo scope; il modello è P05.
**Timing stimato:** Mese 1–3 (ROADMAP §4/§6)
**Input:** `blueprint.progetto.md` (lista funzionalità MVP, navigazioni, algoritmo, architettura) + P01 (`P01/P01-visione-e-prodotto.md` — Product Charter v1) + P02 (`P02/P02-ricerca-e-validazione.md` — gap, ipotesi H1–H6, condizioni C2/C3) + P03 (`P03/P03-fonti-dati-e-licenze.md` — vincoli dati: **dataset proprio backbone (seed+IA) + arricchimento esterno opportunistico MAL/Jikan** (AniList solo post-autorizzazione), hotlink immagini, rate limit; decisione D7/§6.6 del 2026-12-14).

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

Questo file è autocontenuto: contiene input, vincoli e criteri senza dipendere dalla memoria della chat.

- **Obiettivo P04:** bloccare **cosa contiene la release 1** dell'app (voce checklist Fase 1 blueprint: «Definire le funzionalità della prima versione» → coperta da P04, ROADMAP §5).
- **Vincolo dati rigido (P03 D1–D7, §6.6):** catalogo = **dataset proprio backbone** (seed locale + arricchimento IA con verifica/deduplica) + **arricchimento esterno opportunistico** (MAL REST ≤1–2 req/s, Jikan dev/test; AniList solo dopo autorizzazione email contact@anilist.co — Regola 5 ToU); immagini **hotlink dai CDN provider** (no hosting proprio, no mirroring permanente, no hoarding); rate limit AniList attualmente **30 req/min** (degradato, raise non accettati); se la clausola 5 AniList è negativa → AniList esce dall'arricchimento, **catalogo/scope invariati** (backbone). Kitsu = **scartato** (decisione 2026-12-14: verifica ToS fallita — §1.3/§4 vietano estrazione in tracker; vedi P03 §5.4; nel codice P08 resta `KITSU_ENABLED=false`).
- **Vincolo di mercato (P02):** non competere con MAL sulla dimensione del DB (~20M utenti) → usare API esistenti + cache propria (C5). Differenzianti da coprire nella release 1: community strutturata (gap 1), anti-spoiler (gap 3), raccomandazioni sul progresso reale (gap 2). Ipotesi **H1–H3 da testare in beta P09 (condizione C2)** → la release 1 deve contenere i moduli necessari a testarle (piattaforma unica, controllo spoiler, raccomandazioni su progresso).
- **Vincolo di prodotto (P01 D4):** priorità MVP = **scoperta + tracking** come valore immediato; community/anti-spoiler come differenziante di medio termine. Personas operative: Giulia (occasionale), Marco (hardcore), Sara (seguace stagioni). Posizionamento: «anime-first, community-driven».
- **Definizione di done (ROADMAP §3 P04):** le 4 sotto-fasi P04.1–P04.4 eseguite e riportate in questo file; documento di scope **bloccato** e pronto da riportare in P06, P07, P08.
- **Output atteso:** scope v1.0 bloccato (Must/Should/Could/Won't) + definizione release 1 (schermate, flussi, criterio di «fatto») + vincoli da portare in P05 (business), P06 (design), P07 (architettura), P08 (sviluppo).
- **Metodo:** ragionamento sui documenti esistenti (blueprint, P01, P02, P03); nessun dato di mercato nuovo inventato; ogni scelta di scope ha una motivazione scritta.

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [x] P04.1 — Inventario funzionalità dal blueprint (MVP + evoluzioni + espensioni). → completata in §2
- [x] P04.2 — Prioritizzazione MoSCoW (must/should/could/won't) con criteri (valore utente, costo, dipendenza dai dati). → completata in §3
- [x] P04.3 — Definizione release 1: schermate, flussi, criterio di "fatto". → completata in §4
- [x] P04.4 — Documento di scope bloccato (da riportare in P06, P07, P08). → completata in §5

> Le sezioni §2–§5 sono riempite al completamento di ogni sotto-fase (ricalico degli esiti nel file). §6 decisioni/esiti e §7 mappatura criteri di done + stato gate G3 a chiusura del punto.

---

## 2. P04.1 — Inventario funzionalità dal blueprint

**Fonti inventory:** `blueprint.progetto.md` § Funzionalità dell'App (Versione iniziale MVP = 11 voci; Evoluzioni successive = 8 voci; Espensioni future = 4 voci) + § Architettura Tecnica (panoramica: pannello amministratore) + § Struttura dell'App (navigazione 6 tab) + § Algoritmo di Raccomandazione.

### 2.1 Tabella A — Funzionalità MVP (blueprint «Versione iniziale», 11 voci)

| ID | Funzionalità (blueprint) | Cosa implica | Dipendenza dati (P03/P07) | Persona/bisogno (P01/P02) | Differenziante/ipotesi servita |
|---|---|---|---|---|---|
| F1 | Registrazione e profilo | Account (email), profilo personale, auth foundation per tutti i moduli | DB proprio (utenti) | Tutte (base) | — |
| F2 | Catalogo anime completo | Catalogo proprio (backbone seed+IA enrichment) + arricchimento esterno (MAL/Jikan; AniList post-autorizzazione); titoli, stagioni, episodi, generi, date, status, score, relazioni | DB proprio (P03 §6.6/D7); campi provider per arricchimento (P03 §3.2); NO DB nativo da zero (C5) | Tutte; combustible del prodotto | Gap 3 (piattaforma unica anime-first) |
| F3 | Ricerca e filtri avanzati | Filtri: genere, stagione/anno, format, status, score, popularity; ricerca titoli (romaji/english/native) | Campi AniList disponibili; indice sul catalogo sincronizzato | Giulia (scoperta senza sforzo), Marco | Gap 3 |
| F4 | Schede dettagliate | Cover hotlink CDN, sinossi, metadati, relazioni (sequel/prequel), rating summary, ingresso community, link streaming esterno | Cover hotlink (P03 D5); dati sync F2 | Tutte (hub centrale) | — |
| F5 | Watchlist (da vedere) | Libreria con stati: da vedere / in corso / visti | DB proprio (progressi utente) | Marco (tracking unificato), Giulia | Gap 3 (unificazione vs tool sparsi) |
| F6 | Tracking degli episodi | Progresso per episodio, persistito su backend | DB proprio | Marco, Sara | **Gap 2** (raccomandazioni sul progresso reale) — abilita H3 |
| F7 | Valutazioni e recensioni | Rating proprio + review testuale; score sorgente (AniList `averageScore`) per display | DB proprio (voti/review) + score sorgente | Marco (valuta tutto), community | — |
| F8 | Raccomandazioni personalizzate | Algoritmo v1 (blueprint §algoritmo): preferenze iniziali + valutazioni/progresso + anime simili; «utenti simili» = filtro successivo (evoluzioni) | Campo AniList `recommendations` + similarità generi + progresso F6 | Giulia (funnel d'ingresso), tutte | **Gap 2** — abilita H3 |
| F9 | Classifiche della community | Ranking da rating/popularity/attività community | Aggregazione DB proprio + popularity sorgente | Sara/Marco (social proof) | — |
| F10 | Discussioni su piattaforme streaming (link esterni) | Thread/link per titolo verso servizi streaming legali; NO streaming in-app (P01 «cosa NON fa») | **Nessuna API fornisce link streaming** (AniList/MAL no; TMDB esclusa; Trakt anime parziale) → link user-provided + curation stagionale manuale | Giulia/Sara (dove vederlo) | — |
| F11 | Community base (discussioni e commenti) | Thread discussione per anime + commenti; moderazione base | DB proprio (post/commenti/segnalazioni) | Sara (discussione strutturata), Marco | **Gap 1** (community nativa strutturata) — abilita H1 |

### 2.2 Tabella B — Evoluzioni successive (blueprint, 8 voci) → destinazione roadmap

| ID | Evoluzione (blueprint) | Destinazione |
|---|---|---|
| E1 | Feed social completo (stile Threads) | P12.1 |
| E2 | Discussioni per stagioni ed episodi | P12.1 |
| E3 | Discussioni su personaggi e tematiche | P12.1 |
| E4 | Algoritmo avanzato (utenti simili) | P12.2 (P07.5 v1 copre preferenze+progresso+anime simili, NON utenti simili) |
| E5 | Eventi, sfide e attività community | P11.2 / P12.3 |
| E6 | Notifiche personalizzate | Post-MVP (candidata Could per release 1.x — minima: «nuovo episodio dei titoli seguiti») |
| E7 | Statistiche approfondite | Premium (blueprint §monetizzazione: premium = funzioni avanzate, statistiche, personalizzazioni) → P05.2/P11.3 |
| E8 | Moderazione e strumenti anti-spoiler | Strumenti **avanzati** → P12.3; marcatore spoiler **base** serve in beta per test H2 (C2) → candidato addition in §3 |

### 2.3 Tabella C — Espensioni future (blueprint, 4 voci) → tutte fuori release 1

| ID | Espansione (blueprint) | Destinazione |
|---|---|---|
| X1 | Shop ufficiale merchandise licensato | P12.4 |
| X2 | Collaborazioni brand/distributori | P12.5 |
| X3 | Edizioni speciali/prodotti esclusivi | P12.5 |
| X4 | Eventi online e partnership | P12.5 (+ P11.4 affiliazioni/partnership) |

### 2.4 Tabella D — Voci trasversali non nella lista funzionalità ma richieste

| ID | Voce | Fonte blueprint | Nota scope |
|---|---|---|---|
| T1 | Pannello amministratore (gestione catalogo, segnalazioni, statistiche) | §Architettura (panoramica) + ROADMAP P07.7 | **Moderazione minima** (coda segnalazioni, nascondi/rimuovi contenuto, ban) è richiesta fin dal giorno 1 perché la community (F11) parte subito; gestione catalogo NON serve (catalogo da sync API, non manuale); statistiche admin differite |
| T2 | Navigazione 6 tab (Home, Esplora, Ricerca, Libreria, Community, Profilo) | §Struttura dell'App | Struttura per le schermate release 1 → dettaglio in P04.3/P06 |
| T3 | Analytics/eventi minimi | implicito da P02 condizione C2 (test H1–H3 in beta P09) | Requirement trasversale: baseline eventi (click raccomandazioni, interazioni community, spoiler mark) per le metriche beta §4.3 P02 |
| T4 | Manga / cross-media | NON nella lista MVP blueprint (catalogo = «anime») | decisione scope: release 1 **anime-only**; bisogno cross-media (P02 §4.1 n.6, priorità media) → evoluzione futura |

> Verifica done-criteria P04.1: inventariate tutte le 11 voci MVP + 8 evoluzioni + 4 espensioni + 4 voci trasversali dal blueprint, con dipendenze dati (P03), bisogni (P01/P02) e differenzianti/ipotesi servite. ✅

---

## 3. P04.2 — Prioritizzazione MoSCoW

### 3.1 Criteri di valutazione (per ogni funzionalità)

- **V — Valore utente** (alto/medio/basso): legato alle personas (Giulia/Marco/Sara) e ai bisogni documentati in P02 §4.1 (paralisi della scoperta, tracking disperso, community frammentata, spoiler non controllati, raccomandazioni non personali).
- **C — Costo di implementazione** (basso/medio/alto): sforzo ingegneristico in P08 (schermate, backend, sync, moderazione, algoritmo).
- **D — Dipendenza dai dati** (da P03): fonte disponibile (campi AniList ✅, DB proprio, contenuto community-generated, curation manuale), rate limit, vincoli di licenza.
- **T — Test di validazione**: la release 1 deve contenere questa funzionalità per testare le ipotesi H1–H3 nella beta P09 (condizione C2 di P02)?

**Regole dei bucket:**
- **Must** = senza questa la release 1 non ha valore né valida le ipotesi → esce solo se il prodotto perde senso.
- **Should** = valore alto e costo gestibile → obiettivo se la capacità lo consente; decisibili a freeze P08.
- **Could** = stretch → solo se tempo/capacità residui; rimandabili senza danno al value proposition.
- **Won't** = esplicitamente FUORI release 1, con destinazione scritta (evoluzione/P12/premium/confine permanente).

### 3.2 Tabella MoSCoW — funzionalità MVP + addition beyond blueprint

| ID | Funzionalità | V | C | D | T (H1–H3) | **MoSCoW** | Motivazione |
|---|---|---|---|---|---|---|---|
| F1 | Registrazione e profilo | Alta | Bassa–Media | DB proprio | Sì (tutti i test richiedono account) | **Must** | Foundation; nessun valore senza auth |
| F2 | Catalogo anime completo (dataset proprio backbone + arricchimento) | Alta | Media (sync layer, rate limiter arricchimento) | Dataset proprio backbone + arricchimento MAL/Jikan (P03 D7/§6.6) | Sì (scoperta/tracking su catalogo reale) | **Must** | Combustibile del prodotto; vincolo C5 rispettato (no DB nativo) |
| F3 | Ricerca e filtri avanzati | Alta | Bassa–Media | Campi AniList ✅ + indice sync | Sì (H1 piattaforma unica) | **Must** | Scoperta attiva per Giulia/Marco; costo basso sui dati già sincronizzati |
| F4 | Schede dettagliate | Alta | Bassa–Media | Cover hotlink (P03 D5) + dati F2 | Sì (hub di tutti i flussi) | **Must** | Hub centrale: da lì partono libreria, voti, community, streaming link |
| F5 | Watchlist (da vedere/in corso/visti) | Alta | Bassa | DB proprio | Sì (H1: tracking nel test piattaforma) | **Must** | Pain «tracking disperso» (P01 D4: priorità immediata) |
| F6 | Tracking episodi | Alta | Media | DB proprio | Sì (**H3**: raccomandazioni sul progresso) | **Must** | Differenziante gap 2; abilita il test più differenziante |
| F7 | Valutazioni e recensioni | Alta | Media | DB proprio + score sorgente | Sì (H1 interazione; alimenta F8/F9) | **Must** | Valore community + input algoritmo; Marco valuta tutto |
| F8 | Raccomandazioni personalizzate v1 | Alta | Media–Alta | Campo `recommendations` AniList + similarità generi + progresso F6 | Sì (**H3**) | **Must** (scope v1 limitato: preferenze+progresso+anime simili; NO utenti simili) | Differenziante gap 2 + funnel d'ingresso Giulia; algoritmo v1 = spec P07.5 ridotta |
| F9 | Classifiche community | Medio–Alta | Bassa | Aggregazione DB proprio + popularity | No | **Should** | Valore engagement ma NON necessario per H1–H3 → declassata da MVP-lista blueprint a Should (costo basso: esce se capacità consenta) |
| F10 | Discussioni streaming (link esterni) | Media | Media | **Nessuna API fornisce link streaming** → user-provided + curation manuale stagionale | No | **Should** | Bisogno reale «dove vederlo» ma dipendenza dati debole; confine P01: solo link esterni, no streaming in-app |
| F11 | Community base (thread + commenti per anime) | Alta | Media | DB proprio | Sì (**H1**) | **Must** | Differenziante gap 1; la beta deve avere community per testare H1 |
| A1 | **Anti-spoiler base** (marcatore spoiler su post/commenti, contenuto nascosto dietro click, segnalabile) — addition oltre blueprint | Alta (Sara) | Bassa–Media | DB proprio (flag post) | Sì (**H2**, condizione C2) | **Should** | Il blueprint colloca gli anti-spoiler nelle evoluzioni, MA C2 richiede un meccanismo testabile in beta P09 → addition minima; strumenti avanzati → P12.3 |
| A2 | **Moderazione minima** (coda segnalazioni, nascondi/rimuovi, ban) — addition (da T1) | Alta (fiducia, bisogno n.8 P02) | Bassa | DB proprio | Sì (community pulita = test H1/H2 credibili) | **Must** | Community dal giorno 1 senza moderazione = rischio fiducia (P02 bisogno 8); pannello admin completo (gestione catalogo, statistiche) differito |
| A3 | **Lingua italiana first** (UI in italiano, architettura i18n-ready) — addition | Medio–Alta (beachhead H4) | Bassa (copy) + previsione architetturale | — | Parziale (H4 quota italofoni) | **Should** | Beachhead = seguaci stagioni italiani + hardcore (P02 §5.3); inglese differito |
| A4 | Import/sync liste esterne (AniList/MAL OAuth import) — addition | Medio–Alta (Marco: costo di switch) | Media–Alta | OAuth2 disponibile (P03 §6.3) ma rate limit + mapping | No | **Could** | Abbassa la barriera di migrazione per Marco ma non serve per H1–H3 → stretch |
| A5 | Notifiche minima («nuovo episodio dei titoli seguiti») — da E6 | Media (Sara) | Bassa–Media | DB proprio + scheduler | No | **Could** | Il blueprint la colloca nelle evoluzioni; versione minima utile per seguaci → stretch |
| T3 | Analytics/eventi minimi (baseline metriche beta) — trasversale | Alta (validazione) | Bassa | Strumenti propri | Sì (metriche C2/P02 §4.3) | **Must** (trasversale) | Senza baseline eventi i test H1–H3 in beta non sono misurabili → requisito su F8/F11, non feature a sé |

### 3.3 Won't (esplicitamente fuori release 1, con destinazione)

| ID | Voce | Perché fuori | Destinazione |
|---|---|---|---|
| W1 | Feed social completo stile Threads (E1) | Costo alto, community fredda all'avvio (rischio P02) | P12.1 |
| W2 | Discussioni strutturate per stagione/episodio (E2) | Struttura pesante (thread per episodio + moderazione) → MVP ha thread per anime; marcatore spoiler base (A1) copre il minimo per H2 | P12.1 |
| W3 | Discussioni personaggi/tematiche (E3) | Volume contenuti basso senza community densa | P12.1 |
| W4 | Algoritmo avanzato con utenti simili (E4) | «Filtri successivi» nel blueprint stesso; costo/altezza dati; v1 (F8) già differenziante | P12.2 |
| W5 | Eventi, sfide, attività community (E5) | Attivazione community = P11.2 prima del lancio | P11.2 / P12.3 |
| W6 | Statistiche approfondite (E7) | Blueprint le assegna al premium | P05.2 / P11.3 (funzione premium) |
| W7 | Strumenti anti-spoiler avanzati (E8) | A1 base basta per H2; avanzati = ecosistema maturo | P12.3 |
| W8 | Shop ufficiale merchandise (X1) | Fase lunga termine; licenze da verificare | P12.4 |
| W9 | Collaborazioni brand, edizioni speciali, eventi online (X2–X4) | Dipendono da trazione/lancio | P12.5 / P11.4 |
| W10 | Manga / cross-media (T4) | Lista MVP blueprint = catalogo anime only; bisogno cross-media priorità media | Evoluzione futura (decisione post-MVP) |
| W11 | Auto-tracking / scrobbler | Forza di Simkl/Trakt ma non blueprint MVP; engineering pesante + dipendenza fonti; value per Marco ma non per H1–H3 | Evoluzione futura (candidata release 1.x) |
| W12 | Streaming di contenuti | **Confine permanente** (P01 §5: solo link esterni; no contenuti non autorizzati/piracy) | Mai — confine di prodotto |
| W13 | Monetizzazione dati B2B | **Confine permanente** (P02 D4: evitare percezione MAL) | Mai — confine di modello |

### 3.4 Riepilogo bucket

- **Must (10 + 1 trasversale):** F1, F2, F3, F4, F5, F6, F7, F8 (v1 limitata), F11, A2 + T3 (analytics trasversale).
- **Should (4):** F9, F10, A1, A3.
- **Could (2):** A4, A5.
- **Won't (13):** W1–W13 con destinazione (P11/P12/premium/confine permanente).

> Verifica done-criteria P04.2: ogni funzionalità dell'inventario ha un bucket con criteri V/C/D/T e motivazione scritta; le due addition oltre la lista blueprint (A1 anti-spoiler base, A3 lingua italiana) sono giustificate dalle condizioni C2/H2 e dal beachhead H4; le declassazioni rispetto alla lista MVP blueprint (F9→Should, F10→Should con vincolo dati) hanno motivazione. ✅

---

## 4. P04.3 — Definizione release 1: schermate, flussi, criterio di «fatto»

### 4.1 Schermate release 1 (struttura 6 tab del blueprint + schermo trasversali)

| # | Schermata | Tab/posizione | Funzionalità coperte | Note scope |
|---|---|---|---|---|
| S1 | Onboarding: registrazione/login email + preferenze iniziali (generi/temi/preferiti) | Flusso iniziale | F1, input F8 | Preferenze alimentano algoritmo v1; copy IT-first (A3); flusso a basso attrito (funnel Giulia) |
| S2 | Home | Tab 1 | F8 raccomandazioni v1, Highlights stagionali dal catalogo sync, accesso attività community; CTA libreria | Click raccomandazioni tracciati (T3/H3) |
| S3 | Esplora | Tab 2 | F2 catalog browsing (stagione/anno/format/status/genere), F9 classifiche (Should) | Dati dal catalogo sincronizzato; cover hotlink |
| S4 | Ricerca | Tab 3 | F3 ricerca titoli (romaji/english/native) + filtri avanzati | Indice sul catalogo sincronizzato |
| S5 | Schede dettaglio anime | Trasversale (da S2–S4, S6, S7) | F4 hub: cover, sinossi, metadati, relazioni, rating summary, ingresso community, link streaming esterno; azioni: stato watchlist, voto, tracking episodio | NO streaming in-app (W12): solo link esterni |
| S6 | Libreria | Tab 4 | F5 watchlist (da vedere/in corso/visti) + F6 tracking episodi | Progresso persistito su backend; alimenta F8 |
| S7 | Community | Tab 5 | F11 thread+commenti per anime; A1 marcatore spoiler; F9 classifiche (Should) | Segnalabile → coda moderazione (A2) |
| S8 | Profilo | Tab 6 | F1 profilo personale, F7 voti/recensioni propri, impostazioni (lingua) | IT-first (A3); i18n-ready |
| S9 | Moderazione minima (admin) | Pannello web esterno o sezione ristretta | A2: coda segnalazioni, nascondi/rimuovi, ban | Minima; gestione catalogo e statistiche admin differite |

> 9 schermate minime per la release 1; S5 (dettaglio) è l'hub centrale. Le feature Should (F9 classifiche dentro S3/S7; F10 link streaming dentro S5) entrano solo se la capacità lo consente al freeze P08.

### 4.2 Flussi principali

- **Flusso 1 — Scoperta:** Home/Esplora/Ricerca → S5 dettaglio → aggiunge a watchlist (F5). Personas: Giulia, Marco.
- **Flusso 2 — Tracking:** S6 libreria → marca episodio visto (F6) → progresso persistito → alimenta raccomandazioni (F8/H3). Personas: Marco, Sara.
- **Flusso 3 — Valutazione:** S5 → voto proprio + review testuale (F7) → visibile nel thread/profilo.
- **Flusso 4 — Community:** S5 → S7 thread → commento (con A1 marcatore spoiler) → segnalazione → coda moderazione A2. Persona: Sara.
- **Flusso 5 — Raccomandazioni:** S1 preferenze + progresso → S2 raccomandazioni → click → S5 (click tracciato per metrica T3/H3).
- **Flusso 6 — Dove vederlo:** S5 → link esterno a servizio streaming legale (F10 Should; link user-provided + curation stagionale manuale) → nessuna riproduzione in-app.
- **Flusso 7 — Onboarding/auth:** S1 registrazione/login → preferenze → prime raccomandazioni (F8).

### 4.3 Criterio di «fatto» per funzionalità (verificabile)

**Must:**
- **F1:** registrazione/login email funzionante; sessione persistita; profilo modificabile.
- **F2:** catalogo dal dataset proprio (backbone seed+IA enrichment; arricchimento MAL/Jikan opportunistico); campi titolo/stagioni/episodi/generi/date/status/score/relazioni presenti; cache TTL 24–48h; immagini hotlink; rate limiter client-side attivo (arricchimento: MAL ≤1–2 req/s; AniList 30/min solo post-autorizzazione).
- **F3:** ricerca restituisce risultati su romaji/english/native; filtri genere/stagione-anno/format/status/score/popularity funzionanti sul catalogo sincronizzato.
- **F4:** S5 mostra cover, sinossi, metadati, relazioni, rating summary, ingresso community, link streaming esterno.
- **F5:** stati da vedere/in corso/visti impostabili e persistiti per utente.
- **F6:** progresso per episodio persistito su backend; visibile in libreria; usato da F8.
- **F7:** voto proprio + review testuale salvati/mostrati; score sorgente (`averageScore`) mostrato.
- **F8:** algoritmo v1 = preferenze iniziali + valutazioni/progresso + anime simili (similarità generi + campo `recommendations` AniList); mostrato in Home; click tracciati. NO «utenti simili» (→P12.2).
- **F11:** thread+commenti per anime attivi; controllo base spam; A1 marcatore spoiler nasconde il contenuto dietro click; segnalabile.
- **A2:** coda moderazione funzionante end-to-end: segnalazione → nascondi/rimuovi → ban; pannello admin minimo accessibile.
- **T3:** baseline eventi attivi (click raccomandazioni, interazioni community, spoiler mark) → metriche beta P02 §4.3 misurabili (DAU/WAU, % interazione community, spoiler-report ~0, click-through raccomandazioni, intent conversione premium, quota italofoni, retention D7/D30).

**Should (decisione a freeze P08):**
- **F9:** classifiche community (rating/popularity/attività) visibili in Esplora/Community.
- **F10:** link streaming esterni per titolo con curation stagionale manuale; no streaming in-app.
- **A1:** marcatore spoiler usabile e testabile in beta (H2/C2): uso tag misurabile, spoiler-report target ~0.
- **A3:** UI interamente in italiano; architettura i18n-ready (stringhe externalizzate).

**Could (solo se capacità residua, non bloccanti):**
- **A4:** import liste esterne via OAuth2 AniList/MAL.
- **A5:** notifica minima «nuovo episodio dei titoli seguiti».

### 4.4 La release 1 NON è (scope negativo esplicito)

- NO manga/cross-media — solo anime (W10/T4).
- NO streaming di contenuti / NO contenuti non autorizzati o piracy (W12 — confine permanente).
- NO monetizzazione dati B2B (W13 — confine permanente).
- NO funzioni premium in release 1 — modello di business = P05 (release 1 free; assi monetizzazione definiti dopo, nel rispetto dello scope).
- NO feed social stile Threads, NO discussioni strutturate per stagione/episodio, NO discussioni personaggi/tematiche (W1–W3 → P12.1).
- NO algoritmo «utenti simili» (W4 → P12.2).
- NO eventi/sfide/attività community (W5 → P11.2/P12.3).
- NO statistiche approfondite (W6 → premium P05.2/P11.3).
- NO strumenti anti-spoiler avanzati (W7 → P12.3); solo base A1.
- NO shop/collaborazioni brand/edizioni speciali (W8/W9 → P12.4/P12.5).
- NO auto-tracking/scrobbler (W11 → evoluzione futura).
- NO pannello admin completo (gestione catalogo, statistiche) — solo moderazione minima A2.
- NO UI inglese (IT first; EN differito).

### 4.5 Hook di validazione (condizione C2 — beta P09)

La release 1 deve contenere i moduli per testare H1–H3 fin dal giorno 1 della beta: **piattaforma unica** (scoperta+tracking+community+raccomandazioni tutti presenti), **controllo spoiler** (A1), **raccomandazioni sul progresso** (F6+F8+T3). Le metriche P02 §4.3 sono tracciate dal lancio della beta. Se H1–H3 falliscono → trigger riposizionamento (C2).

> Verifica done-criteria P04.3: schermate S1–S9 sulla struttura 6 tab, flussi 1–7, criterio di «fatto» per ogni funzionalità Must/Should/Could, scope negativo esplicito, hook di validazione C2 mappati. ✅

---

## 5. P04.4 — Documento di scope bloccato (v1.0)

### 5.1 Dichiarazione di scope bloccato

**Scope v1.0 — BLOCCATO** (data freeze documentale: 2026-12-13 · stato: ✅):

- **Must (presenti in release 1):** F1 registrazione/profilo · F2 catalogo (dataset proprio backbone + arricchimento) · F3 ricerca+filtri avanzati · F4 schede dettaglio · F5 watchlist · F6 tracking episodi · F7 valutazioni/recensioni · F8 raccomandazioni v1 (limitate) · F11 community base · A2 moderazione minima · T3 analytics baseline (trasversale).
- **Should (decisione a freeze P08, entrano se la capacità consente):** F9 classifiche community · F10 discussioni streaming link esterni · A1 anti-spoiler base · A3 lingua italiana first.
- **Could (stretch, solo capacità residua, non bloccanti):** A4 import liste esterne · A5 notifiche minima.
- **Won't (fuori release 1):** W1–W13 (§3.3) con destinazione scritta; **W12/W13 = confini permanenti** (mai rivedibili).

### 5.2 Carry-forward (da riportare nei punti successivi)

**→ P05 (modello di business):**
- Release 1 è FREE: nessuna funzione premium nello scope v1.0; premium (blueprint: funzioni avanzate, statistiche, personalizzazioni) = fase successiva (E7/W6 → P05.2/P11.3).
- Assi monetizzazione da valutare in P05: premium, ads non invasive (free tier), partnership, affiliazioni (P11.4), shop futuro (gap 4, P12.4) — tutti devono rispettare lo scope bloccato e i confini permanenti (no streaming, no monetizzazione dati B2B).
- Vincolo legale dati (P03): MVP free + ads non invasive = **non-commercial** sotto MAL §1(i) → nessuna written authorization richiesta per il MVP; l'authorization MAL §3(a)(xiv) serve solo al momento del revenue (premium/ads monetizzate) → timing da gestire in P05/P11.
- H5 (willingness to pay) si misura in beta con scope v1.0 (intent conversione premium, survey prezzo/pre-order).

**→ P06 (design UI/UX):**
- Struttura navigazione 6 tab (Home, Esplora, Ricerca, Libreria, Community, Profilo) + schermate S1–S9 (§4.1).
- S5 (dettaglio) = hub centrale: da lì partono libreria, voti, community, streaming link.
- Copy in italiano (A3); architettura i18n-ready (stringhe externalizzate) per future localizations.
- UX anti-spoiler base (A1): marcatore spoiler, contenuto hidden behind click, segnalabile — pattern UI da progettare.
- Onboarding con preferenze iniziali (input F8) da progettare come flusso a basso attrito.

**→ P07 (architettura dati e algoritmi):**
- Sync layer (decisione 2026-12-14): dataset proprio backbone (seed locale+IA) + arricchimento esterno opportunistico (MAL REST ≤1–2 req/s; Jikan dev/test; AniList post-autorizzazione; Kitsu scartato 2026-12-14: ToS §1.3/§4 vietano estrazione; P03 §5.4/§6.6).
- Rate limiter client-side (token bucket): AniList 30 req/min degradato (raise non accettati); MAL ≤1–2 req/s (consenso community).
- Cache transiente TTL 24–48h; NO mirroring permanente/hoarding metadati; immagini hotlink dai CDN provider (coverImage.large/medium AniList; main_picture MAL) — no hosting proprio.
- DB proprio per dati utente (utenti, watchlist, progressi, voti, review, post/commenti/segnalazioni) + cache metadata-only catalogo.
- OAuth2 per AniList/MAL; idMal cross-reference (batch workaround alias multipli).
- Algoritmo raccomandazioni v1 (spec ridotta): preferenze iniziali + valutazioni/progresso + similarità generi + anime simili (campo `recommendations`); NO utenti simili (→P12.2).
- Pipeline analytics eventi minimi (T3): click raccomandazioni, interazioni community, spoiler mark → metriche beta P02 §4.3.
- Servizio moderazione minima (A2): coda segnalazioni, hide/remove, ban.
- Compliance: clausola 5 AniList (email contact@anilist.co prima del lancio SE si usa AniList come arricchimento; se negativa → AniList esce dall'arricchimento, backbone invaricato); takedown 24h MAL; privacy (no storage dati personali utenti MAL).

**→ P08 (sviluppo):**
- P08.2: implementazione sync layer con rate limiter + cache TTL + catena fallback.
- P08.3: schermate realizzate sul sync layer; display immagini via hotlink URL.
- Compliance nel build: handling takedown 24h, privacy MAL, monitoring clausola 5.
- ~~Kitsu: usare solo se termini commerciali verificati~~ → **scartato 2026-12-14** (verifica fallita: ToS §1.3/§4; vedi P03 §5.4).
- Set Should/Could: implementare in ordine MoSCoW; freeze delle decisioni a P08 (Should entrano se capacità; Could solo residua).

### 5.3 Change control (gestione modifiche allo scope)

- Ogni modifica allo scope v1.0 richiede decisione scritta in §6 di questo file + re-freeze (nuova versione v1.x con data).
- Le voci Won't rientrano solo tramite: punti roadmap P11/P12 (evoluzioni), decisioni post-MVP documentate; i confini permanenti W12/W13 non sono mai rivedibili.
- Vincolo dati (aggiornato 2026-12-14): catalogo = dataset proprio backbone; se clausola 5 AniList negativa → AniList esce dall'arricchimento (MAL/Jikan restano), scope invariato.
- Freeze operativo reale a P08: questo documento è lo scope di riferimento; le decisioni finali su Should/Could avvengono a freeze P08 e vanno annotate qui.

### 5.4 Action items pre-lancio (da P03 — tracking)

1. Email contact@anilist.co: chiarimento clausola 5 (servizi *competing, non-complementary of the same nature*) + richiesta raise rate limit (30→90/min).
2. ~~Verifica termini commerciali Kitsu~~ → done 2026-12-14: NON conformi → Kitsu escluso definitivamente dal fallback (scartato).
3. Conferma policy immagini hotlink con MAL/AniList (no mirroring permanente).
4. Written authorization MAL §3(a)(xiv): necessaria solo prima di qualsiasi revenue (timing = P05/P11, non MVP).

> Verifica done-criteria P04.4: scope v1.0 bloccato (Must/Should/Could/Won't) + carry-forward espliciti per P05, P06, P07, P08 + change control + action items pre-lancio. ✅

---

## 6. Decisioni ed esiti del punto P04

| ID | Decisione | Razionale |
|---|---|---|
| D1 | Release 1 **anime-only** (niente manga/cross-media) | Lista MVP blueprint = catalogo anime; bisogno cross-media priorità media (P02) → evoluzione futura |
| D2 | Community base + moderazione minima **Must dal giorno 1** | Differenziante gap 1 + rischio fiducia senza moderazione (P02 bisogno 8); test H1 richiede community in beta |
| D3 | Raccomandazioni v1 **limitate** (no utenti simili) | «Filtri successivi» nel blueprint; costo/altezza dati; v1 già differenziante (gap 2) → utenti simili P12.2 |
| D4 | Anti-spoiler base (A1) **addition oltre blueprint** | C2 richiede meccanismo testabile in beta per H2; il blueprint lo colloca nelle evoluzioni ma la release 1 deve testarlo → addition minima |
| D5 | Lingua **italiana first** (A3) | Beachhead = seguaci stagioni italiani + hardcore (H4); angolo locale P02; inglese differito |
| D6 | Classifiche (F9) e discussioni streaming (F10) **declassate a Should** | F9 non necessaria per H1–H3; F10 dipendenza dati debole (nessuna API fornisce link streaming → user-provided + curation manuale) |
| D7 | Confini permanenti: **no streaming contenuti, no monetizzazione dati B2B** | P01 §5 (solo link esterni, no piracy); P02 D4 (evitare percezione MAL) |
| D8 | Gestione catalogo **NON in release 1** | Catalogo da sync API, non manuale; pannello admin completo differito; sola moderazione minima A2 |
| D9 | Analytics baseline (T3) = requisito **trasversale Must** | Senza eventi baseline i test H1–H3 in beta non sono misurabili (metriche C2/P02 §4.3) |
| D10 | Kitsu fallback **scartato** (2026-12-14) | Verifica ToS fallita: §1.3/§4 vietano estrazione in tracker (P03 §5.4); codice P08 KITSU_ENABLED=false |
| D11 | **Dataset proprio backbone + arricchimento esterno** (decisione 2026-12-14) | P03 D7/§6.6: AniList rischio alto (degradazione 30/min, Regola 5), MAL solido ma approval pre-revenue; DB proprio = catalogo, provider = arricchimento opportunistico |

---

## 7. Mappatura criteri di done (ROADMAP §3 P04) e stato gate G3

| Criterio done ROADMAP | Evidenza in questo file | Stato |
|---|---|---|
| Inventario funzionalità dal blueprint (MVP + evoluzioni + espensioni) | §2 (Tab A 11 voci, Tab B 8 evoluzioni, Tab C 4 espensioni, Tab D 4 trasversali) | ✅ |
| Prioritizzazione MoSCoW con criteri (valore, costo, dipendenza dati) | §3 (criteri V/C/D/T + tabella + riepilogo bucket) | ✅ |
| Definizione release 1: schermate, flussi, criterio di «fatto» | §4 (S1–S9, flussi 1–7, criterio di fatto per ogni funzionalità, scope negativo, hook C2) | ✅ |
| Documento di scope bloccato (da riportare in P06, P07, P08) | §5 (scope v1.0 frozen + carry-forward P05/P06/P07/P08 + change control) | ✅ |

**Stato gate G3:** P04 ✅ completato. G3 (ROADMAP §2) richiede **P04 + P05** completati (scope bloccato + modello business v1) → **G3 NON ancora superabile**: manca P05. Il documento di scope è pronto da riportare in P05 (business), P06 (design), P07 (architettura), P08 (sviluppo).

**Punto P04: COMPLETATO** — tutte le sotto-fasi P04.1–P04.4 eseguite e riportate in questo file. Follow-through: P05 (modello di business) per il gate G3; poi P06→G4, P07, P08.
