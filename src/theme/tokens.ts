// Every colour, size, radius, opacity and type style in the app. Components never write a
// raw number or hex code; they name a token, so a design change happens in one place and
// light and dark mode can't drift apart. Read colours through useTheme().

// #region Colours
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
  flash: '#FFB020',
  shadow: '#000000',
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
  flash: '#FFB020',
  shadow: '#000000',
};

const palettes = { light, dark };
// #endregion

// #region Spacing and sizes
const space = { xxs: 2, xs: 4, xsPlus: 6, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 };

const radius = { sm: 10, frame: 12, md: 16, lg: 22, xl: 28, pill: 999 };

const size = {
  hairline: 1,
  focusRing: 2,
  readingLineHeight: 23,
  progressBar: 2,
  dot: 7,
  inset: 3,
  heartRing: 18,
  icon: { xs: 12, sm: 14, card: 15, md: 16, lg: 18, default: 20, xl: 24, xxl: 26, hero: 40 },
  control: {
    pill: 26,
    action: 32,
    banner: 34,
    chip: 36,
    buttonSm: 38,
    buttonMd: 52,
    stepper: 30,
  },
  badge: { step: 22, notice: 28, tile: 40, line: 44, state: 64, hero: 84 },
  thumb: { xs: 56, sm: 76, md: 112, lg: 128 },
  skeleton: {
    caption: 10,
    line: 12,
    text: 14,
    price: 18,
    review: 88,
    row: 92,
    featured: 136,
    tile: 170,
  },
  minHeight: { cardTitle: 42, composer: 72 },
  column: { status: 34, stepperValue: 34, readable: 300 },
  layout: {
    headerBar: 52,
    headerPaddingBottom: 14,
    headerTitleInset: 64,
    tabBarClearance: 64,
    categoryOverlap: 110,
    cartFooter: 120,
    productFooter: 140,
  },
  hitSlop: { sm: 4, md: 6, lg: 8, xl: 10 },
  chipPlaceholders: [72, 96, 84, 110, 78],
  ticker: { row: 24, bar: 6, index: 36, price: 72, stat: 76 },
} as const;

// #endregion

// #region Opacity, elevation and type
const opacity = { previous: 0.5, pending: 0.7, disabled: 0.45, dimmed: 0.4 } as const;

const elevation = {
  toast: {
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
} as const;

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
// #endregion

export { elevation, opacity, palettes, radius, size, space, type };
export type { Palette };
