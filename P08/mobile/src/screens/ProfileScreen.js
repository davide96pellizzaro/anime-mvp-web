// P08 mobile — Step A2c: tab Profilo. Per l'ospite mostra login/registrazione (apre lo screen Auth);
// per l'utente autenticato mostra il profilo con logout. Rimpiace il vecchio "gate" Onboarding.
import * as React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, Button } from '../ui.js';

export default function ProfileScreen({ navigation }) {
  const auth = useAuth();

  if (!auth.authed) {
    return el(View, { style: styles.screen },
      el(ScrollView, { contentContainerStyle: styles.pad },
        el(Text, { style: styles.title }, s.profile.guestTitle),
        el(Text, { style: styles.muted }, s.profile.guestBody),
        el(Button, { label: s.auth.signIn, primary: true, onPress: () => navigation.navigate('Auth') }),
        el(Button, { label: s.auth.register, onPress: () => navigation.navigate('Auth') })));
  }

  const user = auth.user || {};
  const label = user.displayName || user.email || '';
  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(Text, { style: styles.title }, s.profile.title),
      el(Text, { style: styles.subtitle }, `${s.profile.signedInAs}: ${label}`),
      el(Button, { label: s.profile.logout, onPress: () => auth.signOut() })));
}