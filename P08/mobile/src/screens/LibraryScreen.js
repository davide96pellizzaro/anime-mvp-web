// P08 mobile — S6 Libreria: Da vedere / In corso / Visti + tracking episodi + rimuovi. Wireframe P06 §4.6.
import * as React from 'react';
import { Text, View, Alert } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, Button, StatusBadge, AnimeCard, ScrollView, RefreshControl, SkeletonGrid, EmptyState, ErrorState, FadeIn, showToast } from '../ui.js';

export default function LibraryScreen({ navigation }) {
  const auth = useAuth();
  const [items, setItems] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const res = await api.libraryList();
      setItems(res.items || []);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Step B5: da guest non si chiama libraryList (che 401); si mostra il prompt "accedi".
  React.useEffect(() => { if (auth.authed) load(); }, [load, auth.authed]);
  const onRefresh = () => { setRefreshing(true); load(); };

  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });

  const plusEpisode = async (anilistId) => {
    try {
      await api.libraryUpdate(anilistId, { incrementEpisode: true, clientEventId: `${anilistId}-ep-${Date.now()}` });
      showToast(s.feedback.episodeAdded);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const remove = async (anilistId) => {
    try {
      await api.libraryDelete(anilistId);
      showToast(s.feedback.removedFromLibrary);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const renderItem = (item) => el(FadeIn, { key: item.anilistId },
    el(AnimeCard, {
      item,
      onPress: () => openDetail(item.anilistId),
      rightSlot: el(StatusBadge, { status: item.status }),
    }),
    item.status === 'watching'
      ? el(Text, { style: styles.muted }, `${s.library.episodesWatched}: ${item.episodesWatched}`)
      : null,
    el(View, { style: styles.row },
      el(Button, { label: s.detail.addEpisode, onPress: () => plusEpisode(item.anilistId) }),
      el(Button, { label: s.library.remove, onPress: () => remove(item.anilistId)})));

  const renderGroup = ([status, group]) => el(View, { key: status },
    el(Text, { style: styles.sectionTitle }, `${s.library[status]} (${group.length})`),
    group.map(renderItem));

  const groups = [
    ['planned', items.filter((i) => i.status === 'planned')],
    ['watching', items.filter((i) => i.status === 'watching')],
    ['done', items.filter((i) => i.status === 'done')],
  ];

  return el(View, { style: styles.screen },
    el(ScrollView, {
      contentContainerStyle: styles.pad,
      refreshControl: auth.authed ? el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }) : undefined,
    },
      !auth.authed
        ? el(EmptyState, { icon: 'person-outline', title: s.profile.guestTitle, body: s.library.guest, actionLabel: s.auth.signIn, onAction: () => navigation.navigate('Auth') })
        : el(React.Fragment, null,
            loading ? el(SkeletonGrid, { count: 4 }) : null,
            error ? el(ErrorState, { message: error, onRetry: load }) : null,
            !loading && !error && !items.length ? el(EmptyState, { icon: 'book-outline', title: s.library.empty, body: s.empty.generic }) : null,
            groups.map(renderGroup))));
}