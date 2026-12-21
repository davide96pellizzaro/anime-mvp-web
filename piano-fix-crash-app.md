# Piano di risoluzione — Crash istantaneo dell'app Android (si apre e si chiude)

**Data analisi:** 14/12/2026 · **Ambito:** `P08/mobile` (Expo SDK 54 / RN 0.81.5) + build release Android
**Metodo:** analisi statica completa (nessun device connesso via adb → nessun logcat disponibile; tutte le conclusions derivano da lettura file e verifica del bundle compilato).

---

## 1. Causa principale del crash (certa, replicabile)

### Il root component non viene mai registrato

- `P08/mobile/package.json` dichiara `"main": "App.js"` e nel progetto **non esistono** `index.js`, `babel.config.js`, `metro.config.js`.
- `P08/mobile/App.js` (57 righe) definisce ed **esporta** `App()` ma **non chiama mai** `AppRegistry.registerComponent(...)` né `registerRootComponent(...)`.
- La config nativa chiede il componente `"main"`:
  - `P08/mobile/android/app/src/main/java/app/anime/mvp/MainActivity.kt` → `getMainComponentName(): String = "main"`.
- All'avvio il codice nativo React Native invoca il modulo JS `AppRegistry.runApplication("main", params)` (`ReactRootView.java`, righe 684 e 712).
- Nel JS di RN (`AppRegistryImpl.js`, righe 169–175) `runApplication` verifica con `invariant` che `runnables["main"]` esista; se manca lanza:
  `"main" has not been registered. This can happen if: ... A module failed to load due to an error and AppRegistry.registerComponent wasn't called.`
- **Nessun tooling Expo supplisce questa registrazione**: `@expo/cli` e `@expo/metro-config` non iniettano nessuna chiamata di registrazione; `resolveAppEntry` risolve l'entry come `App.js`; il bundler esegge il modulo di entry self-contained (`runModule` default `true`). Il bundle (`index.android.bundle`, 1.253.469 byte) contiene solo i simboli interni di RN, zero occorrenze di `registerRootComponent`.

**Effetto:** nel build release l'eccezione JS non catturata diventa eccezione fatale → l'app si chiude istantaneamente all'avvio. Questo corrisponde esattamente al sintomo descritto.

---

## 2. Problemi secondari (non causano il crash, ma bloccano l'uso)

| # | Problema | File | Conseguenza |
|---|----------|------|-------------|
| S1 | URL backend insetta nel bundle: `process.env.EXPO_PUBLIC_API_URL \|\| 'http://10.0.2.2:3000/api/v1'` | `P08/mobile/src/api.js:3` | `10.0.2.2` è loopback dell'emulatore Android: su telefono reale il login/fetch non raggiunge il backend. Va impostata l'IP LAN del PC con il backend al momento del build. |
| S2 | `s.community.title` non esiste nelle stringhe | `P08/mobile/src/CommunityScreen.js:51` + `src/strings.js` | Renderizza "undefined" in un titolo (solo cosmetico). |
| S3 | `app.json` senza icon/splash | `P08/mobile/app.json` | L'icona di default di Expo viene usata; da configurare per produzione (opzionale). |

Verificato invece **NON** cause: nessuna dipendenza mancante o import non risolvibile; nessun top-level throw in `App.js`/`api.js`; versioni dipendenze compatibili con RN 0.81/SDK 54 (screens 4.16.0, safe-area-context 5.6.2, react-navigation 7.x); manifest con INTERNET e theme corretti; firma release con debug.keystore (installabile); `expo-modules-update` disattivato correttamente.

---

## 3. Piano di fix (in ordine — NON ancora applicato, come da richiesta)

### Fase A — Registrare il root component (fix del crash)
Scegliere una delle due opzioni (A1 consigliata, la più minimalista):

- **A1 — patch minima in `App.js`:** in coda al file aggiungere
  ```js
  import { AppRegistry } from 'react-native';
  // ... dopo la definizione di App ...
  AppRegistry.registerComponent('main', () => App);
  ```
- **A2 — entry standard Expo:** creare `index.js` con
  ```js
  import { registerRootComponent } from 'expo';
  import App from './App';
  registerRootComponent(App);
  ```
  e cambiare `"main"` in `package.json` da `"App.js"` a `"index.js"`.

Poi ricostruire la release seguendo `BUILD.md` (prebuild + `gradlew assembleRelease`) e reinstallare sul telefono.

### Fase B — Rendere il backend raggiungibile dal telefono
1. Verificare che il backend ascolti su `0.0.0.0:3000` (non solo localhost).
2. Trovare l'IP LAN del PC (es. `ipconfig` → IPv4 Address).
3. Ricostruire con la env vars: `EXPO_PUBLIC_API_URL=http://<IP-LAN>:3000/api/v1` (la env var viene **inlined** nel bundle al momento del build: va imposta prima di ogni rebuild).

### Fase C — Correggere il bug cosmetico
Aggiungere la chiave `title` alla sezione `community` in `src/strings.js` (valore es. `"Community"`), oppure correggere il riferimento in `CommunityScreen.js:51`.

### Fase D — Verifica finale
1. Build release → install → l'app deve restare aperta (schermata Onboarding visibile).
2. Se residua un crash: catturare i log con `adb logcat` (il telefono era stato disconnesso durante l'analisi) e ripetere l'analisi sui log.
3. Login con account reale verso il backend LAN → tutte le schermate (Home, Esplora, Libreria, Community, Detail, Thread) si aprono senza errori.

---

## 4. Riepilogo evidence (file e righe)

| Evidence | Posizione |
|----------|-----------|
| `getMainComponentName() = "main"` | `P08/mobile/android/app/src/main/java/app/anime/mvp/MainActivity.kt` (righe 36–37) |
| Chiamata nativa → JS `runApplication("main")` | `node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/ReactRootView.java` (righe 684, 712) |
| Invariant di registrazione | `node_modules/react-native/Libraries/ReactNative/AppRegistryImpl.js` (righe 169–175) |
| Entry risolta = `App.js`, nessun wrapper | `@expo/cli` `resolveAppEntry` / `resolveRealEntryFilePath` (passthrough); `MetroBundlerDevServer.js:492` (`runModule` default true) |
| Nessuna env non usata nel bundle | stringa `10.0.2.2` presente 1 volta nel bundle (inlining `EXPO_PUBLIC_API_URL`) |
| Bug cosmetico | `P08/mobile/src/CommunityScreen.js:51` vs `P08/mobile/src/strings.js` (no `community.title`) |

---

*Documento generato solo come piano: nessuna modifica è stata applicata ai file del progetto, come da richiesta.*