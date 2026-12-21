# P08 mobile — Versione Web / PWA (Safari iOS + Chrome Android)

> How to expose the Expo app as a website that iOS (Safari) and Android (Chrome) users open from the browser — **zero Apple account, zero cost**. Not a native store app: no real push notifications, no App Store/Play Store listing; works in browser and can be "Added to Home Screen".

## What was set up (already done)

| Step | Detail |
|---|---|
| Dependency | `react-native-web@0.22.0` + `react-dom@19.1.0` installed (pinned react-dom avoids the React 19.3 peer conflict) |
| Metro config | `P08/mobile/metro.config.js` → `getDefaultConfig` from `expo/metro-config` (maps `react-native` → `react-native-web`) |
| app.json | `platforms: ["ios","android","web"]` + `"web": { "bundler": "metro", "viewport": "width=device-width, initial-scale=1" }` |
| Build verified | `npx expo export --platform web --output-dir web-dist` → **Exported: web-dist** (bundle 746 kB, 401 modules, valid `index.html`) |

No native-only module is imported in the code (no `expo-status-bar`, no `AsyncStorage` import), so the web bundle compiles cleanly.

## Run it (three options)

### 1. Dev server (quickest, on the PC)
```
cd P08/mobile
npm run web        # = expo start --web  → opens http://localhost:8081
```
Open the URL in a browser on the PC (or your phone if on the same Wi-Fi, using the PC's LAN IP).

### 2. Static export (what you ship)
```
cd P08/mobile
npx expo export --platform web --output-dir web-dist
```
Produces `web-dist/` = `index.html` + `_expo/static/js/web/*.js` + `assets/`. Serve it with any static server:
```
# Python (built-in):
cd P08/mobile/web-dist && python -m http.server 8080
# then open http://localhost:8080
```
Or host `web-dist/` on any static host (GitHub Pages, Cloudflare Pages, Netlify, VPS nginx).

### 3. Point it at a different backend
The API base is inlined at build time from `api.js`:
```
API_BASE = process.env.EXPO_PUBLIC_API_URL || 'https://nokia-country-neither-abu.trycloudflare.com/api/v1'
```
To target another backend (e.g. the PC's LAN IP), export with the env set:
```
cd P08/mobile
set EXPO_PUBLIC_API_URL=http://192.168.1.X:3000/api/v1   (Windows)
npx expo export --platform web --output-dir web-dist
```
The backend must be reachable from the users' devices (same Wi-Fi for LAN IP, or a public tunnel/URL for remote users).

## How iOS / Android users access it

- **iOS (Safari)**: open the URL → Share → **Add to Home Screen**. Runs as a web app (full screen, no browser bar after adding).
- **Android (Chrome)**: open the URL → menu → **Add to Home screen** / **Install** (Chrome may offer install if a manifest is present — see below).

## Limits (honest)

- Not a native app: no real push notifications, no store listing, no background sync.
- Covers/images are placeholders (same as the Android scaffold) until real image hotlink/CDN is wired.
- For a fuller **PWA** (install prompt, offline cache) a `manifest.json` + service worker would be added to the export — optional next step, not required for "open in Safari/Chrome + add to home screen".

## Files touched

- `P08/mobile/package.json` (deps react-native-web, react-dom)
- `P08/mobile/metro.config.js` (new)
- `P08/mobile/app.json` (web platform + config)
- `P08/mobile/web-dist/` (exported build — deliverable)