// P08 mobile — Home v2 "Community": hero stagionale con info social (voto/recensioni,
// nessun CTA streaming), righe "Discussioni calde", "Più votati", "Recensioni recenti",
// griglia stagionali e feed personale (solo autenticati). Micro-animations slide/fade.
import * as React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, HeroBanner, SectionHeader, AnimeGrid, SkeletonGrid, EmptyState, ErrorState, FadeIn, SlideUp, RefreshControl, ThreadCard, RankCard, ReviewCard, ContentRow } from '../ui.js';

// Riga orizzontale generica con header di sezione.
function HRow({ title, subtitle, children }) {
  return el(View, { style: styles.rowSection },
    el(SectionHeader, { title, subtitle }),
    el(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: styles.rowScroll }, children));
}

export default function HomeScreen({ navigation }) {
  const auth = useAuth();
  const [seasonal, setSeasonal] = React.useState(null);
  const [popular, setPopular] = React.useState([]);
  const [rankings, setRankings] = React.useState([]);
  const [threads, setThreads] = React.useState([]);
  const [reviews, setReviews] = React.useState([]);
  const [feed, setFeed] = React.useState([]);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      // Contenuto pubblico: sempre disponibile, guest incluso.
      const [se, po, rk, th, rv] = await Promise.all([
        api.seasonal(),
        api.catalogList({ limit: 12, sort: 'popularity' }),
        api.rankings().catch(() => null),
        api.communityThreads({ limit: 10 }).catch(() => null),
        api.communityReviews({ limit: 10 }).catch(() => null),
      ]);
      setSeasonal(se); setPopular(po.items || []);
      setRankings((rk && rk.items) || []);
      setThreads((th && th.items) || []);
      setReviews((rv && rv.items) || []);
      // Feed personale: solo se autenticato (niente 401 da guest).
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
  const openThread = (threadId) => navigation.navigate('Thread', { threadId });

  const seasonalItems = (seasonal && seasonal.items) || [];
  const heroRaw = seasonalItems.length ? seasonalItems[0] : popular[0];
  // Arricchisci hero coi dati social (voti/community) se disponibili dalle ranking.
  const hero = heroRaw ? (() => {
    const rk = rankings.find((r) => r.anilistId === heroRaw.anilistId);
    return rk ? { ...heroRaw, ratingCount: rk.ratingCount } : heroRaw;
  })() : null;
  const seasonGrid = seasonalItems.slice(1, 12);

  return el(View, { style: styles.screen },
    el(ScrollView, {
      showsVerticalScrollIndicator: false,
      contentContainerStyle: { paddingBottom: tokens.spacing.lg },
      refreshControl: el(RefreshControl, { refreshing, onRefresh, tintColor: tokens.colors.accentPrimary }),
    },
      // HERO — stagionale/popolare con stats social (★ voto, recensioni). Nessun tasto Play.
      loading ? el(View, { style: styles.heroWrap }) : null,
      !loading && hero ? el(FadeIn, {},
        el(HeroBanner, { item: hero, onPress: openDetail, onInfo: openDetail })) : null,

      // PER TE (solo autenticati) — carousel personalizzato.
      auth.authed && feed.length
        ? el(SlideUp, {}, el(ContentRow, { title: s.home.forYou, items: feed, onPress: openDetail }))
        : null,

      // DISCUSSIONI CALDE — thread community con conteggio commenti.
      threads.length
        ? el(SlideUp, { delay: 60 },
            HRow('Discussioni calde', null,
              threads.map((t) => el(ThreadCard, { key: t.id, thread: t, onPress: openThread })))
          )
        : null,

      // PIÙ VOTATI DELLA STAGIONE — ranking community (voto medio + conteggio).
      rankings.length
        ? el(SlideUp, { delay: 120 },
            HRow(s.home.topVoted, 'Secondo i voti della community',
              rankings.slice(0, 10).map((it, i) => el(RankCard, { key: it.anilistId, item: it, rank: i + 1, onPress: openDetail })))
          )
        : null,

      // RECENSIONI RECENTI — ultime recensioni pubblica community.
      reviews.length
        ? el(SlideUp, { delay: 180 },
            HRow(s.home.recentReviews, null,
              reviews.map((r, i) => el(ReviewCard, { key: `${r.anilistId}-${i}`, review: r, onPress: openDetail })))
          )
        : null,

      // STAGIONE CORRENTE — griglia poster.
      el(Text, { style: styles.sectionTitle }, `${s.home.seasonal}${seasonal ? ` · ${seasonal.season} ${seasonal.year}` : ''}`),
      loading ? el(SkeletonGrid, { count: 6 }) : null,
      !loading && seasonGrid.length
        ? el(FadeIn, {}, el(AnimeGrid, { items: seasonGrid, onPress: openDetail }))
        : !loading ? el(EmptyState, { icon: '📺', title: s.empty.seasonalEmpty, body: s.home.emptySeasonal }) : null,

      error ? el(ErrorState, { message: error, onRetry: load }) : null));
}