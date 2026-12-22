// P08 mobile — design tokens "Cinema Dark" (ispirazione Netflix: nero cinematografico + accenti colorati).
// Non copia di Netflix: palette originale ma con la stessa profondità da streaming premium.
export const tokens = {
  colors: {
    bgBase: '#08090E',        // nero cinematografico profondo
    bgSurface: '#15171F',     // superficie card
    bgElevated: '#21242E',    // elevation (chips, input, toast)
    textPrimary: '#FFFFFF',   // bianco puro per max contrasto
    textSecondary: '#B3BAC8', // secondario leggibile
    textMuted: '#7C8497',     // tertiary/mute
    accentPrimary: '#E50914',    // rosso streaming (CTA, hero, active) — accento colorato #1
    accentPrimarySoft: '#FF4149', // variante rossa per testo piccolo su dark
    accentSecondary: '#F5B84B',   // oro/amber (rating, highlight) — accento colorato #2
    accentTertiary: '#1DD5C4',    // teal (info/link) — accento colorato #3
    statusPlanned: '#6C5CE7',     // indigo
    statusOngoing: '#E50914',     // rosso
    statusDone: '#34D399',        // verde
    success: '#34D399',
    warning: '#F5B84B',
    danger: '#EF4444',
    borderSubtle: '#242833',
    borderStrong: '#343A47',      // bordo visibile per card/elevazione
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 6, md: 10, lg: 16, xl: 22 },
  // Scala tipografica ricca: hero/banner grandi, section per righe, body per card.
  type: { caption: 11, small: 12, body: 14, subtitle: 15, title: 18, section: 20, hero: 28, display: 34 },
};

// Mapping light — per futuro switch tema (coerente col cinema dark).
export const lightColors = {
  bgBase: '#F5F6FA',
  bgSurface: '#FFFFFF',
  bgElevated: '#EDEEF4',
  textPrimary: '#12131A',
  textSecondary: '#565E6E',
  textMuted: '#8990A0',
  accentPrimary: '#D00211',
  accentPrimarySoft: '#E22332',
  accentSecondary: '#C99334',
  accentTertiary: '#0E9C8F',
  statusPlanned: '#5A4BD3',
  statusOngoing: '#D00211',
  statusDone: '#1BA876',
  success: '#1BA876',
  warning: '#C99334',
  danger: '#D93025',
  borderSubtle: '#E2E4EC',
};