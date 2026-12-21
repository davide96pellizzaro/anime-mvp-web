// P08 mobile — Tier C (C1): componente "LoginRequired" riusabile per le azioni gated.
// Mostra un invito ad accedere/registrarsi quando un guest prova un'azione che richiede un account.
// Disaccoppiato dalla navigazione: riceve callback (onSignIn/onRegister/onDismiss), così ogni
// screen può collegarlo ad navigation.navigate('Auth') senza dipendere da questo modulo.
import * as React from 'react';
import { Text, View, Pressable } from 'react-native';
import { el, styles, Button } from './ui.js';
import { s } from './strings.js';

export function LoginRequired({ visible, title, body, onSignIn, onRegister, onDismiss }) {
  if (!visible) return null;
  const heading = title || s.loginRequired.title;
  const message = body || s.loginRequired.body;
  return el(View, { style: styles.calloutCard },
    el(Text, { style: styles.cardTitle }, heading),
    el(Text, { style: styles.cardMeta }, message),
    el(View, { style: styles.row },
      el(Button, { label: s.loginRequired.signIn, onPress: onSignIn, primary: true }),
      el(Button, { label: s.loginRequired.register, onPress: onRegister })),
    el(Pressable, { onPress: onDismiss, style: { marginTop: 4, marginHorizontal: 4 } },
      el(Text, { style: styles.muted }, s.loginRequired.maybeLater)));
}