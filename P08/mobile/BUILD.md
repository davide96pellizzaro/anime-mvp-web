# P08 — Build mobile installabile (Android/iOS)

## Prerequisiti

- Node ≥ 22 (verificato: v26.13.1) e npm.
- **Rete verso registry.npmjs.org non disponibile in questo ambiente** → `npm install` pendente: eseguire al ripristino della connettività.
- Android: Android Studio + SDK (platform 34+, build-tools) o EAS Build (cloud). iOS: macOS con Xcode (per build firmata).

## Installazione dipendenze

```
cd P08/mobile
npm install            # espone expo, react-native, @react-navigation/native + bottom-tabs
npx expo install --fix # allinea le versioni SDK richieste da Expo
```

Dipendenze dichiarate in `P08/mobile/package.json`: expo, react-native, @react-navigation/native, @react-navigation/native-stack, @react-navigation/bottom-tabs, react-native-safe-area-context.

## Avvio in sviluppo

```
cd P08/mobile
npx expo start
```

- Backend da avere attivo: `node P08/backend/src/server.js` (porta 3000).
- URL API: env `EXPO_PUBLIC_API_URL` (default `http://10.0.2.2:3000/api/v1` per emulator Android → host localhost; iOS simulator → `http://localhost:3000/api/v1`; dispositivo fisico → IP LAN del host).
- Esecuzione su dispositivo/emulatore: `npx expo run:android` oppure `npx expo run:ios` (Richiede SDK Android/Xcode).

## Build installabile (produzione)

- **EAS Build (consigliato)**: registrati con `npx eas account`/`npx eas init`, poi
  - Android: `npx eas build --platform android --profile production` → APK/A2P installabile.
  - iOS: `npx eas build --platform ios --profile production` → build firmata (richiede account Apple).
- In alternativa locale: `npx expo prebuild` + gradle/Xcode diretti (`cd android && ./gradlew assembleRelease` richiede keystore; iOS richiede signing identity).
- `app.json` già configurato (nome "Anime MVP", slug anime-mvp).

## Stato attuale

Il codice sorgente è completo e verificato offline (`node --check` su tutti i file + smoke/e2e backend via `P08/ci/run-checks.ps1`). La build binaria vera (APK/IPA) resta **pending network** come da vincolo d'ambiente(documentato in `P08/P08-sviluppo-mvp.md` §1 e §7).