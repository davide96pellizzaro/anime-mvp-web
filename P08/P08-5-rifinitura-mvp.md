# P08.5 — Rifinitura MVP

> Fase di rifinitura inserita tra P08 e P09 (decisione proprietario 2026-12-18). Obiettivo: rendere l'MVP presentabile e completo prima della beta P09. Creator: lead.

## Contesto
P08 ✅ ha sviluppata l'app (backend + tutte le schermate S1–S9) ma in forma funzionale-grozza: nessuna immagine reale, design system "Tokyo Night" (P06) solo parzialmente applicato, rifiniture UX mancanti. Una beta P09 su un'app incompleta darebbe feedback poco utile.

## Vincoli
- **Immagini: placeholder per ora** (copertine fittizzie/gradiente). Immagini reali (TMDB) rimandate a fase successiva (richiede API key + rete sulla PC di Davide).
- NON toccare la logica backend esistente se non necessario.
- Stringhe UI in `P08/mobile/src/strings.js` (mai hard-coded).
- Verifica sintassi con `node --check` su ogni file JS modificato.

## Sotto-fasi

### P08.5.1 — Design system "Tokyo Night" completo
Applicare i token di colore/tipografia/spaziatura definiti in P06 (§5 design system) su tutte le schermate S1–S9, con componenti UI coerenti.
- [ ] Definire/centralizzare i token design system (colori, tipografia, spaziature) in un modulo condivuso.
- [ ] Applicare i token su Home, Esplora, Detail, Libreria, Community, Thread, Profilo, Onboarding, Auth.
- [ ] Componenti UI coerenti (card, bottoni, chip, input) con stile Tokyo Night.

### P08.5.2 — Immagine placeholder per ogni anime
- [x] Componente `CoverThumb` (colorato deterministico da hash anilistId + iniziale titolo) usato in Home, Esplora, Library (via AnimeCard) e Detail.
- [ ] Nessuna immagine reale (TMDB rimandata).

### P08.5.3 — Completezza feature must/should end-to-end
- [ ] Verificare flussi: onboarding→home→esplora→detail→libreria→tracking→community→rating funzionanti end-to-end.

### P08.5.4 — Rifinitura UX/UI + fix bug visivi
- [ ] Pulizia screenshot, animazioni, micro-interazioni, allineamenti.

### P08.5.5 — Build installabile finale verificata
- [ ] APK reinstallato e verificato su dispositivo/web.

## Stato
⬜ da avviare — inizio da P08.5.1.