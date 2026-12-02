import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { formatIDR } from '@/lib/format';
import { ActiveProjectHighlight } from '@/types/dashboard';

interface ActiveProjectCardProps {
  project: ActiveProjectHighlight | null;
  onPressDetail: (project: ActiveProjectHighlight) => void;
}

export function ActiveProjectCard({
  project,
  onPressDetail,
}: ActiveProjectCardProps) {
  if (!project) {
    return (
      <View className="mt-6">
        <Text className="mb-3 font-semibold text-[16px] text-textPrimary">
          Proyek Aktif
        </Text>
        <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
          <Text className="font-medium text-sm text-textSecondary">
            Belum ada proyek yang sedang dikerjakan saat ini.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="mt-6">
      <Text className="mb-3 font-semibold text-[16px] text-textPrimary">
        Proyek Aktif
      </Text>

      <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
        {/* Top Row: Project Name + Client on left, Category pill on right */}
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="font-bold text-[16px] text-textPrimary"
            >
              {project.projectName}
            </Text>
            <Text
              numberOfLines={1}
              className="mt-1 font-sans text-[12px] text-textSecondary"
            >
              {project.clientName}
            </Text>
          </View>

          <View className="rounded-full border border-borderSubtle bg-surfaceElevated px-3 py-1">
            <Text
              numberOfLines={1}
              className="font-medium text-[11px] text-textSecondary"
            >
              {project.categoryName}
            </Text>
          </View>
        </View>

        {/* Dashed Ember Connector Progress Visualization */}
        <View className="my-4 justify-center">
          <View className="h-8 w-full justify-center">
            <Svg width="100%" height={28} viewBox="0 0 300 28">
              <Line
                x1="14"
                y1="14"
                x2="286"
                y2="14"
                stroke="#32323D"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <Line
                x1="14"
                y1="14"
                x2={Math.max(14, 14 + (272 * project.progressPercent) / 100)}
                y2="14"
                stroke={COLORS.brand}
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              <Circle cx="14" cy="14" r="6" fill={COLORS.brand} fillOpacity={0.25} />
              <Circle cx="14" cy="14" r="3.5" fill={COLORS.brand} />
              <Circle cx="286" cy="14" r="6" fill="#2A2A35" />
              <Circle
                cx="286"
                cy="14"
                r="3.5"
                fill={project.progressPercent >= 100 ? COLORS.success : '#565666'}
              />
            </Svg>

            <View className="absolute self-center rounded-full border border-brand/40 bg-surfaceElevated px-3 py-1">
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="font-semibold text-[11px] text-brandLight"
              >
                {project.progressPercent}% Terbayar
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Row: Remaining Balance & Detail CTA */}
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="font-sans text-[11px] text-textMuted">
              Sisa Tagihan
            </Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="mt-0.5 font-bold text-[15px] text-brand"
            >
              {formatIDR(project.remainingAmount)}
            </Text>
          </View>

          <Pressable
            onPress={() => onPressDetail(project)}
            accessibilityRole="button"
            className="rounded-full bg-brand px-5 py-2.5 active:opacity-90"
            style={BRAND_GLOW_SHADOW}
          >
            <Text className="font-semibold text-[13px] text-white">
              Detail
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
