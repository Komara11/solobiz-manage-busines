import { ViewStyle } from 'react-native';

export const COLORS = {
  canvas: '#0A0A0C',
  surface: '#141418',
  surfaceElevated: '#1C1C22',
  surfaceSubtle: '#24242C',
  borderSubtle: '#23232A',
  brand: '#F25C19',
  brandLight: '#FF7A3D',
  brandMuted: 'rgba(242, 92, 25, 0.14)',
  textPrimary: '#FFFFFF',
  textSecondary: '#9A9AA6',
  textMuted: '#63636E',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerMuted: 'rgba(239, 68, 68, 0.12)',
} as const;

export const BRAND_GLOW_SHADOW: ViewStyle = {
  shadowColor: COLORS.brand,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.35,
  shadowRadius: 18,
  elevation: 8,
};
