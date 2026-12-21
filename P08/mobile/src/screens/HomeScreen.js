// P08 mobile — S2 Home: stagione corrente + più popolari (F8, F2; wireframe P06 §4.2).
// Step B1: il feed personalizzato è caricato SOLO se autenticato; da guest si mostra
// solo il contenuto pubblico (stagionali + popolari) senza errori 401.
import * as React from 'react';
import { Text, View } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, AnimeCard, AnimeGrid, Chip, ScrollView, RefreshControl, SkeletonGrid, EmptyState, ErrorState, FadeIn } from '../ui.js';

export default function HomeScreen({ navigation }) {
  const auth = useAuth();
  const [seasonal, setSeasonal] = React.useState(null);
  const [popular, setPopular] = React.useState([]);
  const [feed, setFeed] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      // Contenuto pubblico: sempre disponibile, guest incluso (B1a).
      const [se, po] = await Promise.all([
        api.seasonal(),
        api.catalogList({ limit: 10, sort: 'popularity' }),
      ]);
      setSeasonal(se); setPopular(po.items || []);
      // Feed personale: solo se autenticato. Da guest si salta del tutto (niente 401).
      if (auth.authed) {
        try {
          const fe = await api.feed(10);
          setFeed((fe && fe.items) || []);
        } catch { /* feed best-effort: silenzioso */ }
      }
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [auth.authed]);

  React.useEffect(() => { load(); }, [load]);
  const onRefresh = () => { setRefreshing(true); load(); };

  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });
  const seasonalItems = (seasonal && seasonal.items) || [];

  return el(View, { style: styles.screen },
    el(ScrollView, {
      contentContainerStyle: styles.pad,
      refreshControl: el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }),
    },
      auth.authed ? el(Text, { style: styles.sectionTitle }, s.home.forYou) : null,
      auth.authed ? feed.map((it) => el(FadeIn, { key: it.anilistId },
        el(AnimeCard, {
          item: it, onPress: () => openDetail(it.anilistId),
          rightSlot: el(Chip, { label: s.home.reasonLabels[it.reasonCode] || it.reasonCode, active: true }),
        }))) : null,
      el(Text, { style: styles.sectionTitle }, `${s.home.seasonal}${seasonal ? ` · ${seasonal.season} ${seasonal.year}` : ''}`),
      loading ? el(SkeletonGrid, { count: 6 }) : null,
      !loading && seasonalItems.length
        ? el(FadeIn, {}, el(AnimeGrid, { items: seasonalItems, onPress: openDetail }))
        : !loading ? el(EmptyState, { icon: 'tv-outline', title: s.empty.seasonalEmpty, body: s.home.emptySeasonal }) : null,
      el(Text, { style: styles.sectionTitle }, s.home.popular),
      !loading ? el(FadeIn, {}, el(AnimeGrid, { items: popular, onPress: openDetail })) : null,
      error ? el(ErrorState, { message: error, onRetry: load }) : null));
}