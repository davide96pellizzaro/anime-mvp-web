// P08 mobile — componenti UI condivisi (stile React.createElement per verifica offline node --check).
import * as React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { tokens } from './tokens.js';
import { s } from './strings.js';

const el = React.createElement;
export { el, tokens };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bgBase },
  pad: { padding: tokens.spacing.md },
  header: {
    padding: tokens.spacing.md, backgroundColor: tokens.colors.bgSurface,
    borderBottomWidth: 1, borderBottomColor: tokens.colors.borderSubtle,
  },
  title: { color: tokens.colors.textPrimary, fontSize: 20, fontWeight: '700' },
  subtitle: { color: tokens.colors.textSecondary, fontSize: tokens.type.subtitle, marginTop: 2 },
  sectionTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.title, fontWeight: '600',
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.lg, marginBottom: tokens.spacing.sm,
  },
  card: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
  },
  cardTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600' },
  cardMeta: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  chip: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, margin: 4, paddingHorizontal: 10, paddingVertical: 6,
  },
  chipText: { color: tokens.colors.textSecondary, fontSize: tokens.type.small },
  chipActive: { backgroundColor: tokens.colors.accentSecondary, borderColor: tokens.colors.accentSecondary },
  chipActiveText: { color: '#FFFFFF', fontSize: tokens.type.small },
  button: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm,
    padding: 12, margin: 4, marginHorizontal: tokens.spacing.md,
  },
  buttonText: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600', textAlign: 'center' },
  buttonPrimary: { backgroundColor: tokens.colors.accentPrimary },
  buttonPrimaryText: { color: '#FFFFFF', fontSize: tokens.type.body, fontWeight: '700', textAlign: 'center' },
  input: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.sm, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, color: tokens.colors.textPrimary,
    paddingHorizontal: 12, paddingVertical: 10, margin: tokens.spacing.md,
  },
  muted: { color: tokens.colors.textMuted, fontSize: tokens.type.small, margin: tokens.spacing.md },
  badge: { borderRadius: tokens.radius.sm, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  badgeText: { fontSize: tokens.type.small, fontWeight: '600', color: '#0F111A' },
  row: { flexDirection: 'row', alignItems: 'center' },
  spacer: { flex: 1 },
  coverPlaceholder: {
    width: 64, height: 90, backgroundColor: tokens.colors.bgElevated,
    borderRadius: tokens.radius.sm, borderWidth: 1, borderColor: tokens.colors.borderSubtle,
    alignItems: 'center', justifyContent: 'center', marginRight: tokens.spacing.md,
  },
  coverText: { color: tokens.colors.textMuted, fontSize: tokens.type.small },
});

export function Chip({ label, active, onPress }) {
  return el(Pressable, { onPress, style: [styles.chip, active ? styles.chipActive : null] },
    el(Text, { style: active ? styles.chipActiveText : styles.chipText }, label));
}

export function Button({ label, onPress, primary }) {
  return el(Pressable, { onPress, style: [styles.button, primary ? styles.buttonPrimary : null] },
    el(Text, { style: primary ? styles.buttonPrimaryText : styles.buttonText }, label));
}

const STATUS_COLORS = { planned: tokens.colors.statusPlanned, watching: tokens.colors.statusOngoing, done: tokens.colors.statusDone };
const STATUS_LABELS = { planned: s.library.planned, watching: s.library.watching, done: s.library.done };

export function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || tokens.colors.bgElevated;
  const label = STATUS_LABELS[status] || status;
  return el(View, { style: [styles.badge, { backgroundColor: color }] },
    el(Text, { style: styles.badgeText }, label));
}

export function AnimeCard({ item, onPress, rightSlot }) {
  const meta = `${item.year || '—'} · ${item.format || '—'} · score ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  return el(Pressable, { onPress, style: styles.card },
    el(View, { style: styles.row },
      el(View, { style: styles.spacer },
        el(Text, { style: styles.cardTitle }, item.title || '—'),
        el(Text, { style: styles.cardMeta }, meta)),
      rightSlot || null));
}