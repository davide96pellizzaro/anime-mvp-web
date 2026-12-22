// P08 mobile — design tokens v2 "Community Dark".
// Profondo blu-notte + superfici glass + accento dinamico per-cover (trick AniList:
// il colore dominante della copertina/titolo diventa l'accento della card).
// Zero dipendenze: solo stringhe CSS valide su web e native.

export const tokens = {
  colors: {
    bgBase: '#0B0D14',        // blu-notte profondo
    bgSurface: '#141826',     // superficie card (glass layer 1)
    bgElevated: '#1E2334',    // elevation (chips, input, toast)
    glass: 'rgba(148,163,255,0.055)',        // veil glass sopra le superfici
    glassBorder: 'rgba(148,163,255,0.12)',   // bordo glass delicato
    textPrimary: '#F4F6FF',   // bianco ghiacciato
    textSecondary: '#AEB5C8', // secondario leggibile
    textMuted: '#7A8296',     // tertiary/mute
    accentPrimary: '#7C5CFF',     // viola community (CTA, active, hero)
    accentPrimarySoft: '#9E86FF', // variante per testo piccolo su dark
    accentSecondary: '#FFB454',   // ambra (rating, voto, highlight)
    accentTertiary: '#4CC9F0',    // ciano (info/link)
    statusPlanned: '#7B6CF0',     // indigo
    statusOngoing: '#FF6B81',     // corallo
    statusDone: '#34D399',        // verde
    success: '#34D399',
    warning: '#FFB454',
    danger: '#EF4444',
    borderSubtle: '#222736',
    borderStrong: '#2D3345',      // bordo visibile per card/elevazione
    overlayDark: 'rgba(11,13,20,0.78)',      // overlay hero/spoiler
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 8, md: 12, lg: 18, xl: 24 },
  // Scala tipografica moderna: hero grande, section nette, body airy.
  type: { tiny: 11, caption: 11, small: 12, body: 14, subtitle: 15, title: 17, section: 20, hero: 26, display: 34 },
};

// --- Accento dinamico per-cover (hash deterministico → hue → hex) ---
// Stesso seed = stesso colore sempre (stabile tra render e sessioni).

function hashHue(seed) {
  const str = String(seed || '');
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % 360;
}

function hslToHex(h, sat, light) {
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0, g1 = 0, b1 = 0;
  if (hp < 1) { r1 = c; g1 = x; b1 = 0; }
  else if (hp < 2) { r1 = x; g1 = c; b1 = 0; }
  else if (hp < 3) { r1 = 0; g1 = c; b1 = x; }
  else if (hp < 4) { r1 = 0; g1 = x; b1 = c; }
  else if (hp < 5) { r1 = x; g1 = 0; b1 = c; }
  else { r1 = c; g1 = 0; b1 = x; }
  const m = light - c / 2;
  const hex2 = (v) => {
    const n = Math.round((v + m) * 255);
    return (n < 16 ? '0' : '') + n.toString(16);
  };
  return `#${hex2(r1)}${hex2(g1)}${hex2(b1)}`;
}

// Accento vivace (badge, bordo card, glow): saturazione alta, luminosità media.
export function coverAccent(seed) {
  return hslToHex(hashHue(seed), 0.62, 0.58);
}

// Accento tenue (sfondo chip/barre distribuzioni): stessa tinta, più scura.
export function coverAccentSoft(seed) {
  return hslToHex(hashHue(seed), 0.45, 0.2);
}

// Mapping light — per futuro switch tema (coerente col community dark).
export const lightColors = {
  bgBase: '#F5F6FA',
  bgSurface: '#FFFFFF',
  bgElevated: '#EDEEF4',
  textPrimary: '#12131A',
  textSecondary: '#565E6E',
  textMuted: '#8990A0',
  accentPrimary: '#6A4AE0',
  accentPrimarySoft: '#7E63E8',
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