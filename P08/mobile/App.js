// P08 mobile — scaffold Expo/React Native (JS, React.createElement style: verificabile offline con node --check).
// P08.1: solo placeholder Home. Le schermate reali (S1–S9 wireframe P06 §4) arrivano in P08.3.
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';

const el = React.createElement;
const Stack = createNativeStackNavigator();

function ScreenPlaceholder({ route }) {
  const name = (route && route.params && route.params.name) || 'Screen';
  return el(
    View,
    { style: styles.screen },
    el(Text, { key: 'title', style: styles.title }, `Schermo: ${name}`),
    el(Text, { key: 'note' }, 'Scaffold P08.1 — schermate reali in P08.3')
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '600' },
});

export default function App() {
  return el(
    NavigationContainer,
    null,
    el(
      Stack.Navigator,
      null,
      el(Stack.Screen, {
        name: 'Home',
        component: ScreenPlaceholder,
        initialParams: { name: 'Home' },
      })
    )
  );
}