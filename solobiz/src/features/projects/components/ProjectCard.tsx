import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { COLORS } from '@/constants/theme';
import { formatIDR } from '@/lib/format';
import { PROJECT_STATUS_META, ProjectItem } from '@/types/project';

interface ProjectCardProps {
  item: ProjectItem;
  onPress: (item: ProjectItem) => void;
}

export function ProjectCard({ item, onPress }: ProjectCardProps) {
  const statusMeta = PROJECT_STATUS_META[item.status];
  const progressPercent =
    item.agreedPrice > 0
      ? Math.min(100, Math.round((item.paidAmount / item.agreedPrice) * 100))
      : 0;

  const progressColor =
    item.paymentStatus === 'paid' ? COLORS.success : COLORS.brand;

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      className="rounded-[22px] border border-borderSubtle bg-surface p-4 active:opacity-85"
    >
      {/* Top Row: Project Name + Status Pill */}
      <View className="flex-row items-center justify-between gap-3">
        <Text
          numberOfLines={1}
          className="flex-1 font-semibold text-[15px] text-textPrimary"
        >
          {item.projectName}
        </Text>

        <View
          className="rounded-full px-2.5 py-1"
          style={{ backgroundColor: statusMeta.bgColor }}
        >
          <Text
            className="font-semibold text-[11px]"
            style={{ color: statusMeta.color }}
          >
            {statusMeta.label}
          </Text>
        </View>
      </View>

      {/* Subtitle: Client & Category */}
      <Text
        numberOfLines={1}
        className="mt-1 font-sans text-[12px] text-textSecondary"
      >
        {item.clientName} • {item.categoryName}
      </Text>

      {/* Slim Payment Progress Bar */}
      <View className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surfaceElevated">
        <View
          style={{
            width: `${progressPercent}%`,
            height: '100%',
            backgroundColor: progressColor,
            borderRadius: 999,
          }}
        />
      </View>

      {/* Bottom Row: Contract Value & Remaining Balance */}
      <View className="mt-3 flex-row items-end justify-between gap-3">
        <View className="flex-1">
          <Text className="font-sans text-[11px] text-textMuted">
            Nilai Proyek
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-0.5 font-semibold text-[14px] text-textPrimary"
          >
            {formatIDR(item.agreedPrice)}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-0.5 font-sans text-[11px] text-textMuted"
          >
            Masuk {formatIDR(item.paidAmount)}
          </Text>
        </View>

        <View className="items-end">
          {item.status === 'Cancelled' ? (
            <Text className="font-medium text-[12px] text-textMuted">
              Dibatalkan
            </Text>
          ) : item.paymentStatus === 'paid' ? (
            <Text className="font-semibold text-[13px] text-success">
              Lunas
            </Text>
          ) : (
            <>
              <Text className="font-sans text-[11px] text-textMuted">
                Sisa Tagihan
              </Text>
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="mt-0.5 font-bold text-[14px] text-brand"
              >
                {formatIDR(item.remainingAmount)}
              </Text>
            </>
          )}
        </View>
      </View>
    </Pressable>
  );
}
