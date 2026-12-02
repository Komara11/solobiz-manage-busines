import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { ProjectStatusCounts } from '@/types/dashboard';

interface ProjectStatusSectionProps {
  counts: ProjectStatusCounts;
  onViewAll: () => void;
}

export function ProjectStatusSection({
  counts,
  onViewAll,
}: ProjectStatusSectionProps) {
  const items = [
    {
      label: 'Belum Mulai',
      value: counts.notStarted,
    },
    {
      label: 'Dikerjakan',
      value: counts.inProgress,
    },
    {
      label: 'Selesai',
      value: counts.completed,
    },
  ];

  return (
    <View className="mt-6">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="font-semibold text-[16px] text-textPrimary">
          Status Proyek
        </Text>
        <Pressable onPress={onViewAll} hitSlop={8} accessibilityRole="button">
          <Text className="font-medium text-[13px] text-brand">
            Lihat semua
          </Text>
        </Pressable>
      </View>

      <View className="flex-row gap-3">
        {items.map((item) => (
          <View
            key={item.label}
            className="flex-1 items-center justify-center rounded-[22px] border border-borderSubtle bg-surface py-5 px-2"
          >
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="font-bold text-[26px] text-textPrimary"
            >
              {item.value}
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[12px] text-textSecondary">
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
