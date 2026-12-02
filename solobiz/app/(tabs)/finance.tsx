import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { FinanceExpenseModal } from '@/features/finance/components/FinanceExpenseModal';
import { FinancePaymentModal } from '@/features/finance/components/FinancePaymentModal';
import {
  useDeleteFinanceExpense,
  useDeleteFinancePayment,
  useFinanceOverview,
  useRecordFinanceExpense,
  useRecordFinancePayment,
} from '@/features/finance/hooks/use-finance';
import { formatCompactIDR, formatIDR, formatShortDate } from '@/lib/format';

type FinanceTab = 'payments' | 'expenses' | 'receivables';
type ExpenseFilter = 'all' | 'operational' | 'project';

function confirmDeleteItem(title: string, message: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    const ok =
      typeof window !== 'undefined'
        ? window.confirm(`${title}\n\n${message}`)
        : true;
    if (ok) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function FinanceTabScreen() {
  const router = useRouter();
  const { data, isLoading, isRefetching, refetch } = useFinanceOverview();
  const recordPayment = useRecordFinancePayment();
  const deletePayment = useDeleteFinancePayment();
  const recordExpense = useRecordFinanceExpense();
  const deleteExpense = useDeleteFinanceExpense();

  const [activeTab, setActiveTab] = useState<FinanceTab>('payments');
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('all');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentInitialProjectId, setPaymentInitialProjectId] = useState<
    string | undefined
  >(undefined);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const filteredExpenses = useMemo(() => {
    const list = data?.expenses ?? [];
    if (expenseFilter === 'all') return list;
    return list.filter((e) => e.expenseType === expenseFilter);
  }, [data?.expenses, expenseFilter]);

  const openPaymentModal = (projectId?: string) => {
    setPaymentInitialProjectId(projectId);
    setIsPaymentModalOpen(true);
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="financeEmberGlow" cx="88%" cy="8%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#financeEmberGlow)" />
        </Svg>
      </View>

      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 116,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={COLORS.brand}
              colors={[COLORS.brand]}
            />
          }
        >
          {/* Header */}
          <Text className="font-bold text-[26px] tracking-tight text-textPrimary">
            Keuangan
          </Text>
          <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
            Arus kas & piutang
          </Text>

          {isLoading || !data ? (
            <View className="mt-16 items-center justify-center py-12">
              <ActivityIndicator size="large" color={COLORS.brand} />
              <Text className="mt-3 font-sans text-sm text-textSecondary">
                Memuat data keuangan...
              </Text>
            </View>
          ) : (
            <>
              {/* Hero Cashflow Summary Card */}
              <View className="mt-4 rounded-[26px] border border-borderSubtle bg-surface p-5">
                <Text className="font-medium text-[12px] text-textSecondary">
                  Keuntungan Bersih
                </Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={{ fontVariant: ['tabular-nums'] }}
                  className={`mt-1.5 font-bold text-[28px] tracking-tight ${
                    data.netProfit > 0
                      ? 'text-success'
                      : data.netProfit < 0
                        ? 'text-danger'
                        : 'text-textPrimary'
                  }`}
                >
                  {formatIDR(data.netProfit)}
                </Text>

                <View className="my-4 h-[1px] bg-borderSubtle" />

                <View className="flex-row items-center">
                  <View className="flex-1">
                    <Text className="font-sans text-[11px] text-textMuted">
                      Masuk
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ fontVariant: ['tabular-nums'] }}
                      className="mt-1 font-semibold text-[14px] text-success"
                    >
                      {formatCompactIDR(data.totalReceived)}
                    </Text>
                  </View>

                  <View className="mx-2 h-7 w-[1px] bg-borderSubtle" />

                  <View className="flex-1 items-center">
                    <Text className="font-sans text-[11px] text-textMuted">
                      Keluar
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ fontVariant: ['tabular-nums'] }}
                      className="mt-1 font-semibold text-[14px] text-textPrimary"
                    >
                      {formatCompactIDR(data.totalExpenses)}
                    </Text>
                  </View>

                  <View className="mx-2 h-7 w-[1px] bg-borderSubtle" />

                  <View className="flex-1 items-end">
                    <Text className="font-sans text-[11px] text-textMuted">
                      Piutang
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ fontVariant: ['tabular-nums'] }}
                      className="mt-1 font-semibold text-[14px] text-brand"
                    >
                      {formatCompactIDR(data.totalReceivables)}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Two Clean Action Pills */}
              <View className="mt-4 flex-row gap-3">
                <Pressable
                  onPress={() => openPaymentModal(undefined)}
                  disabled={data.receivableProjects.length === 0}
                  accessibilityRole="button"
                  className={`flex-1 flex-row items-center justify-center rounded-full bg-brand py-3.5 ${
                    data.receivableProjects.length === 0
                      ? 'opacity-45'
                      : 'active:opacity-90'
                  }`}
                  style={
                    data.receivableProjects.length > 0
                      ? BRAND_GLOW_SHADOW
                      : undefined
                  }
                >
                  <Plus size={17} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="ml-1.5 font-semibold text-[13px] text-white">
                    Pembayaran
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setIsExpenseModalOpen(true)}
                  accessibilityRole="button"
                  className="flex-1 flex-row items-center justify-center rounded-full border border-borderSubtle bg-surface py-3.5 active:opacity-80"
                >
                  <Plus size={17} color={COLORS.textPrimary} strokeWidth={2.2} />
                  <Text className="ml-1.5 font-semibold text-[13px] text-textPrimary">
                    Pengeluaran
                  </Text>
                </Pressable>
              </View>

              {/* 3-Way Segmented Switcher */}
              <View className="mt-6 flex-row rounded-full border border-borderSubtle bg-surface p-1">
                {(
                  [
                    { id: 'payments', label: 'Pembayaran' },
                    { id: 'expenses', label: 'Pengeluaran' },
                    { id: 'receivables', label: 'Piutang' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setActiveTab(tab.id)}
                      accessibilityRole="button"
                      className={`flex-1 items-center rounded-full py-2 ${
                        active
                          ? 'border border-borderSubtle bg-surfaceElevated'
                          : ''
                      }`}
                    >
                      <Text
                        className={`font-semibold text-[12px] ${
                          active ? 'text-textPrimary' : 'text-textMuted'
                        }`}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Tab Content */}
              <View className="mt-3">
                {activeTab === 'payments' ? (
                  <View className="rounded-[24px] border border-borderSubtle bg-surface px-4 py-2">
                    {data.payments.length === 0 ? (
                      <View className="items-center py-8">
                        <Text className="font-medium text-sm text-textSecondary">
                          Belum ada pembayaran tercatat.
                        </Text>
                      </View>
                    ) : (
                      data.payments.map((pay, idx) => {
                        const isLast = idx === data.payments.length - 1;
                        return (
                          <View
                            key={pay.id}
                            className={`flex-row items-center justify-between py-3.5 ${
                              !isLast ? 'border-b border-borderSubtle' : ''
                            }`}
                          >
                            <View className="mr-3 flex-1">
                              <Text
                                numberOfLines={1}
                                className="font-semibold text-[14px] text-textPrimary"
                              >
                                {pay.projectName}
                              </Text>
                              <Text
                                numberOfLines={1}
                                className="mt-0.5 font-sans text-[12px] text-textSecondary"
                              >
                                {pay.clientName} • {pay.paymentType} •{' '}
                                {pay.paymentMethod} •{' '}
                                {formatShortDate(pay.paymentDate)}
                              </Text>
                            </View>

                            <View className="flex-row items-center gap-2">
                              <Text
                                style={{ fontVariant: ['tabular-nums'] }}
                                className="font-bold text-[13px] text-success"
                              >
                                +{formatIDR(pay.amount)}
                              </Text>
                              <Pressable
                                onPress={() =>
                                  confirmDeleteItem(
                                    'Hapus Pembayaran?',
                                    `Pembayaran ${formatIDR(pay.amount)} untuk "${pay.projectName}" akan dihapus dan saldo piutang dihitung ulang.`,
                                    () => {
                                      void deletePayment.mutateAsync({
                                        id: pay.id,
                                        projectId: pay.projectId,
                                      });
                                    }
                                  )
                                }
                                hitSlop={10}
                                accessibilityRole="button"
                                accessibilityLabel="Hapus pembayaran"
                                className="p-1.5 active:opacity-70"
                              >
                                <Trash2 size={15} color={COLORS.textMuted} />
                              </Pressable>
                            </View>
                          </View>
                        );
                      })
                    )}
                  </View>
                ) : null}

                {activeTab === 'expenses' ? (
                  <View>
                    {/* Expense Sub-Filter */}
                    <View className="mb-3 flex-row gap-2">
                      {(
                        [
                          { id: 'all', label: 'Semua' },
                          { id: 'operational', label: 'Operasional' },
                          { id: 'project', label: 'Proyek' },
                        ] as const
                      ).map((opt) => {
                        const active = expenseFilter === opt.id;
                        return (
                          <Pressable
                            key={opt.id}
                            onPress={() => setExpenseFilter(opt.id)}
                            accessibilityRole="button"
                            className={`rounded-full border px-3.5 py-1.5 ${
                              active
                                ? 'border-brand bg-brand'
                                : 'border-borderSubtle bg-surface'
                            }`}
                          >
                            <Text
                              className={`font-semibold text-[12px] ${
                                active ? 'text-white' : 'text-textSecondary'
                              }`}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <View className="rounded-[24px] border border-borderSubtle bg-surface px-4 py-2">
                      {filteredExpenses.length === 0 ? (
                        <View className="items-center py-8">
                          <Text className="font-medium text-sm text-textSecondary">
                            Belum ada pengeluaran tercatat.
                          </Text>
                        </View>
                      ) : (
                        filteredExpenses.map((exp, idx) => {
                          const isLast = idx === filteredExpenses.length - 1;
                          return (
                            <View
                              key={exp.id}
                              className={`flex-row items-center justify-between py-3.5 ${
                                !isLast ? 'border-b border-borderSubtle' : ''
                              }`}
                            >
                              <View className="mr-3 flex-1">
                                <Text
                                  numberOfLines={1}
                                  className="font-semibold text-[14px] text-textPrimary"
                                >
                                  {exp.title}
                                </Text>
                                <Text
                                  numberOfLines={1}
                                  className="mt-0.5 font-sans text-[12px] text-textSecondary"
                                >
                                  {exp.categoryName} •{' '}
                                  {exp.expenseType === 'project'
                                    ? 'Proyek'
                                    : 'Operasional'}{' '}
                                  • {formatShortDate(exp.expenseDate)}
                                </Text>
                              </View>

                              <View className="flex-row items-center gap-2">
                                <Text
                                  style={{ fontVariant: ['tabular-nums'] }}
                                  className="font-bold text-[13px] text-danger"
                                >
                                  -{formatIDR(exp.amount)}
                                </Text>
                                <Pressable
                                  onPress={() =>
                                    confirmDeleteItem(
                                      'Hapus Pengeluaran?',
                                      `Pengeluaran "${exp.title}" sebesar ${formatIDR(exp.amount)} akan dihapus.`,
                                      () => {
                                        void deleteExpense.mutateAsync({
                                          id: exp.id,
                                          projectId: exp.projectId,
                                        });
                                      }
                                    )
                                  }
                                  hitSlop={10}
                                  accessibilityRole="button"
                                  accessibilityLabel="Hapus pengeluaran"
                                  className="p-1.5 active:opacity-70"
                                >
                                  <Trash2 size={15} color={COLORS.textMuted} />
                                </Pressable>
                              </View>
                            </View>
                          );
                        })
                      )}
                    </View>
                  </View>
                ) : null}

                {activeTab === 'receivables' ? (
                  data.receivableProjects.length === 0 ? (
                    <View className="items-center rounded-[24px] border border-borderSubtle bg-surface px-6 py-10">
                      <Text className="font-semibold text-sm text-success">
                        Semua tagihan proyek sudah lunas
                      </Text>
                      <Text className="mt-1 text-center font-sans text-xs text-textSecondary">
                        Tidak ada sisa piutang yang menunggu pembayaran klien.
                      </Text>
                    </View>
                  ) : (
                    <View className="gap-3">
                      {data.receivableProjects.map((proj) => (
                        <Pressable
                          key={proj.id}
                          onPress={() =>
                            router.push({
                              pathname: '/projects/[id]',
                              params: { id: proj.id },
                            })
                          }
                          accessibilityRole="button"
                          className="rounded-[22px] border border-borderSubtle bg-surface p-4 active:opacity-85"
                        >
                          <Text
                            numberOfLines={1}
                            className="font-semibold text-[15px] text-textPrimary"
                          >
                            {proj.projectName}
                          </Text>
                          <Text
                            numberOfLines={1}
                            className="mt-0.5 font-sans text-[12px] text-textSecondary"
                          >
                            {proj.clientName}
                          </Text>

                          <View className="my-3 h-[1px] bg-borderSubtle" />

                          <View className="flex-row items-end justify-between gap-3">
                            <View className="flex-1">
                              <Text className="font-sans text-[11px] text-textMuted">
                                Sisa Tagihan
                              </Text>
                              <Text
                                style={{ fontVariant: ['tabular-nums'] }}
                                className="mt-0.5 font-bold text-[16px] text-brand"
                              >
                                {formatIDR(proj.remainingAmount)}
                              </Text>
                              <Text
                                style={{ fontVariant: ['tabular-nums'] }}
                                className="mt-0.5 font-sans text-[11px] text-textMuted"
                              >
                                Masuk {formatIDR(proj.paidAmount)} /{' '}
                                {formatIDR(proj.agreedPrice)}
                              </Text>
                            </View>

                            <Pressable
                              onPress={(e) => {
                                e.stopPropagation();
                                openPaymentModal(proj.id);
                              }}
                              accessibilityRole="button"
                              className="rounded-full bg-brand px-4 py-2 active:opacity-90"
                              style={BRAND_GLOW_SHADOW}
                            >
                              <Text className="font-semibold text-[12px] text-white">
                                Bayar
                              </Text>
                            </Pressable>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  )
                ) : null}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <FinancePaymentModal
        visible={isPaymentModalOpen}
        receivableProjects={data?.receivableProjects ?? []}
        initialProjectId={paymentInitialProjectId}
        isSubmitting={recordPayment.isPending}
        onClose={() => setIsPaymentModalOpen(false)}
        onSubmit={async (values) => {
          await recordPayment.mutateAsync(values);
        }}
      />

      <FinanceExpenseModal
        visible={isExpenseModalOpen}
        projects={data?.allProjects ?? []}
        isSubmitting={recordExpense.isPending}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={async (values) => {
          await recordExpense.mutateAsync(values);
        }}
      />
    </View>
  );
}
