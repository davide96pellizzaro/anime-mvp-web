// P08 mobile — S3 Esplora: ricerca + filtri (generi multi, stagione, ordinamento). Wireframe P06 §4.3 (+ search F3 via q).
import * as React from 'react';
import { Text, TextInput, View } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, Chip, AnimeGrid, ScrollView, RefreshControl, SkeletonGrid, EmptyState, ErrorState, FadeIn } from '../ui.js';

const SORT_KEYS = ['popularity', 'score', 'title', 'year'];

export default function ExploreScreen({ navigation }) {
  const auth = useAuth();
  const [searchText, setSearchText] = React.useState('');
  const [q, setQ] = React.useState('');
  const [genres, setGenres] = React.useState([]);
  const [season, setSeason] = React.useState(null);
  const [sort, setSort] = React.useState('popularity');
  const [items, setItems] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api.catalogList({
      q: q || undefined,
      genres: genres.join(','),
      season: season || undefined,
      sort,
      limit: 50,
    })
      .then((res) => { setItems(res.items || []); setError(null); })
      .catch((e) => { setError(e && e.message ? e.message : String(e)); })
      .finally(() => { setLoading(false); setRefreshing(false); });
  }, [q, genres, season, sort]);

  React.useEffect(() => { load(); }, [load]);
  const onRefresh = () => { setRefreshing(true); load(); };

  const toggleGenre = (g) => setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });

  return el(View, { style: styles.screen },
    el(ScrollView, {
      contentContainerStyle: styles.pad,
      refreshControl: el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }),
    },
      el(TextInput, {
        style: styles.input, placeholder: s.explore.search, autoCapitalize: 'none',
        value: searchText, onChangeText: setSearchText,
        onSubmitEditing: () => {
          const query = searchText.trim();
          setQ(query);
          if (query && auth.authed) api.trackEvent('search_app', { q: query }, `search-${Date.now()}`).catch(() => {});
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
      loading ? el(SkeletonGrid, { count: 6 }) : null,
      !loading && items.length ? el(FadeIn, {}, el(AnimeGrid, { items, onPress: openDetail })) : null,
      !loading && !items.length && !error ? el(EmptyState, { icon: 'search-outline', title: s.empty.exploreNoResults, body: s.explore.noResults }) : null,
      error ? el(ErrorState, { message: error, onRetry: load }) : null));
}