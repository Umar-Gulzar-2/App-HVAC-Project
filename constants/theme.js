/**
 * HVAC Comply — Design System (Production, v2)
 *
 * Two distinct product identities in one codebase:
 * - ADMINISTRATOR (office/manager): navy-dominant, structured, data-forward.
 *   Professional SaaS dashboard feel (Stripe/Linear). Card-based metrics,
 *   management lists, review queues.
 * - TECHNICIAN (field/worker): teal-dominant, bold, action-forward.
 *   Field-service app feel (Jobber/ServiceTitan). Dominant action cards,
 *   large glove-friendly targets, glanceable unit info.
 *
 * Shared foundation: Material 3 + iOS HIG bottom tab bar (icon + label,
 * active pill), FAB for primary create, 8pt spacing grid, honest
 * loading/empty/error states, 48dp+ touch targets.
 *
 * Color story: deep navy = admin trust; teal = technician action;
 * slate neutrals = calm surfaces; amber = needs review; emerald = success.
 */

export const Colors = {
  // Brand — Admin (navy)
  primary: '#0F2A44',
  primaryDark: '#0A1E33',
  primaryLight: '#1E3D5F',
  primarySoft: '#EAF0F7',

  // Brand — Technician (teal)
  accent: '#0E9BB5',
  accentDark: '#0A7E94',
  accentLight: '#E0F4F8',
  accentSoft: '#F2FAFC',

  // Surfaces
  background: '#F6F8FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EFF3F7',
  border: '#E3EAF0',
  borderStrong: '#CBD5E1',

  // Text (4.5:1+ contrast on white)
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#8494A7',
  textInverse: '#FFFFFF',
  textInverseSecondary: 'rgba(255,255,255,0.75)',

  // Semantic
  success: '#047857',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',

  warning: '#B45309',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',

  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#1D4ED8',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',

  attention: '#92400E',
  attentionBg: '#FFFBEB',
  attentionBorder: '#FCD34D',

  // Chrome
  tabBarBg: '#FFFFFF',
  tabActive: '#0A7E94',
  tabInactive: '#8494A7',
  tabPill: '#E0F4F8',

  overlay: 'rgba(15, 23, 42, 0.45)',
  shadow: 'rgba(15, 23, 42, 0.06)',
  shadowStrong: 'rgba(15, 23, 42, 0.12)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
};

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const Typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6 },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 },
  subheading: { fontSize: 17, lineHeight: 23, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  captionStrong: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.1 },
  button: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  buttonSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  stat: { fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -0.8 },
};

export const Shadows = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 3,
  },
  lg: {
    shadowColor: Colors.shadowStrong,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 6,
  },
  fab: {
    shadowColor: 'rgba(14, 155, 181, 0.35)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const Layout = {
  screenPadding: 20,
  cardPadding: 16,
  minTouchTarget: 48,
  tabBarHeight: 68,
  maxContentWidth: 640,
};

export const Gradients = {
  navy: ['#1E3D5F', '#0F2A44', '#0A1E33'],
  teal: ['#12B5D1', '#0E9BB5', '#0A7E94'],
  navyTeal: ['#164E63', '#0F2A44'],
};

export const TileColors = {
  navy: { bg: '#EAF0F7', fg: '#0F2A44' },
  teal: { bg: '#E0F4F8', fg: '#0A7E94' },
  amber: { bg: '#FFFBEB', fg: '#B45309' },
  green: { bg: '#ECFDF5', fg: '#047857' },
  red: { bg: '#FEF2F2', fg: '#B91C1C' },
  slate: { bg: '#F1F5F9', fg: '#475569' },
  violet: { bg: '#F5F3FF', fg: '#6D28D9' },
};

export const Theme = { Colors, Spacing, Radius, Typography, Shadows, Layout, Gradients, TileColors };

export default Theme;
