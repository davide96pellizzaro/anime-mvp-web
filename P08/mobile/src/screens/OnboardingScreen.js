// P08 mobile — S1 Onboarding (auth + preferenze generi ≤5). Wireframe P06 §4.1; comportamento dal prototipo §6.
import * as React from 'react';
import { ScrollView, Text, TextInput, View, Alert } from 'react-native';
import { api, setTokens } from '../api.js';
import { s } from '../strings.js';
import { el, styles, tokens, Chip, Button } from '../ui.js';

export default function OnboardingScreen({ onAuthed }) {
  const [mode, setMode] = React.useState('login');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [step, setStep] = React.useState('auth');
  const [chips, setChips] = React.useState([]);
  const [busy, setBusy] = React.useState(false);

  const toggleChip = (g) => setChips((prev) => {
    if (prev.includes(g)) return prev.filter((x) => x !== g);
    if (prev.length >= 5) return prev; // P06/P07: max 5 chip
    return [...prev, g];
  });

  const submitAuth = async () => {
    setBusy(true);
    try {
      const body = mode === 'register'
        ? { email: email.trim(), password, displayName: displayName.trim() || undefined }
        : { email: email.trim(), password };
      const out = mode === 'register' ? await api.register(body) : await api.login(body);
      setTokens(out.accessToken, out.refreshToken);
      setStep('prefs');
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const savePrefs = async () => {
    setBusy(true);
    try {
      await api.putPreferences({ genreChips: chips, favoriteAnimeIds: [] });
      if (onAuthed) onAuthed();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  if (step === 'auth') {
    return el(View, { style: styles.screen },
      el(ScrollView, { contentContainerStyle: styles.pad },
        el(Text, { style: styles.title }, s.onboarding.welcome),
        el(Text, { style: styles.subtitle }, s.appTitle),
        el(TextInput, {
          style: styles.input, placeholder: s.auth.email, autoCapitalize: 'none',
          keyboardType: 'email', value: email, onChangeText: setEmail,
        }),
        el(TextInput, {
          style: styles.input, placeholder: s.auth.password, secureTextEntry: true,
          value: password, onChangeText: setPassword,
        }),
        mode === 'register' ? el(TextInput, {
          style: styles.input, placeholder: s.auth.displayName,
          value: displayName, onChangeText: setDisplayName,
        }) : null,
        el(Button, {
          label: busy ? s.common.loading : (mode === 'login' ? s.auth.signIn : s.auth.register),
          onPress: submitAuth, primary: true,
        }),
        el(Button, {
          label: mode === 'login' ? s.auth.toRegister : s.auth.toLogin,
          onPress: () => setMode(mode === 'login' ? 'register' : 'login'),
        })));
  }

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(Text, { style: styles.sectionTitle }, s.onboarding.pickGenres),
      el(View, { style: styles.chipRow },
        s.genreOptions.map((g) => el(Chip, {
          key: g, label: g, active: chips.includes(g), onPress: () => toggleChip(g),
        }))),
      el(Button, { label: s.onboarding.continue, onPress: savePrefs, primary: true })));
}