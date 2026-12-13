// P08 mobile — S5 Dettaglio (hub: F4/F5/F6/F7). Wireframe P06 §4.5: info, azioni libreria, tracking episodi, consigliati.
import * as React from 'react';
import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, Button, Chip, StatusBadge, AnimeCard } from '../ui.js';

function CoverBox({ item }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  // cover_image_url hotlink (P03): in dev seed è null → placeholder con iniziale (niente image hostate).
  return el(View, { style: styles.coverPlaceholder }, el(Text, { style: styles.coverText }, initial));
}

export default function DetailScreen({ route, navigation }) {
  const id = route.params && route.params.anilistId;
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  const load = React.useCallback(async () => {
    try {
      const d = await api.catalogDetail(id);
      setData(d);
      setError(null);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  const addTo = async (status) => {
    try {
      await api.libraryAdd(id, status, `${id}-add-${Date.now()}`);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const rate = async (score) => {
    try {
      await api.rate(id, score);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const plusEpisode = async () => {
    try {
      await api.libraryUpdate(id, { incrementEpisode: true, clientEventId: `${id}-ep-${Date.now()}` });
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

  const anime = data.anime;
  const state = data.state;
  const recs = data.recommendations || [];

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(View, { style: styles.row },
        el(CoverBox, { item: anime }),
        el(View, { style: styles.spacer },
          el(Text, { style: styles.title }, anime.title),
          anime.titleRomaji ? el(Text, { style: styles.subtitle }, anime.titleRomaji) : null,
          el(Text, { style: styles.cardMeta }, `${anime.year || '—'} · ${anime.format || '—'} · ${anime.status || '—'} · score ${anime.averageScore !== null && anime.averageScore !== undefined ? anime.averageScore : '—'}`),
          state ? el(View, { style: styles.row }, el(StatusBadge, { status: state.watchlistStatus })) : null)),
      el(Text, { style: styles.cardMeta }, anime.description || ''),
      el(View, { style: styles.chipRow },
        (anime.genres || []).map((g) => el(Chip, { key: g, label: g, active: false, onPress: undefined }))),
      el(Text, { style: styles.sectionTitle }, s.detail.addToLibrary),
      el(View, { style: styles.row },
        el(Button, { label: s.detail.planned, onPress: () => addTo('planned') }),
        el(Button, { label: s.detail.watching, onPress: () => addTo('watching') }),
        el(Button, { label: s.detail.done, onPress: () => addTo('done') })),
      el(Text, { style: styles.sectionTitle }, `${s.detail.yourRating} — ${data.userRating ? `${data.userRating.score}/10` : '—'}`),
      el(View, { style: styles.chipRow },
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => el(Chip, {
          key: n, label: String(n),
          active: data.userRating ? data.userRating.score === n : false,
          onPress: () => rate(n),
        }))),
      state ? el(View, null,
        el(Text, { style: styles.muted }, `${s.detail.inLibrary} — ${s.detail.episodesWatched}: ${state.episodesWatched}`),
        state.watchlistStatus === 'watching'
          ? el(Button, { label: s.detail.addEpisode, onPress: plusEpisode, primary: true })
          : null) : null,
      recs.length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.recommendations),
        recs.map((rec) => el(Pressable, {
          key: rec.anilistId,
          onPress: () => navigation.navigate('Detail', { anilistId: rec.anilistId }),
          style: styles.card,
        }, el(Text, { style: styles.cardTitle }, rec.title)))) : null));
}