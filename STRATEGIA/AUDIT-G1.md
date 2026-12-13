# AUDIT GATE G1 — Risposta completa, verifica dati e falle sul piano

**Data audit:** 2026-12-12
**File analizzati:** `ROADMAP.md`, `blueprint.progetto.md`, `STRATEGIA/P01-visione-e-prodotto.md`, `STRATEGIA/P02-ricerca-e-validazione.md`, `stato-lavoro/p01-visione-e-prodotto.md`, `stato-lavoro/p02-roadmap.md`

---

## Premessa

Non esiste `MAP.md` nel workspace (la mappa dipendenze è in ROADMAP §2): se era previsto un file, non è mai stato creato. Inoltre la cartella reale è `STRATEGIA`, **non** `01 - STRATEGIA` come dichiarato nei log e nei riferimenti del roadmap — dettaglio che diventa un problema vero al punto F1.

---

## 1. Risposta al GATE G1

Le condizioni formali di G1 (ROADMAP §2, riga 58: "P01 e P02 completati; esistenza di un'opportunità reale con differenziazione dai concorrenti") sono **soddisfatte**:

| Condizione formale | Evidenza | Esito |
|---|---|---|
| P01 completato | Charter v1 + 5 Personas + pain-point map + differentatori etichettati come ipotesi; checklist §8 riga 263 ✅; sub-punti P01.1–P01.5 tutti `[x]` (righe 77–81) | ✅ |
| P02 completato | 5 schede competitor + matrice 15 funzioni + 10 bisogni/H1–H6 + opportunità quantificata; verdetto scritto; sub-punti P02.1–P02.5 tutti `[x]` (righe 88–92); registrato in §4 riga 215 e §8 riga 264 | ✅ |
| Opportunità reale | Dati di mercato verificati (§3 sotto): ¥4,45T / ~$28B / +15,8% | ✅ (fonte citata con anno errato — F5) |
| Differenziazione | 5 gap identificati (tracking anime-first, anti-spoiler strutturato, community per stagione, raccomandazioni sul progresso reale, shop futuro); **tutti etichettati ipotesi**, verifica rimandata a P09/P11 | ⚠️ regge come *ipotesi*, non come fatto provato |

**Verdetto: G1 = SUPERATO, ma come GO-CONDIZIONALE** — è esattamente il verdetto scritto da P02 (§6), con condizioni C1–C5 ancora aperte:

- **C1**: fattibilità dati in P03 (vincolo rigido)
- **C2–C3**: test H1–H3 e attivazione community
- **C4**: modello di business in P05
- **C5**: non competere sul volume DB con MAL

**Non è un via libera incondizionato**: il pillar "opportunità reale" poggia su dati verificati, il pillar "differenziazione" poggia su ipotesi da testare in P09/P11. Il tracker §8 registra solo "G1 superato" senza la condizionalità (vedi F2).

---

## 2. Verifica dei dati (quanto più ho potuto controllare)

### Verificato ✅

- **Mercato**: ¥4.45T (~$28,2B) nel 2025, **+15,8%** (crescita record, supera il 15,7% del 2024); internazionale ¥2.54T ($16,1B, +17,2%) = 57,1% del totale — i calcoli P02 sono corretti ([Variety](https://variety.com/2026/global/markets-festivals/japan-anime-market-record-28-billion-local-sales-surge-1236934838/), [Sveriges Radio](https://www.sverigesradio.se/artikel/japans-animebransch-omsatter-rekordmycket-globalt), [Cartoonbrew](https://www.cartoonbrew.com/anime/anime-28-billion-japanese-studios-global-growth-268825.html)). Presentazione al TIFFCOM di Hasegawa Masahiro (AJA).
- **MAL**: ~19,5–20M utenti, 99% extra-Giappone, 240 paesi, ~1,2 mld record, dashboard GEM lanciato 19/09/2025, acquisizione da Gaudiy (CEO Atsushi Mizoguchi), fondata 2004, app Android closed beta per **Supporters a pagamento** (dal 2016: $2,99/mese o $29,99/anno; app feb 2018) — tutto confermato ([Nikkei xtrend 25/09/2025](https://xtrend.nikkei.com/atcl/contents/18/01221/00008/), [Bandai Namco](https://www.bandainamco.co.jp/files/HPE794A8_E38090ENGE38091Sony_BNHD_GaudiyE58D94E6A5_2.pdf), [GEM/animebox](https://animebox.jp/458497/), [forum MAL topicid=1553369](https://myanimelist.net/forum/?show=0&topicid=1553369), [PDF ufficiale app 2018](https://myanimelist.net/files/20180213_MyAnimeList_Launches_Official_Android_App_en.pdf)). La citazione xtrend usata da P02 è **legittima** ("18/01221" è un ID serie, non una data).
- **AniList ~1,1M (2021)**: confermato — thread forum con 1.109.731 utenti ad aprile 2021 ([anilist.co/forum/thread/2948](https://anilist.co/forum/thread/2948)). API GraphQL gratuita: coerente con quanto dichiarato.
- **Anime-Planet ~5M utenti mensili**: confermato ([Animation Magazine IT](https://www.animationmagazine.net/it/pagina/657/)); l'estensione "6M" non è verificata.
- **Simkl**: tier Free/PRO/VIP e cataloghi (~1,3M titoli di cui ~14.787 anime, anime secondario rispetto a film/TV) confermati ([api.simkl.org](https://api.simkl.org/guides/sync/), [PixlRun](https://pixlrun.com/compare/trakt-vs-simkl/)) — la scheda P02 è accurata.
- **Trakt cataloghi 1M+ titoli e VIP $5,99/mese o $59,99/anno**: confermati (PixlRun).
- **Italia/La Stampa (gennaio 2026)**: conferma del clima anime in Italia ([La Stampa](https://www.lastampa.it/specchio/il-reportage-dall-estero/2026/01/11/news/alla_ricerca_dei_luoghi_di_manga_e_anime_cosi_i_cartoni_cambiano_le_rotte_del_turismo-15460747/)).

### Sfasati / contraddetti ❌

- **Trakt "14M+ utenti" (P02 §2): non verificato e contraddetto.** Le evidenze disponibili indicano **~2–3M**: forum Trakt (mag 2025) "Trakt has 2,000,000 users" ([thread](https://forums.trakt.tv/t/upcoming-vip-renewal-pricing-changes/56676/454)), blog ufficiale milestones fino a 3M members, shouldiuse.io "1M+ Users" ([review 2026](https://shouldiuse.io/r/trakt)). "14M+" va corretto prima di usarlo per dimensionare la concorrenza.
- **AniList "~1,4M (dichiarazione 2021)"**: fonte debole — compare solo come commento non ufficiale su un forum MAL (ott 2021), non come dato AniList; e la formula "~1,1M → ~1,4M" mette due numeri diversi entrambi datati 2021, rendendo la cronologia confusa.
- **Citazione mercato "Cartoonbrew/TIFFCOM ottobre 2025"**: anno sbagliato — la presentazione TIFFCOM e gli articoli sono **ott/nov 2026** (dati sull'anno fiscale 2025). I numeri sono giusti, la data della fonte no.
- **Non verificabili qui (low-risk, già marcati come tali da P02)**: Kitsu (self-claim — P02 la segna correttamente), Zlvox, esodo Reddit/Lemmy, boxofficebiz.it 09/2024, survey Kocca/welcon, recensioni Google Play MAL 2025.

---

## 3. I primi due punti sono corretti e coerenti? **Sì, nella struttura**

Ricontrollo delle catene di coerenza — tutte reggono:

- P02 usa gli input di P01 in modo fedele (le 3 personas e i 6 differentatori sono richiamati correttamente); nessun dato di mercato "inventato" in P01 (il vincolo del blueprint è rispettato).
- I flag nel ROADMAP corrispondono ai log: P01.1–P01.5 `[x]`, P02.1–P02.5 `[x]`, righe §4 e §8 aggiornate.
- Il verdetto GO-CONDIZIONALE è scritto, con trigger di revisione espliciti (se C1 fallisce → ridimensionamento MVP; se MAL lancia la feature → riesame gap). Buona pratica.
- Le differentatrici sono etichettate **ipotesi** e la verifica è rinviata a P09/P11: onesto, non over-claiming.

---

## 4. Falle / ciò che può compromettere il piano (in ordine di gravità)

**F1 — Percorsi paths rotti (critico).** ROADMAP §4 (righe 214–215) e il prompt standard §9 (riga 280) puntano a `01 - STRATEGIA/P01-...` e `01 - STRATEGIA/P02-...`, ma la cartella reale è `STRATEGIA`. I log p01/p02 dichiarano "cartella `01 - STRATEGIA` creata" — falso rispetto al filesystem. **Conseguenza**: il prompt standard delle prossime chat ("Leggi ROADMAP.md e 01 - STRATEGIA/...") fallirà. Fix: rinominare la cartella in `01 - STRATEGIA` oppure aggiornare i percorsi in ROADMAP e nei due file.

**F2 — G1 registrato senza condizionalità.** §8 riga 264 scrive "G1 superato" e non richiama il GO-CONDIZIONALE né C1–C5. Rischio: le chat future tratteranno G1 come via libera pieno. Fix: annotare il tracker con "GO-CONDIZIONALE — C1–C5 aperte".

**F3 — Trakt 14M+ (dati sbagliati nella matrice competitor).** Influisce sulla stima di scala della concorrenza e sul beachhead. Correggere in ~2–3M o rimuovere il numero.

**F4 — AniList ~1,4M con fonte debole** (commento forum non ufficiale). Da segnalare come "dichiarazione non ufficiale" o togliere.

**F5 — Anno della citazione mercato errato** (2025 → 2026): non invalida i dati, ma una fonte citata sbagliata erode la credibilità del documento; da correggere.

**F6 — Assoluti ❌ nella matrice §3 soprazzimessi.** "Anti-spoiler: ❌ per tutti", "raccomandazioni legate al progresso: ❌ per tutti", "shop: ❌ per tutti" sono overstatement: MAL ha thread forum con spoiler tag e raccomandazioni basate su liste/favoriti (progress-adjacent); Simkl/Trakt tracciano automaticamente. Il gap *reale* (anti-spoiler strutturato per episodio integrato col tracking; raccomandazioni sul progresso reale) è difendibile, ma le celle ❌ absolute possono guidare male le scelte di design in P04/P06. Fix: soften a ⚠️ con nota, o verificare cella per cella.

**F7 — Document master stale + testo corrotto.** La checklist del blueprint è ancora "0% (0/7)" mentre la realtà è ~4/7 (nessuno aggiorna il master — e il vincolo "non toccare il blueprint" crea un buco di processo). ROADMAP riga 4 dice "esiste solo questo file" (stale) e contiene caratteri corrotti ("verranno创建", "voir §9", "可持续" riga 30, "da执行are" riga 90); P01 riga 174 "siChiude"; p02 stato ha lo stesso glitch. Pulizia consigliata.

**F8 — File referenced mai esistenti + log incoerenti.** `stato.md` e `schema-progetto.RECUPERATO.html` citati dal log p01 (riga 34) non esistono; il log p01 è internamente contraddittorio (riga 42 "ROADMAP aggiornato ✅" vs riga 46 "tracker/§4 ⬜"); il log p02 ammette che `present` è fallito 2× ("file not found") — segno che i deliverable non sono stati presentati al utente e vanno linkati a mano.

**F9 — Contraddizione di sequenza C3 ↔ P11.2.** P02 §6 scrive che il piano di attivazione community deve precedere il lancio (C3), ma P11.2 sta nella fase **post-lancio** (P11 dopo P10). Se il seed della community serve al beachhead all'avvio, parte di P11.2 va anticipata in P09.3/P10.

**F10 — Beachhead italiano vs scope MVP senza localizzazione.** P01/P02 fissano il beachhead = seguaci stagioni **italiani**, ma lo scope MVP (blueprint §39–51) non include nessun item di localizzazione IT; H4 (disponibilità locale) è rinviata. Sfratto tra strategia e scope: o si aggiunge la localizzazione allo scope, o si ridefinisce il beachhead come internazionale.

**F11 — Timing ottimistico.** MVP completo (auth + sync catalogo + tracking + recensioni + community + raccomandazioni + pannello admin) in P08 = 3 mesi, e lancio al mese 11: aggressivo con team dimensioni ignote. Da validare in P08 stima.

**Minori**: l'articolo La Stampa parla di turismo otaku in Giappone — usato come prova dell'angolo italiano è una interpretazione leggera; la quotazione "community curiosa e onnivora (AJA)" non risulta nel testo; discrepanza aprile vs maggio 2025 sull'acquisizione MAL (non incide su P02).

---

## 5. Azioni consigliate

1. Rinominare `STRATEGIA` → `01 - STRATEGIA` (o aggiornare i percorsi in ROADMAP §4/§9 e nei file P01/P02).
2. Annotare tracker §8: "G1 superato — GO-CONDIZIONALE, C1–C5 aperte".
3. Correggere in P02: Trakt ~2–3M (non 14M+), AniList ~1,4M come "dichiarazione non ufficiale", anno citazione mercato → ott/nov 2026.
4. Softenare i ❌ assoluti della matrice a ⚠️ con nota.
5. Pulire i testi corrotti in ROADMAP e P01 e le frasi stale ("esiste solo questo file").
6. Anticipare parte del seed community (P11.2) in P09/P10 e decidere se la localizzazione IT entra nello scope MVP (in P04).

**Decisione del proprietario (m00070):** procedere con le correzioni 1–5 — **fatte** (vedi §6 sotto); la cartella resta `STRATEGIA` **senza prefisso numerico** (non rinominata: percorsi aggiornati ovunque invece). Il punto 6 (seed community in P09/P10 + localizzazione IT nello scope MVP) resta una scelta di scope aperta.

---

## 6. Correzioni applicate (round 2026-12-12)

| # | Correzione | File | Esito |
|---|---|---|---|
| F1 | Percorsi `01 - STRATEGIA/...` → `STRATEGIA/...` (cartella mantenuta senza numero) | ROADMAP.md §4 righe 214–215/217–218 + nota decisione, §8 riga 264, §9 riga 280; P01 riga 3; P02 righe 3/7; blueprint riga 134; schema-progetto.DASHBOARD.html (4 riferimenti) | ✅ risolta |
| F2 | Tracker annotato: «G1 superato **con condizioni C1–C5 aperte**» | ROADMAP.md §8 riga 264 | ✅ risolta |
| F3 | Trakt «14M+» → «~2–3M (stime non ufficiali)» con fonti (forum 2025 ~2M, blog milestones 3M, review 2026 «1M+») | P02 §2 scheda Trakt | ✅ risolta |
| F4 | AniList «~1,4M» marcato stima non ufficiale (commento forum MAL ott 2021); ~1,1M confermato (aprile 2021, thread 2948) | P02 §2 scheda AniList | ✅ risolta |
| F5 | Citazione mercato: dati anno fiscale 2025 presentati al TIFFCOM, riportati da Variety 29/10/2026 e Cartoonbrew 01/11/2026 (anno citazione precedente errato) | P02 §5.1 | ✅ risolta |
| F6 | Matrice: riga «Raccomandazioni legate al progresso» → ⚠️ per MAL/AniList/Anime-Planet (esistono ma non sul progresso reale); riga «Anti-spoiler» MAL → ❓ da verificare; nota sulla semantica delle celle ❌ + riverifica cella-per-cella in P04/P06; gap 2 riformulato («nessuno le lega al progresso reale») | P02 §3 | ✅ risolta |
| F7 | Checklist blueprint «0% (0/7)» → «57% (4/7)» con prime 4 voci [x] mappate a P01/P02; ROADMAP riga 4 (frase stale + «创建»/«voir §9»), riga 30 «可持续»→«sostenibili», riga 90 «da执行are»→«da eseguire», riga 286 aggiornata; P01 riga 174 «siChiude»→«si chiude»; glitch p02 stato («necessita';»→«necessità;», «éventuellement»→«eventualmente») | blueprint.progetto.md (solo status/nome cartella, non spec); ROADMAP.md; P01; stato-lavoro/p02-roadmap.md | ✅ risolta |
| F8 | Note correttive nei log: cartella reale `STRATEGIA`; claim errata su `stato.md`/`schema-progetto.RECUPERATO.html` (non esistono) | stato-lavoro/p01-visione-e-prodotto.md, stato-lavoro/p02-roadmap.md | ✅ mitigata (log storici lasciati come erano, con nota) |
| F9 | Sequenza C3 ↔ P11.2 (attivazione community pre-lancio vs fase post-lancio) | — | ⬜ APERTA (scelta di sequenza) |
| F10 | Beachhead italiano vs scope MVP senza localizzazione IT | — | ⬜ APERTA (scelta di scope, da prendere in P04) |
| F11 | Timing ottimistico (MVP in P08 = 3 mesi, lancio mese 11) | — | ⬜ APERTA (da validare in P08) |

Nota: il blueprint è stato aggiornato solo nel nome cartella e nello status della checklist — nessuna modifica al contenuto spec.

---

## 7. Ristrutturazione cartelle (2026-12-13)

Decisione del proprietario: ogni punto ha la propria cartella radice con il suo file dentro (`P01/P01-visione-e-prodotto.md`, `P02/P02-ricerca-e-validazione.md`, …); `STRATEGIA` conserva audit e documenti trasversali (`AUDIT-G1.md`). La struttura a cartelle numerate del blueprint (02–07) è superata per i file dei punti.

Azioni: cartelle `P01/` e `P02/` create in root e file spostati; percorsi aggiornati in ROADMAP (§4 tabella + nota, §8 tracker riga 266, §9 prompt riga 282), nei header di P01/P02, nel dashboard HTML (tutti i riferimenti file P01–P12) e nella nota del blueprint. I percorsi citati in questo audit (§0 riga 4, §4 F1 riga 70) restano storici.
