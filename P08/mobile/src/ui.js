// P08 mobile — componenti UI condivisi v2 "Community Dark" (stile React.createElement
// per verifica offline node --check). Design system: superfici glass, accento dinamico
// per-cover, card social (voto + recensioni, nessun CTA streaming), micro-animations.
import * as React from 'react';
import { View, Text, StyleSheet, Pressable, Image, Animated, ScrollView, RefreshControl } from 'react-native';
import { tokens, coverAccent, coverAccentSoft } from './tokens.js';
import { s } from './strings.js';

const el = React.createElement;
export { el, tokens, Animated, ScrollView, RefreshControl, coverAccent, coverAccentSoft };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bgBase },
  pad: { padding: tokens.spacing.md },
  header: {
    padding: tokens.spacing.md, backgroundColor: tokens.colors.bgSurface,
    borderBottomWidth: 1, borderBottomColor: tokens.colors.borderSubtle,
  },
  title: { color: tokens.colors.textPrimary, fontSize: tokens.type.hero, fontWeight: '700', letterSpacing: 0.2 },
  subtitle: { color: tokens.colors.textSecondary, fontSize: tokens.type.subtitle, marginTop: 2 },
  sectionTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.section, fontWeight: '700',
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.lg, marginBottom: tokens.spacing.sm,
    letterSpacing: 0.2,
  },
  // --- Superfici glass ---
  card: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg, borderWidth: 1,
    borderColor: tokens.colors.borderStrong, marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28, shadowRadius: 4,
  },
  glassCard: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg, borderWidth: 1,
    borderColor: tokens.colors.glassBorder, marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28, shadowRadius: 4,
  },
  calloutCard: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.lg, borderWidth: 1,
    borderColor: tokens.colors.accentSecondary, marginHorizontal: tokens.spacing.md,
    marginTop: tokens.spacing.sm, marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
  },
  cardTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600' },
  cardMeta: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  chip: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.xl, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, margin: 4, paddingHorizontal: 12, paddingVertical: 6,
  },
  chipText: { color: tokens.colors.textSecondary, fontSize: tokens.type.small },
  chipActive: { backgroundColor: tokens.colors.accentPrimary, borderColor: tokens.colors.accentPrimary },
  chipActiveText: { color: '#FFFFFF', fontSize: tokens.type.small, fontWeight: '600' },
  button: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.md,
    padding: 12, margin: 4, marginHorizontal: tokens.spacing.md,
  },
  buttonText: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600', textAlign: 'center' },
  buttonPrimary: { backgroundColor: tokens.colors.accentPrimary },
  buttonPrimaryText: { color: '#FFFFFF', fontSize: tokens.type.body, fontWeight: '700', textAlign: 'center' },
  input: {
    backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, color: tokens.colors.textPrimary,
    paddingHorizontal: 12, paddingVertical: 10, margin: tokens.spacing.md,
  },
  muted: { color: tokens.colors.textMuted, fontSize: tokens.type.small, margin: tokens.spacing.md },
  body: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, marginVertical: 2 },
  link: { color: tokens.colors.accentTertiary, fontSize: tokens.type.small, margin: tokens.spacing.md },
  accentText: { color: tokens.colors.accentPrimarySoft, fontSize: tokens.type.small, marginHorizontal: tokens.spacing.md, marginVertical: 4 },
  badge: { borderRadius: tokens.radius.sm, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  badgeText: { fontSize: tokens.type.small, fontWeight: '600', color: '#0B0D14' },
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
  coverText: { color: tokens.colors.textMuted, fontSize: tokens.type.small },
  // --- Hero banner (senza CTA streaming: solo info social) ---
  heroWrap: {
    width: '100%', height: 340, backgroundColor: tokens.colors.bgBase,
    overflow: 'hidden', justifyContent: 'flex-end',
  },
  heroBanner: {
    width: '100%', height: 200, backgroundColor: tokens.colors.bgElevated,
    borderRadius: tokens.radius.lg, alignItems: 'center', justifyContent: 'center',
    marginBottom: tokens.spacing.md,
  },
  heroImage: { width: '100%', height: 400, resizeMode: 'cover' },
  heroPlaceholder: { width: '100%', height: 340, alignItems: 'center', justifyContent: 'center' },
  heroOverlay: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 240,
    backgroundColor: tokens.colors.overlayDark,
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
  heroSocial: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  heroStat: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(11,13,20,0.6)',
    borderRadius: tokens.radius.sm, paddingHorizontal: 8, paddingVertical: 4,
    marginRight: 6, marginBottom: 6, borderWidth: 1, borderColor: tokens.colors.glassBorder,
  },
  heroStatText: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, fontWeight: '600' },
  // --- Sezioni + righe carousel ---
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
  // --- ContentCard social (poster verticale, badge voto, niente Play) ---
  contentCard: {
    width: 128, marginRight: tokens.spacing.sm, borderRadius: tokens.radius.lg,
    overflow: 'hidden', backgroundColor: tokens.colors.bgSurface,
    borderWidth: 1, borderColor: tokens.colors.borderStrong,
    elevation: 3, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
  },
  contentCoverWrap: { width: '100%', height: 180, overflow: 'hidden' },
  contentCover: { width: '100%', height: 180, resizeMode: 'cover' },
  contentCoverPlaceholder: {
    width: '100%', height: 180, alignItems: 'center', justifyContent: 'center',
  },
  ratingChip: {
    position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(11,13,20,0.78)', borderRadius: tokens.radius.sm,
    paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1, borderColor: tokens.colors.glassBorder,
  },
  ratingChipText: { color: tokens.colors.accentSecondary, fontSize: tokens.type.caption, fontWeight: '700', marginLeft: 3 },
  contentTitle: {
    color: tokens.colors.textPrimary, fontSize: tokens.type.small, fontWeight: '600',
    paddingHorizontal: tokens.spacing.sm, paddingTop: tokens.spacing.sm,
  },
  contentMeta: {
    color: tokens.colors.textSecondary, fontSize: tokens.type.caption,
    paddingHorizontal: tokens.spacing.sm, paddingTop: 2, paddingBottom: 2,
  },
  contentSocial: {
    color: tokens.colors.textMuted, fontSize: tokens.type.caption,
    paddingHorizontal: tokens.spacing.sm, paddingBottom: tokens.spacing.sm,
  },
  // --- Griglia poster (Cerca / stagionali) ---
  gridContainer: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm,
  },
  gridCard: {
    width: '48%', backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg,
    borderWidth: 1, borderColor: tokens.colors.borderStrong, marginBottom: tokens.spacing.md,
    overflow: 'hidden',
    elevation: 3, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
  },
  gridCoverWrap: { width: '100%', height: 200, overflow: 'hidden' },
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
  // --- Card recensione ---
  reviewCard: {
    width: 250, marginRight: tokens.spacing.sm, backgroundColor: tokens.colors.bgSurface,
    borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.colors.borderStrong,
    padding: tokens.spacing.md,
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28, shadowRadius: 4,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  reviewAuthor: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, fontWeight: '600' },
  reviewScore: {
    color: tokens.colors.accentSecondary, fontSize: tokens.type.small, fontWeight: '700',
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm,
    paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden',
  },
  reviewBody: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, lineHeight: 19 },
  reviewDate: { color: tokens.colors.textMuted, fontSize: tokens.type.caption, marginTop: 6 },
  // --- Card thread/discussione ---
  threadCard: {
    width: 240, marginRight: tokens.spacing.sm, backgroundColor: tokens.colors.bgSurface,
    borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.colors.borderStrong,
    padding: tokens.spacing.md,
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28, shadowRadius: 4,
  },
  threadTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, fontWeight: '600', marginBottom: 4 },
  threadMeta: { color: tokens.colors.textSecondary, fontSize: tokens.type.caption, marginBottom: 8 },
  threadFoot: { flexDirection: 'row', alignItems: 'center' },
  commentPill: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: tokens.colors.bgElevated,
    borderRadius: tokens.radius.xl, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: tokens.colors.borderSubtle,
  },
  commentPillText: { color: tokens.colors.textSecondary, fontSize: tokens.type.caption, marginLeft: 4 },
  // --- Card ranking (più votati) ---
  rankCard: {
    width: 150, marginRight: tokens.spacing.sm, backgroundColor: tokens.colors.bgSurface,
    borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.colors.borderStrong,
    padding: tokens.spacing.md,
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28, shadowRadius: 4,
  },
  rankNum: {
    color: tokens.colors.accentSecondary, fontSize: tokens.type.hero, fontWeight: '800',
    marginBottom: 4,
  },
  rankTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, fontWeight: '600', marginBottom: 4 },
  rankMeta: { color: tokens.colors.textSecondary, fontSize: tokens.type.caption },
  // --- Rating summary + distribuzioni ---
  ratingSummary: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: tokens.colors.bgSurface,
    borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.colors.borderStrong,
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm, marginBottom: tokens.spacing.sm,
    padding: tokens.spacing.md,
  },
  ratingBig: {
    color: tokens.colors.textPrimary, fontSize: 40, fontWeight: '800',
    marginRight: tokens.spacing.md,
  },
  ratingCol: { flex: 1 },
  ratingLabel: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginBottom: 6 },
  distRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  distLabel: { color: tokens.colors.textMuted, fontSize: tokens.type.caption, width: 22, textAlign: 'right' },
  distBarWrap: { flex: 1, backgroundColor: tokens.colors.bgElevated, borderRadius: 4, marginHorizontal: 6, height: 6, overflow: 'hidden' },
  distBar: { backgroundColor: tokens.colors.accentSecondary, height: 6, borderRadius: 4 },
  distCount: { color: tokens.colors.textMuted, fontSize: tokens.type.caption, width: 26 },
  // --- Vote chips ---
  voteRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  voteChip: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, minWidth: 34, alignItems: 'center',
    paddingVertical: 8, paddingHorizontal: 6, marginRight: 6, marginBottom: 6,
  },
  voteChipActive: { backgroundColor: tokens.colors.accentSecondary, borderColor: tokens.colors.accentSecondary },
  voteChipText: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, fontWeight: '600' },
  voteChipActiveText: { color: '#0B0D14', fontSize: tokens.type.small, fontWeight: '700' },
  // --- Spoiler shield ---
  spoilerBlock: {
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.lg, borderWidth: 1,
    borderColor: tokens.colors.borderSubtle, marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm, padding: tokens.spacing.md,
    alignItems: 'center', justifyContent: 'center', minHeight: 64,
  },
  spoilerLabel: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, textAlign: 'center' },
  spoilerIcon: { fontSize: 18, color: tokens.colors.accentSecondary, marginBottom: 4 },
  // --- Personaggi ---
  charGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    marginTop: tokens.spacing.sm,
  },
  charCard: {
    width: '31%', backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg,
    borderWidth: 1, borderColor: tokens.colors.borderStrong, marginBottom: tokens.spacing.sm,
    padding: tokens.spacing.xs, alignItems: 'center',
    elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3, shadowRadius: 3,
  },
  charImage: { width: '100%', height: 110, borderRadius: tokens.radius.sm, resizeMode: 'cover' },
  charName: { color: tokens.colors.textPrimary, fontSize: tokens.type.small, marginTop: 4, textAlign: 'center' },
  // --- Skeleton ---
  skeletonWrap: { marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.sm },
  skeletonBar: { backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, opacity: 0.5 },
  skeletonCard: { padding: tokens.spacing.sm, backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.lg },
  skeletonCover: { width: '100%', height: 120, backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.sm, opacity: 0.5, marginBottom: 6 },
  // --- Empty / error / toast ---
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: tokens.spacing.lg, marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.lg },
  emptyTitle: { color: tokens.colors.textPrimary, fontSize: tokens.type.section, fontWeight: '600', marginTop: tokens.spacing.sm },
  emptyBody: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 4, textAlign: 'center' },
  toast: {
    position: 'absolute', bottom: 90, left: tokens.spacing.md, right: tokens.spacing.md,
    backgroundColor: tokens.colors.bgElevated, borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md, paddingVertical: 10, borderWidth: 1,
    borderColor: tokens.colors.accentPrimary, elevation: 4,
    shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4,
  },
  toastText: { color: tokens.colors.textPrimary, fontSize: tokens.type.body, textAlign: 'center' },
  // --- Header animeoo (logo SVG+vettoriale, niente immagine pesante) ---
  appHeader: {
    width: '100%', backgroundColor: '#120E26', borderRadius: tokens.radius.lg,
    marginHorizontal: tokens.spacing.md, marginTop: tokens.spacing.md, overflow: 'hidden',
    borderWidth: 1, borderColor: tokens.colors.glassBorder,
  },
  headerGlow: {
    position: 'absolute', right: -70, top: -70, width: 190, height: 190, borderRadius: 95,
    backgroundColor: 'rgba(124,92,255,0.28)',
  },
  headerGlow2: {
    position: 'absolute', left: -50, bottom: -60, width: 150, height: 150, borderRadius: 75,
    backgroundColor: 'rgba(255,107,129,0.16)',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.md },
  headerLogo: { width: 56, height: 56, borderRadius: tokens.radius.md },
  headerTexts: { marginLeft: tokens.spacing.md, justifyContent: 'center' },
  headerName: { color: tokens.colors.textPrimary, fontSize: 27, fontWeight: '800', letterSpacing: 0.4 },
  headerNameAccent: { color: tokens.colors.accentSecondary, fontSize: 27, fontWeight: '800', letterSpacing: 0.4 },
  headerTagline: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 3 },
  headerSpark: { position: 'absolute', color: tokens.colors.accentSecondary, fontSize: 13 },
  headerSparkCyan: { position: 'absolute', color: tokens.colors.accentTertiary, fontSize: 10 },
  // --- Auto carousel (pausa-movimento-pausa, ciclo) ---
  autoClip: { overflow: 'hidden' },
  autoTrack: { flexDirection: 'row', paddingLeft: tokens.spacing.md },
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

// Copertina: immagine reale (AniList CDN) quando coverImageUrl presente, altrimenti
// placeholder deterministico con accento per-cover (stesso seed = stesso colore).
export function CoverThumb({ item }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  if (!item.coverImageUrl) {
    return el(View, { style: [styles.coverPlaceholder, { backgroundColor: coverAccentSoft(item.anilistId) }] },
      el(Text, { style: styles.coverText }, initial));
  }
  return el(Image, { source: { uri: item.coverImageUrl }, style: styles.coverImage });
}

export function AnimeCard({ item, onPress, rightSlot }) {
  const meta = `${item.year || '—'} · ${item.format || '—'} · ★ ${item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : '—'}`;
  return el(Pressable, { onPress, style: styles.card },
    el(View, { style: styles.row },
      el(CoverThumb, { item }),
      el(View, { style: styles.spacer },
        el(Text, { style: styles.cardTitle }, item.title || '—'),
        el(Text, { style: styles.cardMeta }, meta)),
      rightSlot || null));
}

// Badge voto sovrapposto alla copertina (usato in ContentCard/AnimeGridCard).
export function RatingBadge({ score }) {
  if (score === null || score === undefined) return null;
  return el(View, { style: styles.ratingChip },
    el(Text, { style: { color: tokens.colors.accentSecondary, fontSize: tokens.type.caption } }, '★'),
    el(Text, { style: styles.ratingChipText }, String(score)));
}

// Poster card verticale social: copertina + badge voto + titolo + meta community.
// NESSUN tasto Play: la card apre il dettaglio dove si votano/recensono.
export function ContentCard({ item, onPress }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  const meta = `${item.year || '—'} · ${item.format || '—'}`;
  const social = item.ratingCount ? `${item.ratingCount} ${s.detail.reviewsCount}` : null;
  const cover = item.coverImageUrl
    ? el(Image, { source: { uri: item.coverImageUrl }, style: styles.contentCover })
    : el(View, { style: [styles.contentCoverPlaceholder, { backgroundColor: coverAccentSoft(item.anilistId) }] },
        el(Text, { style: { fontSize: 32, color: '#FFFFFF', fontWeight: '700' } }, initial));
  const handlePress = onPress ? () => onPress(item.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.contentCard },
    el(View, { style: styles.contentCoverWrap },
      cover,
      el(RatingBadge, { score: item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : item.avgScore })),
    el(Text, { style: styles.contentTitle, numberOfLines: 1 }, item.title || '—'),
    el(Text, { style: styles.contentMeta }, meta),
    social ? el(Text, { style: styles.contentSocial }, social) : null);
}

// Card recensione community (riga orizzontale Home / lista detail).
export function ReviewCard({ review, onPress }) {
  const handlePress = onPress ? () => onPress(review.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.reviewCard },
    el(View, { style: styles.reviewHeader },
      el(Text, { style: styles.reviewAuthor, numberOfLines: 1 }, review.author || '—'),
      el(Text, { style: styles.reviewScore }, `★ ${review.score}`)),
    el(Text, { style: styles.reviewBody, numberOfLines: 4 }, review.review || ''),
    review.createdAt ? el(Text, { style: styles.reviewDate }, review.createdAt) : null);
}

// Card discussione (thread community) con conteggio commenti.
export function ThreadCard({ thread, onPress }) {
  const handlePress = onPress ? () => onPress(thread.id) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.threadCard },
    el(Text, { style: styles.threadTitle, numberOfLines: 2 }, thread.title || '—'),
    el(Text, { style: styles.threadMeta, numberOfLines: 1 }, thread.animeTitle || thread.anilistId || ''),
    el(View, { style: styles.threadFoot },
      el(View, { style: styles.commentPill },
        el(Text, { style: { color: tokens.colors.accentTertiary, fontSize: tokens.type.caption } }, '💬'),
        el(Text, { style: styles.commentPillText }, `${thread.commentCount || 0}`))));
}

// Card ranking "più votati": numero grande + titolo + voto medio + conteggio voti.
export function RankCard({ item, rank, onPress }) {
  const handlePress = onPress ? () => onPress(item.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.rankCard },
    el(Text, { style: styles.rankNum }, `#${rank}`),
    el(Text, { style: styles.rankTitle, numberOfLines: 2 }, item.title || '—'),
    el(Text, { style: styles.rankMeta }, `★ ${item.avgScore} · ${item.ratingCount || 0} ${s.detail.votesLabel}`));
}

// Rating summary community: voto medio grande + distribuzione 1-10 a barre.
export function RatingSummary({ stats }) {
  if (!stats) return null;
  const avg = stats.avgScore !== null && stats.avgScore !== undefined ? Number(stats.avgScore).toFixed(1) : '—';
  const dist = stats.distribution || [];
  const max = Math.max(1, ...dist);
  return el(View, { style: styles.ratingSummary },
    el(Text, { style: styles.ratingBig }, avg),
    el(View, { style: styles.ratingCol },
      el(Text, { style: styles.ratingLabel }, `${stats.ratingCount || 0} ${s.detail.votesLabel}`),
      dist.map((count, idx) => el(View, { key: idx, style: styles.distRow },
        el(Text, { style: styles.distLabel }, String(dist.length - idx)),
        el(View, { style: styles.distBarWrap },
          el(View, { style: [styles.distBar, { width: `${Math.round((count / max) * 100)}%` }] })),
        el(Text, { style: styles.distCount }, String(count))))));
}

// Chips voto rapido 1-10 (stile AniList): tap = vota.
export function VoteChips({ value = 0, onVote, max = 10 }) {
  return el(View, { style: styles.voteRow },
    Array.from({ length: max }, (_, i) => {
      const n = i + 1;
      const active = n === Number(value);
      return el(Pressable, {
        key: n, style: [styles.voteChip, active ? styles.voteChipActive : null],
        onPress: onVote ? () => onVote(n) : undefined,
      }, el(Text, { style: active ? styles.voteChipActiveText : styles.voteChipText }, String(n)));
    }));
}

// Spoiler Shield: blocco cliccabile che rivela il contenuto (blur → tap).
// Usato per commenti/spoiler per episodio: "Spoiler Ep. N · Tocca per rivelare".
export function SpoilerBlock({ label, icon = '🔒', onReveal, children }) {
  if (!onReveal) return el(View, null, children);
  return el(Pressable, { onPress: onReveal, style: styles.spoilerBlock },
    el(Text, { style: styles.spoilerIcon }, icon),
    el(Text, { style: styles.spoilerLabel }, label));
}

// HeroBanner v2: backdrop + overlay + titolo/meta + stats social (★ voto, recensioni).
// NESSUN CTA "Play": il banner è interamente premibile e apre il dettaglio.
export function HeroBanner({ item, onPress, onInfo }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);
  if (!item) return null;
  const meta = `${item.year || '—'} · ${item.format || '—'}`;
  const cover = item.bannerImageUrl || item.coverImageUrl;
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  const score = item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : item.avgScore;
  const handlePress = () => {
    const id = item.anilistId;
    if (onPress) onPress(id); else if (onInfo) onInfo(id);
  };
  return el(Animated.View, { style: [{ opacity }, styles.heroWrap] },
    el(Pressable, { onPress: handlePress, style: { flex: 1 } },
      cover
        ? el(Image, { source: { uri: cover }, style: styles.heroImage })
        : el(View, { style: [styles.heroPlaceholder, { backgroundColor: coverAccentSoft(item.anilistId) }] },
            el(Text, { style: { fontSize: 56, color: '#FFFFFF', fontWeight: '700' } }, initial)),
      el(View, { style: styles.heroOverlay }),
      el(View, { style: styles.heroContent },
        el(Text, { style: styles.heroTitle, numberOfLines: 2 }, item.title || '—'),
        el(Text, { style: styles.heroMeta }, meta),
        el(View, { style: styles.heroSocial },
          score !== null && score !== undefined
            ? el(View, { style: styles.heroStat },
                el(Text, { style: { color: tokens.colors.accentSecondary, fontSize: tokens.type.small } }, '★'),
                el(Text, { style: styles.heroStatText }, ` ${score}`))
            : null,
          item.ratingCount ? el(View, { style: styles.heroStat },
            el(Text, { style: styles.heroStatText }, `${item.ratingCount} ${s.detail.votesLabel}`)) : null,
          item.commentCount ? el(View, { style: styles.heroStat },
            el(Text, { style: styles.heroStatText }, `${item.commentCount} 💬`)) : null),
        item.description ? el(Text, { style: styles.heroSynopsis, numberOfLines: 3 }, item.description) : null)));
}

// Logo animeoo (SVG vettoriale inline: zero peso, zero dipendenze): badge gradiente
// viola→rosa, "oo" come occhi anime (pupille +highlight), sparkle ambra.
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
  + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
  + '<stop offset="0" stop-color="#7C5CFF"/>'
  + '<stop offset="0.55" stop-color="#C026D3"/>'
  + '<stop offset="1" stop-color="#FF6B81"/>'
  + '</linearGradient></defs>'
  + '<rect width="96" height="96" rx="24" fill="url(#g)"/>'
  + '<ellipse cx="34" cy="55" rx="13" ry="15" fill="#FFFFFF"/>'
  + '<ellipse cx="62" cy="55" rx="13" ry="15" fill="#FFFFFF"/>'
  + '<circle cx="36" cy="57" r="6" fill="#3B1D77"/>'
  + '<circle cx="64" cy="57" r="6" fill="#3B1D77"/>'
  + '<circle cx="38.5" cy="53.5" r="2.1" fill="#FFFFFF"/>'
  + '<circle cx="66.5" cy="53.5" r="2.1" fill="#FFFFFF"/>'
  + '<path d="M75 9 L77.6 15.4 L84 18 L77.6 20.6 L75 27 L72.4 20.6 L66 18 L72.4 15.4 Z" fill="#FFB454"/>'
  + '<path d="M19 19 L20.6 22.4 L24 24 L20.6 25.6 L19 29 L17.4 25.6 L14 24 L17.4 22.4 Z" fill="#FFB454" opacity="0.75"/>'
  + '</svg>';
const LOGO_URI = 'data:image/svg+xml;utf8,' + encodeURIComponent(LOGO_SVG);

// Header brand animeoo: logo + nome ("oo" in ambra) + tagline + sparkles.
// Leggerissimo (niente immagine raster): niente "affanno" di caricamento.
export function AppHeader() {
  return el(View, { style: styles.appHeader },
    el(View, { style: styles.headerGlow }),
    el(View, { style: styles.headerGlow2 }),
    el(View, { style: styles.headerRow },
      el(Image, { source: { uri: LOGO_URI }, style: styles.headerLogo }),
      el(View, { style: styles.headerTexts },
        el(Text, { style: styles.headerName },
          'anime', el(Text, { style: styles.headerNameAccent }, 'oo')),
        el(Text, { style: styles.headerTagline }, s.brand.tagline))),
    el(Text, { style: [styles.headerSpark, { top: 12, right: 30 }] }, '✦'),
    el(Text, { style: [styles.headerSparkCyan, { top: 42, right: 66 }] }, '✦'),
    el(Text, { style: [styles.headerSpark, { bottom: 12, left: '45%', fontSize: 9, opacity: 0.7 }] }, '✦'));
}

// SectionHeader: titolo sezione + sottotitolo opzionale + link "Vedi tutto".
export function SectionHeader({ title, subtitle, onSeeAll, seeAllLabel }) {
  return el(View, { style: styles.rowHeader },
    el(View, {},
      el(Text, { style: styles.rowTitle }, title),
      subtitle ? el(Text, { style: { color: tokens.colors.textSecondary, fontSize: tokens.type.small, marginTop: 2 } }, subtitle) : null),
    onSeeAll ? el(Pressable, { onPress: onSeeAll }, el(Text, { style: styles.rowSeeAll }, seeAllLabel || 'Vedi tutto')) : null);
}

// ContentRow: riga carousel orizzontale con SectionHeader + ContentCard.
export function ContentRow({ title, items, onPress, onSeeAll, seeAllLabel, subtitle, renderCard }) {
  if (!items || items.length === 0) return null;
  const Card = renderCard || ContentCard;
  return el(View, { style: styles.rowSection },
    el(SectionHeader, { title, subtitle, onSeeAll, seeAllLabel }),
    el(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: styles.rowScroll },
      items.map((it, i) => el(Card, { key: it.anilistId || it.id || i, item: it, index: i, onPress }))));
}

// Auto carousel: scorrimento piano a step (pausa-movimento-pausa-…), poi retour al
// primo con lo stesso ritmo, e ciclo. Le card restano premibili (aprono il dettaglio).
export function AutoCarousel({ title, subtitle, items, onPress, cardWidth = 128, gap = 8, moveMs = 650, pauseMs = 1400 }) {
  const list = items || [];
  const x = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (list.length < 2) return undefined;
    let cancelled = false;
    let timer = null;
    const step = cardWidth + gap;
    // Sequenza: avanti 1..n-1, poi indietro n-2..0 (ciclo), ripetuta.
    const seq = [];
    for (let i = 1; i < list.length; i++) seq.push(i);
    for (let i = list.length - 2; i >= 0; i--) seq.push(i);
    let idx = 0;
    x.setValue(0);
    const tick = () => {
      if (cancelled) return;
      Animated.timing(x, { toValue: -(seq[idx % seq.length] * step), duration: moveMs, useNativeDriver: true }).start(() => {
        if (cancelled) return;
        timer = setTimeout(() => { idx += 1; tick(); }, pauseMs);
      });
    };
    timer = setTimeout(tick, pauseMs);
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [list.length, cardWidth, gap, moveMs, pauseMs]);
  if (!list.length) return null;
  return el(View, { style: styles.rowSection },
    el(SectionHeader, { title, subtitle }),
    el(View, { style: styles.autoClip },
      el(Animated.View, { style: [styles.autoTrack, { transform: [{ translateX: x }] }] },
        list.map((it, i) => el(ContentCard, {
          key: it.anilistId || i, item: it,
          onPress: onPress ? () => onPress(it.anilistId) : undefined,
        })))));
}

// Poster card per griglia (Cerca/stagionali): copertina + badge voto + titolo/meta.
export function AnimeGridCard({ item, onPress }) {
  const initial = (item.title || '?').trim().charAt(0).toUpperCase();
  const meta = `${item.year || '—'} · ${item.format || '—'}`;
  const score = item.averageScore !== null && item.averageScore !== undefined ? item.averageScore : item.avgScore;
  const cover = item.coverImageUrl
    ? el(Image, { source: { uri: item.coverImageUrl }, style: styles.gridCover })
    : el(View, { style: [styles.gridCoverPlaceholder, { backgroundColor: coverAccentSoft(item.anilistId) }] },
        el(Text, { style: { fontSize: 36, color: '#FFFFFF', fontWeight: '700' } }, initial));
  const handlePress = onPress ? () => onPress(item.anilistId) : undefined;
  return el(Pressable, { onPress: handlePress, style: styles.gridCard },
    el(View, { style: styles.gridCoverWrap },
      cover,
      el(RatingBadge, { score })),
    el(Text, { style: styles.gridTitle, numberOfLines: 1 }, item.title || '—'),
    el(Text, { style: styles.gridMeta }, meta));
}

export function AnimeGrid({ items, onPress }) {
  return el(View, { style: styles.gridContainer },
    (items || []).map((it) => el(AnimeGridCard, { key: it.anilistId, item: it, onPress: onPress })));
}

// Rating a stelle interattivo (tap) e display. Stelle piene = ambra (rating color).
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
        color: i < filled ? tokens.colors.accentSecondary : tokens.colors.textMuted,
      },
    }, i < filled ? '★' : '☆'))));
}

// Micro-animation: fade-in (opacity).
export function FadeIn({ children, duration = 250, delay = 0 }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }).start();
  }, []);
  return el(Animated.View, { style: { opacity } }, children);
}

// Micro-animation: slide-up (translateY + opacity) per sezioni/liste.
export function SlideUp({ children, duration = 320, delay = 0, distance = 16 }) {
  const anim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration, delay, useNativeDriver: true }).start();
  }, []);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return el(Animated.View, { style: { opacity: anim, transform: [{ translateY }] } }, children);
}

// Placeholder "skeleton" durante il caricamento.
export function Skeleton({ width = '100%', height = 14, count = 4, style }) {
  return el(View, { style: [styles.skeletonWrap, style] },
    Array.from({ length: count }, (_, i) =>
      el(View, { key: i, style: [styles.skeletonBar, { width, height, marginTop: i ? 8 : 0 }] })));
}
export function SkeletonCard() {
  return el(View, { style: styles.skeletonCard },
    el(View, { style: styles.skeletonCover }),
    el(View, { style: [styles.skeletonBar, { width: '80%', height: 12 }] }),
    el(View, { style: [styles.skeletonBar, { width: '50%', height: 10, marginTop: 6 }] }));
}
export function SkeletonGrid({ count = 6 }) {
  return el(View, { style: styles.gridContainer },
    Array.from({ length: count }, (_, i) => el(View, { key: i, style: styles.gridCard }, el(SkeletonCard))));
}

// Empty-state illustrato con icona + messaggio + azione opzionale.
export function EmptyState({ icon = '📭', title, body, actionLabel, onAction }) {
  return el(View, { style: styles.emptyState },
    el(Text, { style: { fontSize: 44, marginBottom: tokens.spacing.sm } }, icon),
    el(Text, { style: styles.emptyTitle }, title),
    body ? el(Text, { style: styles.emptyBody }, body) : null,
    actionLabel ? el(Button, { label: actionLabel, onPress: onAction, primary: true }) : null);
}

// Error state curato: icona + messaggio + retry.
export function ErrorState({ message, onRetry }) {
  return el(View, { style: styles.emptyState },
    el(Text, { style: { fontSize: 40, marginBottom: tokens.spacing.sm, color: '#EF4444' } }, '⚠'),
    el(Text, { style: styles.emptyTitle }, s.common.error),
    el(Text, { style: styles.emptyBody }, message || ''),
    onRetry ? el(Button, { label: s.common.retry, onPress: onRetry, primary: true }) : null);
}

// Toast feedback leggero (in-app, non-blocking). Mount <ToastHost/> una volta in App.
let _toastListener = null;
export function showToast(message) {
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