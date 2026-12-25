export const Colors = {
  // Sunny Playground warm palette
  cream: '#FFF8EC',
  creamDeep: '#FCEFD8',
  surface: '#FFFFFF',
  ink: '#2E294E',
  inkSoft: '#635D80',
  inkMuted: '#9A93B2',

  // Primary playful accents
  sunshine: '#FFC93C',
  sunshineDark: '#E5A615',
  sky: '#4CC9F0',
  skyDark: '#26A2D1',
  coral: '#FF7062',
  coralDark: '#E04C3D',
  mint: '#3ED598',
  mintDark: '#23B278',
  lavender: '#9B72FF',
  lavenderDark: '#7B4FE6',
  berry: '#FF6B9D',
  berryDark: '#E24B7F',
  tangerine: '#FF9F43',
  tangerineDark: '#E07F20',

  // Borders & shadows
  border: '#F2E5CF',
  shadow: '#2E294E',
  successBg: '#E6FAF1',
  warnBg: '#FFF3D6',
  danger: '#E55050',
} as const;

export const CardPalette = [
  { color: '#FF7062', tint: '#FFEAE7' }, // coral
  { color: '#4CC9F0', tint: '#E6F7FD' }, // sky
  { color: '#3ED598', tint: '#E5FAF1' }, // mint
  { color: '#FF9F43', tint: '#FFF1E3' }, // tangerine
  { color: '#9B72FF', tint: '#F1EBFF' }, // lavender
  { color: '#FF6B9D', tint: '#FFEBF2' }, // berry
  { color: '#FFC93C', tint: '#FFF7DF' }, // sunshine
] as const;

export const TraceColors = [
  '#FF7062',
  '#4CC9F0',
  '#3ED598',
  '#9B72FF',
  '#FF9F43',
  '#2E294E',
] as const;

export const Radii = {
  sm: 14,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999,
} as const;
