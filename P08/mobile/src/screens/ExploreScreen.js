// P08 mobile — S3 Cerca v2: ricerca istantanea (debounce 300ms) + filtri generi/stagione/anno
// + ordinamento, poster-grid con badge voto. Wireframe P08 redesign STEP 4.
import * as React from 'react';
import { Text, TextInput, View } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, Chip, AnimeGrid, ScrollView, RefreshControl, SkeletonGrid, EmptyState, ErrorState, FadeIn, Button } from '../ui.js';

const SORT_KEYS = ['popularity', 'score', 'title', 'year'];
const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

export default function ExploreScreen({ navigation }) {
  const auth = useAuth();
  const [searchText, setSearchText] = React.useState('');
  const [q, setQ] = React.useState('');
  const [genres, setGenres] = React.useState([]);
  const [season, setSeason] = React.useState(null);
  const [year, setYear] = React.useState(null);
  const [sort, setSort] = React.useState('popularity');
  const [items, setItems] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  // Ricerca istantanea: debounce 300ms dopo l'ultima digitazione.
  React.useEffect(() => {
    const t = setTimeout(() => setQ(searchText.trim()), 300);
    return () => clearTimeout(t);
  }, [searchText]);

  const load = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api.catalogList({
      q: q || undefined,
      genres: genres.join(','),
      season: season || undefined,
      year: year || undefined,
      sort,
      limit: 50,
    })
      .then((res) => { setItems(res.items || []); setError(null); })
      .catch((e) => { setError(e && e.message ? e.message : String(e)); })
      .finally(() => { setLoading(false); setRefreshing(false); });
  }, [q, genres, season, year, sort]);

  React.useEffect(() => { load(); }, [load]);
  const onRefresh = () => { setRefreshing(true); load(); };

  const toggleGenre = (g) => setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  const clearAll = () => { setSearchText(''); setQ(''); setGenres([]); setSeason(null); setYear(null); setSort('popularity'); };
  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });
  const hasFilters = !!(q || genres.length || season || year);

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
      el(Text, { style: styles.subtitle }, s.explore.year),
      el(View, { style: styles.chipRow },
        YEARS.map((y) => el(Chip, {
          key: y, label: String(y), active: year === y,
          onPress: () => setYear(year === y ? null : y),
        }))),
      el(Text, { style: styles.subtitle }, s.explore.sort),
      el(View, { style: styles.chipRow },
        SORT_KEYS.map((k) => el(Chip, {
          key: k, label: s.explore.sortOptions[k], active: sort === k,
          onPress: () => setSort(k),
        }))),
      hasFilters ? el(Button, { label: s.explore.clearFilters, onPress: clearAll }) : null,
      el(Text, { style: styles.sectionTitle }, `${s.explore.results} (${loading ? '…' : items.length})`),
      loading ? el(SkeletonGrid, { count: 6 }) : null,
      !loading && items.length ? el(FadeIn, {}, el(AnimeGrid, { items, onPress: openDetail })) : null,
      !loading && !items.length && !error ? el(EmptyState, { icon: '🔍', title: s.explore.noResults, body: s.explore.clearFilters }) : null,
      error ? el(ErrorState, { message: error, onRetry: load }) : null));
}