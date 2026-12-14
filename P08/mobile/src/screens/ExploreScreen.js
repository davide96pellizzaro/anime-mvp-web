// P08 mobile — S3 Esplora: ricerca + filtri (generi multi, stagione, ordinamento). Wireframe P06 §4.3 (+ search F3 via q).
import * as React from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, Chip, AnimeCard } from '../ui.js';

const SORT_KEYS = ['popularity', 'score', 'title', 'year'];

export default function ExploreScreen({ navigation }) {
  const [searchText, setSearchText] = React.useState('');
  const [q, setQ] = React.useState('');
  const [genres, setGenres] = React.useState([]);
  const [season, setSeason] = React.useState(null);
  const [sort, setSort] = React.useState('popularity');
  const [items, setItems] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.catalogList({
      q: q || undefined,
      genres: genres.join(','),
      season: season || undefined,
      sort,
      limit: 50,
    })
      .then((res) => { if (!cancelled) { setItems(res.items || []); setError(null); } })
      .catch((e) => { if (!cancelled) setError(e && e.message ? e.message : String(e)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [q, genres, season, sort]);

  const toggleGenre = (g) => setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(TextInput, {
        style: styles.input, placeholder: s.explore.search, autoCapitalize: 'none',
        value: searchText, onChangeText: setSearchText,
        onSubmitEditing: () => {
          const query = searchText.trim();
          setQ(query);
          // T3 baseline: evento ricerca lato app (dedup client-side via timestamp)
          if (query) api.trackEvent('search_app', { q: query }, `search-${Date.now()}`).catch(() => {});
        },
        returnKeyType: 'search',
      }),
      el(Text, { style: styles.subtitle }, s.explore.genres),
      el(View, { style: styles.chipRow },
        s.genreOptions.map((g) => el(Chip, {
          key: g, label: g, active: genres.includes(g), onPress: () => toggleGenre(g),
        }))),
      el(Text, { style: styles.subtitle }, s.explore.season),
      el(View, { style: styles.chipRow },
        s.seasonOptions.map((opt) => el(Chip, {
          key: opt, label: opt, active: season === opt,
          onPress: () => setSeason(season === opt ? null : opt),
        }))),
      el(Text, { style: styles.subtitle }, s.explore.sort),
      el(View, { style: styles.chipRow },
        SORT_KEYS.map((k) => el(Chip, {
          key: k, label: s.explore.sortOptions[k], active: sort === k,
          onPress: () => setSort(k),
        }))),
      el(Text, { style: styles.sectionTitle }, `${s.explore.results} (${loading ? '…' : items.length})`),
      items.map((it) => el(AnimeCard, {
        key: it.anilistId, item: it, onPress: () => openDetail(it.anilistId),
      })),
      !loading && !items.length && !error ? el(Text, { style: styles.muted }, s.explore.noResults) : null,
      error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null));
}