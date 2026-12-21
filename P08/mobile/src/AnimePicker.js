// P08 mobile — M5d: selettore anime reale (sostituisce l'input "ID anime dev").
// Carica un catalogo dal backend, cerca per titolo, apre una modale con lista selezionabile.
import * as React from 'react';
import { Modal, FlatList, TextInput, View, Pressable, Text } from 'react-native';
import { api } from './api.js';
import { s } from './strings.js';
import { el, styles } from './ui.js';

export function AnimePicker({ value, onChange, placeholder }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const selectedTitle = React.useMemo(() => {
    const found = items.find((it) => it.anilistId === value);
    return found ? found.title : value;
  }, [items, value]);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.catalogList({ limit: 100, sort: 'popularity' });
      setItems(res.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { if (open && !items.length) load(); }, [open, items.length, load]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) => (it.title || '').toLowerCase().includes(q));
  }, [items, query]);

  const trigger = el(Pressable, {
    style: styles.input,
    onPress: () => { setOpen(true); if (!items.length) load(); },
  },
    el(Text, { style: selectedTitle ? styles.body : styles.muted }, selectedTitle || (placeholder || s.community.selectAnime)));

  const row = (item) => el(Pressable, {
    style: styles.card,
    onPress: () => { onChange(item.anilistId); setOpen(false); },
  },
    el(Text, { style: styles.cardTitle }, item.title),
    el(Text, { style: styles.cardMeta }, `${item.year || '—'} · ${item.format || '—'}`));

  const modalBody = el(View, { style: styles.screen, padding: styles.pad },
    el(Text, { style: styles.sectionTitle }, s.community.searchAnime),
    el(TextInput, {
      style: styles.input, placeholder: s.community.searchAnime,
      value: query, onChangeText: setQuery, autoCapitalize: 'none',
    }),
    loading ? el(Text, { style: styles.muted }, s.common.loading) : null,
    el(FlatList, {
      style: { flex: 1 },
      data: filtered,
      keyExtractor: (it) => it.anilistId,
      renderItem: ({ item }) => row(item),
      ListEmptyComponent: el(Text, { style: styles.muted }, s.community.noMatch),
    }),
    el(Pressable, { style: styles.button, onPress: () => setOpen(false) },
      el(Text, { style: styles.buttonText }, s.community.close)));

  return el(View, null,
    trigger,
    el(Modal, { visible: open, animationType: 'slide', transparent: true, onRequestClose: () => setOpen(false) },
      modalBody));
}