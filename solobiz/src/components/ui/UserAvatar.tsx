import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { COLORS } from '@/constants/theme';
import { getInitials } from '@/lib/format';

export type AvatarPresetId =
  | 'initials'
  | 'founder'
  | 'creative'
  | 'developer'
  | 'fox'
  | 'prism';

export const DEFAULT_AVATAR_OPTIONS: { id: AvatarPresetId; label: string }[] = [
  { id: 'initials', label: 'Inisial' },
  { id: 'founder', label: 'Founder' },
  { id: 'creative', label: 'Kreator' },
  { id: 'developer', label: 'Dev' },
  { id: 'fox', label: 'Rubah' },
  { id: 'prism', label: 'Prisma' },
];

interface UserAvatarProps {
  avatarId?: AvatarPresetId;
  nameOrEmail?: string;
  size?: number;
  highlighted?: boolean;
}

function renderPresetSvg(avatarId: Exclude<AvatarPresetId, 'initials'>, size: number) {
  switch (avatarId) {
    case 'founder':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect width="48" height="48" fill="#1D1D24" />
          <Circle cx="24" cy="18" r="8.5" fill="#F2C6A0" />
          {/* Hair */}
          <Path
            d="M15.5 17C15.5 11.8 19.3 8.5 24 8.5C28.7 8.5 32.5 11.8 32.5 17C31 14.2 28 13.2 24 13.2C20 13.2 17 14.2 15.5 17Z"
            fill="#2C2523"
          />
          {/* Shoulders / Jacket */}
          <Path
            d="M8 48C9.5 37.5 15.8 31.5 24 31.5C32.2 31.5 38.5 37.5 40 48H8Z"
            fill="#2B2B36"
          />
          {/* Orange Collar Accent */}
          <Path d="M19.5 31.8L24 38.5L28.5 31.8H19.5Z" fill={COLORS.brand} />
        </Svg>
      );

    case 'creative':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect width="48" height="48" fill="#1E1B2E" />
          <Circle cx="36" cy="12" r="10" fill={COLORS.brand} fillOpacity={0.18} />
          {/* Back Hair */}
          <Circle cx="24" cy="19" r="11" fill="#3B241E" />
          {/* Face */}
          <Circle cx="24" cy="20" r="8" fill="#F4C7A8" />
          {/* Front Hair */}
          <Path
            d="M15.5 19C16 13.5 19.8 10.5 24.5 10.5C29 10.5 32 13.5 32.5 18C29.5 15.5 26 14.8 22.5 15.8C19.5 16.6 17.2 17.6 15.5 19Z"
            fill="#3B241E"
          />
          {/* Shirt */}
          <Path
            d="M9 48C10.5 37.8 16.2 32 24 32C31.8 32 37.5 37.8 39 48H9Z"
            fill={COLORS.brand}
          />
          <Circle cx="24" cy="34.5" r="3" fill="#1E1B2E" />
        </Svg>
      );

    case 'developer':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect width="48" height="48" fill="#132220" />
          {/* Hoodie */}
          <Path
            d="M8 48C9.8 37.2 16 31 24 31C32 31 38.2 37.2 40 48H8Z"
            fill="#1E3A34"
          />
          {/* Face */}
          <Circle cx="24" cy="19.5" r="8.5" fill="#E8B994" />
          {/* Hair */}
          <Path
            d="M15.5 18C15.8 12.2 19.6 9 24.2 9C28.8 9 32.2 12.2 32.5 17.5C29.5 14.8 26.8 14 24 14C20.5 14 17.5 15.2 15.5 18Z"
            fill="#1D1F24"
          />
          {/* Glasses */}
          <Rect
            x="16.8"
            y="17.2"
            width="6"
            height="4.4"
            rx="1.5"
            fill="#0A0A0C"
            fillOpacity={0.35}
            stroke={COLORS.brandLight}
            strokeWidth="1.4"
          />
          <Rect
            x="25.2"
            y="17.2"
            width="6"
            height="4.4"
            rx="1.5"
            fill="#0A0A0C"
            fillOpacity={0.35}
            stroke={COLORS.brandLight}
            strokeWidth="1.4"
          />
          <Path d="M22.8 19.2H25.2" stroke={COLORS.brandLight} strokeWidth="1.4" />
        </Svg>
      );

    case 'fox':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect width="48" height="48" fill="#121217" />
          {/* Ears */}
          <Path d="M11 12L19 18L13 26L11 12Z" fill={COLORS.brand} />
          <Path d="M37 12L29 18L35 26L37 12Z" fill={COLORS.brand} />
          {/* Head */}
          <Path
            d="M12 22L24 14L36 22L31 35L24 39L17 35L12 22Z"
            fill={COLORS.brandLight}
          />
          {/* Cheeks */}
          <Path d="M12 22L20 29L24 39L17 35L12 22Z" fill="#FFFFFF" fillOpacity={0.92} />
          <Path d="M36 22L28 29L24 39L31 35L36 22Z" fill="#FFFFFF" fillOpacity={0.92} />
          {/* Eyes & Nose */}
          <Circle cx="19" cy="24.5" r="1.6" fill="#121217" />
          <Circle cx="29" cy="24.5" r="1.6" fill="#121217" />
          <Path d="M22 33.5H26L24 36.2L22 33.5Z" fill="#121217" />
        </Svg>
      );

    case 'prism':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id="prismTop" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={COLORS.brandLight} />
              <Stop offset="100%" stopColor={COLORS.brand} />
            </LinearGradient>
          </Defs>
          <Rect width="48" height="48" fill="#14141A" />
          <Circle cx="24" cy="24" r="16" fill={COLORS.brand} fillOpacity={0.1} />
          <Path d="M24 10L36 18L24 25L12 18L24 10Z" fill="url(#prismTop)" />
          <Path
            d="M12 19.5L23.2 26.2V38L12 31.3V19.5Z"
            fill={COLORS.brand}
            fillOpacity={0.85}
          />
          <Path
            d="M36 19.5L24.8 26.2V38L36 31.3V19.5Z"
            fill={COLORS.brandLight}
            fillOpacity={0.55}
          />
        </Svg>
      );
  }
}

export function UserAvatar({
  avatarId = 'initials',
  nameOrEmail = 'Owner',
  size = 44,
  highlighted = false,
}: UserAvatarProps) {
  const fontSize = Math.max(12, Math.round(size * 0.34));

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: COLORS.surfaceElevated,
        borderWidth: highlighted ? 2 : 1.2,
        borderColor: highlighted ? COLORS.brand : 'rgba(242, 92, 25, 0.38)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {avatarId === 'initials' ? (
        <Text
          style={{ fontSize }}
          className="font-bold text-brand"
        >
          {getInitials(nameOrEmail)}
        </Text>
      ) : (
        renderPresetSvg(avatarId, size)
      )}
    </View>
  );
}
