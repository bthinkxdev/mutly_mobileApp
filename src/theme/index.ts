import { Platform } from 'react-native';

export const Colors = {
  // Brand
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryLight: '#EEF2FF',
  primaryMid: '#818CF8',

  // Backgrounds
  bgApp: '#F1F5F9',
  bgCard: '#FFFFFF',
  bgInput: '#F8FAFC',
  bgInputFocused: '#FFFFFF',

  // Text hierarchy
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  textPlaceholder: '#CBD5E1',

  // Borders
  border: '#E2E8F0',
  borderFocus: '#6366F1',
  borderError: '#F43F5E',

  // Status
  statusPlaced:    { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
  statusConfirmed: { bg: '#DBEAFE', text: '#1D4ED8', dot: '#3B82F6' },
  statusShipped:   { bg: '#EDE9FE', text: '#5B21B6', dot: '#8B5CF6' },
  statusDelivered: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
  statusCancelled: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' },

  // KPI card palette
  kpi: [
    { bg: '#6366F1', shade: '#4F46E5', icon: '#C7D2FE' },
    { bg: '#0EA5E9', shade: '#0284C7', icon: '#BAE6FD' },
    { bg: '#10B981', shade: '#059669', icon: '#A7F3D0' },
    { bg: '#F59E0B', shade: '#D97706', icon: '#FDE68A' },
    { bg: '#EF4444', shade: '#DC2626', icon: '#FECACA' },
    { bg: '#8B5CF6', shade: '#7C3AED', icon: '#DDD6FE' },
  ],

  // Semantic
  danger:    '#EF4444',
  dangerBg:  '#FEF2F2',
  success:   '#10B981',
  successBg: '#D1FAE5',
  warning:   '#F59E0B',
  warningBg: '#FFFBEB',
};

export const Shadow = {
  xs: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
    default: { elevation: 1 },
  })!,
  sm: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
    default: { elevation: 2 },
  })!,
  md: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOpacity: 0.10, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } },
    default: { elevation: 4 },
  })!,
  lg: Platform.select({
    ios: { shadowColor: '#0F172A', shadowOpacity: 0.14, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },
    default: { elevation: 8 },
  })!,
  colored: (color: string) => Platform.select({
    ios: { shadowColor: color, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
    default: { elevation: 6 },
  })!,
};

export const Radius = {
  xs:  8,
  sm:  12,
  md:  16,
  lg:  20,
  xl:  24,
  full: 999,
};

export const Spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 32,
};

export const Typography = {
  displayLg: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.5 },
  displayMd: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.3 },
  h1:        { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.2 },
  h2:        { fontSize: 20, fontWeight: '700' as const },
  h3:        { fontSize: 17, fontWeight: '600' as const },
  bodyLg:    { fontSize: 16, fontWeight: '400' as const },
  bodyMd:    { fontSize: 15, fontWeight: '400' as const },
  bodySm:    { fontSize: 14, fontWeight: '400' as const },
  labelLg:   { fontSize: 14, fontWeight: '600' as const },
  labelMd:   { fontSize: 13, fontWeight: '600' as const },
  labelSm:   { fontSize: 12, fontWeight: '600' as const },
  caption:   { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.4 },
};
