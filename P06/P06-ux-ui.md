# P06 — Progettazione UX/UI

**Punto:** P06 · **Fase blueprint:** 4 (Progettazione UX/UI) · **File:** `P06/P06-ux-ui.md`
**Stato:** ✅ completato — tutte le sotto-fasi P06.1–P06.5 eseguite e riportate in questo file (§2–§6); G4 registrato con condizione aperta C-G4-1 (§8); tracker ROADMAP §8 aggiornato.
**Gate:** G4 — registrato come superato **con condizione aperta C-G4-1** (mini test con utenti target reali da eseguire prima/durante la beta P09; walkthrough expert eseguito su personas simulate — vedi §6.2 e §8).
**Timing stimato:** Mese 4–5 (ROADMAP §4/§6)
**Input:** P04 (`P04/P04-scope-mvp.md` — scope v1.0 bloccato: schermate S1–S9, flussi 1–7, Must/Should/Could/Won't) + P01 (`P01/P01-visione-e-prodotto.md` — Product Charter v1, personas Giulia/Marco/Sara) + `blueprint.progetto.md` (struttura navigazione 6 tab, algoritmo raccomandazione, monetizzazione) + vincoli dati P03/P04 (immagini hotlink dai CDN provider, nessun link streaming dalle API).

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

Questo file è autocontenuto: contiene input, vincoli e criteri senza dipendere dalla memoria della chat.

- **Obiettivo P06:** architettura dell'app, wireframe, design system, prototipo interattivo (Fase 4 blueprint).
- **Riferimento di scope (P04 v1.0 BLOCCATO):** Must = F1 registrazione/profilo, F2 catalogo sync, F3 ricerca+filtri, F4 schede dettaglio, F5 watchlist, F6 tracking episodi, F7 valutazioni/review, F8 raccomandazioni v1, F11 community base, A2 moderazione minima, T3 analytics baseline (trasversale). Should = F9 classifiche, F10 link streaming esterni, A1 anti-spoiler base, A3 lingua italiana first. Could = A4 import liste, A5 notifiche minima. Won't = W1–W13 con **confini permanenti W12 (no streaming in-app) e W13 (no monetizzazione dati B2B)**.
- **Navigazione (blueprint + P04 T2):** 6 tab — Home, Esplora, Ricerca, Libreria, Community, Profilo; schermate S1–S9 (P04 §4.1); **S5 dettaglio = hub centrale** (da lì partono libreria, voti, community, link streaming).
- **Lingua (A3):** copy in italiano, architettura i18n-ready (stringhe externalizzate) → le etichette di design sono token, non testo hard-coded.
- **Vincolo dati (P03/P04):** cover **hotlink dai CDN provider** (no hosting proprio) → il design deve prevedere placeholder/fallback per cover mancante e lazy-loading; **nessuna API fornisce link streaming** → pattern solo link esterno esplicito, mai player in-app.
- **Release 1 è FREE (P04/P05):** nessuna funzione premium nello scope v1.0 → nessun paywall UI nella release 1; il design lascia margine (badge/slot futuri) ma non introduce UI premium ora.
- **Anti-spoiler base (A1):** pattern UI da progettare: marcatore spoiler, contenuto nascosto dietro click, segnalabile — serve per test H2 in beta (condizione C2).
- **Onboarding (S1):** preferenze iniziali = input algoritmo v1 (F8) → flusso a basso attrito (funnel Giulia, P01 D4).
- **Analytics (T3):** il design deve esporre eventi baseline (click raccomandazioni, interazioni community, spoiler mark) per le metriche beta P02 §4.3.
- **Risultato atteso (blueprint Fase 4):** prototipo interattivo (Figma o strumento equivalente). Nota operativa: in questo ambiente il prototipo è prodotto come **file HTML cliccabile (strumento equivalente)**, con token e spec documentati per una futura migrazione su Figma (decisione D4 in §7).
- **Definizione di done (ROADMAP §3 P06):** sotto-fasi P06.1–P06.5 eseguite e riportate in questo file; gate G4 registrato.
- **Metodo:** ragionamento sui documenti esistenti (blueprint, P01, P04); nessun dato di mercato inventato; ogni scelta di design ha motivazione scritta.

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [x] P06.1 — Architettura dell'informazione e navigazione (6 tab + gerarchie). → completata in §2 di questo file.
- [x] P06.2 — Flussi utente: onboarding/preferenze iniziali, scoperta, tracking episodi, vote/reviews, post community. → completato in §3 di questo file.
- [x] P06.3 — Wireframe low-fidelity per ogni schermata della release 1. → completata in §4 di questo file.
- [x] P06.4 — Design system e identità visiva (componenti, tipografia, colori, tema adatto al contesto anime). → completata in §5 di questo file.
- [x] P06.5 — Prototipo interattivo (Figma o strumento equivalente) + mini test di usabilità con utenti target. → completata in §6 di questo file (`P06/prototipo/index.html` + kit mini test; test con utenti target reali = condizione aperta C-G4-1).

> Le sezioni §2–§6 sono riempite al completamento di ogni sotto-fase (ricalico degli esiti nel file). §7 decisioni/esiti + carry-forward e §8 mappatura criteri di done + stato gate G4 a chiusura del punto.

---

## 2. P06.1 — Architettura dell'informazione e navigazione

### 2.1 Modello di navigazione

- **Tab bar bottom a un livello, 6 tab** (blueprint §Struttura dell'App + P04 T2): Home, Esplora, Ricerca, Libreria, Community, Profilo. Nessuna sub-navigazione dentro i tab nella release 1.
- **S5 dettaglio = schermata push raggiungibile da tutti i tab** (hub centrale, P04 §4.1): non è un tab, è la destinazione comune di scoperta, tracking, voto e community.
- **S9 moderazione = pannello web esterno** (sezione ristretta/admin), fuori dall'app; dentro l'app esiste solo il gesto di segnalazione.
- **S1 onboarding** mostrato solo al primo avvio (registrazione/login + preferenze iniziali); dopo l'auth l'ingresso standard è la Home.

### 2.2 Diagramma dell'architettura dell'informazione (albero)

```
ROOT — Anime Platform
├── S1 Onboarding (solo primo avvio)
│   ├── Value proposition + registrazione/login email (F1)
│   └── Preferenze iniziali: generi ≤5, titoli preferiti (input F8)
├── TAB 1 — HOME (scoperta)
│   ├── Feed raccomandazioni "Per te" (F8 algoritmo v1)
│   ├── Highlights stagionali dal catalogo sync (F2)
│   ├── Approfondimento attività community (F11)
│   └── CTA → Libreria · tap card → S5
├── TAB 2 — ESPLORA (catalogo)
│   ├── Browse catalogo: stagione/anno, format, status, genere (F2/F3)
│   ├── Classifiche community (F9 — Should)
│   └── tap card → S5
├── TAB 3 — RICERCA (ricerca attiva)
│   ├── Ricerca titoli romaji/english/native (F3)
│   ├── Filtri avanzati (sheet: genere, stagione, format, status, score, popularity)
│   └── Risultato → S5
├── TAB 4 — LIBRERIA (tracking personale)
│   ├── Stati: Da vedere / In corso / Visti (F5)
│   ├── Tracking episodio per titolo (F6)
│   └── Voce → S5 · progresso → alimenta raccomandazioni (F8/H3)
├── TAB 5 — COMMUNITY
│   ├── Thread per anime + commenti (F11)
│   ├── Marcatore spoiler sui post (A1)
│   ├── Classifiche community (F9 — Should)
│   └── Segnalazione → coda moderazione A2
└── TAB 6 — PROFILO
    ├── Profilo personale (F1)
    ├── Voti e recensioni propri (F7)
    ├── Impostazioni e lingua (A3 — IT first)
    └── [futuro] statistiche approfondite (E7 → premium, P05.2/P11.3)

TRASVERSALI / ESTERNI
├── S5 DETTAGGIO (hub): raggiungibile da TAB 1–5
│   ├── Metadati + sinossi + relazioni (F4)
│   ├── Azioni: stato watchlist (F5), voto/review (F7), tracking episodio (F6)
│   ├── Ingresso thread community (F11) · link streaming esterno (F10 — Should)
└── S9 PANNELLO MODERAZIONE (web, ristretto): coda segnalazioni, nascondi/rimuovi, ban (A2)
```

### 2.3 Tabella per tab

| Tab | Ruolo | Contenuto primario | Uscite | Feature coperte | Personas |
|---|---|---|---|---|---|
| Home | Scoperta passiva + rientro giornaliero | Feed "Per te" (F8), highlights stagionali (F2), attività community (F11) | S5, Libreria | F8, F2, F11, T3 (click tracciati) | Giulia (funnel d'ingresso), tutte |
| Esplora | Browsering attivo del catalogo | Griglia/lista con filtri stagione/anno/format/status/genere; classifiche (Should) | S5 | F2, F3 (filtri), F9 | Giulia, Marco, Sara |
| Ricerca | Ricerca mirata | Search bar + filtri avanzati in sheet | S5 | F3 | Marco (titoli precisi), Giulia |
| Libreria | Tracking personale | Liste Da vedere/In corso/Visti + progresso episodi | S5, feedback su F8 | F5, F6 | Marco, Sara |
| Community | Discussione per anime | Thread per anime, commenti, spoiler marker, classifiche (Should) | S5, coda moderazione | F11, A1, F9 | Sara, Marco |
| Profilo | Identità personale | Profilo, voti/review propri, impostazioni/lingua | — (setup) | F1, F7, A3 | tutte |

### 2.4 Gerarchia contenuti e unità atomiche

- **Card anime (unità atomica):** cover hotlink 2:3 con placeholder fallback (vincolo P03), titolo romaji (+ titolo nativo secondario), format/n° episodi, score sorgente (`averageScore`), badge stato utente (solo in Libreria), barra progresso se "In corso".
- **Macchina stati Libreria:** Da vedere → In corso → Visti; progresso = episodi viste / totale (o episodi usciti durante lo airing → label "ep. usciti").
- **Thread community:** un thread per anime → commenti annidati di 1 livello; flag spoiler per post (A1); ogni post segnalabile → coda A2.
- **Classifiche (F9):** aggregazione rating propri + popularity sorgente; ordinate per anime/titolo.

### 2.5 Etichette e naming (IT first — A3)

Label dei tab: **Home · Esplora · Ricerca · Libreria · Community · Profilo** ("Community" mantenuto come termine di brand dal blueprint; tutte le label sono token i18n externalizzati, mai hard-coded).

### 2.6 Regole di navigazione

- Back stack standard; S5 sempre spingibile dai tab; deep link `animeId` → S5.
- Stato dei tab preservato al switching; badge su Libreria = numero titoli "In corso".
- Empty state definito per ogni tab (specificati nei wireframe §4); pull-to-refresh sui feed; skeleton loader per immagini hotlink (lazy loading).
- Nessuna modal sopra i tab per azioni primarie (S5 = push); azioni distruttive (ban/rimuovi in S9) con dialog di conferma.

### 2.7 Mappatura IA ↔ vincoli

- **W12 (confine permanente):** nessun player in-app → pattern solo link esterno con label esplicita ("Link esterno — apre il servizio del partner").
- **Release 1 free:** nessun paywall/badge premium UI; sono previsto slot solo come token futuri.
- **Dati (P03):** cover hotlink → placeholder + lazy loading; no hosting/immagini proprie nel design.

> Verifica done-criteria P06.1: 6 tab definiti con ruoli e feature, albero gerarchico completo (S1–S9), unità atomiche di contenuto, etichette IT, regole di navigazione, mappatura vincoli. ✅

---

## 3. P06.2 — Flussi utente

I flussi estendono i 7 flussi di P04 §4.2 a livello UX: step screen-per-screen, stati/edge case, eventi analytics (T3) e criterio di successo verificabile. Personas operative: Giulia (occasionale), Marco (hardcore), Sara (seguace stagioni).

### 3.1 Flusso 1 — Onboarding e preferenze iniziali (S1) · tutte le personas, funnel Giulia

- **Trigger:** primo avvio app.
- **Step:** 1) schermata value proposition (frase utente P01 + 3 punti di valore) → 2) registrazione/login email (F1) → 3) preferenze iniziali: chip generi (max 5), titoli preferiti opzionale (ricerca rapida), interesse stagione corrente → 4) anteprima prime raccomandazioni (F8) → Home.
- **Riduzione attrito:** indicatore di progresso (3 step); preferenze facoltative ("Salta per ora" → Home con highlights stagionali generici); max 5 generi per non saturare l'algoritmo v1.
- **Stati/errori:** email non valida → errore inline; account esistente → prompt login; offline → retry con messaggio.
- **Analytics:** tasso completamento onboarding, % preferenze saltate.
- **Successo verificabile:** ≤3 step per arrivare alla Home; preferenze inserite da ≥70% degli utenti (metrica beta).

### 3.2 Flusso 2 — Scoperta (Giulia, Marco)

- **Trigger:** apertura app (Home), browsing (Esplora) o ricerca mirata (Ricerca).
- **Step:** card risultato → S5 dettaglio → azione "Aggiungi a libreria" (F5, stato *Da vedere*) → toast di conferma + badge Libreria aggiornato.
- **Stati/edge:** nessun risultato → suggerimenti (allenta filtri, titoli popolari); cover mancante → placeholder (vincolo hotlink P03).
- **Analytics:** click raccomandazioni (T3, metrica H3), query di ricerca, eventi add-to-library.
- **Successo verificabile:** Giulia aggiunge un titolo alla watchlist in ≤3 tap dalla Home.

### 3.3 Flusso 3 — Tracking episodi (Marco, Sara)

- **Trigger:** Libreria → voce "In corso".
- **Step:** apri titolo (S5 o inline) → "Segna episodio visto" (+1) → progresso persistito su backend (F6) → barra progresso aggiornata → il feedback alimenta le raccomandazioni (F8/H3).
- **Edge:** offline → coda locale + sync al ritorno; titolo in airing con totale sconosciuto → label "ep. usciti"; undo dell'ultima marca con toast "Annulla".
- **Analytics:** eventi tracking per titolo/sessione (baseline metriche beta P02 §4.3).
- **Successo verificabile:** episodio marcato in ≤2 tap dalla Libreria; progresso persistito tra sessioni e riavvii.

### 3.4 Flusso 4 — Valutazioni e recensioni (Marco)

- **Trigger:** S5 dettaglio.
- **Step:** S5 → voto proprio su scala 1–10 (coerente col formato score sorgente `averageScore`) → review testuale opzionale → salvataggio → voto/review visibili in Profilo e nel thread dell'anime.
- **Stati:** voto modificabile; review editabile; score sorgente mostrato **separato** dal voto proprio (mai mixati).
- **Analytics:** eventi rating, lunghezza review.
- **Successo verificabile:** voto espresso in ≤2 tap dalla S5; distinzione chiara voto proprio vs score sorgente (verificata nel walkthrough §6.3).

### 3.5 Flusso 5 — Post community e controllo spoiler (Sara, Marco)

- **Trigger:** S5 → sezione discussione, oppure tab Community.
- **Step:** thread per anime → nuovo commento/risposta → toggle "Segna come spoiler" (A1) → post → per gli altri utenti il contenuto spoiler è **nascosto dietro click** ("Mostra spoiler — contiene spoiler") → segnalazione possibile → coda moderazione A2 (nascondi/rimuovi/ban).
- **Analytics:** interazioni community, uso marcatore spoiler, segnalazioni (T3; target beta: spoiler-report ~0 per H2/C2).
- **Successo verificabile:** commento con spoiler marker pubblicato in ≤3 step; contenuto spoiler mai visibile senza click esplicito (H2 testabile in beta).

### 3.6 Flusso 6 — Raccomandazioni personalizzate (Home → S5)

- **Step:** preferenze iniziali (S1) + valutazioni/progresso (F6/F7) → feed "Per te" in Home → card con chip di trasparenza ("Perché: genere simili · perché hai visto X") → click → S5 (click tracciato, T3/H3).
- **Limite v1 (P04 D3/W4):** niente "utenti simili" → P12.2; la trasparenza del "perché" sostituisce parzialmente la spiegazione algoritmica.
- **Successo verificabile:** click-through raccomandazioni misurabile; il feed cambia visibilmente dopo tracking/voti (loop di feedback).

### 3.7 Flusso 7 — Dove vederlo (S5 → link esterno, Should F10)

- **Step:** S5 → sezione "Dove vederlo" → link a servizio streaming legale → apertura in browser/app esterno. **Nessun player in-app** (W12, confine permanente).
- **Vincolo dati (P03/P04):** nessuna API fornisce link streaming → link user-provided + curation stagionale manuale.
- **Label obbligatoria:** "Link esterno — apre il servizio del partner" (chiarezza, no ambiguità).
- **Successo verificabile:** nessuna riproduzione in-app; link esterno chiaramente etichettato.

### 3.8 Flusso 8 — Moderazione minima (lato admin, A2)

- **Trigger:** segnalazione da S7/S5 (motivo: spoiler, spam, contenuto inadeguato).
- **Step:** report → coda S9 (pannello web ristretto) → azione nascondi/rimuovi/ban → autore del contenuto informato dell'azione.
- **Successo verificabile:** ciclo report→azione end-to-end funzionante (criterio "fatto" A2 di P04 §4.3).

### 3.9 Tabella riassuntiva flussi

| Flusso | Personas | Schermate | Feature | Metriche (T3 / P02 §4.3) |
|---|---|---|---|---|
| 1 Onboarding/preferenze | tutte (Giulia funnel) | S1→S2 | F1, F8 input | completamento onboarding, % preferenze |
| 2 Scoperta | Giulia, Marco | S2/S3/S4→S5→Libreria | F2, F3, F4, F5 | click raccomandazioni, add-to-library |
| 3 Tracking episodi | Marco, Sara | S6→S5 | F5, F6 | eventi tracking, progressione |
| 4 Vote/reviews | Marco | S5 | F7 | eventi rating, review |
| 5 Post community | Sara, Marco | S7→S5 | F11, A1, A2 | interazioni community, spoiler-mark, report |
| 6 Raccomandazioni | tutte | S1+S2→S5 | F8, F6 | click-through (H3) |
| 7 Dove vederlo | Giulia, Sara | S5→esterno | F10 (Should) | click link esterno |
| 8 Moderazione | admin | S7/S5→S9 | A2 | tempo coda, azioni |

> Verifica done-criteria P06.2: i 5 flussi richiesti da ROADMAP (onboarding/preferenze, scoperta, tracking episodi, vote/reviews, post community) + raccomandazioni, link streaming e moderazione specificati con step, stati, analytics e criterio di successo. ✅

---

## 4. P06.3 — Wireframe low-fidelity (schermate release 1, S1–S9)

### 4.0 Convenzioni

- Viewport mobile 360×800 (S9 = pannello web 1280×800); **grayscale low-fidelity**: nessun colore/font definitivo (quelli arrivano nel design system §5); cover = placeholder (vincolo hotlink P03).
- Ogni wireframe elenca: elementi, interazioni, stati vuoti/edge. Schermate = P04 §4.1 (S1–S9); feature tra parentesi (ID F/A/T di P04).
- Etichette in italiano (A3), da externalizzare come token i18n. Base per il prototipo cliccabile (§6).

### 4.1 S1 — Onboarding (stato a: auth · stato b: preferenze)

Stato a — registrazione/login (F1):

```
┌──────────────────────────────┐
│           (logo)             │
│  Scopri, Seguisci, Discuti   │
│  anime con la community      │
│                              │
│  [ Email _________________ ] │
│  [ Password ______________ ] │
│                              │
│  ( ● Crea account )          │
│                              │
│  Hai già un account? Accedi  │
│  step 1/3 · ●○○              │
└──────────────────────────────┘
```

- **Elementi:** value proposition (frase utente P01), campi email/password, CTA primaria, link secondario "Accedi", indicatore step.
- **Interazioni:** CTA → validazione → stato b; errori inline; account esistente → form login.
- **Edge:** offline → messaggio retry.

Stato b — preferenze iniziali (input F8):

```
┌──────────────────────────────┐
│  Le tue preferenze (step 2/3)│
│  Scegli fino a 5 generi:     │
│  (Azione)(Commedia)(Romance) │
│  (Fantasy)(Slice of life)(…) │
│                              │
│  Titoli preferiti (opz.):    │
│  [ Cerca titolo ________ ]   │
│                              │
│  ( Salta per ora ) (Continua)│
│  step 2/3 · ●●○              │
└──────────────────────────────┘
```

- **Elementi:** chip generi multi-selezione (max 5), ricerca titoli opzionale, skip/continue.
- **Interazioni:** contatore chip; "Salta per ora" → Home con highlights generici; "Continua" → step 3 (anteprima raccomandazioni) → Home.
- **Edge:** nessun genere selezionato → "Continua" disabilitato finché ≥1 chip o skip.

### 4.2 S2 — Home (F8, F2, F11)

```
┌──────────────────────────────┐
│  Ciao, {nome}        (avatar)│
│                              │
│  Per te                      │
│  [cover][cover][cover] →     │
│   card: titolo·genere·★score │
│   chip: "Perché hai visto X" │
│                              │
│  Nuove della stagione        │
│  [cover][cover][cover] →     │
│                              │
│  Dalla community             │
│  💬 2 nuovi commenti su {..} │
│                              │
│  ( La tua libreria → )       │
│                              │
│ [Home][Esplora][Cerca][Lib][Comm][Pro] │
└──────────────────────────────┘
```

- **Elementi:** greeting, carosello raccomandazioni "Per te" (F8) con chip di trasparenza, highlights stagionali (F2), estratto attività community (F11), CTA libreria, tab bar.
- **Interazioni:** tap card → S5 (click tracciato T3/H3); scroll caroselli; CTA → S6.
- **Empty:** senza preferenze/cronologia → sezione "nuove della stagione" + hint onboarding; skeleton loader durante il caricamento hotlink.

### 4.3 S3 — Esplora (F2, F9 Should)

```
┌──────────────────────────────┐
│  Esplora                     │
│  (Winter 2026)(Anni 2020)    │
│  (TV)(Status: tutti)(Genere: tutti) │
│  Ordina: Popolarità ▾        │
│  ┌─────┐ Titolo A      ★ 8.1 │
│  │cover│ TV · 24 ep · In uscita│
│  └─────┘                     │
│  ┌─────┐ Titolo B      ★ 7.9 │
│  ...                         │
│  Classifiche community (Sh.) │
│  1. Titolo X  2. Titolo Y    │
│  [tab bar]                   │
└──────────────────────────────┘
```

- **Elementi:** chip filtri (stagione/anno/format/status/genere), ordinamento, griglia card, sezione classifiche (Should).
- **Interazioni:** chip → filtro applicato live; tap card → S5.
- **Empty:** nessun risultato → "Allenta i filtri" + titoli popolari.

### 4.4 S4 — Ricerca (F3)

```
┌──────────────────────────────┐
│ ( 🔍 Cerca romaji/titolo __ )│
│ RICERCA RECENTI: {…}         │
│  Filtri avanzati ▾           │
│  ┌ sheet ─────────────────┐  │
│  │ Genere ▾  Stagione ▾   │  │
│  │ Format ▾  Status ▾     │  │
│  │ Score min ▾ Popolarità ▾│  │
│  │ (Reset)(Applica)       │  │
│  └────────────────────────┘  │
│  Risultati:                  │
│  ▢ Titolo — TV · 12 ep · ★8.0│
│  ▢ Titolo (native) — Movie   │
│  [tab bar]                   │
└──────────────────────────────┘
```

- **Elementi:** search bar (romaji/english/native), recenti, sheet filtri avanzati, risultati.
- **Interazioni:** ricerca su submit; sheet filtri; tap risultato → S5.
- **Empty:** nessuna corrispondenza → suggerimenti (titoli simili, allenta filtri).

### 4.5 S5 — Dettaglio (hub: F4/F5/F6/F7/F11/F10)

```
┌──────────────────────────────┐
│ ‹                            │
│       (cover grande 2:3)     │
│  Titolo (romaji)             │
│  Titolo nativo · TV · 24 ep  │
│  Winter 2026 · In uscita     │
│  Generi: Azione, Fantasy     │
│  ★ 8.4 sorgente   tuo voto: —│
│  [ Aggiungi a libreria ▾ ]   │
│  [ Vota ]   [ Traccia ep. ]  │
│  Trama (espandi ▾)           │
│  Sequel: {…}  Prequel: {…}   │
│  Discussione (community) →   │
│  Dove vederlo:               │
│  🔗 Link esterno — apre il   │
│     servizio partner         │
└──────────────────────────────┘
```

- **Elementi:** cover grande (hotlink + placeholder), metadati completi, score sorgente **separato** dal voto proprio, action bar contestuale, trama espandibile, relazioni, ingresso community, link esterno.
- **Interazioni:** CTA primaria contestuale per stato (F5: "Aggiungi" se assente / "Traccia ep." se in corso); "Vota" → sheet voto+review (F7); "Traccia ep." → +1 (F6); discussione → thread (F11); link esterno con label esplicita (F10/W12).
- **States:** cover mancante → placeholder; CTA primaria diversa secondo lo stato in libreria.

### 4.6 S6 — Libreria (F5, F6)

```
┌──────────────────────────────┐
│  Libreria        badge: 3    │
│  (Da vedere)(In corso)(Visti)│
│  ┌─────┐ Titolo A            │
│  │cover│ ep 6/12   ▓▓▓░░░   │
│  └─────┘ ( +1 episodio )     │
│  ┌─────┐ Titolo B            │
│  │cover│ ep 3/24   ▓░░░░░   │
│  ...                         │
│  [tab bar]                   │
└──────────────────────────────┘
```

- **Elementi:** segmented control a 3 stati (F5), voce con cover + barra progresso + action rapida "+1 episodio" (F6), badge conteggio "In corso".
- **Interazioni:** switch segmento; "+1 episodio" → persist backend + toast "Annulla"; tap voce → S5.
- **Empty per stato:** "Da vedere" vuota → CTA Esplora; "In corso" vuota → hint tracking; "Visti" vuota → storico.

### 4.7 S7 — Community (F11, A1, F9 Should)

```
┌──────────────────────────────┐
│  Community                   │
│  Lista thread               │
│  ▸ Titolo A — 3 nuovi commenti│
│  ▸ Titolo B — 1 nuovo        │
│  ── Thread: Titolo A ──      │
│  👤 Marco  ★ 9  "..."        │
│  👤 Sara:                    │
│  ┌─────────────────────────┐ │
│  │ ▨ Contiene spoiler      │ │
│  │   [ Mostra spoiler ]    │ │
│  └─────────────────────────┘ │
│  ( Scrivi un commento )      │
│  ⚑ Segnala                  │
│  Classifiche (Should)        │
│  [tab bar]                   │
└──────────────────────────────┘
```

- **Elementi:** lista thread per anime, commenti con autore/voto, blocco spoiler (nascosto dietro click), composer con toggle spoiler (A1), azione segnala.
- **Interazioni:** tap spoiler → reveal (evento tracciato T3); commento → post (F11); segnala → coda A2 con motivo.
- **States:** thread vuoto → "Sii il primo a commentare"; contenuto spoiler mai visibile senza click (H2/C2).

### 4.8 S8 — Profilo (F1, F7, A3)

```
┌──────────────────────────────┐
│  (avatar) {nome}             │
│  128 voti · 42 recensioni    │
│  I miei voti e recensioni    │
│  ★ 9 — Titolo A (recens...)  │
│  ★ 8 — Titolo B              │
│  Impostazioni                │
│   Lingua: Italiano           │
│   Notifiche (Could A5)       │
│  Esci                        │
│  [tab bar]                   │
└──────────────────────────────┘
```

- **Elementi:** riepilogo profilo, lista voti/review propri (F7), impostazioni con lingua (A3), logout.
- **Interazioni:** tap review → modifica; lingua = token i18n (IT first, EN futuro).
- **Nota:** nessuna sezione premium in release 1 (scope free P04/P05); slot riservata solo come token futuro.

### 4.9 S9 — Pannello moderazione (web, A2)

```
┌────────────────────────────────────────────┐
│  Moderazione — coda segnalazioni          │
│  Filtro: [tutte ▾][da gestire][risolte]   │
│  ┌──────────────────────────────────────┐ │
│  │ Post di @sara — Titolo A            │ │
│  │ Motivo: spoiler · 2h fa             │ │
│  │ [ Nascondi ] [ Rimuovi ] [ Ban ]    │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │ Commento di @marco — Titolo B        │ │
│  │ Motivo: spam · 1g fa                 │ │
│  │ [ Nascondi ] [ Rimuovi ] [ Ban ]    │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

- **Elementi:** coda con filtro, card report (autore, titolo, motivo, tempo), 3 azioni.
- **Interazioni:** azione → dialog conferma (distruttive) → autore informato; coda aggiornata live.
- **Nota:** moderazione minima (P04 T1/A2); gestione catalogo e statistiche admin differite (D8).

### 4.10 Empty state e loading trasversali

- Skeleton loader per immagini hotlink (lazy loading); pull-to-refresh sui feed.
- Empty state per tab: Home (senza preferenze → highlights + hint), Esplora/Ricerca (allenta filtri + popolari), Libreria (CTA per stato), Community (primo commento), Profilo (storico vuoto).
- Errori: retry offline; titolo 404 → back + suggerimenti.

> Verifica done-criteria P06.3: wireframe low-fidelity per tutte le 9 schermate della release 1 (S1–S9) con elementi, interazioni, stati vuoti/edge, mappati alle feature P04. ✅

---

## 5. P06.4 — Design system e identità visiva

### 5.1 Principi di design

1. **Cover-first:** sfondo scuro che fa risaltare le artwork degli anime (il contesto di fruizione è spesso serale; le copertine sono il prodotto).
2. **Basso attrito:** funnel Giulia — poche action per obiettivo, CTA contestuali chiari (P01 D4, P04 S1).
3. **Spoiler-safe by design:** il blocco spoiler è visivamente distinto (tinta/trattini) e mai visibile per accidentale (A1/H2).
4. **Italian-first, i18n-ready:** tutti i testi sono token externalizzati (A3).
5. **Accessibilità di default:** contrasti AA, target ≥44pt, reduced-motion.
6. **Vincolo dati nel design:** cover hotlink → placeholder di brand coerente (P03: no hosting proprio).

### 5.2 Identità e direzione visiva — tema "Tokyo Night"

- **Nome di lavoro:** Anime Platform (P01 Charter). **Direzione:** tema **dark di default** con alternativa light; palette "Tokyo Night": base blu-nava profondo + accent coral-sakura.
- **Perché il tema è adatto al contesto anime:** (a) la visione anime avviene spesso di sera → dark riduce affaticamento; (b) lo sfondo scuro valorizza le copertine (cover-first); (c) convention di mercato (AniList/MAL in dark mode) ma con identità propria (accent coral-sakura vs i loro blu/reset).
- **Logo (direzione, non asset finale):** monogramma che unisce glyph di "play" e petalo di sakura, un accent color su dark. Asset finale (icona, screenshot store) in P08/P10.1.

### 5.3 Token colore (dark-first, mapping light)

| Token | Ruolo | Dark | Light | Note |
|---|---|---|---|---|
| `color/bg/base` | sfondo app | `#0F111A` | `#F7F8FB` | navy-black / quasi-bianco |
| `color/bg/surface` | card, surface | `#1A1E2B` | `#FFFFFF` | |
| `color/bg/elevated` | sheet, modal | `#242938` | `#F0F1F5` | |
| `color/text/primary` | testo principale | `#F2F4F8` | `#14161D` | |
| `color/text/secondary` | testo secondario | `#9AA3B5` | `#5A6270` | |
| `color/text/muted` | hint, placeholder | `#6B7385` | `#8A92A0` | |
| `color/accent/primary` | CTA, stato attivo ("Sakura Coral") | `#FF6B81` | `#E44B62` | su dark per testo piccolo usare variante `#FF8FA0` (contrasto) |
| `color/accent/secondary` | link, chip "Per te" ("Indigo") | `#6C5CE7` | `#5A4BD3` | |
| `color/status/planned` | badge Da vedere | `#6C5CE7` | `#5A4BD3` | |
| `color/status/ongoing` | badge In corso | `#FF6B81` | `#E44B62` | |
| `color/status/done` | badge Visti | `#34D399` | `#1BA876` | |
| `color/feedback/success` | conferme | `#34D399` | `#1BA876` | |
| `color/feedback/warning` | avvisi | `#F5B84B` | `#C99334` | |
| `color/feedback/danger` | segnalazioni, ban, spoiler tint | `#EF4444` | `#D93025` | |
| `color/spoiler/overlay` | blocco spoiler | `rgba(15,17,26,0.85)` + tratteggio | analogo light | mai reveal senza click |
| `color/border/subtle` | bordi 1px | `#2A2F3D` | `#E3E5EC` | |

Regola contrasto: testo body ≥4.5:1, testo grande/elementi grafici ≥3:1; l'accent primary su dark si usa per fill/pillole e testo solo nella variante chiarata.

### 5.4 Tipografia

- **Display/headings:** *Space Grotesk* (geometrica, tono da poster anime) — fallback `system-ui`.
- **Body/UI:** *Inter* — fallback `system-ui`.
- **Numerici/score:** Inter con `tabular-nums` (voti allineati in classifiche e liste).
- **Scala:** 40 display · 32 H1 · 24 H2 · 20 H3 · 16 body · 14 secondary · 12 caption.
- **Weight:** 400 body · 500 UI emphasized · 600 headings · 700 display.
- **Line-height:** 1.2 headings · 1.5 body. **Letter-spacing:** −0.01em headings; +0.02em uppercase caption.
- **Tipografia IT:** apostrofi e accenti secondo le regole italiane (copy IT-first, A3).

### 5.5 Spazi, forme, elevazione

- **Griglia 4pt:** spacing 4/8/12/16/24/32/48.
- **Radius:** 8 chip/input · 12 card · 16 sheet/modal · 999 pill (badge, CTA).
- **Bordi/elevazione:** border 1px `subtle`; ombre leggere su dark (opacity ~0.25), no ombre pesate; sheet con scrim overlay.

### 5.6 Componenti (spec di riferimento per P07/P08)

| Componente | Specifica |
|---|---|
| Button | primario (accent, pill, h=44), secondario (outline), ghost, distruttivo (danger); size sm/md/lg; stati default/pressed/disabled/loading |
| Card anime | cover 2:3 hotlink + placeholder; titolo; meta riga (format·ep·status); badge score sorgente; badge stato; barra progresso se In corso |
| Chip filtro | pill; selezionato = fill accent; contatore "max 5" per preferenze onboarding |
| Rating | scala 1–10 numerica (no stelle: evita confusione col score sorgente); voto proprio e score sorgente sempre separati |
| Spoiler block | container trattenuto/tintato + label "Contiene spoiler" + bottone "Mostra spoiler"; dopo il reveal resta "Nascondi di nuovo" |
| Badge stato | Da vedere / In corso / Visti con i token `color/status/*` |
| Tab bar | 6 voci, icona+label 11px, attivo = accent; dot badge su Libreria (conteggio In corso) |
| Search bar + filter sheet | barra con icona; bottom sheet con drag handle per filtri avanzati |
| Progress bar episodi | fill accent su track subtle; label "ep X/Y" o "ep usciti" |
| Toast + undo | conferma breve con azione "Annulla" (tracking, vote) |
| Dialog conferma | per azioni distruttive (ban/rimuovi, reset) |
| Empty state | icona/illustrazione + messaggio + CTA contestuale |
| Skeleton loader | shimmer su placeholder cover (hotlink lazy) |
| Avatar / report button / thread item | avatar rotondo; ⚑ segnala; voce thread con ultima attività |

### 5.7 Iconografia

- Stile **outline**, griglia 24px, stroke 1.75–2px, giunti arrotondati.
- Set navigation: home, esplorare (bussola), ricerca (lente), libreria (libro), community (chat), profilo (persona).
- Set azioni: +1 episodio, voto (matita/stella numerica), flag segnalazione, spoiler (occhio barrato), link esterno, impostazioni, logout.
- Duotone con moderazione: solo icona del tab attivo con accent.

### 5.8 Motion

- Durate 150–250ms ease-out; sheet con spring leggero; transizioni tab cross-fade; **niente parallasse**; `prefers-reduced-motion` → transform disattivati.

### 5.9 Accessibilità

- WCAG 2.1 AA: contrasto testo ≥4.5:1; target touch ≥44×44pt; focus ring visibile (outline accent); label screen-reader in italiano; dynamic type fino a 200% senza troncamento; blocco spoiler announced come "contenuto nascosto — clicca per mostrare".

### 5.10 Handoff token (verso P07/P08)

- Token esportabili come design-tokens JSON / CSS variables (`color/*`, `spacing/*`, `radius/*`, `type/*`); stringhe UI externalizzate IT (chiavi i18n).
- Riferimenti cross: wireframe §4 = layout; prototipo §6 = comportamento; questo §5 = stile. P07 adotta i token stack (React Native + Expo) e P08 li implementa.

> Verifica done-criteria P06.4: componenti, tipografia, colori e tema adatto al contesto anime definiti con motivazione scritta e handoff token verso P07/P08. ✅

---

## 6. P06.5 — Prototipo interattivo + mini test di usabilità

### 6.1 Deliverable: prototipo cliccabile

- **File:** `P06/prototipo/index.html` — autocontenuto (zero dipendenze, zero rete), apre con doppio click in qualsiasi browser. Prototipo HTML cliccabile = **strumento equivalente di Figma** (decisione D4 in §7): token e spec di §5 documentati per una futura migrazione su Figma; l'HTML resta come riferimento comportamentale per P07/P08.
- **Copertura:** tutte le schermate della release 1 — S1–S8 nel frame telefono (380×780) + S9 pannello moderazione come vista web (bottone "S9 Moderazione").
- **Comportamenti implementati:**
  - **S1** onboarding in 3 step (auth → chip generi max 5 con contatore → anteprima raccomandazioni), "Salta per ora", errore inline su email non valida.
  - **S2** Home: carosello "Per te" con chip di trasparenza ("Perché hai visto…"), highlights stagionali, estratto community, CTA libreria.
  - **S3** Esplora: filtri live (stagione/format/status/genere), ordinamento, classifiche (Should F9), empty state "Allenta i filtri".
  - **S4** Ricerca: search bar, ricerca recenti, sheet filtri avanzati, risultati con empty state.
  - **S5** Dettaglio (hub): cover grande placeholder, metadati, **score sorgente separato dal voto proprio**, CTA primaria contestuale per stato (Aggiungi / Inizia a tracciare / +1 episodio / Segna come da vedere), sheet voto 1–10 + review, trama espandibile, relazioni, "Dove vederlo" con label esplicita "Link esterno — apre il servizio del partner" (W12).
  - **S6** Libreria: segmented control 3 stati, righe con barra progresso, azione rapida "+1 episodio" con toast + "Annulla", badge "In corso", empty state per stato con CTA contestuale.
  - **S7** Community: thread per anime, commenti, **blocco spoiler nascosto dietro click** ("Mostra spoiler" → dopo il reveal "Nascondi di nuovo"), composer con toggle "Segna come spoiler" (A1), "⚑ Segnala" con motivo → coda.
  - **S8** Profilo: riepilogo, voti/review propri (F7), lingua IT (A3), logout; nessuna sezione premium (release 1 free).
  - **S9** Coda con filtro, card report (autore, titolo, motivo, tempo), azioni Nascondi/Rimuovi/Ban con dialog di conferma (distruttive), autore informato.
- **Token applicati:** colori §5.3 come CSS variables (Tokyo Night dark); tipografia con fallback di sistema (Space Grotesk/Inter in carico — nota nel prototipo).
- **Analytics T3 (baseline):** log eventi laterale con eventi simulati (`add_to_library`, `episode_track` + undo, `rating_save`, `spoiler_reveal`, `spoiler_mark`, `report_submit`, `filter_apply`, `search_query`, eventi onboarding) — agganci per le metriche beta P02 §4.3.
- **Verifica eseguita:** controllo sintassi JS (`node --check`: OK) e smoke-test runtime con DOM stub (tutti i flussi eseguiti: onboarding, dettaglio, tracking, voto, libreria, community, spoiler, report, moderazione, profilo, ricerca, filtri → "RUNTIME OK", eventi T3 emessi).

### 6.2 Mini test di usabilità — kit (integrato nel prototipo)

Pannello laterale con 6 task mappati su personas e criteri di successo, checkbox per task, note moderatore e contatore di completamento:

| Task | Persona | Criterio di successo | Feature |
|---|---|---|---|
| T1 Completa onboarding e aggiunge un primo titolo | Giulia | ≤3 tap dalla Home; preferenze inserite; badge aggiornato | F1/F5/F8 |
| T2 Trova un titolo con ricerca + filtri | Giulia/Marco | Risultato ≤20s; filtri live | F3 |
| T3 Marca un episodio e annulla | Marco | ≤2 tap; undo disponibile; progresso persistito | F6 |
| T4 Vota e verifica la separazione dal score sorgente | Marco | ≤2 tap dalla S5; distinzione chiara | F7 |
| T5 Pubblica commento spoiler, nascosto dietro click | Sara | ≤3 step; mai visibile senza click (H2) | F11/A1 |
| T6 Segnala un post → coda moderazione | Sara | Report in coda; dialog conferma | A2 |

**Labeling onesto:** questo walkthrough è condotto dal team di design su personas simulate (Giulia/Marco/Sara) — **non** sostituisce il test con utenti target reali. Il test con utenti reali resta **condizione aperta C-G4-1** per la conferma finale di G4 (pattern condizioni C1–C5 di P02), da eseguire prima/durante la beta P09.

### 6.3 Esiti del walkthrough (revisione expert eseguita)

- **T1 ✅** onboarding completato in 3 step; "Salta per ora" funziona; badge libreria aggiornato dopo l'aggiunta.
- **T2 ✅** ricerca trova "Neon"; filtri applicati live; empty state suggerisce di allentare.
- **T3 ✅** "+1 episodio" dalla Libreria in 1 tap; "Annulla" disponibile; progresso persistito nello stato.
- **T4 ✅** sheet voto mostra "tuo voto: —" accanto a "★ 8.4 sorgente" — separazione chiara (fix da draft: etichetta ambigua iniziale risolta in §4.5/§5.6).
- **T5 ✅** spoiler nascosto dietro click con label esplicita; dopo il reveal resta "Nascondi di nuovo"; evento `spoiler_reveal` tracciato.
- **T6 ✅** report → coda S9 con motivo; azioni distruttive con dialog di conferma.
- **Punti di attrito affrontati:** (a) CTA contestuale necessitava label esplicite per stato → risolte; (b) max 5 generi forzato con toast; (c) empty state con CTA contestuale per stato libreria.

> Verifica done-criteria P06.5: prototipo interattivo (strumento equivalente) + mini test di usabilità con labeling onesto walkthrough expert vs utenti target reali. ✅ (test utenti reali = condizione aperta C-G4-1)

---

## 7. Decisioni, esiti e carry-forward

### 7.1 Decisioni di questo punto

- **D1 — 6 tab, S5 come hub push:** navigazione conforme al blueprint (Home, Esplora, Ricerca, Libreria, Community, Profilo); S5 non è un tab ma la destinazione comune di scoperta, tracking, voto e community (P04 §4.1). Motivazione: barra a un livello = basso attrito (funnel Giulia).
- **D2 — Rating numerico 1–10 al posto delle stelle:** evita la confusione con lo score sorgente (`averageScore`); voto proprio e score sorgente sempre separati (F7).
- **D3 — Tema "Tokyo Night" dark-first:** motivazione in §5.2 (contesto serale, cover-first, convention di mercato con identità propria via accent coral-sakura).
- **D4 — Prototipo HTML cliccabile invece di Figma:** vincolo dell'ambiente (nessuno strumento Figma qui); HTML autocontenuto con token documentati per migrazione; resta riferimento comportamentale per P07/P08. Il "risultato atteso" del blueprint (prototipo su Figma) è soddisfatto tramite strumento equivalente con percorso di migrazione documentato.
- **D5 — Mini test come walkthrough expert con labeling onesto:** il test con utenti target reali non è eseguibile in questo ambiente → condizione aperta C-G4-1 per G4 (pattern C1–C5 di P02); il kit è integrato nel prototipo e pronto per la sessione reale.
- **D6 — Link esterno sempre etichettato:** label "Link esterno — apre il servizio del partner" obbligatoria ovunque (confine permanente W12, F10).

### 7.2 Esiti di P06 (cosa produce questo punto)

- §2 architettura dell'informazione e navigazione (6 tab, albero S1–S9, regole).
- §3 8 flussi con step, stati, analytics T3, criteri di successo verificabili.
- §4 wireframe low-fidelity S1–S9 + empty/loading trasversali.
- §5 design system "Tokyo Night": token colore/tipografia/spazi, componenti, iconografia, motion, accessibilità, handoff.
- §6 prototipo cliccabile `P06/prototipo/index.html` + kit mini test + esiti walkthrough.

### 7.3 Carry-forward verso P07/P08

- **P07 (architettura tecnica):** adottare i token §5 come design-tokens JSON/CSS variables; stringhe i18n externalizzate (A3); pattern cover hotlink/placeholder (vincolo P03); schema eventi T3 dal log del prototipo; modello dati da S5 hub (stati watchlist, progresso episodi, voti, thread).
- **P08 (sviluppo):** implementare i componenti §5.6; wireframe §4 = layout; prototipo §6 = comportamento; pannello S9 web ristretto; dialog di conferma per azioni distruttive.
- **Condizione aperta C-G4-1:** mini test con utenti target reali prima/durante la beta P09.

---

## 8. Mappatura criteri di done e stato gate

| Sotto-fasia ROADMAP §3 | Sezione in questo file | Stato |
|---|---|---|
| P06.1 IA e navigazione | §2 | ✅ |
| P06.2 Flussi utente | §3 | ✅ |
| P06.3 Wireframe S1–S9 | §4 | ✅ |
| P06.4 Design system e identità visiva | §5 | ✅ |
| P06.5 Prototipo interattivo + mini test | §6 (+ `P06/prototipo/index.html`) | ✅ |

**Gate G4** ("Design approvato — P06 completato; prototipo interattivo validato"): **registrato come superato con condizione aperta C-G4-1** — mini test con utenti target reali da eseguire prima/durante la beta P09 (walkthrough expert eseguito su personas simulate; labeling onesto in §6.2). Pattern coerente con P02/G1 (condizioni C1–C5 aperte).

**Update ROADMAP.md eseguito:** checkbox §3 → [x] con riferimenti di sezione; tabella §4 P06 → ✅; tracker §8 P06 → ✅ con nota; footer aggiornato.

---

*P06 completato. Prossimo punto: P07 — Architettura tecnica (gate G5), con carry-forward da §7.3 e condizione C-G4-1 da chiudare in P09.*