# ROADMAP.md — Piano maestro del progetto Anime Platform

**v1.0 — documento master** · Fonte: `blueprint.progetto.md` (v1.0)
**Regola d'oro:** questo file è il piano. Ogni punto della roadmap (P01–P12) avrà il proprio file `.md`, da lavorare in una chat dedicata. Finora esistono questo file e i deliverable in `STRATEGIA/` (P01, P02 + audit G1); i file dei punti successivi verranno creati dalle chat successive (§9).

---

## 0. Come usare questo file (protocollo multi-chat)

Il progetto sarà svolto in **più chat**: una chat = un punto della roadmap.

- **Regola 1 — Un punto, una chat.** Non.mixare punti diversi nella stessa conversazione.
- **Regola 2 — Apertura standard.** Ogni chat inizia leggendo `ROADMAP.md` + il file `.md` del punto da lavorare.
- **Regola 3 — Sotto-fasi in ordine.** Ogni file di punto contiene le sue sotto-fasi (P01.1, P01.2, …) da spuntare in ordine.
- **Regola 4 — Chiusura.** A fine punti: aggiornare lo stato nel file del punto e nella tracker (§8) di questo file, e registrare decisioni/esiti take-away.
- **Regola 5 — Dipendenze.** Non avviare un punto le cui dipendenze non sono complete (see §2). I gate (G1–G6) sono checkpoint di decisione registrati qui.
- **Regola 6 — Autocontenimento.** Ogni file di punto deve contenere il contesto necessario (input, vincoli, criteri) senza dipendere dalla memoria della chat.
- **Stati possibili:** ⬜ da avviare · 🔄 in corso · ✅ completato · ⛔ bloccato (con motivo scritto nel file).

---

## 1. Obiettivo finale e percorso logico

**Obiettivo finale (dal blueprint):** lanciare una piattaforma completa, amata dalla community anime, sostenibile nel tempo e in grado di evolversi in un vero ecosistema (community, servizi e shop ufficiale).

### Catena di ragionamento (perché questa sequenza)

1. **Conoscere cosa costruire** → visione, pubblico, problemi da risolvere (P01). Senza questo, ogni scelta successiva è arbitraria.
2. **Validare la scommessa** → concorrenza, bisogni reali, opportunità (P02). Evita di costruire ciò che MAL/AniList fanno già meglio.
3. **Verificare la fattibilità dei dati** → fonti, API, licenze, costi (P03). Il catalogo e le immagini sono il combustibile dell'app: se i dati non sono sostenibili, il progetto non sta in piedi. **Vincolo rigido: decide P07 e P08.**
4. **Definire il scope** → funzionalità della prima versione (P04) + modello di business iniziale (P05). Il blueprint chiede entrambi già in Fase 1: senza scope e senza modello di guadagno l'MVP non è "sostenibile nel tempo".
5. **Progettare prima di costruire** → UX/UI e prototipo (P06), poi architettura tecnica (P07). L'ordine design→architettura evita rifacimenti costosi.
6. **Costruire e verificare** → sviluppo MVP (P08), test e beta (P09), pubblicazione (P10).
7. **Rendere sostenibile la crescita** → marketing, community attiva, monetizzazione (P11). Mitiga il rischio "community inizialmente vuota".
8. **Evolgere verso l'ecosistema** → social avanzato, eventi, shop ufficiale con licenze (P12). È l'obiettivo finale, raggiungibile solo dopo il lancio e la trazione.

### I tre assi di sostenibilità (devono essere coperti da punti specifici)

| Asse | Significato | Punto che lo copre |
|---|---|---|
| **Dati** | fonti affidabili, stabili, licenze adeguate, costi controllati | P03 (e P07 per l'infra) |
| **Economico** | revenue (premium, ads, partnership, affiliazioni) ≥ costi | P05 (modello) + P11 (attuazione) |
| **Community** | participation attiva, non vuota al lancio | P02 (bisogni) + P08/P09 (valore reale) + P11 (attivazione) |

---

## 2. Mappa dipendenze e gate

```
P01 ──┐
       ├──► G1 ──► P03 ──► G2 ──┐
P02 ──┘                         ├──► G3 ──► P06 ──► G4 ──► P07 ──► G5 ──► P08 ──► P08.5 ──► P09 ──► G6 ──► P10 ──► P11 ──► P12
       (P04, P05 entrano in G3) ┘
```

| Gate | Condizione di superamento | Registrato in |
|---|---|---|
| **G1** — Validazione | P01 e P02 completati; esistenza di un'opportunità reale con differenziazione dai concorrenti | ROADMAP §8 + file P02 |
| **G2** — Dati sostenibili | P03 completato; fonte primaria + fallback scelta, licenze verificate, costo stimato | file P03 |
| **G3** — Scope e business | P04 e P05 completati; scope MVP bloccato + modello di business v1 definito | file P04/P05 |
| **G4** — Design approvato | P06 completato; prototipo interattivo validato | file P06 |
| **G5** — Architettura pronta al codice | P07 completato; stack, schema DB, API, algoritmo v1 documentati | file P07 |
| **G6** — Versione stabile | P09 completato; beta chiusa, bug critical risolti | file P09 |

**Milestone:** M1 = app sugli store (P10 ✅) · M2 = crescita/revenue attivi (P11 ✅) · M3 = ecosistema con shop (P12 ✅).

---

## 3. I punti della roadmap

> Ogni punto → un file `.md` (percorsi in §4). Timing allineato alle stime del blueprint (§6).

### P01 — Visione e identità di prodotto  *(Fase 1 del blueprint)*
**Obiettivo:** definire cosa è l'app, per chi, e quale problema risolve.
**Input:** `blueprint.progetto.md`.
**Sotto-fasi:**
- [ ] P01.1 — Visione e pitch: frase di visione, proposta di valore, "una frase per investitore/utente".
- [ ] P01.2 — Pubblico di riferimento: segmentazione (occasionali, hardcore, seguaci delle stagioni, collezionisti) + 2–3 personas.
- [ ] P01.3 — Problemi da risolvere: pain point attuali (scoperta, tracking, community, spoiler) e come l'app li risolve.
- [ ] P01.4 — Posizionamento e differenzianti: cosa NON fa o fa meglio rispetto ai player esistenti (input per P02).
- [ ] P01.5 — Product Charter v1: consolido del blueprint in documento di riferimento per tutte le chat future.
**Definizione di done:** checklist Fase 1 del blueprint (visione, blueprint, pubblico/problemi) spuntata nel file.

### P02 — Ricerca di mercato e validazione  *(Fase 2)*
**Obiettivo:** verificare che l'opportunità è reale e colmabile.
**Input:** P01.
**Sotto-fasi:**
- [x] P02.1 — Mappa concorrenti: MyAnimeList, AniList, Anime-Planet, Simkl, Trakt (+ altri da verificare in ricerca) — scheda per ciascuno.
- [x] P02.2 — Matrice comparative: funzionalità offerte vs gap/opportunità per ciascun competitor.
- [x] P02.3 — Bisogni degli utenti: ricerca secondaria + ipotesi da testare (interviste/survey come piano, da eseguire in P09/P11).
- [x] P02.4 — Opportunità e posizionamento: dove la piattaforma può vincere.
- [x] P02.5 — Verdetto di validazione: go / no-go / go-condizionale, con condizioni scritte.
**Gate:** G1. **Definizione di done:** verdetto registrato e motivato.

### P03 — Fonti dati e licenze  *(Fase 3)*
**Obiettivo:** strategia dati sostenibile (combustibile del catalogo, immagini, metadati).
**Input:** P01, P02.
**Sotto-fasi:**
- [x] P03.1 — Inventario candidati: API catalogo anime (es. AniList, Jikan/MAL non ufficiale, Kitsu; TMDB per immagini/meta) — solo candidati, da verificare.
- [x] P03.2 — Confronto API: campi coperti, rate limit, costo, termini d'uso, affidabilità.
- [x] P03.3 — Policy immagini/cover: hosting proprio vs hotlink, diritti, CDN, costi.
- [x] P03.4 — Verifica legale/licenze: ridistribuzione, attribuzione, limiti di scraping, privacy.
- [x] P03.5 — Decisione: fonte primaria + fallback, stima costi, vincoli da portare in P07/P08.
**Gate:** G2. **Definizione di done:** scelta documentata con licenze verificate.

### P04 — Scope dell'MVP  *(Fase 1, checklist "funzionalità prima versione")*
**Obiettivo:** bloccare cosa contiene la release 1.
**Input:** blueprint (lista funzionalità MVP), P01, P02.
**Sotto-fasi:**
- [x] P04.1 — Inventario funzionalità dal blueprint (MVP + evoluzioni + espensioni). → completata in §2 del file `P04/P04-scope-mvp.md`.
- [x] P04.2 — Prioritizzazione MoSCoW (must/should/could/won't) con criteri (valore utente, costo, dipendenza dai dati). → completata in §3 del file `P04/P04-scope-mvp.md`.
- [x] P04.3 — Definizione release 1: schermate, flussi, criterio di "fatto". → completata in §4 del file `P04/P04-scope-mvp.md`.
- [x] P04.4 — Documento di scope bloccato (da riportare in P06, P07, P08). → completata in §5 del file `P04/P04-scope-mvp.md`.
**Gate:** G3 (con P05).

### P05 — Modello di business v1  *(Fase 1, checklist "primo modello di business")*
**Obiettivo:** primo modello di guadagno sostenibile, coerente con lo scope MVP.
**Input:** P01, P04 (eBlueprint §monetizzazione).
**Sotto-fasi:**
- [x] P05.1 — Opzioni di revenue analizzate: premium, ads non invasive, partnership, affiliazioni, shop futuro. → completata in §2 del file `P05/P05-modello-business.md`.
- [x] P05.2 — Selezione funzioni premium: quali avanzate giustificano l'abbonamento (senza svuotare il free tier). → completata in §3 del file `P05/P05-modello-business.md`.
- [x] P05.3 — Ipotesi di pricing e confine free/premium. → completata in §4 del file `P05/P05-modello-business.md`.
- [x] P05.4 — Modelo costi/sostenibilità: infra, immagini, moderazione vs revenue atteso. → completata in §5 del file `P05/P05-modello-business.md`.
- [x] P05.5 — Documento modello business v1. → completata in §6 del file `P05/P05-modello-business.md`.
**Gate:** G3 (con P04).

### P06 — Progettazione UX/UI  *(Fase 4)*
**Obiettivo:** architettura dell'app, wireframe, design system, prototipo interattivo.
**Input:** P04 (scope), blueprint (struttura navigazione: Home, Esplora, Ricerca, Libreria, Community, Profilo).
**Sotto-fasi:**
- [x] P06.1 — Architettura dell'informazione e navigazione (6 tab + gerarchie). → completata in §2 del file `P06/P06-ux-ui.md`.
- [x] P06.2 — Flussi utente: on/preferenze iniziali, scoperta, tracking episodi, vote/reviews, post community. → completata in §3 del file `P06/P06-ux-ui.md`.
- [x] P06.3 — Wireframe low-fidelity per ogni schermata della release 1. → completata in §4 del file `P06/P06-ux-ui.md`.
- [x] P06.4 — Design system e identità visiva (componenti, tipografia, colori, tema adatto al contesto anime). → completata in §5 del file `P06/P06-ux-ui.md`.
- [x] P06.5 — Prototipo interattivo (Figma o strumento equivalente) + mini test di usabilità con utenti target. → completata in §6 del file `P06/P06-ux-ui.md` (prototipo HTML cliccabile `P06/prototipo/index.html` + kit mini test; test con utenti target reali = condizione aperta C-G4-1).
**Gate:** G4. **Risultato atteso (blueprint):** prototipo su Figma.

### P07 — Architettura tecnica  *(Fase 5)*
**Obiettivo:** architettura documentata pronta al codice.
**Input:** P03 (dati), P04 (scope), P06 (design), blueprint §architettura.
**Sotto-fasi:**
- [x] P07.1 — Requisiti funzionali/non-funzionali (scala, performance, costi, privacy). → completata in §2 del file `P07/P07-architettura.md`.
- [x] P07.2 — Decisione stack: React Native + Expo (dal blueprint), backend, database, hosting — opzioni e scelta motivata. → completata in §3 del file `P07/P07-architettura.md`.
- [x] P07.3 — Modello dati/schema DB: utenti, catalogo, progressi, voti, post/commenti. → completata in §4 del file `P07/P07-architettura.md`.
- [x] P07.4 — Design API: endpoint, autenticazione, sincronia community. → completata in §5 del file `P07/P07-architettura.md`.
- [x] P07.5 — Algoritmo di raccomandazione v1: preferenze iniziali, valutazioni/progresso, anime simili, utenti simili (dal blueprint §algoritmo) — specifica implementabile in P08. → completata in §6 del file `P07/P07-architettura.md` (utenti simili fuori v1 → P12.2).
- [x] P07.6 — Moduli community + moderazione + anti-spoiler (base per MVP, avanzato per P12). → completata in §7 del file `P07/P07-architettura.md`.
- [x] P07.7 — Pannello amministratore: gestione catalogo, segnalazioni, statistiche. → completata in §8 del file `P07/P07-architettura.md`.
- [x] P07.8 — Infrastruttura, servizi esterni, costi, scalabilità. → completata in §9 del file `P07/P07-architettura.md`.
**Gate:** G5. **Risultato atteso (blueprint):** architettura documentata.

### P08 — Sviluppo MVP  *(Fase 6)*
**Obiettivo:** prima versione funzionante con le funzionalità must/should di P04.
**Input:** P03, P04, P06, P07.
**Sotto-fasi:**
- [x] P08.1 — Setup progetto: repo, scaffold app Expo, scaffold backend,CI minimale.
- [x] P08.2 — Backend core: auth/registrazione, profilo utente, sync catalogo dalla fonte dati (P03).
- [x] P08.3 — App schermate base: onboarding/preferenze, Home, Esplora+filtri, schede dettaglio, Libreria (visti/in corso/da vedere), tracking episodi.
- [x] P08.4 — Valutazioni/reviews + community base (discussioni e commenti).
- [x] P08.5 — Integrazione raccomandazioni v1 (P07.5) + classifiche community.
- [x] P08.6 — Integrazione finale, demo interna, build installabile.
**Milestone:** MVP utilizzabile. **Definizione di done:** tutte le must of P04 funzionanti.

### P08.5 — Rifinitura MVP *(fase di passaggio tra P08 e P09)*
**Obiettivo:** rendere l'MVP presentabile e completo prima del test/beta: design system applicato, immagini (placeholder ora), completezza feature, rifinitura UX. Decide la qualità dell'esperienza su cui si eseguirà la beta P09.
**Input:** P06 (design system Tokyo Night), P08 (MVP funzionale), blueprint §UX.
**Sotto-fasi:**
- [ ] P08.5.1 — Design system "Tokyo Night" completo: token colore/tipografia/spaziatura applicati su tutte le schermate S1–S9, componenti UI coerenti.
- [ ] P08.5.2 — Immagine placeholder per ogni anime (copertina fittizia/gradiente) — immagini reali (TMDB) rimandate a fase successiva.
- [ ] P08.5.3 — Completezza feature must/should di P04 end-to-end (onboarding→home→esplora→detail→libreria→tracking→community→rating).
- [ ] P08.5.4 — Rifinitura UX/UI + fix bug visivi (pulizia screenshot, animazioni, micro-interazioni).
- [ ] P08.5.5 — Build installabile finale verificata su dispositivo reale.
**Gate:** none (fase di rifinitura; P09 resta il gate G6). **Definizione di done:** tutte le sotto-fasi spuntate + APK verificato.

### P09 — Test e beta  *(Fase 7)*
**Obiettivo:** versione stabile con feedback reali.
**Input:** P08.
**Sotto-fasi:**
- [ ] P09.1 — Piano di test: funzionali, regression, sicurezza/privacy.
- [ ] P09.2 — QA funzionale + tracker bug.
- [ ] P09.3 — Programma beta chiuso: reclutamento utenti reali (coerente con P02/P11 community plan).
- [ ] P09.4 — Analisi feedback e prioritizzazione.
- [ ] P09.5 — Fix, stabilizzazione, freeze versione.
**Gate:** G6. **Risultato atteso (blueprint):** versione stabile.

### P10 — Pubblicazione  *(Fase 8)*
**Obiettivo:** app su Google Play e App Store.
**Input:** P09 (versione stabile), P05 (modello business da dichiara in store).
**Sotto-fasi:**
- [ ] P10.1 — Account store e materiali: screenshot, descrizioni, icona, anteprima video.
- [ ] P10.2 — Policy e compliance: privacy policy, GDPR, regole moderazione, age rating.
- [ ] P10.3 — Pipeline build/release: build store, aggiornamenti OTA.
- [ ] P10.4 — Transizione beta→produzione + checklist di lancio.
- [ ] P10.5 — Lancio e monitoraggio settimana 1 (crash, rating, feedback).
**Milestone:** M1 — app sugli store.

### P11 — Crescita e monetizzazione  *(Fase 9, continuo post-lancio)*
**Obiettivo:** utenti in crescita, community attiva, revenue attivo.
**Input:** P10, P05, P02 (plan community).
**Sotto-fasi:**
- [ ] P11.1 — Canali di crescita: social, SEO, partnership servizi streaming, community anime online, influencer.
- [ ] P11.2 — Attivazione community: eventi, sfide, incentivi participation (mitiga il rischio "community vuota").
- [ ] P11.3 — Lancio abbonamento premium (funzioni scelte in P05.2).
- [ ] P11.4 — Partnership e affiliazioni: outreach e agreement.
- [ ] P11.5 — Dashboard KPI + ciclo di iterazione (metriche: retention, DAU/MAU, conversione).
**Milestone:** M2 — crescita/revenue.

### P12 — Espansione: ecosistema e shop ufficiale  *(Fase 10, lungo termine)*
**Obiettivo:** piattaforma completa che evolve in ecosistema (community, servizi, shop).
**Input:** P11 (trazione), blueprint §evoluzioni/espensioni.
**Sotto-fasi:**
- [ ] P12.1 — Feed social completo (stile Threads): discussioni per stagioni/episodi, personaggi e tematiche.
- [ ] P12.2 — Algoritmo avanzato: utenti simili, personalizzazioni, notifiche, statistiche approfondite.
- [ ] P12.3 — Eventi, sfide e attività community + moderazione anti-spoiler avanzata.
- [ ] P12.4 — Shop ufficiale: fattibilità licenze merchandise, fornitori, logistica, integrazioni.
- [ ] P12.5 — Collaborazioni brand/distributori, edizioni speciali, eventi online.
**Milestone:** M3 — ecosistema con shop ufficiale.

---

## 4. Tabella punti → file `.md` (da creare nelle chat)

| Punto | File | Cartella | Fase blueprint | Timing stimato | Stato |
|---|---|---|---|---|---|
| P01 | `P01/P01-visione-e-prodotto.md` | P01 | 1 | Mese 1–2 | ✅ |
| P02 | `P02/P02-ricerca-e-validazione.md` | P02 | 2 | Mese 1–2 | ✅ |
| P03 | `P03/P03-fonti-dati-e-licenze.md` | P03 | 3 | Mese 3 | ✅ |
| P04 | `P04/P04-scope-mvp.md` | P04 | 1 | Mese 1–3 | ✅ |
| P05 | `P05/P05-modello-business.md` | P05 | 1 | Mese 1–3 | ✅ |
| P06 | `P06/P06-ux-ui.md` | P06 | 4 | Mese 4–5 | ✅ |
| P07 | `P07/P07-architettura.md` | P07 | 5 | Mese 6 | ✅ |
| P08 | `P08/P08-sviluppo-mvp.md` | P08 | 6 | Mese 7–9 | ✅ |
| P08.5 | `P08/P08-5-rifinitura-mvp.md` | P08 | 6.5 | Mese 9–10 | ⬜ |
| P09 | `P09/P09-test-e-beta.md` | P09 | 7 | Mese 10 | ⬜ |
| P10 | `P10/P10-pubblicazione.md` | P10 | 8 | Mese 11 | ⬜ |
| P11 | `P11/P11-crescita-monetizzazione.md` | P11 | 9 | Mese 12+ | ⬜ |
| P12 | `P12/P12-espansione-ecosistema-shop.md` | P12 | 10 | Mese 12+ / lungo termine | ⬜ |

> Nota (decisione 2026-12-13, proprietario): ogni punto ha la propria cartella radice (`P01/`, `P02/`, …) con il suo file dentro; `STRATEGIA` conserva audit e documenti trasversali. La struttura a cartelle numerate del blueprint (02–07) è superata per i file dei punti. I percorsi sopra sono aggiornati di conseguenza.

## 5. Copertura della checklist Fase 1 del blueprint (0/7 → mappata)

| Voce checklist Fase 1 | Coperta da |
|---|---|
| Definire la visione del progetto | P01.1 |
| Preparare il Product Blueprint | P01.5 |
| Definire pubblico e problemi da risolvere | P01.2, P01.3 |
| Analizzare i principali concorrenti | P02.1, P02.2 |
| Definire le funzionalità della prima versione | P04 |
| Individuare fonti dati e relative licenze | P03 |
| Definire il primo modello di business | P05 |

## 6. Tempistiche indicative (dal blueprint)

- **Mese 1–2:** P01, P02 (+ avvio P04/P05) — strategia e ricerca
- **Mese 3:** P03 — dati e fattibilità
- **Mese 4–5:** P06 — design e prototipo
- **Mese 6:** P07 — architettura tecnica
- **Mese 7–9:** P08 — sviluppo MVP
- **Mese 10:** P09 — test e beta
- **Mese 11:** P10 — pubblicazione
- **Mese 12+:** P11, P12 — crescita ed espansione

## 7. Rischi e mitigazione (mappati ai punti)

| Rischio (blueprint) | Mitigato da |
|---|---|
| Disponibilità dei dati (fonti affidabili/stabili/licenze) | P03 (fonte primaria + fallback, licenze verificate) |
| Qualità dell'algoritmo | P07.5 (specifica v1) + P08.5 (integrazione) + P12.2 (evoluzione) |
| Community inizialmente vuota | P02.3 (bisogni reali) + P09.3 (beta con utenti reali) + P11.2 (attivazione) |
| Costi di gestione (DB, traffico, immagini, moderazione) | P03.5 (stima costi) + P05.4 (modello sostenibilità) + P07.8 (infra scalabile) |

## 8. Tracker progreso (aggiornare a ogni chat conclusa)

| Punto | Stato | Gate superato | Note |
|---|---|---|---|
| P01 | ✅ | — | Product Charter v1 completato (visione, personas, problemi, differenzianti) |
| P02 | ✅ | G1 | Ricerca mercato e validazione completata — verdetto GO-CONDIZIONALE; G1 superato **con condizioni C1–C5 aperte** (C1 fattibilità dati in P03 — vincolo rigido; C2 test H1–H3 in beta P09; C3 piano attivazione community prima del lancio; C4 modello economico in P05; C5 non competere sul DB con MAL). Vedi `P02/P02-ricerca-e-validazione.md` §6 |
| P03 | ✅ | G2 | P03 completato: licenze verificate; costi dati stimati ~€0–5/mese; strategia dati ADOTTATA 2026-12-14 (§6.6, D7): catalogo = dataset proprio backbone + arricchimento esterno (MAL/Jikan; AniList post-autorizzazione; Kitsu scartato 2026-12-14); condizioni aperte (chiarimento clausola 5 AniList se si usa come arricchimento, autorizzazione MAL prima dei ricavi); ~~verifica termini Kitsu~~ risolta 2026-12-14: Kitsu scartato (ToS §1.3/§4 vietano estrazione). Vedi `P03/P03-fonti-dati-e-licenze.md` §6 e §8 |
| P04 | ✅ | G3 | P04 completato: scope MVP v1.0 bloccato (Must/Should/Could/Won't + schermate/flussi/criteri di fatto). G3 superato con P05 ✅ (modello di business v1). Vedi `P04/P04-scope-mvp.md` §5–§7 |
| P05 | ✅ | G3 | P05 completato: modello di business v1 — premium asse primario (P11.3), ads non invasive nel free tier (P11), partnership/affiliazioni (P11.4), shop futuro (P12.4); pricing ipotesi €4–6/€30–50 da validare in beta P09 (H5); base costi ~€10–40/mese quasi nulla (dati+immagini ~€0–5); verdetto C4 ✅. G3 superato (P04+P05). Vedi `P05/P05-modello-business.md` §6 |
| P06 | ✅ | G4 | P06 completato: IA+navigazione (§2), 8 flussi (§3), wireframe S1–S9 (§4), design system "Tokyo Night" con token (§5), prototipo interattivo HTML cliccabile + kit mini test (§6, `P06/prototipo/index.html`). G4 superato **con condizione aperta C-G4-1**: mini test con utenti target reali da eseguire prima/durante la beta P09 (walkthrough expert eseguito su personas simulate — labeling onesto §6.2). Vedi `P06/P06-ux-ui.md` §8 |
| P07 | ✅ | G5 | P07 completato: stack Expo/RN+TS, Fastify+Postgres+Redis su VPS Docker (~€5–12/mese); schema DB 14 tabelle (utenti, cache catalogo TTL, watchlist, voti, thread/commenti, reports, analytics T3); ~25 endpoint API + OAuth2 AniList/MAL; raccomandazioni v1 (scoring deterministico + recs provider, NO utenti simili → P12.2); community/moderazione/anti-spoiler base; admin web (S9); path scalabilità con trigger. Vedi `P07/P07-architettura.md` §10–§11 |
| P08 | ✅ | — | P08 completato: MVP sviluppato e verificato offline — backend zero-dep Node ≥22 (auth scrypt+JWT+refresh rotation, profilo/GDPR, sync chain AniList→MAL→Kitsu→seed con rate limiter, catalogo list/filtri/cursor/detail/seasonal/rankings, libreria+tracking episodi, ratings/review, community thread/commenti/spoiler, reports+moderazione admin, feed "Per te" con scoring v1 P07 §6 e reasonCode spiegabile, analytics baseline T3 con dedup client_event_id); app Expo/React Native con tutte le schermate S1–S9; CI smoke 61 step + E2E MVP 25 step tutti PASS; demo scriptata + build guide Android/iOS (build binaria pending network). Vedi `P08/P08-sviluppo-mvp.md` §2–§9 |
| P08.5 | ⬜ | — | Fase rifinitura MVP inserita (decisione Davide 2026-12-18): design system Tokyo Night completo, immagini placeholder (reali TMDB rimandate), completezza feature, rifinitura UX, build finale. Precedeva la beta P09 per garantire un'esperienza presentabile. Vedi `P08/P08-5-rifinitura-mvp.md` |
| P09 | ⬜ | G6 | — |
| P10 | ⬜ | M1 | — |
| P11 | ⬜ | M2 | — |
| P12 | ⬜ | M3 | — |

## 9. Prompt standard per le chat successive

Per aprire una chat su un punto, incollare:

> "Leggi `ROADMAP.md` e `P01/P01-visione-e-prodotto.md`. Esegui le sotto-fasi in ordine, aggiorna lo stato nel file del punto e nella tracker §8 di ROADMAP.md, registra decisioni ed esiti. Alla fine fermati."

Ordine consigliato di avvio: **P01 → P02 → (G1) → P03 → (G2) → P04+P05 → (G3) → P06 → (G4) → P07 → (G5) → P08 → P09 → (G6) → P10 → P11 → P12.**

---

*Fine del piano master. File punti già creati: P01, P02 (+ audit G1), P03, P04, P05, P06 (con prototipo `P06/prototipo/index.html`) e P07 nelle rispettive cartelle. Gli altri file dei punti verranno creati nelle chat dedicate.*
