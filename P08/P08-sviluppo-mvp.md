# P08 — Sviluppo MVP

> Documento del punto P08 (Fase 6, Mese 7–9). Creator: lead (chat P08), 2026-12-13.
> **Input:** ROADMAP §3 P08 + `P07/P07-architettura.md` (contratto tecnico: stack, schema DB, API, algoritmo), `P04/P04-scope-mvp.md` (scope v1.0 bloccato), `P03/P03-fonti-dati-e-licenze.md` §6.4 (sync layer, rate limit, hotlink, compliance), `P06/P06-ux-ui.md` (§4 wireframe = layout, §5 design system = stile, prototipo = comportamento) + `blueprint.progetto.md`.

## Sotto-fasi

- [ ] P08.1 — Setup progetto: repo, scaffold app Expo, scaffold backend, CI minimale. → §2
- [ ] P08.2 — Backend core: auth/registrazione, profilo utente, sync catalogo dalla fonte dati (P03). → §3
- [ ] P08.3 — App schermate base: onboarding/preferenze, Home, Esplora+filtri, schede dettaglio, Libreria (visti/in corso/da vedere), tracking episodi. → §4
- [ ] P08.4 — Valutazioni/reviews + community base (discussioni e commenti). → §5
- [ ] P08.5 — Integrazione raccomandazioni v1 (P07.5) + classifiche community. → §6
- [ ] P08.6 — Integrazione finale, demo interna, build installabile. → §7

## §1 — Contesto e vincoli d'ambiente

- Environment verificato (2026-12-13): node v26.13.1, npm 11.20.0, git 2.56.1.windows.2, Python 3.12.10.
- **Rete verso registry.npmjs.org NON disponibile** → `npm install` impossibile in questa chat. Scalzo dichiarato: **scaffold a dipendenze zero** (Node ≥22 standard library), verificabile offline con script.
- `node:sqlite` verificato su Node 26 senza flag → storage dev locale funzionante offline.
- Production target resta conforme a P07 §3 (Fastify+TypeScript, PostgreSQL 16, Redis 7, BullMQ): le divergenze dev→prod sono elencate in §8.

## §2 — P08.1 Setup progetto

(da completare)

## §3 — P08.2 Backend core: auth, profilo, sync catalogo

(da completare)

## §4 — P08.3 App schermate base

(da completare)

## §5 — P08.4 Valutazioni/reviews + community base

(da completare)

## §6 — P08.5 Raccomandazioni v1 + classifiche community

(da completare)

## §7 — P08.6 Integrazione finale, demo interna, build installabile

(da completare)

## §8 — Decisioni e divergenze dev→prod

(da completare)

## §9 — Definition of Done (mapping P04 must → stato)

(da completare)