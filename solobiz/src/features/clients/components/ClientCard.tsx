import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { formatIDR, formatShortDate } from '@/lib/format';
import { ClientWithStats } from '@/types/client';

interface ClientCardProps {
  item: ClientWithStats;
  onPress: (client: ClientWithStats) => void;
}

export function ClientCard({ item, onPress }: ClientCardProps) {
  const contactParts = [item.phone, item.email].filter(Boolean);

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      className="rounded-[22px] border border-borderSubtle bg-surface p-4 active:opacity-85"
    >
      {/* Top Row: Name + Company on left, Project count pill on right */}
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="font-semibold text-[15px] text-textPrimary"
          >
            {item.name}
          </Text>
          {item.companyName ? (
            <Text
              numberOfLines={1}
              className="mt-0.5 font-sans text-[12px] text-textSecondary"
            >
              {item.companyName}
            </Text>
          ) : null}
        </View>

        <View className="rounded-full border border-borderSubtle bg-surfaceElevated px-3 py-1">
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="font-medium text-[11px] text-textSecondary"
          >
            {item.projectCount} proyek
          </Text>
        </View>
      </View>

      {/* Contact Line */}
      {contactParts.length > 0 ? (
        <Text
          numberOfLines={1}
          className="mt-2 font-sans text-[12px] text-textMuted"
        >
          {contactParts.join(' • ')}
        </Text>
      ) : null}

      <View className="my-3 h-[1px] bg-borderSubtle" />

      {/* Bottom Row: Total Transaksi & Piutang / Status */}
      <View className="flex-row items-end justify-between gap-3">
        <View className="flex-1">
          <Text className="font-sans text-[11px] text-textMuted">
            Total Transaksi
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-0.5 font-semibold text-[14px] text-textPrimary"
          >
            {formatIDR(item.totalTransactionValue)}
          </Text>
          <Text className="mt-0.5 font-sans text-[11px] text-textMuted">
            {item.lastTransactionDate
              ? `Terakhir ${formatShortDate(item.lastTransactionDate)}`
              : 'Belum ada transaksi'}
          </Text>
        </View>

        <View className="items-end">
          {item.totalReceivables > 0 ? (
            <>
              <Text className="font-sans text-[11px] text-textMuted">
                Piutang
              </Text>
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="mt-0.5 font-bold text-[14px] text-brand"
              >
                {formatIDR(item.totalReceivables)}
              </Text>
            </>
          ) : item.projectCount > 0 ? (
            <Text className="font-semibold text-[13px] text-success">
              Lunas
            </Text>
          ) : (
            <Text className="font-medium text-[12px] text-textMuted">Baru</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
