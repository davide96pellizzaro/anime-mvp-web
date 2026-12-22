// P08 mobile — Home stile Netflix (Cinema Dark): hero banner + righe carousel.
// Step B1: il feed personalizzato è caricato SOLO se autenticato; da guest si mostra
// solo il contenuto pubblico (stagionali + popolari) senza errori 401.
import * as React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, HeroBanner, ContentRow, SkeletonGrid, EmptyState, ErrorState, FadeIn, RefreshControl } from '../ui.js';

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
        api.catalogList({ limit: 12, sort: 'popularity' }),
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
  // Hero: primo elemento stagionale (o il più popolare se stagionale vuoto).
  const hero = seasonalItems.length ? seasonalItems[0] : popular[0];
  const trendRow = popular.slice(0, 12);
  const seasonRow = seasonalItems.slice(1, 12);

  return el(View, { style: styles.screen },
    el(ScrollView, {
      showsVerticalScrollIndicator: false,
      contentContainerStyle: { paddingBottom: tokens.spacing.lg },
      refreshControl: el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }),
    },
      // HERO BANNER — anime stagionale/popolare in evidenza.
      loading ? el(View, { style: styles.heroWrap }) : null,
      !loading && hero ? el(FadeIn, {},
        el(HeroBanner, { item: hero, onPress: openDetail, onInfo: openDetail })) : null,

      // PER TE (solo autenticati) — carousel.
      auth.authed && feed.length
        ? el(FadeIn, {}, el(ContentRow, { title: s.home.forYou, items: feed, onPress: openDetail }))
        : null,

      // TENDENZA ORA — carousel di popolari.
      el(FadeIn, {},
        el(ContentRow, {
          title: s.home.popular,
          items: trendRow,
          onPress: openDetail,
          subtitle: 'Top per popolarità',
        })),

      // STAGIONE CORRENTE — carousel.
      loading ? el(SkeletonGrid, { count: 6 }) : null,
      !loading && seasonRow.length
        ? el(FadeIn, {},
            el(ContentRow, {
              title: `${s.home.seasonal}${seasonal ? ` · ${seasonal.season} ${seasonal.year}` : ''}`,
              items: seasonRow,
              onPress: openDetail,
            }))
        : !loading ? el(EmptyState, { icon: 'tv-outline', title: s.empty.seasonalEmpty, body: s.home.emptySeasonal }) : null,

      error ? el(ErrorState, { message: error, onRetry: load }) : null));
}