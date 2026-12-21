# Analisi approfondita crash app Android + piano a subfasi

> Richiesta (Davide): ricerca approfondita di tutto ciò che può far crashare l'app + tutti i bug del codice → piano a subfasi → correggere tutti gli errori.
> Telefono NON connesso via adb (`adb devices` vuoto) → diagnosi basata su analisi statica completa. Il crash nativo reale va confermato con logcat (subfase 1).

---

## PARTE 1 — Cosa ho controllato (analisi statica completa)

### Codice JavaScript (12 file) — TUTTO PULITO
| File | Esito |
|---|---|
| `App.js` | `node --check` OK. Root component registrato (`AppRegistry.registerComponent('main', () => App)` riga 62). Navigazione corretta. |
| `src/api.js` | OK. Endpoint corrispondono alle route backend. |
| `src/strings.js` | OK. Tutte le chiavi usiate dagli screens esistono (`community.title` già presente). |
| `src/tokens.js` | OK. Tutti i color/spacing/radius/type usati esistono. |
| `src/ui.js` | OK. `el = React.createElement`; componenti Chip/Button/StatusBadge/AnimeCard defined. |
| 6 screens (Onboarding/Home/Explore/Library/Community/Detail/Thread) | OK. Nessuna bug; render difensivo (try/catch su API, `cancelled` flag, key su liste). |

**Esito:** zero errori di sintassi, zero bug logici evidenti. Il codice JS non è la causa del crash.

### Configurazione nativa Android — STANDARD/CORRETTA
- `MainActivity.kt` / `MainApplication.kt`: template standard Expo/RN, `getMainComponentName()="main"`, launcher `.MainActivity` exported.
- `AndroidManifest.xml`: INTERNET ✓, theme splash screen ✓, `expo-modules` ✓.
- `app/build.gradle`: `minifyEnabled=false`, `shrinkResources=false`, firmata con debug keystore (installabile), autolinking ✓.
- `gradle.properties`: `newArchEnabled=true`, `hermesEnabled=true`, tutte 4 ABI. Standard.

### Dipendenze — COMPATIBLE
react 19.1.0 · RN 0.81.5 · @react-navigation/native 7.5.3 / native-stack 7.21.2 / bottom-tabs 7.22.1 · screens 4.16.0 · safe-area-context 5.6.2 · expo 54.0.38. Tutte compatibili con RN 0.81 + New Architecture.

### Backend — COERENTE
Route `server.js:91-480` corrispondono alle chiamate `api.js:41-64`. Nessun mismatch endpoint/metodo.

---

## PARTE 2 — Cause possibili del crash istantaneo (ipotesi ordinate)

Poiché codice e config sono puliti, il crash istantaneo ha origine **nativa o di runtime bundle**, non in un bug JS evidente. Ipotesi, dalla più probable alla meno:

1. **Errore JS durante il render iniziale in release.** In release build non c'è RedBox: un'unhandled exception nel primo render chiude l'app istantaneamente. *Mitigazione:* ErrorBoundary (subfase 2).
2. **Init/fallimento modulo nativo (New Architecture).** Con `newArchEnabled=true`, un TurboModule che fallisce l'inizializzazione può far crashare il processo prima del JS. *Richiede logcat per confermare quale modulo.*
3. **Bundle Hermes non caricato/corrotto.** Bundle embed via `@expo/cli export:embed`; se il bytecode non viene caricato correttamente → crash all'avvio. *Richiede logcat.*
4. **Lib nativa ABI/mismatch.**Least probabile: `reactNativeArchitectures` include tutte le ABI, quindi il device trova la lib correcta.

**Conclusione onesta:** senza logcat non posso conferme la causa esatta. Le subfasi servono a OTTENERE il logcat e poi applicare il fix reale.

---

## PARTE 3 — Piano a subfasi

### Subfase 1 — Diagnosticare con logcat (HA DA FARE CON QUESTO COMPUTER, appena il telefono è collegabile)
- Collegare telefono USB + attivare **Debug USB** (Opzioni sviluppatore).
- `adb logcat -c` (pulisci) → avviate l'app → `adb logcat *:E AndroidRuntime` per catturare il `FATAL EXCEPTION` / tombstone.
- Obiettivo: identificare il modulo/stack trace esatto del crash.

### Subfase 2 — Hardening difensivo (applicato ORA, non richiede dispositivo)
- **ErrorBoundary** attorno ad `App()`/`NavigationContainer`: trasforma un errore JS di render in una UI di errore invece di crashinare. Mitiga l'ipotesi 1.

### Subfase 3 — Fix reale (dopo logcat)
- Applicare la correzione mirata emersa dal logcat (es. modulo nativo, versione, o bug JS specifico).

### Subfase 4 — Verifica su dispositivo
- Rebuild (`gradlew assembleRelease` via junction `C:\pn`), installazione pulita, avvio → confirmsza che l'app si apre e resta aperta.

---

## PARTE 4 — Fix applicati in questa sessione

| Fix | File | Descrizione |
|---|---|---|
| ErrorBoundary | `App.js` | Wrapping difensivo: errori JS di render mostrati come UI, non crash. |

*(La causa nativa reale sarà applying in subfase 3 dopo logcat — subfase 1 requiere il telefono.)*

---

*Generato da analisi statica completa. Per il fix definitivo serve il logcat del telefono (subfase 1).*