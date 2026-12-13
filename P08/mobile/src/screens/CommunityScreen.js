// P08 mobile — S7 Community base: lista discussioni + creazione (P06 §4.7; ID anime testuale in dev).
import * as React from 'react';
import { ScrollView, Text, TextInput, View, Alert } from 'react-native';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, Button } from '../ui.js';

export default function CommunityScreen({ navigation }) {
  const [threads, setThreads] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [animeId, setAnimeId] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');

  const load = React.useCallback(async () => {
    try {
      const res = await api.communityThreads({ limit: 50 });
      setThreads(res.items || []);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const create = async () => {
    if (!animeId.trim() || !title.trim() || !body.trim()) {
      Alert.alert(s.common.error, `${s.community.animeId} + ${s.community.threadTitle} + ${s.community.body}`);
      return;
    }
    try {
      await api.createThread({ anilistId: animeId.trim(), title: title.trim(), body: body.trim() });
      setAnimeId(''); setTitle(''); setBody('');
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(Text, { style: styles.sectionTitle }, s.community.newThread),
      el(TextInput, { style: styles.input, placeholder: s.community.animeId, value: animeId, onChangeText: setAnimeId, autoCapitalize: 'none' }),
      el(TextInput, { style: styles.input, placeholder: s.community.threadTitle, value: title, onChangeText: setTitle }),
      el(TextInput, { style: styles.input, placeholder: s.community.body, value: body, onChangeText: setBody, multiline: true }),
      el(Button, { label: s.community.create, onPress: create, primary: true }),
      el(Text, { style: styles.sectionTitle }, `${s.community.title} (${loading ? '…' : threads.length})`),
      loading ? el(Text, { style: styles.muted }, s.common.loading) : null,
      error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null,
      !loading && !error && !threads.length ? el(Text, { style: styles.muted }, s.community.empty) : null,
      threads.map((t) => el(View, { key: t.id, style: styles.card },
        el(Text, { style: styles.cardTitle }, t.title),
        el(Text, { style: styles.cardMeta }, `${t.animeTitle || t.anilistId} · ${t.author || '—'} · ${t.commentCount} ${s.community.comments.toLowerCase()}`),
        el(Button, { label: s.community.open, onPress: () => navigation.navigate('Thread', { threadId: t.id }) })))));
}