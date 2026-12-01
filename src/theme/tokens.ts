const light = {
  background: '#F4F1EA',
  surface: '#FFFFFF',
  surfaceAlt: '#ECE7DC',
  imageBg: '#EEE9DF',
  ink: '#17161A',
  inkMuted: '#6B6760',
  inkFaint: '#A39E95',
  line: '#E2DCCF',
  accent: '#FF5A36',
  accentSoft: '#FFE3DA',
  onAccent: '#FFFFFF',
  success: '#2F9E6A',
  successSoft: '#DDF3E8',
  warning: '#C98100',
  warningSoft: '#FCEFD2',
  danger: '#D93B3B',
  dangerSoft: '#FBE1E1',
  info: '#3B6FD9',
  infoSoft: '#E0E9FB',
  skeleton: '#E6E0D4',
  skeletonHighlight: '#F3EFE7',
  overlay: 'rgba(23, 22, 26, 0.45)',
};

type Palette = typeof light;

const dark: Palette = {
  background: '#121113',
  surface: '#1C1B1E',
  surfaceAlt: '#26242A',
  imageBg: '#232126',
  ink: '#F3EFE7',
  inkMuted: '#A29D94',
  inkFaint: '#6E6A64',
  line: '#2E2C31',
  accent: '#FF6B4A',
  accentSoft: '#3A211B',
  onAccent: '#FFFFFF',
  success: '#4CC38A',
  successSoft: '#17301F',
  warning: '#F0B140',
  warningSoft: '#33280F',
  danger: '#F06A6A',
  dangerSoft: '#3A1818',
  info: '#7EA3F2',
  infoSoft: '#18233A',
  skeleton: '#26242A',
  skeletonHighlight: '#322F36',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 };

const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 };

const type = {
  display: { fontSize: 32, lineHeight: 36, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 17, fontWeight: '500' },
  micro: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.4 },
  mono: { fontSize: 12, lineHeight: 17, fontFamily: 'Menlo' },
} as const;

const palettes = { light, dark };

export { palettes, radius, space, type };
export type { Palette };
