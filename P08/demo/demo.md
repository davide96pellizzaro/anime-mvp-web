# P08 — Demo interna

## Demo scriptata (consigliata, offline)

```
node P08/demo/demo.mjs
```

Avvia il backend in-process su una porta effimera con DB pulito (`P08/backend/data/demo.db`) e percorre il flusso MVP completo con narrazione: registrazione → preferenze (chip Action/Drama) → feed "Per te" con motivazione → dettaglio → libreria (Da vedere → In corso +1 episodio → Visti) → voto 9/10 → classifiche community → thread + commento → segnalazione → pannello admin (resolve action) → GDPR delete. Uscita attesa: `=== DEMO completata ===`.

## Demo manuale con curl (server reale)

1. Avvia il backend: `node P08/backend/src/server.js` (default porta 3000; seed offline popola 12 anime demo su `anime_cache`).
2. Registrazione/login:
   ```
   curl -X POST http://127.0.0.1:3000/api/v1/auth/register -H "Content-Type: application/json" -d "{\"email\":\"tu@esempio.it\",\"password\":\"password123\",\"displayName\":\"Tu\"}"
   ```
   (usa `login` se l'account esiste già; tieni `accessToken`.)
3. Preferenze: `curl -X PUT http://127.0.0.1:3000/api/v1/me/preferences -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d "{\"genreChips\":[\"Action\",\"Drama\"]}"`
4. Feed: `curl "http://127.0.0.1:3000/api/v1/me/feed?limit=10" -H "Authorization: Bearer <TOKEN>"` → item con `reasonCode` spiegabile.
5. Libreria/tracking: `POST /api/v1/me/library`, `PATCH /api/v1/me/library/:anilistId` con `{"incrementEpisode":true}`.
6. Voto: `POST /api/v1/me/ratings` `{"anilistId":"seed-001","score":9,"review":"...","...":"..."}`.
7. Community: `POST /api/v1/community/threads`, poi `POST /api/v1/community/threads/:id/comments` con `spoilerFlag`.
8. Moderazione (admin): imposta `role='admin'` sull'utente nel DB e usa header `x-admin-token: dev-admin-token` (env `ADMIN_TOKEN`) su `GET /api/v1/admin/reports` e `POST /api/v1/admin/reports/:id/resolve`.
9. Sync manuale (dev): `POST /api/v1/internal/sync/refresh` con header `x-sync-token` (dev-token); offline catena anilist→mal→kitsu→seed con fallback su seed (P03 §6.4).

## Note production

- Il backend dev è zero-dep (Node ≥22, `node:http` + `node:sqlite`); la production target di P07 §3/§9 è Fastify+TypeScript, PostgreSQL 16, Redis 7, BullMQ, deploy Docker (divergenze in `P08/P08-sviluppo-mvp.md` §8).
- Build mobile installabile: vedi `P08/mobile/BUILD.md`.