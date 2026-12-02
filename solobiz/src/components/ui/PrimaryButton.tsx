import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';

interface PrimaryButtonProps {
  title: string;
  subtitle?: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  showArrowBadge?: boolean;
}

/**
 * Tactile vibrant orange pill button with optional circular arrow badge,
 * channeling the primary CTA button from the Muzli dark UI reference.
 */
export function PrimaryButton({
  title,
  subtitle,
  onPress,
  loading = false,
  disabled = false,
  showArrowBadge = false,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      className={`w-full flex-row items-center justify-between rounded-full bg-brand px-3 py-2.5 ${
        isDisabled ? 'opacity-65' : 'active:opacity-90'
      }`}
      style={[
        { minHeight: 58 },
        !isDisabled ? BRAND_GLOW_SHADOW : undefined,
      ]}
    >
      {showArrowBadge ? (
        <View
          className="h-10 w-10 items-center justify-center rounded-full bg-white"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.brand} />
          ) : (
            <ArrowRight size={19} color={COLORS.brand} strokeWidth={2.4} />
          )}
        </View>
      ) : (
        <View className="w-4" />
      )}

      <View className="flex-1 items-center justify-center px-3">
        {loading && !showArrowBadge ? (
          <ActivityIndicator size="small" color={COLORS.textPrimary} />
        ) : (
          <>
            <Text className="font-semibold text-[16px] text-white">
              {loading ? 'Memproses...' : title}
            </Text>
            {subtitle ? (
              <Text className="mt-0.5 text-[11px] font-sans text-white/80">
                {subtitle}
              </Text>
            ) : null}
          </>
        )}
      </View>

      <View className={showArrowBadge ? 'w-10' : 'w-4'} />
    </Pressable>
  );
}
