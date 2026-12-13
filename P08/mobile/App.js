// P08 mobile — scaffold App: Onboarding (se non autenticato) → tab Home/Esplora/Libreria + stack Detail.
// Nota: token in memoria (AsyncStorage pending network install — divergenza §8 del .md).
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { hasSession } from './src/api.js';
import { s } from './src/strings.js';
import { el, tokens } from './src/ui.js';
import OnboardingScreen from './src/screens/OnboardingScreen.js';
import HomeScreen from './src/screens/HomeScreen.js';
import ExploreScreen from './src/screens/ExploreScreen.js';
import LibraryScreen from './src/screens/LibraryScreen.js';
import CommunityScreen from './src/screens/CommunityScreen.js';
import DetailScreen from './src/screens/DetailScreen.js';
import ThreadScreen from './src/screens/ThreadScreen.js';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const tabOptions = {
    headerShown: false,
    tabBarStyle: { backgroundColor: tokens.colors.bgSurface, borderTopColor: tokens.colors.borderSubtle },
    tabBarActiveTintColor: tokens.colors.accentPrimary,
    tabBarInactiveTintColor: tokens.colors.textMuted,
  };
  return el(Tab.Navigator, { screenOptions: tabOptions },
    el(Tab.Screen, { name: 'Home', component: HomeScreen, options: { title: s.tabs.home } }),
    el(Tab.Screen, { name: 'Esplora', component: ExploreScreen, options: { title: s.tabs.explore } }),
    el(Tab.Screen, { name: 'Libreria', component: LibraryScreen, options: { title: s.tabs.library } }),
    el(Tab.Screen, { name: 'Community', component: CommunityScreen, options: { title: s.tabs.community } }));
}

export default function App() {
  const [authed, setAuthed] = React.useState(hasSession());

  function OnboardingRoute(props) {
    return el(OnboardingScreen, { navigation: props.navigation, onAuthed: () => setAuthed(true) });
  }

  return el(NavigationContainer, null,
    el(Stack.Navigator, {
      screenOptions: {
        headerShown: true,
        headerStyle: { backgroundColor: tokens.colors.bgSurface },
        headerTintColor: tokens.colors.textPrimary,
      },
    },
      !authed
        ? el(Stack.Screen, { name: 'Onboarding', component: OnboardingRoute })
        : el(React.Fragment, null,
            el(Stack.Screen, { name: 'Tabs', component: MainTabs, options: { headerShown: false } }),
            el(Stack.Screen, { name: 'Detail', component: DetailScreen }),
            el(Stack.Screen, { name: 'Thread', component: ThreadScreen }))
    ));
}