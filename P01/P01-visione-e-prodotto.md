# P01 — Visione e identità di prodotto

**Punto:** P01 · **Fase blueprint:** 1 (Idea e strategia) · **File:** `P01/P01-visione-e-prodotto.md`
**Stato:** ✅ completato · **Gate:** nessuno diretto (contribuisce a **G1** insieme a P02)
**Timing stimato:** Mese 1–2
**Input:** `blueprint.progetto.md` (v1.0) + `ROADMAP.md` §3 (P01)

---

## 0. Contesto e vincoli (autocontenimento — Regola 6 ROADMAP)

Questo file è autocontenuto: contiene input, vincoli e criteri senza dipendere dalla memoria della chat.

- **Obiettivo P01:** definire *cosa è* l'app, *per chi*, e *quale problema risolve*.
- **Fonte primaria:** `blueprint.progetto.md` (visione, pubblico, obiettivi, funzionalità, rischi).
- **Definizione di done (ROADMAP §3):** checklist Fase 1 del blueprint — visione, Product Blueprint, pubblico/problemi — spuntata in questo file.
- **Output atteso:** **Product Charter v1** (P01.5) = documento di riferimento consolidato per tutte le chat future (P02→P12).
- **Vincoli rigidi:** noninventare dati di mercato (quelli verranno in P02); le differenzianti qui sono ipotesi da validare in P02.
- **Dipendenze:** P01 → G1 (con P02). Nessun gate proprio.

---

## 1. Sotto-fasi (da spuntare in ordine — Regola 3)

- [x] P01.1 — Visione e pitch: frase di visione, proposta di valore, "una frase per investitore/utente".
- [x] P01.2 — Pubblico di riferimento: segmentazione (occasionali, hardcore, seguaci delle stagioni, collezionisti) + 2–3 personas.
- [x] P01.3 — Problemi da risolvere: pain point attuali (scoperta, tracking, community, spoiler) e come l'app li risolve.
- [x] P01.4 — Posizionamento e differenzianti: cosa NON fa o fa meglio rispetto ai player esistenti (input per P02).
- [x] P01.5 — Product Charter v1: consolido del blueprint in documento di riferimento per tutte le chat future.

---

## 2. P01.1 — Visione e pitch

**Frase di visione.** Una piattaforma dove gli appassionati di anime *scoprono, seguono, valutano e discutono* i titoli nuovi, con una community attiva che guida le scelte — progettata per evolvere in un ecosistema completo (community, servizi e shop ufficiale di merchandise con licenze).

**Proposta di valore (value proposition).** Un unico posto che unisce scoperta personalizzata, tracking degli episodi, valutazioni e discussione community — con un percorso verso merchandising licensato. A differenza dei tracker puri (MAL, Simkl, Trakt) e dei cataloghi social (AniList), qui la community e la scoperta sono nativi e collegati ai gusti reali di visione.

**Una frase per investitore.** "Un brand anime sostenibile su tre assi — dati affidabili, modello economico (premium + ads + partnership + shop) e community attiva — che trasforma la passione in un ecosistema con shop ufficiale."

**Una frase per utente.** "Trova il tuo prossimo anime preferito, trackalo episodio per episodio e parlane con chi condivide i tuoi gusti."

**Perché questa sequenza (catena).** Conoscere cosa costruire (P01) → validare la scommessa (P02) → verificare i dati (P03) → definire scope + business (P04/P05) → design → architettura (P06/P07) → costruire (P08) → test/beta (P09) → lancio (P10) → crescita (P11) → ecosistema (P12).

---

## 3. P01.2 — Pubblico di riferimento e personas

**Segmentazione (dal blueprint):**
1. **Occasionali** — guardano qualche titolo stagionale, vogliono consigli senza sforzo.
2. **Hardcore** — seguono molti titoli, valutano, vogliono statistiche e community profonda.
3. **Seguaci delle stagioni** — curano le uscite in airing, discovery stagionale + discussione al volo.
4. **Cercatori di titoli / consigli mirati** — non sanno cosa guardare, cercano raccomandazioni personalizzate.
5. **Collezionisti / fan del merchandise** *(futuro)* — target per lo shop ufficiale.

**Personas (3):**

**Persona A — "Giulia, l'occasionale".** ~25 anni, guarda 4–6 anime a stagione tra serie tv e film. *Obiettivo:* trovare qualcosa da vedere stasera senza cercare. *Pain:* troppe opzioni, liste generiche, non sa cosa le piacerà davvero. *Comportamento:* usa consigli personalizzati, segue poche stagioni, commenta raramente. *Valore per l'app:* scoperta facile + watchlist "da vedere".

**Persona B — "Marco, l'hardcore".** ~30 anni, 30+ titoli all'anno, tiene tracker su MAL/AniList. *Obiettivo:* tracking preciso, rating, discussioni profonde, confronto con gusti simili. *Pain:* strumenti sparsi (tracker a parte, community a parte), spoiler, raccomandazioni poco legate al progresso reale. *Comportamento:* valuta tutto, partecipa a discussioni, cerca utenti con gusti simili. *Valore:* tracking + community nativa + algoritmo su gusto/progresso.

**Persona C — "Sara, la seguace delle stagioni".** ~22 anni, segue le uscite della stagione (winter/fall), discussa episodi al volo. *Obiettivo:* non perdere le nuove uscite, parlare di ogni episodio senza spoiler. *Pain:* discussioni disperse sui social, spoiler ovunque, nessuna struttura per episodio/stagione. *Comportamento:* attiva sui social durante la stagione, cerca un feed strutturato. *Valore:* feed community per stagione/episodio + anti-spoiler.

*(Persona futura — collezionista: target dello shop, da approfondire in P12.)*

---

## 4. P01.3 — Problemi da risolvere

**Pain point attuali e come l'app li risolve:**

| Problema | Come oggi (status quo) | Come l'app lo risolve |
|---|---|---|
| **Scoperta** — troppe offerte, liste generiche, non trova ciò che le piace | Cataloghi statici, classifiche generiche | Raccomandazioni personalizzate su preferenze iniziali + gusto/progresso (P07.5) |
| **Tracking** — episodi da seguire sparsi tra tool diversi | Tracker separati (MAL/Simkl/Trakt) | Libreria unificata: visti / in corso / da vedere + tracking episodi (P08.3) |
| **Community** — discussione sparsa su Discord/Reddit/social, non strutturata | Forum esterni, chat non collegate al catalogo | Feed community con discussioni per anime/stagione/episodio + commenti (P08.4, P12.1) |
| **Spoiler** — rovina la sorpresa, nessun controllo | Spoiler ovunque sui social | Moderazione + strumenti anti-spoiler by design (P07.6, P12.3) |
| **Raccomandazioni poco personali** — basate solo su rating, non su gusto reale | Algoritmi generici | Algoritmo su preferenze + valutazioni + progresso + utenti simili (blueprint §algoritmo) |
| **Nessun canale ufficiale merchandise** *(futuro)* | Fan costretti a shop non autorizzati | Shop ufficiale con licenze (P12.4) |

**Problema prioritario per il MVP:** scoperta + tracking (valore immediato); community/anti-spoiler come differenzianti di medio termine.

---

## 5. P01.4 — Posizionamento e differenzianti

**Player esistenti (ipotesi da verificare in P02):** MyAnimeList (tracking + DB + forum), AniList (discovery + social + UI moderna), Anime-Planet, Simkl (tracking multi-servizio), Trakt (tracking multi-media).

**Posizionamento.** "Anime-first, community-driven": scoperta + tracking + discussione in un'unica piattaforma, con raccomandazioni legate ai gusti reali e un percorso verso shop licensato. Non è un tracker puro né un catalogo puro.

**Differenzianti (ipotesi → input per P02):**
1. **Community nativa e strutturata** per anime/stagione/episodio, non forum bolt-on.
2. **Raccomandazioni legate al progresso reale** di visione, non solo ai rating.
3. **Anti-spoiler by design** (moderazione + controlli integrati).
4. **Piattaforma unica**: scoperta + tracking + community (+ shop futuro) invece di tool separati.
5. **Percorso verso shop ufficiale licensato** — assente chez MAL/AniList/Trakt.
6. *(Ipotesi localizzazione)* community in italiano/EU come angolo differenziante — da validare in P02.

**Cosa NON fa (chiarezza di scope):** no streaming di contenuti (solo link esterni alle piattaforme), no contenuti non autorizzati/piracy, no community "da zero" senza plan di attivazione (rischio gestito in P11.2).

**Input per P02:** questi differenzianti sono ipotesi da confermare/smentire nella matrice competitiva (P02.2) e nel verdetto di validazione (P02.5).

---

## 6. P01.5 — Product Charter v1

**Product Charter v1** — documento di riferimento consolidato per tutte le chat future (P02→P12). Autocontenuto (Regola 6).

### Identità
- **Nome di lavoro:** Anime Platform — piattaforma anime community-driven.
- **Natura:** app mobile iOS/Android + backend/API; scoperta, tracking, community, (futuro) shop.

### Missione / visione
"Una piattaforma dove gli appassionati di anime scoprono, seguono, valutano e discutono i titoli nuovi, con community attiva, che evolve in un ecosistema (servizi + shop ufficiale licensato)."

### Pubblico target (riassunto)
Occasionali, hardcore, seguaci delle stagioni, cercatori di consigli, collezionisti (futuro). Personas operative: Giulia (occasionale), Marco (hardcore), Sara (seguace stagioni).

### Problemi risolti
Scoperta personalizzata, tracking unificato, community strutturata per stagione/episodio, anti-spoiler, raccomandazioni su gusto/progresso, (futuro) shop licensato.

### Scope MVP (funzionalità chiave dal blueprint)
Registrazione/profilo · catalogo anime · ricerca+filtri avanzati · schede dettagliate · watchlist (da vedere) · tracking episodi · valutazioni/review · raccomandazioni personalizzate · classifiche community · discussioni su piattaforme streaming (link esterni) · community base (discussioni e commenti).

### Modello di business (assi)
Premium (funzioni avanzate) · ads non invasive (free tier) · partnership · affiliazioni · shop ufficiale (futuro).

### Direzione tecnica (panoramica)
React Native + Expo (app) · backend/API · DB (utenti/catalogo/progressi/voti) · algoritmo raccomandazione · community+moderazione · servizi esterni (dati/immagini/streaming) · pannello admin. Navigazione 6 tab: Home, Esplora, Ricerca, Libreria, Community, Profilo.

### I tre assi di sostenibilità
**Dati** (P03, P07) · **Economico** (P05, P11) · **Community** (P02, P08/P09, P11).

### Rischi principali
Disponibilità dati · qualità algoritmo · community vuota all'avvio · costi di gestione — mitigati da P03 / P07.5 / P11.2 / P05.4 / P07.8.

### Riferimento roadmap
P01→P12 con gate G1–G6 e milestone M1–M3 (vedi ROADMAP.md §2–§3). Questo charter è la fonte di riferimento per tutte le chat successive.

---

## 7. Decisioni ed esiti take-away

**Decisioni (P01):**
- **D1** — Posizionamento scelto: "anime-first, community-driven" (scoperta + tracking + discussione unificati) invece di tracker puro o catalogo puro. *Perché:* distingue da MAL/AniList e giustifica il percorso verso lo shop.
- **D2** — Personas: 3 (occasionale, hardcore, seguace stagioni); collezionista rimandato a P12. *Perché:* copre il pubblico del blueprint senza frammentare.
- **D3** — Differenzianti trattati come **ipotesi** da validare in P02 (non fatti affermati). *Perché:* la validazione di mercato è proprio P02.
- **D4** — Priorità MVP: scoperta + tracking come valore immediato; community/anti-spoiler come differenziante di medio termine. *Perché:* valore verificabile presto.
- **D5** — Product Charter v1 = riferimento unico per le chat future. *Perché:* Regola 6 (autocontenimento).

**Esiti take-away:**
- **E1** — Visione consolidata e riproducibile (P01.1).
- **E2** — Pubblico segmentato con personas operative (P01.2).
- **E3** — Pain point mappati a soluzioni puntuali della roadmap (P01.3).
- **E4** — Differenzianti pronti come input per la matrice competitiva P02.2.
- **E5** — Charter v1 = fonte per P02→P12.

**Prossimo punto consigliato:** P02 (ricerca e validazione) → gate **G1**.

---

## 8. Mappatura checklist Fase 1 blueprint (definizione di done)

| Voce checklist Fase 1 (blueprint) | Coperta da | Stato nel file |
|---|---|---|
| Definire la visione del progetto | P01.1 | ✅ |
| Preparare il Product Blueprint | P01.5 | ✅ |
| Definire pubblico e problemi da risolvere | P01.2, P01.3 | ✅ |

> Le altre voci della checklist Fase 1 (concorrenti → P02, funzionalità → P04, fonti dati → P03, business model → P05) sono coperte da altri punti; qui si chiudono solo le tre voci sopra.

---

*Fine del file P01. Questo punto si chiude con l'aggiornamento della tracker §8 e della tabella §4 di ROADMAP.md.*