# Piano miglioramenti — App Anime (v3, 2026-12-19)

> Punti rinominati M1…M7 per non confonderli con gli step del progetto principale.
> Creator: lead. Base: lettura codice (ui.js, screen, backend db.js, seed).

## Contesto — com'è ora (verificato nel codice)
L'app funziona a livello di logica (test PASS), ma **visivamente è un wireframe** e
ha diverse cose **senza senso dal punto di vista dell'utente**. Difetti concreti:

1. **Nessuna immagine reale.** `CoverThumb` (ui.js:99) = quadrato colorato con la iniziale
   del titolo. Il backend espone `coverImageUrl` ma il frontend lo ignora e il seed
   (`catalog-seed.json`) ha **0/12 anime con copertina**.
2. **Catalogo di 12 anime** — demo, non app anime.
3. **Layout a lista verticale** ovunque, niente griglia copertine stile MAL/AniList.
4. **Detail sparse** — solo titolo+meta+descrizione+chips; niente hero image/trailer/caratteri.
5. **Nessuna icona, nessuna animazione, nessuno skeleton/loading**.

## Cose SENZA SENSO trovate (finding, non priorità)
- **A.** Commento desconnesso dal tracking (sezione separata, non legato alle puntate).
- **B.** Form Community chiede "ID anime (dev: es. seed-001)" — sensato solo per dev.
- **C.** Rating come chip numerici 1–10 (niente visuale).
- **D.** Feed Home mostra `reasonCode` raw ("based_on_library") quando manca la label.
- **E.** Raccomandazioni in Detail mostrano solo il titolo.
- **F.** Onboarding guest: se salta, le preferenze non vengono salvate.

---

## Piano miglioramento (priorità M1…M7)

### 🔴 M1 — Commento puntataper-puntata + gestione spoiler (richiesta Davide) ✅ FATTO 2026-12-19
> Implementato: table `episode_comments` (db.js), endpoint `GET /api/v1/community/episode-comments`
> + `POST /api/v1/me/episode-comments` (server.js), `EpisodeComments.js` + integrazione in
> `DetailScreen.js` (episode = episodi visti), toggle spoiler, strings `episodeComments`,
> test `test/e2e-episode-comments.js` 10/10 PASS.
- **M1a.** Modello dati per commento legato a (anime, numero episodio). Oggi `comments`
  è:keyato su `thread_id`, non su episodio.
- **M1b.** Flusso integrato: quando l'utente segna un episodio come guardato e dà il voto,
  poter commentare quella episodio direttamente nel flusso di tracking, **senza sezione
  separata**.
- **M1c.** Sezione separata opzionale: se mantenuta, rimandare l'utente lì per vedere
  tutti i commenti dell'anime/episodio.
- **M1d.** Gestione spoiler. Default: commenti **senza spoiler** visibili. Se ci sono
  spoiler: decidere se **rimuoverli o nasconderli**, e lasciare all'utente la possibilità
  di **vederli comunque** (toggle "mostra spoiler", come già fatto in ThreadScreen ma da
  estendere al contesto episodio).

### 🔴 M2 — Immagini (impatto visivo maggiore)
- **M2a.** Popolare copertine reali nel seed (catena sync `sync.js` già ha `coverImage`).
- **M2b.** `CoverThumb` usa `<Image source={{uri:item.coverImageUrl}}>` con fallback placeholder.
- **M2c.** Hero/banner immagine in Detail.
- **M2d.** (fase dopo) galleria + immagini personaggi/staff.

### 🟠 M3 — Layout e design
- **M3a.** Griglia copertine (2 colonne) per Home/Esplora.
- **M3b.** Icone per tab e azioni (`@expo/vector-icons`).
- **M3c.** Gerarchia tipografia/spacing più ricca, card con elevazione.
- **M3d.** Dark theme Tokyo Night con più contrasto/elevazione.

### 🟡 M4 — Catalogo e contenuto
- **M4a.** Espandere seed da 12 a centinaia (dataset pubblico AniList).
- **M4b.** Arricchire campi: description lunga, trailer, caratteri, studios, episodi totali.

### 🟢 M5 — Detail ricca + fix "senza senso"
- **M5a.** Hero image + rating visivo (stelle) invece di chip 1–10.
- **M5b.** Sezioni: descrizione, generi, stagione/anno/formato/stato, episodi totali, characters/staff, trailer.
- **M5c.** Rating interattivo visivo (tap su stelle).
- **M5d.** Sostituire "ID anime (dev)" con un selettore anime reale.
- **M5e.** Feed Home: label leggibili invece di reasonCode raw.

### 🔵 M6 — Micro-interazioni e polish
- **M6a.** Animazioni/transizioni (Reanimated).
- **M6b.** Pull-to-refresh su Home/Esplora/Library.
- **M6c.** Empty-state illustrati + skeletons loading.
- **M6d.** Toast/feedback sulle azioni.

### ⚪ M7 — Fix minori
- **M7a.** Rimuovere ID dev dalla UI.
- **M7b.** Errori/empty state curati (icona + messaggio + retry).

---

## Ordine consigliato
1. **M1** (commento per episodio + spoiler) — richiesta esplicita Davide.
2. **M2** (immagini) → **M3** (layout) → **M4** (catalogo) → **M5/M6/M7** (rifinitura).

## Nota tecnica
Backend currently: `comments` table keyed su `thread_id` (db.js:100), `watchlist_items`
ha solo `episodes_watched` contatore (db.js:70-78). Per M1 serve una nuova table/tipo
commento-legato-episodio + endpoint. Le immagini reali (M2) richiedono rete/provider.