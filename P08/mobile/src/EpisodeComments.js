// P08 mobile — M1 v2: commenti per episodio con Spoiler Shield.
// Guest: read-only con prompt LoginRequired. Auth: può commentare l'episodio.
// Spoiler: ogni commento spoiler è gatinguito (blur → "Spoiler Ep. N · Tocca per rivelare"),
// reveal one-at-a-time e memorizzato su AsyncStorage (no ri-reveal al reload).
import * as React from 'react';
import { Text, TextInput, View, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api.js';
import { useAuth } from './auth.js';
import { s } from './strings.js';
import { el, styles, tokens, Button, SpoilerBlock } from './ui.js';
import { LoginRequired } from './LoginRequired.js';

const REVEALED_KEY = 'spoiler.revealed.v1';

const local = StyleSheet.create({
  comment: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
  },
  author: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, fontWeight: '600', marginBottom: 4 },
  body: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, lineHeight: 19 },
  hint: { color: tokens.colors.textMuted, fontSize: tokens.type.caption, marginHorizontal: tokens.spacing.md, marginTop: 4, marginBottom: 4 },
});

function readRevealed() {
  return AsyncStorage.getItem(REVEALED_KEY)
    .then((raw) => (raw ? JSON.parse(raw) : []))
    .catch(() => []);
}

export function EpisodeComments({ anilistId, episode, episodesWatched = 0, navigation }) {
  const auth = useAuth();
  const [comments, setComments] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [revealedIds, setRevealedIds] = React.useState([]);
  const [text, setText] = React.useState('');
  const [spoilerFlag, setSpoilerFlag] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const res = await api.episodeComments(anilistId, episode);
      setComments(res.items || []);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [anilistId, episode]);

  React.useEffect(() => { load(); }, [load]);
  React.useEffect(() => { readRevealed().then(setRevealedIds); }, []);

  // Reveal one-at-a-time, memorizzato (il commento resta rivelato anche ai reload).
  const reveal = React.useCallback((id) => {
    setRevealedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      AsyncStorage.setItem(REVEALED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const post = async () => {
    if (!text.trim()) return;
    try {
      await api.postEpisodeComment(anilistId, episode, text.trim(), spoilerFlag);
      setText(''); setSpoilerFlag(false);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const beyondProgress = episode > (episodesWatched || 0);

  return el(View, { style: styles.card },
    el(Text, { style: styles.sectionTitle }, `${s.episodeComments.title} · ${s.episodeComments.episodeLabel} ${episode}`),
    beyondProgress ? el(Text, { style: local.hint }, s.episodeComments.notWatchedYet) : null,
    loading ? el(Text, { style: styles.muted }, s.common.loading) : null,
    error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null,
    !loading && !error && !comments.length ? el(Text, { style: styles.muted }, s.episodeComments.empty) : null,
    comments.map((c) => {
      if (c.spoilerFlag && !revealedIds.includes(c.id)) {
        return el(SpoilerBlock, {
          key: c.id,
          label: `${s.episodeComments.spoilerFor} ${episode} · ${s.episodeComments.tapToReveal}`,
          onReveal: () => reveal(c.id),
        });
      }
      return el(View, { key: c.id, style: local.comment },
        el(Text, { style: local.author }, c.author || '—'),
        el(Text, { style: local.body }, c.body),
        c.createdAt ? el(Text, { style: styles.reviewDate }, c.createdAt) : null);
    }),
    auth.authed
      ? el(React.Fragment, null,
          el(TextInput, { style: styles.input, placeholder: s.episodeComments.placeholder, value: text, onChangeText: setText, multiline: true }),
          el(Button, {
            label: spoilerFlag ? s.community.spoilerOn : s.community.spoilerOff,
            onPress: () => setSpoilerFlag(!spoilerFlag),
          }),
          el(Button, { label: s.episodeComments.post, onPress: post, primary: true }))
      : el(LoginRequired, {
          visible: true,
          title: s.loginRequired.title,
          body: s.loginRequired.body,
          onSignIn: () => navigation && navigation.navigate('Auth'),
          onRegister: () => navigation && navigation.navigate('Auth'),
        }));
}