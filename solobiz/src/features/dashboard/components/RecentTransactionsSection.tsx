import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowDownLeft } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';
import { formatIDR, formatShortDate } from '@/lib/format';
import { PaymentStatus, RecentTransaction } from '@/types/dashboard';

interface RecentTransactionsSectionProps {
  transactions: RecentTransaction[];
  searchQuery?: string;
  onViewAll: () => void;
  embedded?: boolean;
}

const STATUS_STYLE: Record<
  PaymentStatus,
  { label: string; textColor: string; bgColor: string }
> = {
  paid: {
    label: 'Lunas',
    textColor: COLORS.success,
    bgColor: 'rgba(16, 185, 129, 0.14)',
  },
  partial: {
    label: 'Sebagian',
    textColor: COLORS.warning,
    bgColor: 'rgba(245, 158, 11, 0.14)',
  },
  unpaid: {
    label: 'Belum Bayar',
    textColor: COLORS.textSecondary,
    bgColor: COLORS.surfaceElevated,
  },
};

export function RecentTransactionsSection({
  transactions,
  searchQuery = '',
  onViewAll,
  embedded = false,
}: RecentTransactionsSectionProps) {
  const visibleTransactions = transactions.slice(0, 3);

  return (
    <View className={embedded ? '' : 'mt-6'}>
      {!embedded ? (
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="font-semibold text-[16px] text-textPrimary">
            Transaksi Terbaru
          </Text>
          <Pressable onPress={onViewAll} hitSlop={8} accessibilityRole="button">
            <Text className="font-medium text-[13px] text-brand">
              Lihat semua
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View className="rounded-[24px] border border-borderSubtle bg-surface px-4 py-2">
        {visibleTransactions.length === 0 ? (
          <View className="items-center py-8">
            <Text className="font-medium text-sm text-textSecondary">
              {searchQuery
                ? `Tidak ada transaksi cocok dengan "${searchQuery}"`
                : 'Belum ada transaksi pembayaran tercatat.'}
            </Text>
          </View>
        ) : (
          visibleTransactions.map((tx, idx) => {
            const statusMeta = STATUS_STYLE[tx.paymentStatus];
            const isLast = idx === visibleTransactions.length - 1;

            return (
              <View
                key={tx.id}
                className={`flex-row items-center justify-between py-3.5 ${
                  !isLast ? 'border-b border-borderSubtle' : ''
                }`}
              >
                <View className="mr-3 flex-1 flex-row items-center">
                  <View
                    className="mr-3 h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: COLORS.brandMuted }}
                  >
                    <ArrowDownLeft size={18} color={COLORS.brand} />
                  </View>

                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="font-semibold text-[14px] text-textPrimary"
                    >
                      {tx.projectName}
                    </Text>
                    <Text
                      numberOfLines={1}
                      className="mt-0.5 font-sans text-[12px] text-textSecondary"
                    >
                      {tx.clientName} • {formatShortDate(tx.paymentDate)}
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-bold text-[14px] text-textPrimary"
                  >
                    +{formatIDR(tx.amount)}
                  </Text>
                  <View
                    className="mt-1 rounded-full px-2.5 py-0.5"
                    style={{ backgroundColor: statusMeta.bgColor }}
                  >
                    <Text
                      className="font-semibold text-[10px]"
                      style={{ color: statusMeta.textColor }}
                    >
                      {statusMeta.label}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}
