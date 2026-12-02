import React from 'react';
import { Text, View } from 'react-native';

import { formatCompactIDR, formatIDR } from '@/lib/format';
import { FinancialOverview } from '@/types/dashboard';

interface FinancialHeroCardProps {
  financial: FinancialOverview;
}

export function FinancialHeroCard({ financial }: FinancialHeroCardProps) {
  return (
    <View className="mt-5 rounded-[26px] border border-borderSubtle bg-surface p-5">
      {/* Top Hero: Net Profit */}
      <View>
        <Text className="font-medium text-[12px] text-textSecondary">
          Keuntungan Bersih
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={{ fontVariant: ['tabular-nums'] }}
          className="mt-1.5 font-bold text-[30px] tracking-tight text-textPrimary"
        >
          {formatIDR(financial.netProfit)}
        </Text>
      </View>

      {/* Hairline Divider */}
      <View className="my-4 h-[1px] bg-borderSubtle" />

      {/* Bottom Row: 3 Quiet Inline Metrics */}
      <View className="flex-row items-center">
        <View className="flex-1">
          <Text className="font-sans text-[11px] text-textMuted">Omzet</Text>
          <Text
            numberOfLines={1}
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-1 font-semibold text-[14px] text-textPrimary"
          >
            {formatCompactIDR(financial.totalOmzet)}
          </Text>
        </View>

        <View className="mx-2 h-7 w-[1px] bg-borderSubtle" />

        <View className="flex-1 items-center">
          <Text className="font-sans text-[11px] text-textMuted">Diterima</Text>
          <Text
            numberOfLines={1}
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-1 font-semibold text-[14px] text-brand"
          >
            {formatCompactIDR(financial.totalReceived)}
          </Text>
        </View>

        <View className="mx-2 h-7 w-[1px] bg-borderSubtle" />

        <View className="flex-1 items-end">
          <Text className="font-sans text-[11px] text-textMuted">Piutang</Text>
          <Text
            numberOfLines={1}
            style={{ fontVariant: ['tabular-nums'] }}
            className="mt-1 font-semibold text-[14px] text-warning"
          >
            {formatCompactIDR(financial.totalReceivables)}
          </Text>
        </View>
      </View>
    </View>
  );
}
