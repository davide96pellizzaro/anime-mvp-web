// P08 mobile — S5 Dettaglio (hub: F4/F5/F6/F7). Wireframe P06 §4.5: info, azioni libreria, tracking episodi, consigliati.
import * as React from 'react';
import { ScrollView, Text, View, Pressable, Alert, Image, Linking } from 'react-native';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { s } from '../strings.js';
import { el, styles, Button, Chip, StatusBadge, AnimeCard, CoverThumb, StarRating, ErrorState, showToast } from '../ui.js';
import { LoginRequired } from '../LoginRequired.js';
import { EpisodeComments } from '../EpisodeComments.js';

export default function DetailScreen({ route, navigation }) {
  const auth = useAuth();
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
      showToast(s.feedback.addedToLibrary);
      await load();
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    }
  };

  const rate = async (score) => {
    try {
      await api.rate(id, score);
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

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      // M2c/M2d — hero banner: preferisci bannerImage (panoramico AniList), fallback copertina.
      (anime.bannerImageUrl || anime.coverImageUrl) ? el(View, { style: styles.heroBanner },
        el(Image, { source: { uri: anime.bannerImageUrl || anime.coverImageUrl }, style: styles.heroImage, resizeMode: 'cover' })) : null,
      el(View, { style: styles.row },
        el(CoverThumb, { item: anime }),
        el(View, { style: styles.spacer },
          el(Text, { style: styles.title }, anime.title),
          anime.titleRomaji ? el(Text, { style: styles.subtitle }, anime.titleRomaji) : null,
          el(Text, { style: styles.cardMeta }, `${anime.year || '—'} · ${anime.format || '—'} · ${anime.status || '—'} · score ${anime.averageScore !== null && anime.averageScore !== undefined ? anime.averageScore : '—'}`),
          state ? el(View, { style: styles.row }, el(StatusBadge, { status: state.watchlistStatus })) : null)),
      el(Text, { style: styles.cardMeta }, anime.description || ''),
      el(View, { style: styles.chipRow },
        (anime.genres || []).map((g) => el(Chip, { key: g, label: g, active: false, onPress: undefined }))),
      // M4 — campi arricchiti: studio, episodi.
      (anime.studio || anime.episodes) ? el(View, { style: styles.row },
        anime.studio ? el(Text, { style: styles.cardMeta }, `${s.detail.studio}: ${anime.studio}`) : null,
        anime.episodes ? el(Text, { style: styles.cardMeta }, `${s.detail.episodes}: ${anime.episodes}`) : null) : null,
      // M2d — griglia personaggi con immagini (fallback CoverThumb se image=null).
      (anime.characters || []).length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.characters),
        el(View, { style: styles.charGrid },
          anime.characters.map((c) => {
            const ch = typeof c === 'string' ? { name: c, image: null } : c;
            return el(View, { key: ch.name, style: styles.charCard },
              ch.image
                ? el(Image, { source: { uri: ch.image }, style: styles.charImage })
                : el(CoverThumb, { item: { coverImageUrl: null, title: ch.name } }),
              el(Text, { style: styles.charName, numberOfLines: 2 }, ch.name));
          }))) : null,
      anime.trailerId ? el(Button, {
        label: s.detail.trailer,
        primary: true,
        onPress: () => {
          const site = (anime.trailerSite || 'youtube').toLowerCase();
          const url = site === 'youtube'
            ? `https://www.youtube.com/watch?v=${anime.trailerId}`
            : `https://player.vimeo.com/video/${anime.trailerId}`;
          Linking.openURL(url).catch(() => {});
        },
      }) : null,
      // Step C2: azioni gated → se autenticato le action section; da guest un LoginRequired
      // che spiega che serve un account (le info restano read-only).
      auth.authed ? el(React.Fragment, null,
        el(Text, { style: styles.sectionTitle }, s.detail.addToLibrary),
        el(View, { style: styles.row },
          el(Button, { label: s.detail.planned, onPress: () => addTo('planned') }),
          el(Button, { label: s.detail.watching, onPress: () => addTo('watching') }),
          el(Button, { label: s.detail.done, onPress: () => addTo('done') })),
        el(Text, { style: styles.sectionTitle }, `${s.detail.yourRating} — ${data.userRating ? `${data.userRating.score}/10` : '—'}`),
        el(StarRating, {
          value: data.userRating ? data.userRating.score : 0,
          onChange: rate,
          max: 10,
        }),
        state ? el(View, null,
          el(Text, { style: styles.muted }, `${s.detail.inLibrary} — ${s.detail.episodesWatched}: ${state.episodesWatched}`),
          state.watchlistStatus === 'watching'
            ? el(Button, { label: s.detail.addEpisode, onPress: plusEpisode, primary: true })
            : null) : null,
        el(EpisodeComments, { anilistId: id, episode: Math.max(1, state ? state.episodesWatched : 0), navigation: navigation }))
        : el(LoginRequired, {
            visible: true,
            onSignIn: () => navigation.navigate('Auth'),
            onRegister: () => navigation.navigate('Auth'),
          }),
      recs.length ? el(View, null,
        el(Text, { style: styles.sectionTitle }, s.detail.recommendations),
        recs.map((rec) => el(Pressable, {
          key: rec.anilistId,
          onPress: () => navigation.navigate('Detail', { anilistId: rec.anilistId }),
          style: styles.card,
        }, el(Text, { style: styles.cardTitle }, rec.title)))) : null));
}