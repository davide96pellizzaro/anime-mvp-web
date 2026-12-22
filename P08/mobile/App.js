// P08 mobile — scaffold App: Onboarding (se non autenticato) → tab Home/Esplora/Libreria + stack Detail.
// Nota: token in memoria (AsyncStorage pending network install — divergenza §8 del .md).

// --- FIX crash bridgeless (SIGABRT istantaneo all'avvio) ---
// RN PerformanceLogger.getCurrentTimestamp() (createPerformanceLogger.js:21) fa
//   global.nativeQPLTimestamp ?? (() => global.performance.now())
// In modalita' bridgeless global.nativeQPLTimestamp e' undefined E global.performance
// e' undefined -> "TypeError: Cannot read property 'now' of undefined" dentro
// startTimespan('renderApplication_React_render') -> JniException non gestita -> SIGABRT.
// Polyfill difensivo:保证 global.performance.now() esiste PRIMA di renderApplication.
(function ensurePerformanceNow() {
  var g = (typeof global !== 'undefined') ? global
        : (typeof globalThis !== 'undefined') ? globalThis : null;
  if (!g) return;
  if (!g.performance || typeof g.performance.now !== 'function') {
    try {
      g.performance = { now: function () { return Date.now(); }, mark: function () {} };
    } catch (e) { /* getter read-only: niente */ }
  }
})();

import * as React from 'react';
import { AppRegistry, Platform, View, Text, Pressable } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider } from './src/auth.js';
import { s } from './src/strings.js';
import { el, tokens, ToastHost } from './src/ui.js';
import OnboardingScreen from './src/screens/OnboardingScreen.js';
import HomeScreen from './src/screens/HomeScreen.js';
import ExploreScreen from './src/screens/ExploreScreen.js';
import LibraryScreen from './src/screens/LibraryScreen.js';
import CommunityScreen from './src/screens/CommunityScreen.js';
import DetailScreen from './src/screens/DetailScreen.js';
import ThreadScreen from './src/screens/ThreadScreen.js';
import ProfileScreen from './src/screens/ProfileScreen.js';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ErrorBoundary difensivo: in release build un errore JS di render chiuderebbe l'app
// istantaneamente (niente RedBox). Qui l'errore viene catturato e mostrato come UI.
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.warn('ErrorBoundary:', error, info); }
  render() {
    if (this.state.error) {
      return el(View, { style: { flex: 1, backgroundColor: tokens.colors.bgBase, justifyContent: 'center', padding: tokens.spacing.md } },
        el(Text, { style: { color: tokens.colors.textPrimary, fontSize: tokens.type.title, marginBottom: tokens.spacing.sm } }, s.common.error),
        el(Text, { style: { color: tokens.colors.textMuted, fontSize: tokens.type.small } }, String((this.state.error && this.state.error.message) || this.state.error)));
    }
    return this.props.children;
  }
}

// Tasto "indietro" VISIBILE (chip con scritta): su web il-default back arrow non era
// chiaro all'utente. Chip esplicito "← Indietro" in header delle sheet stack.
function BackButton() {
  const navigation = useNavigation();
  if (!navigation.canGoBack()) return null;
  return el(Pressable, {
    onPress: () => navigation.goBack(),
    style: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: tokens.spacing.sm, paddingVertical: 6,
      borderRadius: tokens.radius.sm, borderWidth: 1, borderColor: tokens.colors.borderSubtle,
      backgroundColor: tokens.colors.bgSurface, marginHorizontal: tokens.spacing.sm,
    },
  }, el(Text, { style: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, fontWeight: '600' } }, `← ${s.common.back}`));
}

function MainTabs() {
  const tabOptions = {
    headerShown: false,
    tabBarStyle: { backgroundColor: tokens.colors.bgSurface, borderTopColor: tokens.colors.borderSubtle, borderTopWidth: 1 },
    tabBarActiveTintColor: tokens.colors.accentPrimary,
    tabBarInactiveTintColor: tokens.colors.textMuted,
  };
  // v2 redesign — bottom nav semplificato: Home · Cerca · Community · Profilo.
  // La Libreria resta reachable da Profilo (stack screen 'Library').
  return el(Tab.Navigator, { screenOptions: tabOptions },
    el(Tab.Screen, { name: 'Home', component: HomeScreen, options: { title: s.tabs.home, tabBarIcon: ({ color }) => el(Text, { style: { fontSize: 22, color } }, '🏠') } }),
    el(Tab.Screen, { name: 'Cerca', component: ExploreScreen, options: { title: s.tabs.explore, tabBarIcon: ({ color }) => el(Text, { style: { fontSize: 22, color } }, '🔍') } }),
    el(Tab.Screen, { name: 'Community', component: CommunityScreen, options: { title: s.tabs.community, tabBarIcon: ({ color }) => el(Text, { style: { fontSize: 22, color } }, '👥') } }),
    el(Tab.Screen, { name: 'Profilo', component: ProfileScreen, options: { title: s.tabs.profile, tabBarIcon: ({ color }) => el(Text, { style: { fontSize: 22, color } }, '👤') } }));
}

// Step A2: nessun gate iniziale — si vedono sempre i Tab; OnboardingScreen diventa lo screen
// "Auth" raggiungibile (da Profil o on-demand), non più barrier all'avvio.
function AppShell() {
  function AuthRoute(props) {
    // Step C3: onboarding opzionale — OnboardingScreen ora usa useAuth() internamente
    // (login/register) e ha un bottone "skip" per esplorare senza account; nessun callback.
    return el(OnboardingScreen, { navigation: props.navigation });
  }

  return el(View, { style: { flex: 1, backgroundColor: tokens.colors.bgBase } },
    el(NavigationContainer, null,
      el(Stack.Navigator, {
        screenOptions: {
          headerShown: true,
          headerStyle: { backgroundColor: tokens.colors.bgSurface },
          headerTintColor: tokens.colors.textPrimary,
          // Bugfix web: il tasto indietro era invisibile (testo/ikon non a contrasto).
          // forceInvisible=false + tintColor esplicito garante visibilita' cross-platform.
          headerBackVisible: true,
          headerSuppressResponderHandling: false,
        },
      },
        el(Stack.Screen, { name: 'Tabs', component: MainTabs, options: { headerShown: false } }),
        el(Stack.Screen, { name: 'Detail', component: DetailScreen, options: { headerBackVisible: false, headerLeft: () => el(BackButton) } }),
        el(Stack.Screen, { name: 'Thread', component: ThreadScreen, options: { headerBackVisible: false, headerLeft: () => el(BackButton) } }),
        el(Stack.Screen, { name: 'Library', component: LibraryScreen, options: { title: s.tabs.library, headerBackVisible: false, headerLeft: () => el(BackButton) } }),
        el(Stack.Screen, { name: 'Auth', component: AuthRoute, options: { title: s.auth.signIn } })
      )
    ),
    // M6d — toast feedback globale (non-blocking), montato una volta sola.
    el(ToastHost, null));
}

export default function App() {
  return el(ErrorBoundary, null,
    el(AuthProvider, null, el(AppShell, null)));
}

// Registrazione del root component richiesto da MainActivity (getMainComponentName() = "main").
// Senza questa chiamata il bundle release lanza l'invariant "main has not been registered" → crash istantaneo.
AppRegistry.registerComponent('main', () => App);

// --- Bootstrap WEB con error handling ---
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  try {
    const rootTag = document.getElementById('root');
    if (rootTag) {
      AppRegistry.runApplication('main', { rootTag });
    } else {
      console.error('[ERROR] div#root non trovato - React non puo montare');
    }
  } catch (e) {
    console.error('[ERROR] Bootstrap fallito:', e.message);
    console.error('[ERROR] Stack:', e.stack);
  }
}