# P09 prep — Script mini-test utenti reali (chiude C-G4-1 da P06/G4)

Protocolo di test usabilità da eseguire PRIMA o DURANTE la beta chiusa P09.3, con utenti target **reali** (non simulate).

## Partecipanti
- 5+ utenti che matchano le personas di P01 (viewer casual "Giulia", power user "Marco", + 1-2 non-tecnici).
- Reclutamento gratuito: see `recruitment-kit.md`.
- Formato: sessione remote 30–45 min (Google Meet free, screen sharing + observation) o in-person.

## Task (mappati su schermate S1–S9 di P06)

| # | Task | Schermo | Successo = |
|---|---|---|---|
| T1 | Registrazione + scelta preferenze (chip generi) | S1/S2 | Completato ≤2 min senza aiuto |
| T2 | Aprire Home e spiegare "Per te": perché quel titolo? | S2 ||Riconosce il chip motivazione (reasonCode) |
| T3 | Cercare un titolo noto con filtro genere/stagione | S3 | Trova il titolo ≤3 tentativi |
| T4 | Da dettaglio: aggiungere alla libreria "In corso" | S4/S6 | Voce in Libreria con status corretto |
| T5 | Tracciare +1 episodio | S6 | Contatoreepisodi aggiornato |
| T6 | Virare 8/10 con review breve | S5 | Voto salvato e visibile |
| T7 | Creare thread + commento su un anime | S7/S8 | Thread pubblico visibile |
| T8 | Marchiare commento come spoiler e verificare mask | S8 | Mask nascosta, tap rivela |
| T9 | (facoltativo, moderator) Coda segnalazioni admin | S9 | Segnalazione risolvibile |

## Metriche da raccolte
- Completion rate per task (%), tempo per task, errori/blocchi (note), satisfaction 1–10 (SUS-style), feedback qualitativo (2 domande aperte: "cosa ti ha confuso?", "cosa mancava?").
- Cross-check eventi: gli event T3 (`search_app`, `feed_view`, `add_to_library`, `episode_track`) devono comparire in `analytics-report.js` → misura H1/H3 behaviorale reale.

## Template note per partecipante
```
Partecipante: ___  Personas: ___  Data: ___
T1: ☐ completato  tempo: ___  errori: ___
T2: ☐ completato  spiegazione reasonCode: ☐ corretta ☐ parziale ☐ assente
...
Satisfaction (1-10): ___
Confusione principale: ___
Funzionalità mancata richiesta: ___
```

## Output atteso
Report sintetico → input per P09.4 (analisi feedback e prioritizzazione) e chiusura formal di C-G4-1 in ROADMAP §8.