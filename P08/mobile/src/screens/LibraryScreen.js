// P08 mobile — S6 Libreria: Da vedere / In corso / Visti + tracking episodi + rimuovi. Wireframe P06 §4.6.
import * as React from 'react';
import { ScrollView, Text, View, Alert } from 'react-native';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, Button, StatusBadge, AnimeCard } from '../ui.js';

export default function LibraryScreen({ navigation }) {
  const [items, setItems] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    try {
      const res = await api.libraryList();
      setItems(res.items || []);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });

  const plusEpisode = async (anilistId) => {
    try {
      await api.libraryUpdate(anilistId, { incrementEpisode: true, clientEventId: `${anilistId}-ep-${Date.now()}` });
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const remove = async (anilistId) => {
    try {
      await api.libraryDelete(anilistId);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const renderItem = (item) => el(View, { key: item.anilistId },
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
    el(ScrollView, { contentContainerStyle: styles.pad },
      loading ? el(Text, { style: styles.muted }, s.common.loading) : null,
      error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null,
      !loading && !error && !items.length ? el(Text, { style: styles.muted }, s.library.empty) : null,
      groups.map(renderGroup)));
}