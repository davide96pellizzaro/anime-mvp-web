// P08 mobile — S7 Community base: lista discussioni + creazione (P06 §4.7; ID anime testuale in dev).
import * as React from 'react';
import { Text, TextInput, View, Alert } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, Button, ScrollView, RefreshControl, SkeletonGrid, EmptyState, ErrorState, FadeIn, showToast } from '../ui.js';
import { LoginRequired } from '../LoginRequired.js';
import { AnimePicker } from '../AnimePicker.js';

export default function CommunityScreen({ navigation }) {
  const auth = useAuth();
  const [threads, setThreads] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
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
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => { load(); }, [load]);
  const onRefresh = () => { setRefreshing(true); load(); };

  const create = async () => {
    if (!animeId.trim() || !title.trim() || !body.trim()) {
      Alert.alert(s.common.error, `${s.community.pickAnime} + ${s.community.threadTitle} + ${s.community.body}`);
      return;
    }
    try {
      await api.createThread({ anilistId: animeId.trim(), title: title.trim(), body: body.trim() });
      setAnimeId(''); setTitle(''); setBody('');
      showToast(s.feedback.threadCreated);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  return el(View, { style: styles.screen },
    el(ScrollView, {
      contentContainerStyle: styles.pad,
      refreshControl: el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }),
    },
      // Step C2: form "Nuova discussione" gated → se autenticato il form; da guest un
      // LoginRequired (la lista thread resta pubblico/lettibile).
      auth.authed ? el(React.Fragment, null,
        el(Text, { style: styles.sectionTitle }, s.community.newThread),
        el(AnimePicker, { value: animeId, onChange: setAnimeId }),
        el(TextInput, { style: styles.input, placeholder: s.community.threadTitle, value: title, onChangeText: setTitle }),
        el(TextInput, { style: styles.input, placeholder: s.community.body, value: body, onChangeText: setBody, multiline: true }),
        el(Button, { label: s.community.create, onPress: create, primary: true }))
        : el(LoginRequired, {
            visible: true,
            onSignIn: () => navigation.navigate('Auth'),
            onRegister: () => navigation.navigate('Auth'),
          }),
      el(Text, { style: styles.sectionTitle }, `${s.community.title} (${loading ? '…' : threads.length})`),
      loading ? el(SkeletonGrid, { count: 4 }) : null,
      error ? el(ErrorState, { message: error, onRetry: load }) : null,
      !loading && !error && !threads.length ? el(EmptyState, { icon: 'chatbubbles-outline', title: s.community.empty, body: s.empty.generic }) : null,
      threads.map((t) => el(FadeIn, { key: t.id },
        el(View, { style: styles.card },
          el(Text, { style: styles.cardTitle }, t.title),
          el(Text, { style: styles.cardMeta }, `${t.animeTitle || t.anilistId} · ${t.author || '—'} · ${t.commentCount} ${s.community.comments.toLowerCase()}`),
          el(Button, { label: s.community.open, onPress: () => navigation.navigate('Thread', { threadId: t.id }) }))))));
}