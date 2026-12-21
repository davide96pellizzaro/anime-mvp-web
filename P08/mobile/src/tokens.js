// P08 mobile — design tokens "Tokyo Night" (P06 §5.3, dark-first con mapping light).
export const tokens = {
  colors: {
    bgBase: '#0F111A',
    bgSurface: '#1A1E2B',
    bgElevated: '#262C3D',   // M3d: più separation elevata vs surface
    textPrimary: '#F2F4F8',
    textSecondary: '#A6AFC2', // M3d: più contrasto sul secondary
    textMuted: '#7A8296',
    accentPrimary: '#FF6B81',   // Sakura Coral
    accentPrimarySoft: '#FF8FA0', // variante per testo piccolo su dark (contrasto)
    accentSecondary: '#6C5CE7',  // Indigo
    statusPlanned: '#6C5CE7',
    statusOngoing: '#FF6B81',
    statusDone: '#34D399',
    success: '#34D399',
    warning: '#F5B84B',
    danger: '#EF4444',
    borderSubtle: '#2A2F3D',
    borderStrong: '#3A4256',     // M3d: bordo più visibile per card/elevazione
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 6, md: 10, lg: 16 },
  // M3c: scala tipografica più ricca (hero/section/body/caption).
  type: { caption: 11, small: 12, body: 14, subtitle: 15, title: 18, section: 20, hero: 24 },
};

// Mapping light (P06 §5.3) — per futuro switch tema.
export const lightColors = {
  bgBase: '#F7F8FB',
  bgSurface: '#FFFFFF',
  bgElevated: '#F0F1F5',
  textPrimary: '#14161D',
  textSecondary: '#5A6270',
  textMuted: '#8A92A0',
  accentPrimary: '#E44B62',
  accentSecondary: '#5A4BD3',
  statusPlanned: '#5A4BD3',
  statusOngoing: '#E44B62',
  statusDone: '#1BA876',
  success: '#1BA876',
  warning: '#C99334',
  danger: '#D93025',
  borderSubtle: '#E3E5EC',
};