# P05 — Modello di business v1

**Punto:** P05 · **Fase blueprint:** 1 (Idea e strategia — voce checklist «Definire il primo modello di business») · **File:** `P05/P05-modello-business.md`
**Stato:** ✅ completato · **Gate:** G3 soddisfatto (P04 ✅ + P05 ✅)
**Timing stimato:** Mese 1–3
**Input:** `P01/P01-visione-e-prodotto.md`, `P04/P04-scope-mvp.md`, `blueprint.progetto.md` §Modello di Business (Monetizzazione) + vincoli da P02 (H5/H6, C4, D4) e P03 (costi dati, termini MAL/AniList)

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

Questo file è autocontenuto: contiene input, vincoli e criteri senza dipendere dalla memoria della chat.

- **Obiettivo P05 (ROADMAP §3):** primo modello di guadagno sostenibile, coerente con lo scope MVP bloccato di P04.
- **Definizione di done:** sotto-fasi P05.1–P05.5 spuntate in questo file (§1); gate **G3** registrato nella tracker §8 di ROADMAP.md (G3 = «P04 e P05 completati; scope MVP bloccato + modello di business v1 definito»).
- **Fonti degli input:**
  - `blueprint.progetto.md` §💰 Modello di Business: 5 assi — abbonamento premium (funzioni avanzate, statistiche, personalizzazioni) · pubblicità non invasiva (versione gratuita) · partnership e collaborazioni (servizi streaming, brand anime, eventi) · affiliazioni commerciali (prodotti e offerte a tema) · shop ufficiale futuro (merchandise con licenze).
  - `P04/P04-scope-mvp.md` §5.2 carry-forward → P05: **release 1 è FREE** (nessuna funzione premium nello scope v1.0; premium = E7/W6 → P05.2/P11.3); assi da valutare = premium, ads non invasive, partnership, affiliazioni (P11.4), shop futuro (P12.4); **vincolo legale MAL**: MVP free+ads non invasive = *non-commercial* (§1(i)) → nessuna written authorization per il MVP; l'authorization §3(a)(xiv) serve solo al momento del revenue (timing da gestire in P05/P11); H5 (willingness to pay) si misura in beta con scope v1.0 (intent conversione premium, survey prezzo/pre-order).
  - `P01/P01-visione-e-prodotto.md`: assi del charter = premium + ads non invasive + partnership + affiliazioni + shop futuro; frase investitore = «brand anime sostenibile su tre assi — dati affidabili, modello economico (premium + ads + partnership + shop) e community attiva».
  - `P02`: ipotesi **H5** (disponibilità a pagare per feature avanzate: statistiche, automazione, no-ads — test in P09, validazione economica qui in P05) e **H6** (interesse shop — survey + test affiliazioni prima del licensing); condizione **C4** (modello economico sostenibile verificato in P05: premium/ads/partnership coprono i costi; evitare fragilità donazioni alla AniList e monetizzazione dati B2B); **D4** (percorso monetizzazione = premium/ads/partnership; shop come percorso futuro; evitare vendita dati B2B); precedent competitor: VIP Simkl (no-ads, backup, sync, calendar sync, automazione liste), Trakt freemium+VIP, MAL (ads + B2B dashboard + Supporters), Anime-Planet (ads + partnership publisher), AniList (solo donazioni — fragile).
  - `P03`: costi dati stimati **~€0–5/mese** (dataset proprio backbone + arricchimento esterno MAL/Jikan opportunistico, free; P03 D7/§6.6); immagini **hotlink CDN = €0**; regole revenue: AniList free < $150/mese revenue, > $150/mese → commercial license (contact@anilist.co); MAL §3(a)(xiv) written authorization richiesta per app che generano revenue; clausola 5 AniList (servizi *competing non-complementary*) = chiarimento aperto pre-lancio se si usa AniList come arricchimento (action item P03/P04 §5.4).
- **Vincoli rigidi:**
  1. **Confini permanenti (P04 W12/W13):** no streaming di contenuti (solo link esterni); no monetizzazione dati B2B. Non rivedibili.
  2. **Evitare il modello donazioni-dipendente** (fragilità AppList/AniList — lezione P02/P03).
  3. **Non inventare dati di mercato:** pricing e revenue atteso = **ipotesi di lavoro etichettate**, da validare in beta (H5, P09) e nei KPI post-lancio (P11.5). I costi verificati vengono da P03; il resto è stima esplicita da raffinare in P07.8.
  4. **Coerenza con lo scope bloccato:** nessun assiema premium nello scope v1.0; il modello v1 definisce cosa diventa premium DOPO il lancio (P11.3), senza intaccare la release 1.
- **Dipendenze:** G3 (con P04 ✅) → punto successivo **P06** (UX/UI).

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [x] P05.1 — Opzioni di revenue analizzate: premium, ads non invasive, partnership, affiliazioni, shop futuro. (§2)
- [x] P05.2 — Selezione funzioni premium: quali avanzate giustificano l'abbonamento (senza svuotare il free tier) (§3).
- [x] P05.3 — Ipotesi di pricing e confine free/premium (§4).
- [x] P05.4 — Modello costi/sostenibilità: infra, immagini, moderazione vs revenue atteso (§5).
- [x] P05.5 — Documento modello business v1 (§6).

---

## 2. P05.1 — Analisi delle opzioni di revenue

**Metodo:** ogni asse del blueprint è analizzato rispetto a (a) precedent competitor (P02), (b) coerenza con lo scope v1.0 bloccato e i confini permanenti (P04 W12/W13), (c) vincoli legali/dati (P03), (d) timing sul roadmap. Verdetto per asse: ruolo nel modello v1 + attivazione.

### 2.1 Asse 1 — Abbonamento premium · **ASSE PRIMARIO**
- **Cos'è:** abbonamento mensile/annuale che sblocca funzioni avanzate (blueprint: statistiche, personalizzazioni); la versione free resta **pienamente usabile**.
- **Precedent (P02):** Simkl VIP (no-ads, backup automatico, sync, calendar sync, automazione liste); Trakt freemium+VIP; MAL Supporters (abbonamento). La disponibilità a pagare per automazione/no-ads è già dimostrata dal mercato (P02 bisogno 9 → H5).
- **Pro:** revenue ricorrente e prevedibile; targetizza la persona hardcore (retention core); non richiede scala di traffico come le ads; coerente con la definizione blueprint.
- **Contro/rischi:** si attiva **solo dopo il lancio** (release 1 FREE — carry-forward P04); prima del revenue serve la written authorization MAL §3(a)(xiv); se il revenue supera $150/mese scatta la commercial license AniList (P03); rischio di "svuotare il free tier" se il premium cannibalizza il valore base → regola di confine in §4 (P05.3).
- **Coerenza scope:** premium = fase successiva (E7/W6 statistiche approfondite); validazione via H5 in beta (P09).
- **Verdetto:** attivazione **P11.3** (lancio premium); selezione funzioni in §3 (P05.2); ipotesi prezzo in §4 (P05.3).

### 2.2 Asse 2 — Pubblicità non invasiva (free tier) · **ASSE SECONDARIO**
- **Cos'è:** advertising nella versione gratuita, in formato non invasivo.
- **Precedent:** MAL (ads), Anime-Planet (ads + partnership publisher).
- **Pro:** revenue senza paywall; mantiene "free = esperienza completa"; **fit legale:** la definizione *non-commercial* di MAL §1(i) ammette ads PPC/PPV se non disruptano la UX → il MVP può restare non-commercial **senza authorization** (carry-forward P04).
- **Contro/rischi:** richiede scala di traffico (beachhead iniziale piccolo → revenue modesto); ads invasive minano la fiducia/community (H1/H2); le ad network aggiungono obblighi di compliance (store policy P10.2); **nessuna monetizzazione dati B2B** (confine W13).
- **Ipotesi formato (da validare):** card native/sponsorizzate in discovery e ricerca, chiaramente etichettate; **niente** interstitial o pop-up nei flussi critici (tracking, community).
- **Verdetto:** attivazione al **scale del lancio (P11)**, revenue iniziale modesto; formato da misurare in P11.5.

### 2.3 Asse 3 — Partnership e collaborazioni · **ASSE COMPLEMENTARE**
- **Cos'è:** accordi con servizi di streaming, brand anime, eventi.
- **Precedent:** Anime-Planet (partnership con publisher).
- **Pro:** sinergia naturale con F10 (i link streaming richiedono comunque curation manuale stagionale — P04 D6); angolo locale (mercato italiano in crescita, La Stampa 01/2026 — P02); eventi come attivazione community (P11.2).
- **Contro/rischi:** richiede trazione e densità community (rischio cold-start P02); sforzo di outreach (P11.4); revenue variabile e non prevedibile nel breve termine.
- **Verdetto:** attivazione **post-lancio (P11.4)**; non è fonte di revenue al lancio.

### 2.4 Asse 4 — Affiliazioni commerciali · **ASSE SPERIMENTALE**
- **Cos'è:** link e commissioni su prodotti e offerte a tema.
- **Precedent:** standard di settore; P02 H6 propone il test affiliazioni **prima** del licensing shop.
- **Pro:** costo quasi zero; testa l'interesse per il merchandise (H6) prima di investire nel shop licensato (P12.4); complementa i link F10.
- **Contro/rischi:** richiede trasparenza/dichiarazione (fiducia); revenue modesto su scala piccola.
- **Verdetto:** attivazione **P11.4** insieme alle partnership; doppio ruolo = test H6 ponte verso lo shop futuro.

### 2.5 Asse 5 — Shop ufficiale (future) · **ASSE FUTURO**
- **Cos'è:** shop ufficiale di merchandise licensato (espansione futura del blueprint).
- **Precedent/posizionamento:** assente in tutti i competitor (gap 4 P02) → differenziante (P01); monetizzazione **indipendente dalla vendita dati** (a differenza del B2B di MAL).
- **Pro:** obiettivo ecosistema di lungo periodo (milestone M3); persona collezionista (futuro, P01).
- **Contro/rischi:** licenze da verificare, logistica, timeline lunga (P12.4); non è revenue da MVP; dipende dalla trazione (M2).
- **Verdetto:** attivazione **P12.4**; interesse testato via H6 (survey + affiliazioni prima, P11.4).

### 2.6 Opzioni considerate e RIFIUTATE (con motivate)
| Opzione rifiutata | Motivo | Fonte |
|---|---|---|
| Modello a donazioni (stile AniList) | Fragile, non garantisce sostenibilità → C4 richiede che premium/ads/partnership coprano i costi | P02/P03, C4 |
| Monetizzazione dati B2B (stile dashboard MAL) | Confine permanente **W13**; percezione negativa verso MAL | P02 D4, P04 W13 |
| Streaming di contenuti / content licensato in-app | Confine permanente **W12**: solo link esterni, no piracy | P01 §5, P04 W12 |
| Paywall sulle funzioni core (limitare il tracking, stile Trakt) | Svuoterebbe il free tier e comprometterebbe il beta test di H1–H3 → preferita la regola «premium additivo» (§4) | P04 scope v1.0 FREE |

### 2.7 Tabella riassuntiva dei verdetti
| Asse | Ruolo nel modello v1 | Attivazione | Dipendenze / validazione |
|---|---|---|---|
| Abbonamento premium | **Primario** | P11.3 | H5 (beta P09); written authorization MAL prima del revenue; funzioni definite in §3 |
| Ads non invasive | **Secondario** (free tier) | P11 (al scale) | compatibilità MAL §1(i) non-commercial; invasività da misurare (P11.5) |
| Partnership | **Complementare** | P11.4 | trazione/densità community; outreach |
| Affiliazioni | **Sperimentale** (test H6) | P11.4 | dichiarazione trasparenza; ponte verso P12.4 |
| Shop ufficiale | **Futuro** (ecosistema) | P12.4 | licenze; H6; milestone M3 |

> **Verifica done-criteria P05.1:** i 5 assi del blueprint analizzati con precedent, pro/contro, fit con scope/confini, timing di attivazione e verdetto; opzioni rifiutate con motivate. ✅

---

## 3. P05.2 — Selezione funzioni premium (premium additivo, free tier intatto)

**Regola guida («premium additivo»):** il premium AGGIUNGE valore sopra un'esperienza gratuita completa e non la rimuove mai. Tutto ciò che sta nello scope v1.0 resta free per sempre (P04 Must/Should: F1–F8 tracking core, F9 classifiche, F10 link streaming, A1 anti-spoiler, A2 moderazione, A3 italiano-first, T3 analytics base, A4 import, A5 notifiche base). Svuotare il free tier svuoterebbe il prodotto e comprometterebbe il beta-test di H1–H3 (opzione rifiutata in §2.6).

**Criteri di selezione** (ogni candidato deve soddisfare tutti e quattro):
1. Disponibilità a pagare dimostrata nel mercato (precedent competitor, P02);
2. Valore aggiuntivo senza togliere valore gratuito (regola additiva);
3. Coerenza con gli assi del blueprint (funzioni avanzate, statistiche, personalizzazioni);
4. Erogable in fasi successive (E7/W6+) senza rimodellare lo scope v1.0.

### 3.1 Candidati premium selezionati (4)

| # | Funzione | Precedent | Legame H5 | Allineamento scope | Attivazione |
|---|---|---|---|---|---|
| P1 | **Statistiche avanzate**: grafici personali (generi, tempo, streak), recap annuale, confronto con la community | MAL (statistiche + Supporters), Simkl | H5 «statistiche» | T3 analytics base free; statistiche approfondite = E7/W6 fase successiva | P11.3 |
| P2 | **Esperienza no-ads**: nessun pubblicità per gli abbonati (le ads restano solo nel free tier) | Simkl VIP (no-ads), Trakt VIP, MAL Supporters | H5 «no-ads» | ads = assse free-tier (§2.2); toglierle per chi paga non svuota l'esperienza free | P11.3 |
| P3 | **Automazione liste**: sync programmato (AniList/MAL), backup automatico, calendar-sync degli episodi in arrivo | Simkl VIP (backup auto, sync, calendar sync, automazione liste) | H5 «automazione» | A5 notifiche base free; automazione programmata = premium | P11.3 |
| P4 | **Personalizzazione avanzata**: collezioni/tag custom, recommendations tarate (v2), feed discovery personalizzato | Trakt/Simkl personalization; blueprint «personalizzazioni» | asse 1 blueprint | F8 recommendations v1 free; v2/tuning = premium | P11.3+ (progressivo) |

### 3.2 Cosa resta free per sempre (lista di confine — formalizzata in §4)

Tracking (F5/F6), watchlist, ricerca/schede dettaglio (F3/F4), voti e recensioni (F7), classifiche community (F9), link streaming esterni (F10), anti-spoiler (A1), localizzazione italiano (A3), notifiche base (A5), import/export liste (A4 — portabilità dati: l'utente possiede i propri dati, nessun lock-in), analytics base (T3).

### 3.3 Candidati esclusi (e perché)

- **Paywall sul tracking** (limiti stile Trakt): rifiutato (§2.6) — svuota il free tier e compromette il beta.
- **Supporto prioritario / early access**: nessun precedent di disponibilità a pagare in questo mercato; da tenere come opzione futura solo se i dati lo mostrano.
- **Premium su funzioni community** (moderazione classifiche, ecc.): la community è bene fiducia (H1/H2); monetizzarla contraddirebbe la visione.

### 3.4 Aggancio alla validazione H5 (P09)

Ogni candidato P1–P4 mappa a una dimensione di H5 (statistiche, automazione, no-ads) + personalizzazione, misurate in beta con survey/pre-order. L'**intent di conversione** è la metrica che conferma quali candidati giustificano l'abbonamento. Se H5 fallisce → l'asse premium viene messo in pausa e il modello ricade su ads + partnership (§5 sostenibilità).

> Verifica done-criteria P05.2: 4 candidati premium selezionati con precedent, legame H5, allineamento scope e attivazione; lista esplicita di ciò che resta free; candidati esclusi motivati. ✅

---

## 4. P05.3 — Ipotesi di pricing e confine free/premium

**Statuto dei numeri:** le cifre di pricing qui sono **ipotesi di lavoro etichettate** (vincolo rigido §0.3 — non inventare dati di mercato): da validare in beta (P09, H5 survey/pre-order) e da raffinare in P07.8 e nei KPI post-lancio (P11.5). I costi verificati vengono da P03; il pricing è stima esplicita.

### 4.1 Ipotesi di pricing (working hypothesis — validazione in P09)

| Voce | Ipotesi di lavoro | Razionale | Validazione |
|---|---|---|---|
| Abbonamento mensile | **€4–6/mese** | equivalenza di valore con ciò che il premium aggiunge (statistiche, automazione, no-ads); fascia da singola persona consumer; la persona hardcore (Marco) ha disponibilità a pagare dimostrata per automazione/no-ads (H5, precedent P02) | survey prezzo + pre-order in P09 (H5); intent di conversione |
| Abbonamento annuale | **€30–50/anno** (≈ 2 mensilità gratis vs mensile) | sconto standard annuale per retention e cash-flow; target = retention core (persona hardcore) | stessa survey P09; test pre-order annuale |
| Piani famiglia/team | **assenti in v1** | nessuna domanda dimostrata in questo mercato; opzione futura solo se i dati la mostrano | rivedere nei KPI P11.5 |
| Free tier | **€0 per sempre**, esperienza completa | confine additivo (§3/§4.2): il free non viene svuotato mai | — (regola, non ipotesi) |

### 4.2 Confine free/premium (formalizza la regola «premium additivo» di §3)

**Free per sempre (= scope v1.0 + Could di P04):** F1 registrazione, F2 catalogo (dataset proprio backbone + arricchimento), F3 ricerca/filtri, F4 schede dettaglio, F5 watchlist, F6 tracking episodi, F7 voti/recensioni, F8 recommendations v1, F9 classifiche community, F10 link streaming esterni, A1 anti-spoiler base, A2 moderazione minima, A3 italiano first, A4 import/export liste (portabilità dati), A5 notifiche minime, T3 analytics base.

**Premium (attivazione P11.3+, candidati §3.1):** P1 statistiche avanzate, P2 esperienza no-ads, P3 automazione liste (sync programmato, backup automatico, calendar-sync), P4 personalizzazione avanzata (collezioni/tag, recommendations v2, feed personalizzato).

**Regole di confine (non negoziabili in v1):**
1. Il premium **non rimuove mai** valore gratuito (solo aggiunge).
2. Le ads esistono **solo nel free tier**; la loro rimozione per abbonati è un beneficio premium, non un'estrazione dal free.
3. **Nessun limite al tracking core** (niente paywall stile Trakt — opzione rifiutata §2.6): il tracking è il cuore del prodotto e la base del beta H1–H3.
4. **Portabilità dati sempre free** (A4 export/import): l'utente possiede i propri dati, nessun lock-in.

**Trigger di revisione:** se H5 fallisce in beta → asse premium in pausa, modello ricade su ads + partnership (§5).

### 4.3 Interazioni legali col pricing (da monitorare)

- **MAL §3(a)(xiv):** qualsiasi revenue (anche solo ads nel free tier) richiede la **written authorization PRIMA del monetization** — timing: P11, prima del lancio premium P11.3 (action item già annotato in P04 §5.4).
- **AniList — soglia $150/mese:** revenue < $150/mese = uso free; **> $150/mese → commercial license** via contact@anilist.co. Al prezzo[ipotesi] €4–6, la soglia è raggiunta con poche decine di abbonati → da monitorare nei KPI (P11.5); se superata, attivare la commercial license **prima** del superamento.
- **Clausola 5 AniList** (servizi competing non-complementary): chiarimento aperto pre-lancio (P03/P04 §5.4) — il modello premium non compete con AniList (è complementare: sync + community + monetizzazione propria), ma va confermato via email pre-lancio.

### 4.4 KPI agganciati al pricing (preview → P11.5)

- Intent di conversione (beta P09, H5) → conferma e rifinitura della fascia €4–6;
- Conversion rate premium post-lancio;
- MRR vs soglia AniList $150/mese (trigger commercial license);
- ARPU free (ads) vs premium; retention D7/D30 premium vs free.

> Verifica done-criteria P05.3: ipotesi di pricing etichettate con razionale e percorso di validazione; confine free/premium esplicito che formalizza la regola additiva; interazioni legali col pricing (authorization MAL, soglia $150 AniList). ✅

---

## 5. P05.4 — Modello costi/sostenibilità (infra, immagini, moderazione vs revenue atteso)

**Statuto dei numeri:** i costi **verificati** vengono da P03; infra/moderazione/store fee = **ipotesi etichettate** da raffinare in P07.8; il revenue atteso = **ipotesi** da validare (H5 in beta P09, KPI post-lancio P11.5). Nessun dato di mercato inventato (vincolo §0.3).

### 5.1 Modello costi — baseline a scala launch

| Voce | Costo | Fonte / statuto |
|---|---|---|
| Dati (dataset proprio backbone + arricchimento MAL/Jikan; AniList post-autorizzazione) | **€0–5/mese** | P03 verificato (API free tier) + D7/§6.6 |
| Immagini | **€0** | hotlink dai CDN dei provider (P03); verifica policy hotlink = action item pre-lancio (P04 §5.4) |
| Infrastruttura (hosting/backend/DB/cache) | **€0–20/mese** (ipotesi) | scala launch modesta; raffina P07.8 |
| Moderazione A2 (tooling minimo + effort founder) | **€0–5/mese** tooling (ipotesi) + effort founder non retribuito all'avvio | A2 moderazione minima nello scope v1.0 |
| Store fee | Apple **$99/anno** (~€8/mese) + Google **$25 una tantum** | P10.2 (fee piattaforme note) |
| Analytics T3 | free tier / minimo | ipotesi |
| **Baseline costi launch** | **~€10–40/mese** | somma (ipotesi etichettata) |

**Fulcro della sostenibilità:** la voce dominante (dati + immagini) è ~€0–5 grazie alle API free e all'hotlink dai CDN → il modello ha una **base costi quasi nulla**, questo è il fulcro che rende sostenibile anche su scala ridotta (condizione C4, P02).

### 5.2 Revenue atteso (ipotesi etichettate)

- **Premium:** break-even ≈ **3–10 abbonati** a €4–6/mese copre il baseline (~€10–40/mese). H5 (beta P09) valida l'intent di conversione.
- **Ads nel free tier:** revenue = funzione del traffico; **modesto alla scala beachhead** (seguaci stagionali italiani + hardcore); formato = card native/sponsorizzate chiaramente etichettate (§2.2), nessun interstitial/popup nei flussi critici.
- **Partnership / affiliazioni:** post-lancio (P11.4), revenue variabile e non prevedibile nel breve.
- **Shop ufficiale:** futuro (P12.4), **non** parte della sostenibilità v1.

### 5.3 Break-even e sensitività

- **Break-even:** pochi abbonati premium (≈3–10) oppure ad-revenue modesto al scale → coperto dal baseline quasi-nulla.
- **Soglia AniList $150/mese:** raggiunta con ~25–38 abbonati al prezzo[ipotesi] → **commercial license** via contact@anilist.co da attivare **prima** del superamento; monitorare MRR nei KPI (P11.5).
- **Crescita del traffico:** l'hotlink immagini è ~€0 ma espone a policy/rischio sui CDN dei provider se il traffico cresce → possibile futuro costo/licenza immagini; monitorare (verifica policy hotlink già action item pre-lancio, P04 §5.4).
- **Scenario downside:** se H5 fallisce → premium in pausa → modello solo ads + partnership; la base costi quasi-nulla resta sostenibile su scala piccola, ma la crescita richiede ad-revenue su scala traffico.

### 5.4 Verdetto C4 (condizione P02)

**C4 = «verificare modello economico sostenibile in P05: premium/ads/partnership coprono i costi; evitare la fragilità delle donazioni (AniList) e la monetizzazione dati B2B».**

- ✅ **Modello v1 Soddisfa C4:** base costi ~€10–40/mese (dati/immagini ~€0–5), break-even raggiungibile con pochi abbonati o ad-revenue modesto al scale; premium/ads/partnership coprono i costi; **nessuna dipendenza da donazioni** (evita la fragilità AniList); **nessuna monetizzazione dati B2B** (confine permanente W13).
- Condizioni da osservare: MAL written authorization **prima** del revenue (timing P11); soglia AniList $150/mese (→ commercial license prima del superamento); conferma policy hotlink immagini pre-lancio; chiarimento clausola 5 AniList pre-lancio.

> Verifica done-criteria P05.4: modello costi con numeri verificati (P03) + ipotesi etichettate (infra/moderazione/store); revenue atteso come ipotesi; break-even e sensitività (soglia $150, hotlink, downside H5); verdetto C4 ✅. ✅

---

## 6. P05.5 — Modello di business v1 (documento consolidato)

**Modello v1 in una frase** (coerente con la frase investitore di P01 «brand anime sostenibile su tre assi»): dati affidabili (dataset proprio backbone + arricchimento esterno, ~€0–5/mese), modello economico (premium + ads non invasive + partnership/affiliazioni, shop ufficiale futuro) e community attiva — su una base costi quasi nulla e un premium additivo che non svuota mai il free tier.

### 6.1 Architettura: i 5 assi del blueprint → ruoli nella v1

| Asse | Ruolo nella v1 | Attivazione | Riferimento |
|---|---|---|---|
| Abbonamento premium | **ASSE PRIMARIO** | P11.3 (post-lancio; release 1 FREE) | §2.1, §3 |
| Pubblicità non invasiva (free tier) | **ASSE SECONDARIO** | P11 (alla scala del traffico) | §2.2 |
| Partnership/collaborazioni (streaming, brand, eventi) | **ASSE COMPLEMENTARE** | P11.4 | §2.3 |
| Affiliazioni commerciali | **ASSE SPERIMENTALE** / test H6 | P11.4 | §2.4 |
| Shop ufficiale (merchandise con licenze) | **ASSE FUTURO** (ecosistema) | P12.4 | §2.5 |

**Opzioni rifiutate (con motivate, §2.6):** modello a donazioni (fragilità alla AniList, viola C4); monetizzazione dati B2B (confine permanente W13, percezione negativa verso MAL); streaming in-app / contenuti con licenza (confine permanente W12, P01 §5 solo link esterni); paywall sulle funzioni core (svuota il free tier, compromette il beta H1–H3).

### 6.2 Offerta premium (additiva, free tier intatto)

- **4 candidati (§3):** P1 statistiche avanzate, P2 esperienza no-ads, P3 automazione liste (sync programmato/backup/calendar-sync), P4 personalizzazione avanzata (collezioni/tag, recommendations v2, feed personalizzato) — attivazione P11.3+ (P4 progressivo).
- **Free per sempre** = tutto lo scope v1.0 + Could (P04): tracking F5/F6, watchlist, ricerca/schede F3/F4, voti/recensioni F7, classifiche community F9, link streaming esterni F10, anti-spoiler A1, italiano A3, notifiche minime A5, import/export A4 (portabilità dati, no lock-in), analytics base T3.
- **4 regole di confine non negoziabili (§4.2):** il premium non rimuove mai valore free; le ads esistono solo nel free tier; nessun limite al tracking core; portabilità dati sempre free.

### 6.3 Pricing (ipotesi di lavoro, validata in P09)

Mensile **€4–6**, annuale **€30–50** (≈2 mensilità gratis), nessun piano family/team in v1, free tier **€0 per sempre**. Validazione: survey prezzo/pre-order H5 in beta P09 (intent di conversione); raffinamento in P07.8 e nei KPI P11.5.

### 6.4 Costi e sostenibilità (C4 ✅)

- Baseline costi launch **~€10–40/mese** con **base quasi nulla**: dati €0–5/mese + immagini €0 (hotlink dai CDN dei provider, P03 verificato); infra €0–20 (ipotesi), moderazione A2 tooling €0–5 + effort founder non retribuito, store Apple $99/anno + Google $25 una tantum (P10.2), analytics T3 free.
- Revenue atteso (ipotesi): premium break-even ≈ **3–10 abbonati** a €4–6; ads modesti alla scala beachhead; partnership/affiliazioni post-lancio (P11.4); shop futuro (P12.4) non nella sostenibilità v1.
- Sensitività: soglia AniList **$150/mese** (~25–38 abbonati → commercial license prima del superamento, monitorare MRR P11.5); rischio policy hotlink su crescita traffico; downside H5 fallito → premium in pausa, modello ricade su ads + partnership.
- **Verdetto C4 ✅ (§5.4):** premium/ads/partnership coprono i costi; nessuna dipendenza da donazioni; nessuna monetizzazione dati B2B (W13).

### 6.5 Gate legali e timing

- **MVP** free + ads non invasive = *non-commercial* sotto MAL §1(i) (PPC/PPV ammesse se non invasive) → **nessuna written authorization per il MVP**.
- **MAL §3(a)(xiv):** written authorization richiesta **prima** di qualsiasi revenue (timing P11, prima del premium P11.3) — action item P04 §5.4.
- **AniList:** free < $150/mese revenue; > $150/mese → commercial license (contact@anilist.co); chiarimento clausola 5 (competing non-complementary) **pre-lancio** via email (il premium è complementare ad AniList ma va confermato).
- **Policy hotlink immagini:** conferma pre-lancio (P04 §5.4).

### 6.6 KPI e percorso di validazione

- **Beta P09:** H5 intent di conversione (conferma la fascia €4–6 e quali candidati premium giustificano l'abbonamento); H6 interesse shop (survey + test affiliazioni).
- **Post-lancio P11.5:** conversion rate premium; MRR vs soglia $150/mese AniList; ARPU free (ads) vs premium; retention D7/D30 premium vs free; DAU/WAU.
- **Trigger:** H5 fallito → asse premium in pausa, modello ricade su ads + partnership (§4.2/§5.3).

### 6.7 Dipendenze e carry-forward

- **Gate G3** (P04 ✅ + P05 ✅) soddisfatto → punto successivo **P06** (UX/UI).
- Carry-forward: raffinamento costi → P07.8; validazione beta H5/H6 → P09; store fee/compliance → P10.2; lancio + ad-scaling + authorization MAL → P11; lancio premium → P11.3; partnership/affiliazioni → P11.4; KPI → P11.5; licensing shop → P12.4.

> Verifica done-criteria P05.5: documento v1 consolidato che unisce §2–§5 in un modello coerente (architettura, offerta, pricing, costi/sostenibilità, gate legali, KPI, dipendenze); tutte le caselle sotto-fasi spuntate; stato file ✅ completato. ✅

---

*File completo — modello di business v1 consolidato (P05.5). Gate G3 soddisfatto (P04 ✅ + P05 ✅).*