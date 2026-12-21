// P08 mobile — S7 dettaglio discussione: commenti con spoiler mask + nuovo commento (P06 §4.7).
import * as React from 'react';
import { ScrollView, Text, TextInput, View, Pressable, Alert } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, Button } from '../ui.js';
import { LoginRequired } from '../LoginRequired.js';

function CommentItem({ comment }) {
  const [revealed, setRevealed] = React.useState(false);
  if (comment.spoilerFlag && !revealed) {
    return el(Pressable, { onPress: () => setRevealed(true), style: styles.card },
      el(Text, { style: styles.cardMeta }, `${comment.author || '—'} — ${s.community.spoiler}: ${s.community.showSpoiler}`));
  }
  return el(View, { style: styles.card },
    el(Text, { style: styles.cardMeta }, `${comment.author || '—'} · ${comment.createdAt}`),
    el(Text, { style: styles.cardTitle }, comment.body));
}

export default function ThreadScreen({ route, navigation }) {
  const auth = useAuth();
  const threadId = route.params && route.params.threadId;
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [draft, setDraft] = React.useState('');
  const [spoiler, setSpoiler] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const d = await api.threadDetail(threadId);
      setData(d);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    }
  }, [threadId]);

  React.useEffect(() => { load(); }, [load]);

  const post = async () => {
    if (!draft.trim()) return;
    try {
      await api.postComment(threadId, { body: draft.trim(), spoilerFlag: spoiler });
      setDraft('');
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  if (error) {
    return el(View, { style: styles.screen, justifyContent: 'center' },
      el(Text, { style: styles.muted }, `${s.common.error}: ${error}`),
      el(Button, { label: s.common.retry, onPress: load, primary: true }));
  }
  if (!data) {
    return el(View, { style: styles.screen, justifyContent: 'center' },
      el(Text, { style: styles.muted }, s.common.loading));
  }

  const thread = data.thread;
  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(Text, { style: styles.title }, thread.title),
      el(Text, { style: styles.cardMeta }, `${thread.animeTitle || thread.anilistId} · ${thread.author || '—'} · ${thread.createdAt}`),
      el(Text, { style: styles.cardTitle }, thread.body),
      el(Text, { style: styles.sectionTitle }, `${s.community.comments} (${data.comments.length})`),
      data.comments.map((c) => el(CommentItem, { key: c.id, comment: c })),
      // Step C2: compositore commento gated → se autenticato il compositore; da guest un
      // LoginRequired (thread e commenti restano leggibili, ma/non si può postare).
      auth.authed ? el(React.Fragment, null,
        el(TextInput, { style: styles.input, placeholder: s.community.replyPlaceholder, value: draft, onChangeText: setDraft, multiline: true }),
        el(View, { style: styles.row },
          el(Button, { label: spoiler ? s.community.spoilerOn : s.community.spoilerOff, onPress: () => setSpoiler(!spoiler) }),
          el(Button, { label: s.community.postComment, onPress: post, primary: true })))
        : el(LoginRequired, {
            visible: true,
            onSignIn: () => navigation.navigate('Auth'),
            onRegister: () => navigation.navigate('Auth'),
          })))
}