// P08 mobile — S5 Dettaglio v2: hub social (wireframe P08 redesign).
// Hero con tint dal cover, rating summary community (+ distribuzione), recensioni della
// community, selettore episodi → commenti puntata con spoiler gating, azioni libreria gated.
import * as React from 'react';
import { ScrollView, Text, View, Pressable, Alert, Image, Linking } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, tokens, Button, Chip, StatusBadge, CoverThumb, VoteChips, RatingSummary, ReviewCard, FadeIn, ErrorState, showToast, coverAccent, coverAccentSoft } from '../ui.js';
import { LoginRequired } from '../LoginRequired.js';
import { EpisodeComments } from '../EpisodeComments.js';

export default function DetailScreen({ route, navigation }) {
  const auth = useAuth();
  const id = route.params && route.params.anilistId;
  const [data, setData] = React.useState(null);
  const [reviews, setReviews] = React.useState([]);
  const [episode, setEpisode] = React.useState(null);
  const [error, setError] = React.useState(null);

  const load = React.useCallback(async () => {
    try {
      const d = await api.catalogDetail(id);
      setData(d);
      setError(null);
      const watched = d.state ? d.state.episodesWatched : 0;
      setEpisode((prev) => prev || Math.max(1, watched || 0));
      // Recensioni pubbliche per questo anime (best-effort).
      const rv = await api.communityReviews({ anilistId: id, limit: 10 }).catch(() => null);
      setReviews((rv && rv.items) || []);
    } catch (e) {
      setError(e && e.message ? e.message : String(e));
    }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  const addTo = async (status) => {
    try {
      await api.libraryAdd(id, status, `${id}-add-${Date.now()}`);
      showToast(s.feedback.addedToLibrary);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const rate = async (score) => {
    try {
      await api.rate(id, score, '');
      showToast(s.feedback.ratingSaved);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const plusEpisode = async () => {
    try {
      await api.libraryUpdate(id, { incrementEpisode: true, clientEventId: `${id}-ep-${Date.now()}` });
      showToast(s.feedback.episodeAdded);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  if (error) {
    return el(View, { style: styles.screen, justifyContent: 'center' },
      el(ErrorState, { message: error, onRetry: load }));
  }
  if (!data) {
    return el(View, { style: styles.screen, justifyContent: 'center' },
      el(Text, { style: styles.muted }, s.common.loading));
  }

  const anime = data.anime;
  const state = data.state;
  const recs = data.recommendations || [];
  const stats = data.communityStats || null;
  const accent = coverAccent(anime.title || anime.id || String(id));
  const accentSoft = coverAccentSoft(anime.title || anime.id || String(id));
  const totalEp = anime.episodes ? Math.min(anime.episodes, 60) : Math.max(1, ((state && state.episodesWatched) || 0) + 3);

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      // HERO — banner con overlay tint colorato dal titolo (simula gradient).
      el(FadeIn, {},
        el(View, { style: { borderRadius: tokens.radius.lg, overflow: 'hidden', marginBottom: tokens.spacing.md } },
          (anime.bannerImageUrl || anime.coverImageUrl)
            ? el(Image, { source: { uri: anime.bannerImageUrl || anime.coverImageUrl }, style: styles.heroImage, resizeMode: 'cover' })
            : el(View, { style: { height: 180, backgroundColor: accentSoft } }),
          el(View, { style: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 60, backgroundColor: 'rgba(11,13,20,0.55)' } }),
          el(View, { style: { position: 'absolute', left: tokens.spacing.md, right: tokens.spacing.md, bottom: tokens.spacing.md } },
            el(Text, { style: { color: '#fff', fontSize: tokens.type.section, fontWeight: '700' }, numberOfLines: 2 }, anime.title),
            anime.titleRomaji ? el(Text, { style: { color: 'rgba(255,255,255,0.8)', fontSize: tokens.type.caption, marginTop: 2 }, numberOfLines: 1 }, anime.titleRomaji) : null))),

      // META — copertina + info + stato libreria.
      el(View, { style: styles.row },
        el(CoverThumb, { item: anime }),
        el(View, { style: styles.spacer },
          el(Text, { style: styles.cardMeta }, `${anime.year || '—'} · ${anime.format || '—'} · ${anime.status || '—'}`),
          anime.averageScore !== null && anime.averageScore !== undefined
            ? el(Text, { style: { color: tokens.colors.accentSecondary, fontSize: tokens.type.small, fontWeight: '700', marginTop: 4 } }, `★ ${anime.averageScore}`)
            : null,
          state ? el(View, { style: { marginTop: tokens.spacing.xs } }, el(StatusBadge, { status: state.watchlistStatus })) : null)),

      el(Text, { style: styles.cardMeta }, anime.description || ''),
      el(View, { style: styles.chipRow },
        (anime.genres || []).map((g) => el(Chip, { key: g, label: g, active: false }))),
      (anime.studio || anime.episodes) ? el(View, { style: styles.row },
        anime.studio ? el(Text, { style: styles.cardMeta }, `${s.detail.studio}: ${anime.studio}`) : null,
        anime.episodes ? el(Text, { style: { color: tokens.colors.textMuted, fontSize: tokens.type.small, marginLeft: tokens.spacing.md } }, `${s.detail.episodes}: ${anime.episodes}`) : null) : null,

      // VALUTAZIONE COMMUNITY — media voti + distribuzione + tuo voto.
      el(View, { style: { backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.colors.borderSubtle, padding: tokens.spacing.md, marginTop: tokens.spacing.md } },
        el(Text, { style: styles.sectionTitle }, s.detail.communityRating),
        stats ? el(RatingSummary, { stats }) : el(Text, { style: styles.muted }, '—'),
        auth.authed ? el(View, null,
          el(Text, { style: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: tokens.spacing.sm, marginBottom: tokens.spacing.xs } }, s.detail.yourVote),
          el(VoteChips, { value: data.userRating ? data.userRating.score : 0, onVote: rate, max: 10 })) : null),

      // RECENSIONI COMMUNITY — ultime recensioni pubbliche per questo anime.
      reviews.length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, `${s.detail.communityReviews} (${stats && stats.ratingCount ? stats.ratingCount : reviews.length})`),
        reviews.map((r, i) => el(View, { key: `${r.anilistId}-${i}` }, el(ReviewCard, { review: r })))) : null,

      // COMMENTI PER EPISODIO — selettore episodes + spoiler gating sul progresso utente.
      auth.authed ? el(View, null,
        el(Text, { style: styles.sectionTitle }, `${s.episodeComments.title}`),
        el(View, { style: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: tokens.spacing.sm } },
          Array.from({ length: totalEp }, (_, i) => i + 1).map((n) =>
            el(Chip, { key: n, label: `Ep ${n}`, active: episode === n, onPress: () => setEpisode(n) }))),
        el(EpisodeComments, { anilistId: id, episode: episode || 1, episodesWatched: (state && state.episodesWatched) || 0, navigation: navigation }))
        : el(LoginRequired, {
            visible: true,
            onSignIn: () => navigation.navigate('Auth'),
            onRegister: () => navigation.navigate('Auth'),
          }),

      // LIBRERIA — azioni gated (guest: LoginRequired).
      auth.authed ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.addToLibrary),
        el(View, { style: styles.row },
          el(Button, { label: s.detail.planned, onPress: () => addTo('planned') }),
          el(Button, { label: s.detail.watching, onPress: () => addTo('watching') }),
          el(Button, { label: s.detail.done, onPress: () => addTo('done') })),
        state ? el(View, null,
          el(Text, { style: styles.muted }, `${s.detail.inLibrary} — ${s.detail.episodesWatched}: ${state.episodesWatched}`),
          state.watchlistStatus === 'watching' ? el(Button, { label: s.detail.addEpisode, onPress: plusEpisode, primary: true }) : null) : null) : null,

      // PERSONAGGI — griglia con immagini (fallback CoverThumb).
      (anime.characters || []).length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.characters),
        el(View, { style: styles.charGrid },
          anime.characters.map((c) => {
            const ch = typeof c === 'string' ? { name: c, image: null } : c;
            return el(View, { key: ch.name, style: styles.charCard },
              ch.image ? el(Image, { source: { uri: ch.image }, style: styles.charImage }) : el(CoverThumb, { item: { coverImageUrl: null, title: ch.name } }),
              el(Text, { style: styles.charName, numberOfLines: 2 }, ch.name));
          }))) : null,

      anime.trailerId ? el(Button, {
        label: s.detail.trailer,
        primary: true,
        onPress: () => {
          const site = (anime.trailerSite || 'youtube').toLowerCase();
          const url = site === 'youtube' ? `https://www.youtube.com/watch?v=${anime.trailerId}` : `https://player.vimeo.com/video/${anime.trailerId}`;
          Linking.openURL(url).catch(() => {});
        },
      }) : null,

      // CONSIGLIATI — navigation allo stesso stack.
      recs.length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.recommendations),
        recs.map((rec) => el(Pressable, {
          key: rec.anilistId,
          onPress: () => navigation.navigate('Detail', { anilistId: rec.anilistId }),
          style: styles.card,
        }, el(Text, { style: styles.cardTitle }, rec.title)))) : null));
}