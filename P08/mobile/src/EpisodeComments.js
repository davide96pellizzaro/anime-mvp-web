// P08 mobile — M1: commenti per episodio (puntata per puntata).
// Guest: read-only con prompt LoginRequired. Auth: può commentare l'episodio.
// Spoiler: nascosti di default, toggle "mostra spoiler" per reveal.
import * as React from 'react';
import { Text, TextInput, View, Alert, Pressable } from 'react-native';
import { api } from './api.js';
import { useAuth } from './auth.js';
import { s } from './strings.js';
import { el, styles, Button } from './ui.js';
import { LoginRequired } from './LoginRequired.js';

export function EpisodeComments({ anilistId, episode, navigation }) {
  const auth = useAuth();
  const [comments, setComments] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [showSpoilers, setShowSpoilers] = React.useState(false);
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

  const visible = comments.filter((c) => showSpoilers || !c.spoilerFlag);
  const hasSpoiler = comments.some((c) => c.spoilerFlag);

  return el(View, { style: styles.card },
    el(Text, { style: styles.sectionTitle }, `${s.episodeComments.title} · ${s.episodeComments.episodeLabel} ${episode}`),
    loading ? el(Text, { style: styles.muted }, s.common.loading) : null,
    error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null,
    !loading && !error && !visible.length ? el(Text, { style: styles.muted }, s.episodeComments.empty) : null,
    visible.map((c) => el(View, { key: c.id, style: styles.row },
      el(Text, { style: styles.cardMeta }, c.author || '—'),
      el(Text, { style: styles.body }, c.body))),
    hasSpoiler && !showSpoilers
      ? el(Pressable, { onPress: () => setShowSpoilers(true) },
          el(Text, { style: styles.link }, s.episodeComments.showSpoilers))
      : null,
    hasSpoiler && showSpoilers
      ? el(Pressable, { onPress: () => setShowSpoilers(false) },
          el(Text, { style: styles.link }, s.episodeComments.hideSpoilers))
      : null,
    auth.authed
      ? el(React.Fragment, null,
          el(TextInput, { style: styles.input, placeholder: s.episodeComments.placeholder, value: text, onChangeText: setText, multiline: true }),
          el(Pressable, { onPress: () => setSpoilerFlag(!spoilerFlag) },
            el(Text, { style: spoilerFlag ? styles.accentText : styles.muted },
              spoilerFlag ? s.episodeComments.spoilerTag : s.episodeComments.spoiler)),
          el(Button, { label: s.episodeComments.post, onPress: post, primary: true }))
      : el(LoginRequired, {
          visible: true,
          title: s.loginRequired.title,
          body: s.loginRequired.body,
          onSignIn: () => navigation && navigation.navigate('Auth'),
          onRegister: () => navigation && navigation.navigate('Auth'),
        }));
}