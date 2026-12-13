// P08 mobile — S2 Home: stagione corrente + più popolari (F8, F2; wireframe P06 §4.2).
import * as React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, AnimeCard } from '../ui.js';

export default function HomeScreen({ navigation }) {
  const [seasonal, setSeasonal] = React.useState(null);
  const [popular, setPopular] = React.useState([]);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [se, po] = await Promise.all([
          api.seasonal(),
          api.catalogList({ limit: 10, sort: 'popularity' }),
        ]);
        if (!cancelled) { setSeasonal(se); setPopular(po.items || []); }
      } catch (e) {
        if (!cancelled) setError(e && e.message ? e.message : String(e));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const openDetail = (id) => navigation.navigate('Detail', { anilistId: id });
  const seasonalItems = (seasonal && seasonal.items) || [];

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad },
      el(Text, { style: styles.sectionTitle }, `${s.home.seasonal}${seasonal ? ` · ${seasonal.season} ${seasonal.year}` : ''}`),
      seasonalItems.length
        ? seasonalItems.map((it) => el(AnimeCard, {
            key: it.anilistId, item: it, onPress: () => openDetail(it.anilistId),
          }))
        : el(Text, { style: styles.muted }, s.home.emptySeasonal),
      el(Text, { style: styles.sectionTitle }, s.home.popular),
      popular.map((it) => el(AnimeCard, {
        key: it.anilistId, item: it, onPress: () => openDetail(it.anilistId),
      })),
      error ? el(Text, { style: styles.muted }, `${s.common.error}: ${error}`) : null));
}