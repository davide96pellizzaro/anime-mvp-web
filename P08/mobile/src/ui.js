// P08 mobile — componenti UI condivisi (stile React.createElement per verifica offline node --check).
import * as React from 'react';
import { View, Text, StyleSheet, Pressable, Image, Animated, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from './tokens.js';
import { s } from './strings.js';

const el = React.createElement;
export { el, tokens, Animated, ScrollView, RefreshControl };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bgBase },
  pad: { padding: tokens.spacing.md },
  header: {
    padding: tokens.spacing.md, backgroundColor: tokens.colors.bgSurface,
    borderBottomWidth: 1, borderBottomColor: tokens.colors.borderSubtle,
  },
  title: { color: tokens.colors.textPrimary, fontSize: tokens.type.hero, fontWeight: '700', letterSpacing: 0.3 },
  subtitle: { color: tokens.colors.textSecondary, fontSize: tokens.type.subtitle, marginTop: 2 },
  sectionTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.section, fontWeight: '700',
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.lg, marginBottom: tokens.spacing.sm,
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md, borderWidth: 1,
    borderColor: tokens.colors.borderStrong, marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
    // M3c — elevazione card per profondità visiva.
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25, shadowRadius: 3,
  },
  // Step E2b: card "call-to-action" per LoginRequired — coerente col tema (token) ma visivamente
  // distinta (surface elevata + bordo accent) per segnalare l'azione che richiede login.
  calloutCard: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.md, borderWidth: 1,
    borderColor: tokens.colors.accentSecondary, marginHorizontal: tokens.spacing.md,
    marginTop: tokens.spacing.sm, marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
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
  body: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, marginVertical: 2 },
  link: { color: tokens.colors.accentPrimarySoft, fontSize: tokens.type.small, margin: tokens.spacing.md },
  accentText: { color: tokens.colors.accentPrimarySoft, fontSize: tokens.type.small, marginHorizontal: tokens.spacing.md, marginVertical: 4 },
  badge: { borderRadius: tokens.radius.sm, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  badgeText: { fontSize: tokens.type.small, fontWeight: '600', color: '#0F111A' },
  row: { flexDirection: 'row', alignItems: 'center' },
  spacer: { flex: 1 },
  coverPlaceholder: {
    width: 64, height: 90, backgroundColor: tokens.colors.bgElevated,
    borderRadius: tokens.radius.sm, borderWidth: 1, borderColor: tokens.colors.borderSubtle,
    alignItems: 'center', justifyContent: 'center', marginRight: tokens.spacing.md,
  },
  coverImage: {
    width: 64, height: 90, borderRadius: tokens.radius.sm, marginRight: tokens.spacing.md,
    backgroundColor: tokens.colors.bgElevated,
  },
  heroBanner: {
    width: '100%', height: 200, backgroundColor: tokens.colors.bgElevated,
    borderRadius: tokens.radius.md, alignItems: 'center', justifyContent: 'center',
    marginBottom: tokens.spacing.md,
  },
  heroImage: { width: '100%', height: 200, borderRadius: tokens.radius.sm },
  coverText: { color: tokens.colors.textMuted, fontSize: tokens.type.small },
  // M2d — griglia personaggi con immagini.
  charGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    marginTop: tokens.spacing.sm,
  },
  charCard: {
    width: '31%', backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md,
    borderWidth: 1, borderColor: tokens.colors.borderStrong, marginBottom: tokens.spacing.sm,
    padding: tokens.spacing.xs, alignItems: 'center',
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3, shadowRadius: 3,
  },
  charImage: { width: '100%', height: 110, borderRadius: tokens.radius.sm, resizeMode: 'cover' },
  charName: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, marginTop: 4, textAlign: 'center' },
  // M3a — griglia copertine 2 colonne (Home/Esplora) stile MAL/AniList.
  gridContainer: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm,
  },
  gridCard: {
    width: '48%', backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md,
    borderWidth: 1, borderColor: tokens.colors.borderStrong, marginBottom: tokens.spacing.md,
    overflow: 'hidden',
    // M3c — elevazione card: ombra morbida per profondità (Tokyo Night).
    elevation: 3, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
  },
  gridCover: { width: '100%', height: 200, resizeMode: 'cover' },
  gridCoverPlaceholder: { width: '100%', height: 200, alignItems: 'center', justifyContent: 'center' },
  gridTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600',
    paddingHorizontal: tokens.spacing.sm, paddingTop: tokens.spacing.sm,
  },
  gridMeta: {
    color: tokens.colors.textSecondary, fontSize: tokens.type.small,
    paddingHorizontal: tokens.spacing.sm, paddingTop: 2, paddingBottom: tokens.spacing.sm,
  },
  // M5a/c — rating a stelle.
  starRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  star: { marginRight: 4 },
  // M6c — skeleton loading placeholders.
  skeletonWrap: { marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  skeletonBar: { backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, opacity: 0.5 },
  skeletonCard: { padding: tokens.spacing.sm, backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md },
  skeletonCover: { width: '100%', height: 120, backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, opacity: 0.5, marginBottom: 6 },
  // M6c/M7b — empty-state illustrato + error state.
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: tokens.spacing.lg, marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.lg },
  emptyTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.section, fontWeight: '600', marginTop: tokens.spacing.sm },
  emptyBody: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 4, textAlign: 'center' },
  // M6d — toast feedback.
  toast: {
    position: 'absolute', bottom: 90, left: tokens.spacing.md, right: tokens.spacing.md,
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md, paddingVertical: 10, borderWidth: 1,
    borderColor: tokens.colors.accentSecondary, elevation: 4,
    shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4,
  },
  toastText: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, textAlign: 'center' },
  // === Cinema Dark (Netflix-inspired) — hero banner, righe carousel, card grandi ===
  heroWrap: {
    width: '100%', height: 340, backgroundColor: tokens.colors.bgBase,
    overflow: 'hidden', justifyContent: 'flex-end',
  },
  heroImage: { width: '100%', height: 340, resizeMode: 'cover' },
  heroPlaceholder: { width: '100%', height: 340, alignItems: 'center', justifyContent: 'center' },
  heroOverlay: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 220,
    backgroundColor: 'rgba(8,9,14,0.72)',
  },
  heroContent: { padding: tokens.spacing.md, paddingBottom: tokens.spacing.lg },
  heroTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.display, fontWeight: '800',
    letterSpacing: 0.2, marginBottom: 6, textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
  },
  heroMeta: {
    color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginBottom: tokens.spacing.sm,
  },
  heroSynopsis: {
    color: tokens.colors.textSecondary, fontSize: tokens.type.small, lineHeight: 18,
    marginBottom: tokens.spacing.md,
  },
  heroButtons: { flexDirection: 'row' },
  heroBtn: {
    flexDirection: 'row', alignItems: 'center', borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.spacing.md, paddingVertical: 10, marginRight: tokens.spacing.sm,
  },
  heroBtnPrimary: { backgroundColor: tokens.colors.accentPrimary },
  heroBtnPrimaryText: { color: '#FFFFFF', fontSize: tokens.type.body, fontWeight: '700' },
  heroBtnGhost: {
    backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  heroBtnGhostText: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600' },
  rowSection: { marginTop: tokens.spacing.lg },
  rowHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md, marginBottom: tokens.spacing.sm,
  },
  rowTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.section, fontWeight: '700', letterSpacing: 0.2,
  },
  rowSeeAll: { color: tokens.colors.accentTertiary, fontSize: tokens.type.small, fontWeight: '600' },
  rowScroll: { paddingHorizontal: tokens.spacing.md },
  contentCard: {
    width: 120, marginRight: tokens.spacing.sm, borderRadius: tokens.radius.md,
    overflow: 'hidden', backgroundColor: tokens.colors.bgSurface,
    elevation: 3, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
  },
  contentCover: { width: '100%', height: 170, resizeMode: 'cover' },
  contentCoverPlaceholder: {
    width: '100%', height: 170, alignItems: 'center', justifyContent: 'center',
  },
  contentTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.small, fontWeight: '600',
    paddingHorizontal: tokens.spacing.sm, paddingTop: tokens.spacing.xs,
  },
  contentMeta: {
    color: tokens.colors.textSecondary, fontSize: tokens.type.caption,
    paddingHorizontal: tokens.spacing.sm, paddingTop: 2, paddingBottom: tokens.spacing.sm,
  },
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

// P08.5.2 / M2 — copertina: immagine reale (AniList CDN) quando coverImageUrl presente,
// altrimenti placeholder deterministico (palette stabile dall'ID).
const COVER_PALETTE = ['#FF6B81', '#6C5CE7', '#34D399', '#F5B84B', '#EF4444', '#4FC3F7', '#AB7CF2'];
function coverColor(seed) {
  const str = String(seed || '');
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return COVER_PALETTE[h % COVER_PALETTE.length];
}
export function CoverThumb({ item }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  if (!item.coverImageUrl) {
    return el(View, { style: [styles.coverPlaceholder, { backgroundColor: coverColor(item.anilistId) }] },
      el(Text, { style: styles.coverText }, initial));
  }
  return el(Image, { source: { uri: item.coverImageUrl }, style: styles.coverImage });
}

export function AnimeCard({ item, onPress, rightSlot }) {
  const meta = `${item.year || '—'} · ${item.format || '—'} · score ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  return el(Pressable, { onPress, style: styles.card },
    el(View, { style: styles.row },
      el(CoverThumb, { item }),
      el(View, { style: styles.spacer },
        el(Text, { style: styles.cardTitle }, item.title || '—'),
        el(Text, { style: styles.cardMeta }, meta)),
      rightSlot || null));
}

// M3a — card per griglia copertine: immagine reale grande + titolo/meta sotto.
export function AnimeGridCard({ item, onPress }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  const meta = `${item.year || '—'} · ${item.format || '—'} · score ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  const cover = item.coverImageUrl
    ? el(Image, { source: { uri: item.coverImageUrl }, style: styles.gridCover })
    : el(View, { style: [styles.gridCoverPlaceholder, { backgroundColor: coverColor(item.anilistId) }] },
        el(Text, { style: styles.coverText }, initial));
  const handlePress = onPress ? () => onPress(item.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.gridCard },
    cover,
    el(Text, { style: styles.gridTitle, numberOfLines: 1 }, item.title || '—'),
    el(Text, { style: styles.gridMeta }, meta));
}

// M3a — contenitore griglia 2 colonne per una lista di anime.
export function AnimeGrid({ items, onPress }) {
  return el(View, { style: styles.gridContainer },
    (items || []).map((it) => el(AnimeGridCard, { key: it.anilistId, item: it, onPress: onPress })));
}

// M5a/c — rating a stelle interattivo (tap) e display. `value` = current score (1..max).
// Bugfix web: Ionicons non renderizza su web (gitti font absent) → usiamo caratteri unicode ★/☆
// che sono guaranteed cross-platform (native + web) senza font externo.
export function StarRating({ value = 0, onChange, max = 10, size = 22 }) {
  const filled = Math.max(0, Math.min(max, Number(value) || 0));
  return el(View, { style: styles.starRow },
    Array.from({ length: max }, (_, i) => el(Pressable, {
      key: i,
      onPress: onChange ? () => onChange(i + 1) : undefined,
      style: styles.star,
    }, el(Text, {
      style: {
        fontSize: size,
        lineHeight: size * 1.2,
        color: i < filled ? tokens.colors.accentPrimary : tokens.colors.textMuted,
      },
    }, i < filled ? '★' : '☆'))));
}

// M6a — transizione di ingresso (fade-in) per liste/sezioni; usa Animated nativo RN.
export function FadeIn({ children, duration = 250, delay = 0 }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }).start();
  }, []);
  return el(Animated.View, { style: { opacity } }, children);
}

// M6c — placeholder "skeleton" durante il caricamento (barre animate soft).
export function Skeleton({ width = '100%', height = 14, count = 4, style }) {
  return el(View, { style: [styles.skeletonWrap, style] },
    Array.from({ length: count }, (_, i) =>
      el(View, { key: i, style: [styles.skeletonBar, { width, height, marginTop: i ? 8 : 0 }] })));
}
export function SkeletonCard() {
  return el(View, { style: styles.skeletonCard },
    el(View, { style: styles.skeletonCover }),
    el(View, { style: [styles.skeletonBar, { width: '80%', height: 12 }] }),
    el(View, { style: [styles.skeletonBar, { width: '50%', height: 10, marginTop: 6 }] })
  );
}
export function SkeletonGrid({ count = 6 }) {
  return el(View, { style: styles.gridContainer },
    Array.from({ length: count }, (_, i) => el(View, { key: i, style: styles.gridCard }, el(SkeletonCard))));
}

// M6c/M7b — empty-state illustrato con icona + messaggio + azione opzionale.
// Bugfix web: Ionicons non renderizza su web → usiamo unicode emoji (cross-platform).
export function EmptyState({ icon = '📭', title, body, actionLabel, onAction }) {
  return el(View, { style: styles.emptyState },
    el(Text, { style: { fontSize: 44, marginBottom: tokens.spacing.sm } }, icon),
    el(Text, { style: styles.emptyTitle }, title),
    body ? el(Text, { style: styles.emptyBody }, body) : null,
    actionLabel ? el(Button, { label: actionLabel, onPress: onAction, primary: true }) : null);
}

// M7b — error state curato: icona + messaggio + retry.
export function ErrorState({ message, onRetry }) {
  return el(View, { style: styles.emptyState },
    el(Text, { style: { fontSize: 40, marginBottom: tokens.spacing.sm, color: '#EF4444' } }, '⚠'),
    el(Text, { style: styles.emptyTitle }, s.common.error),
    el(Text, { style: styles.emptyBody }, message || ''),
    onRetry ? el(Button, { label: s.common.retry, onPress: onRetry, primary: true }) : null);
}

// M6d — toast feedback leggero (in-app, non-blocking). Mount <ToastHost/> una volta in App.
let _toastListener = null;
let _currentToast = null;
export function showToast(message) {
  _currentToast = message;
  if (_toastListener) _toastListener(message);
}
export function ToastHost() {
  const [msg, setMsg] = React.useState(null);
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    _toastListener = (m) => {
      setMsg(m);
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(1400),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.delay(100),
      ]).start(() => setMsg(null));
    };
    return () => { _toastListener = null; };
  }, []);
  if (!msg) return null;
  return el(Animated.View, { pointerEvents: 'none', style: [styles.toast, { opacity }] },
    el(Text, { style: styles.toastText }, msg));
}

// === Cinema Dark (Netflix-inspired) — hero banner, righe carousel, card grandi ===
// HeroBanner: backdrop grande + overlay scuro + titolo/meta/sinossi + CTA (Play/Info). Fade-in animato.
export function HeroBanner({ item, onPress, onInfo }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);
  if (!item) return null;
  const meta = `${item.year || '—'} · ${item.format || '—'} · ★ ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  const cover = item.coverImageUrl || item.bannerImageUrl;
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  return el(Animated.View, { style: [{ opacity }, styles.heroWrap] },
    cover
      ? el(Image, { source: { uri: cover }, style: styles.heroImage })
      : el(View, { style: [styles.heroPlaceholder, { backgroundColor: coverColor(item.anilistId) }] },
          el(Text, { style: { fontSize: 56, color: '#FFFFFF', fontWeight: '700' } }, initial)),
    el(View, { style: styles.heroOverlay }),
    el(View, { style: styles.heroContent },
      el(Text, { style: styles.heroTitle, numberOfLines: 2 }, item.title || '—'),
      el(Text, { style: styles.heroMeta }, meta),
      item.description ? el(Text, { style: styles.heroSynopsis, numberOfLines: 3 }, item.description) : null,
      el(View, { style: styles.heroButtons },
        onPress ? el(Pressable, { onPress: () => onPress(item.anilistId), style: [styles.heroBtn, styles.heroBtnPrimary] },
          el(Text, { style: styles.heroBtnPrimaryText }, '▸ Play')) : null,
        onInfo ? el(Pressable, { onPress: () => onInfo(item.anilistId), style: [styles.heroBtn, styles.heroBtnGhost] },
          el(Text, { style: styles.heroBtnGhostText }, 'Info')) : null)));
}

// SectionHeader: titolo sezione + sottotitolo opzionale + link "Vedi tutto".
export function SectionHeader({ title, subtitle, onSeeAll, seeAllLabel }) {
  return el(View, { style: styles.rowHeader },
    el(View, {},
      el(Text, { style: styles.rowTitle }, title),
      subtitle ? el(Text, { style: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 2 } }, subtitle) : null),
    onSeeAll ? el(Pressable, { onPress: onSeeAll }, el(Text, { style: styles.rowSeeAll }, seeAllLabel || 'Vedi tutto')) : null);
}

// ContentCard: thumbnail verticale grande (stile Netflix row) con titolo/meta sotto.
export function ContentCard({ item, onPress }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  const meta = `${item.year || '—'} · ★ ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  const cover = item.coverImageUrl
    ? el(Image, { source: { uri: item.coverImageUrl }, style: styles.contentCover })
    : el(View, { style: [styles.contentCoverPlaceholder, { backgroundColor: coverColor(item.anilistId) }] },
        el(Text, { style: { fontSize: 32, color: '#FFFFFF', fontWeight: '700' } }, initial));
  const handlePress = onPress ? () => onPress(item.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.contentCard },
    cover,
    el(Text, { style: styles.contentTitle, numberOfLines: 1 }, item.title || '—'),
    el(Text, { style: styles.contentMeta }, meta));
}

// ContentRow: riga carousel orizzontale (ScrollView) con SectionHeader + ContentCard.
export function ContentRow({ title, items, onPress, onSeeAll, seeAllLabel, subtitle }) {
  if (!items || items.length === 0) return null;
  return el(View, { style: styles.rowSection },
    el(SectionHeader, { title, subtitle, onSeeAll, seeAllLabel }),
    el(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: styles.rowScroll },
      items.map((it) => el(ContentCard, { key: it.anilistId, item: it, onPress: onPress }))));
}