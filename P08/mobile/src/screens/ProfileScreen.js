// P08 mobile — Profile screen: redesigned with stats, preferences, and quick actions.
// Guest view: login/register prompt. Auth view: rich profile with user data.
import * as React from 'react';
import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { useAuth } from '../auth.js';
import { api } from '../api.js';
import { s } from '../strings.js';
import { el, styles, tokens, Button, Chip, FadeIn, RefreshControl, showToast } from '../ui.js';

export default function ProfileScreen({ navigation }) {
  const auth = useAuth();
  const [user, setUser] = React.useState(null);
  const [genreChips, setGenreChips] = React.useState([]);
  const [editing, setEditing] = React.useState(false);
  const [editChips, setEditChips] = React.useState([]);
  const [savingPrefs, setSavingPrefs] = React.useState(false);
  const [libraryStats, setLibraryStats] = React.useState({ watched: 0, planned: 0, watching: 0 });
  const [loading, setLoading] = React.useState(true);

  const toggleEditChip = (g) => setEditChips((prev) => {
    if (prev.includes(g)) return prev.filter((x) => x !== g);
    if (prev.length >= 5) return prev; // max 5 generi (regola backend/onboarding)
    return [...prev, g];
  });

  const savePrefs = async () => {
    setSavingPrefs(true);
    try {
      await api.putPreferences({ genreChips: editChips, favoriteAnimeIds: [] });
      setGenreChips(editChips);
      setEditing(false);
      showToast(s.feedback.preferencesSaved);
    } catch (e) {
      Alert.alert(s.common.error, e && e.message ? e.message : String(e));
    } finally {
      setSavingPrefs(false);
    }
  };

  const loadData = React.useCallback(async () => {
    if (!auth.authed) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [meRes, prefsRes, libRes] = await Promise.all([
        api.me().catch(() => null),
        api.getPreferences().catch(() => null),
        api.libraryList().catch(() => ({ items: [] })),
      ]);
      setUser(meRes || auth.user || {});
      // Backend: { genreChips: [...], favoriteAnimeIds: [...], updatedAt } (404 se assente).
      setGenreChips((prefsRes && prefsRes.genreChips) || []);
      setEditChips((prefsRes && prefsRes.genreChips) || []);
      
      const libItems = (libRes && libRes.items) || [];
      // Status backend: 'planned' | 'watching' | 'done' (minuscolo).
      const watched = libItems.filter(i => i.status === 'done').length;
      const watching = libItems.filter(i => i.status === 'watching').length;
      const planned = libItems.filter(i => i.status === 'planned').length;
      setLibraryStats({ watched, watching, planned });
    } catch (e) {
      console.warn('Profile load error:', e);
    } finally {
      setLoading(false);
    }
  }, [auth.authed, auth.user]);

  React.useEffect(() => { loadData(); }, [loadData]);

  if (!auth.authed) {
    return el(View, { style: styles.screen },
      el(ScrollView, { contentContainerStyle: styles.pad },
        el(Text, { style: styles.title }, s.profile.guestTitle),
        el(Text, { style: styles.muted, marginBottom: tokens.spacing.md }, s.profile.guestBody),
        el(Button, { label: s.auth.signIn, primary: true, onPress: () => navigation.navigate('Auth') }),
        el(View, { marginTop: tokens.spacing.sm }),
        el(Button, { label: s.auth.register, onPress: () => navigation.navigate('Auth') })));
  }

  const displayName = (user && (user.displayName || user.email)) || '';
  const email = (user && user.email) || '';

  return el(View, { style: styles.screen },
    el(ScrollView, { contentContainerStyle: styles.pad, refreshControl: el(RefreshControl, { refreshing: loading, onRefresh: loadData, tintColor: tokens.colors.accentPrimary }) },
      // Header card with avatar placeholder + name/email
      el(FadeIn, {},
        el(View, { style: { backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.md, padding: tokens.spacing.md, marginBottom: tokens.spacing.md, alignItems: 'center' } },
          el(View, { style: { width: 64, height: 64, borderRadius: 32, backgroundColor: tokens.colors.accentPrimary, justifyContent: 'center', alignItems: 'center', marginBottom: tokens.spacing.sm } },
            el(Text, { style: { color: '#fff', fontSize: 28, fontWeight: 'bold' } }, displayName.charAt(0).toUpperCase())),
          el(Text, { style: { fontSize: tokens.type.title, fontWeight: 'bold', color: tokens.colors.textPrimary, marginBottom: tokens.spacing.xs } }, displayName),
          el(Text, { style: { fontSize: tokens.type.small, color: tokens.colors.textMuted } }, email))),

      // Stats section
      el(Text, { style: styles.sectionTitle }, s.profile.stats || 'Statistiche'),
      el(View, { style: { flexDirection: 'row', gap: tokens.spacing.sm, marginBottom: tokens.spacing.md } },
        el(View, { style: { flex: 1, backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.sm, padding: tokens.spacing.md, alignItems: 'center' } },
          el(Text, { style: { fontSize: tokens.type.title, fontWeight: 'bold', color: tokens.colors.accentPrimary } }, String(libraryStats.watched)),
          el(Text, { style: { fontSize: tokens.type.tiny, color: tokens.colors.textMuted } }, 'Visti')),
        el(View, { style: { flex: 1, backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.sm, padding: tokens.spacing.md, alignItems: 'center' } },
          el(Text, { style: { fontSize: tokens.type.title, fontWeight: 'bold', color: tokens.colors.accentPrimary } }, String(libraryStats.watching)),
          el(Text, { style: { fontSize: tokens.type.tiny, color: tokens.colors.textMuted } }, 'In corso')),
        el(View, { style: { flex: 1, backgroundColor: tokens.colors.bgSurface, borderRadius: tokens.radius.sm, padding: tokens.spacing.md, alignItems: 'center' } },
          el(Text, { style: { fontSize: tokens.type.title, fontWeight: 'bold', color: tokens.colors.accentPrimary } }, String(libraryStats.planned)),
          el(Text, { style: { fontSize: tokens.type.tiny, color: tokens.colors.textMuted } }, 'Da vedere'))),

      // Preferences section — read-only; "Modifica preferenze" → editing chip + salvataggio backend.
      el(View, {},
        el(Text, { style: styles.sectionTitle }, s.profile.preferences),
        !editing
          ? el(View, {},
              el(View, { style: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs, marginBottom: tokens.spacing.md } },
                genreChips.map((g) => el(Chip, { key: g, label: g, active: true })),
                genreChips.length === 0
                  ? el(Text, { style: { color: tokens.colors.textMuted, fontSize: tokens.type.small, marginBottom: tokens.spacing.sm } }, s.profile.noPreferences)
                  : null),
              el(Button, { label: s.profile.editPreferences, onPress: () => { setEditChips(genreChips.slice()); setEditing(true); } }))
          : el(View, {},
              el(View, { style: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs, marginBottom: tokens.spacing.md } },
                s.genreOptions.map((g) => el(Chip, { key: g, label: g, active: editChips.includes(g), onPress: () => toggleEditChip(g) }))),
              el(View, { style: { flexDirection: 'row', gap: tokens.spacing.sm } },
                el(Button, { label: savingPrefs ? s.common.saving : s.profile.savePreferences, onPress: savePrefs, primary: true }),
                el(Button, { label: s.profile.cancelEdit, onPress: () => { setEditChips(genreChips.slice()); setEditing(false); } })))),

      // Quick actions
      el(Text, { style: styles.sectionTitle }, s.profile.quickActions || 'Azioni rapide'),
      el(View, { style: { gap: tokens.spacing.sm, marginBottom: tokens.spacing.lg } },
        el(Button, { label: 'Cerca anime', onPress: () => navigation.navigate('Cerca') }),
        el(Button, { label: 'La mia libreria', onPress: () => navigation.navigate('Library') })),

      // Logout + marker versione ( diagnosica cache/deploy: l'utente può dire quale versione vede)
      el(Button, { label: s.profile.logout, onPress: () => auth.signOut() }),
      el(Text, { style: { color: tokens.colors.textMuted, fontSize: tokens.type.caption, textAlign: 'center', marginTop: tokens.spacing.md } }, s.common.version)));
}