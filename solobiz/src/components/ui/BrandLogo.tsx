import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';

interface BrandLogoProps {
  size?: number;
}

/**
 * Minimalist geometric SoloBiz emblem inspired by the glowing dark/orange
 * emblem treatment in the reference UI.
 */
export function BrandLogo({ size = 44 }: BrandLogoProps) {
  const iconSize = Math.round(size * 0.56);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.34),
          backgroundColor: COLORS.surfaceElevated,
          borderWidth: 1,
          borderColor: 'rgba(242, 92, 25, 0.38)',
          alignItems: 'center',
          justifyContent: 'center',
        },
        BRAND_GLOW_SHADOW,
      ]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <Defs>
          <LinearGradient id="solobizCubeTop" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={COLORS.brandLight} />
            <Stop offset="100%" stopColor={COLORS.brand} />
          </LinearGradient>
        </Defs>
        {/* Top isometric facet */}
        <Path
          d="M12 2.5L20 7.1L12 11.7L4 7.1L12 2.5Z"
          fill="url(#solobizCubeTop)"
        />
        {/* Left isometric facet */}
        <Path
          d="M4 8.7L11.2 12.9V21.3L4 17.1V8.7Z"
          fill={COLORS.brand}
          fillOpacity={0.82}
        />
        {/* Right isometric facet */}
        <Path
          d="M20 8.7L12.8 12.9V21.3L20 17.1V8.7Z"
          fill={COLORS.brandLight}
          fillOpacity={0.55}
        />
      </Svg>
    </View>
  );
}
