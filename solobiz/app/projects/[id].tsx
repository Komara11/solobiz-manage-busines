import React, { useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  MoreHorizontal,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { PaymentFormModal } from '@/features/projects/components/PaymentFormModal';
import { ProjectExpenseModal } from '@/features/projects/components/ProjectExpenseModal';
import { ProjectStatusModal } from '@/features/projects/components/ProjectStatusModal';
import {
  useAddPayment,
  useAddProjectExpense,
  useDeletePayment,
  useDeleteProject,
  useDeleteProjectExpense,
  useProjectDetail,
  useUpdateProjectStatus,
} from '@/features/projects/hooks/use-project-detail';
import { formatIDR, formatShortDate } from '@/lib/format';
import { PROJECT_STATUS_META, ProjectStatus } from '@/types/project';

type DetailTab = 'timeline' | 'transactions' | 'info';

function confirmAction(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void
) {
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
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function ProjectDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = Array.isArray(id) ? id[0] : (id ?? '');

  const { data, isLoading, isRefetching, refetch } = useProjectDetail(projectId);
  const addPayment = useAddPayment(projectId);
  const deletePayment = useDeletePayment(projectId);
  const addExpense = useAddProjectExpense(projectId);
  const deleteExpense = useDeleteProjectExpense(projectId);
  const updateStatus = useUpdateProjectStatus(projectId);
  const deleteProject = useDeleteProject();

  const [activeTab, setActiveTab] = useState<DetailTab>('timeline');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="large" color={COLORS.brand} />
        <Text className="mt-3 font-sans text-sm text-textSecondary">
          Memuat detail proyek...
        </Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas px-6">
        <View className="w-full rounded-[28px] border border-borderSubtle bg-surface p-6 items-center">
          <Text className="font-bold text-lg text-textPrimary">
            Proyek tidak ditemukan
          </Text>
          <Text className="mt-2 text-center font-sans text-xs leading-5 text-textSecondary">
            Data proyek mungkin sudah dihapus atau belum tersedia.
          </Text>
          <Pressable
            onPress={() => router.replace('/projects')}
            accessibilityRole="button"
            className="mt-5 rounded-full bg-brand px-6 py-3 active:opacity-90"
            style={BRAND_GLOW_SHADOW}
          >
            <Text className="font-semibold text-sm text-white">
              Kembali ke Proyek
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const { project, payments, expenses, timeline, totalExpenses, projectProfit } =
    data;
  const statusMeta = PROJECT_STATUS_META[project.status];
  const progressPercent =
    project.agreedPrice > 0
      ? Math.min(100, Math.round((project.paidAmount / project.agreedPrice) * 100))
      : 0;

  const isPaymentDisabled =
    project.remainingAmount <= 0 || project.status === 'Cancelled';

  const handleDeleteProject = () => {
    confirmAction(
      'Hapus Proyek?',
      `Proyek "${project.projectName}" akan dihapus dari daftar proyek.`,
      'Hapus',
      () => {
        void deleteProject.mutateAsync(project.id).then(() => {
          router.replace('/projects');
        });
      }
    );
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="detailEmberGlow" cx="88%" cy="6%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#detailEmberGlow)" />
        </Svg>
      </View>

      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        {/* Top Bar */}
        <View className="flex-row items-center justify-between px-5 pt-2 pb-2">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
          >
            <ChevronLeft size={20} color={COLORS.textPrimary} />
          </Pressable>

          <Pressable
            onPress={() => setIsStatusModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Opsi proyek"
            className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
          >
            <MoreHorizontal size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 32,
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
          {/* Hero Title Block */}
          <Text className="font-semibold text-[12px] text-brand">
            {project.categoryName}
          </Text>
          <Text className="mt-1.5 font-bold text-[26px] leading-[33px] tracking-tight text-textPrimary">
            {project.projectName}
          </Text>

          <View className="mt-2.5 flex-row items-center justify-between gap-3">
            <Text className="flex-1 font-sans text-[13px] text-textSecondary">
              Klien: <Text className="text-textPrimary font-medium">{project.clientName}</Text>
            </Text>

            <Pressable
              onPress={() => setIsStatusModalOpen(true)}
              accessibilityRole="button"
              className="rounded-full px-3 py-1 active:opacity-80"
              style={{ backgroundColor: statusMeta.bgColor }}
            >
              <Text
                className="font-semibold text-[11px]"
                style={{ color: statusMeta.color }}
              >
                {statusMeta.label}
              </Text>
            </Pressable>
          </View>

          {/* Financial Summary Card */}
          <View className="mt-5 rounded-[26px] border border-borderSubtle bg-surface p-5">
            <View className="flex-row items-baseline justify-between">
              <View>
                <Text className="font-medium text-[12px] text-textSecondary">
                  Keuntungan Proyek
                </Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={{ fontVariant: ['tabular-nums'] }}
                  className={`mt-1 font-bold text-[28px] tracking-tight ${
                    projectProfit < 0
                      ? 'text-danger'
                      : projectProfit > 0
                        ? 'text-success'
                        : 'text-textPrimary'
                  }`}
                >
                  {formatIDR(projectProfit)}
                </Text>
              </View>

              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="font-semibold text-[12px] text-textSecondary"
              >
                {progressPercent}% Terbayar
              </Text>
            </View>

            {/* Slim Progress Bar */}
            <View className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surfaceElevated">
              <View
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  backgroundColor:
                    project.paymentStatus === 'paid'
                      ? COLORS.success
                      : COLORS.brand,
                  borderRadius: 999,
                }}
              />
            </View>

            <View className="my-4 h-[1px] bg-borderSubtle" />

            {/* Clean 2x2 Typographic Metrics */}
            <View className="gap-4">
              <View className="flex-row">
                <View className="flex-1 pr-2">
                  <Text className="font-sans text-[11px] text-textMuted">
                    Nilai Proyek
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="mt-0.5 font-semibold text-[14px] text-textPrimary"
                  >
                    {formatIDR(project.agreedPrice)}
                  </Text>
                </View>

                <View className="flex-1 pl-2 items-end">
                  <Text className="font-sans text-[11px] text-textMuted">
                    Pembayaran Masuk
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="mt-0.5 font-semibold text-[14px] text-textPrimary"
                  >
                    {formatIDR(project.paidAmount)}
                  </Text>
                </View>
              </View>

              <View className="flex-row">
                <View className="flex-1 pr-2">
                  <Text className="font-sans text-[11px] text-textMuted">
                    Sisa Tagihan
                  </Text>
                  {project.status === 'Cancelled' ? (
                    <Text className="mt-0.5 font-medium text-[14px] text-textMuted">
                      Dibatalkan
                    </Text>
                  ) : project.paymentStatus === 'paid' ? (
                    <Text className="mt-0.5 font-semibold text-[14px] text-success">
                      Lunas
                    </Text>
                  ) : (
                    <Text
                      style={{ fontVariant: ['tabular-nums'] }}
                      className="mt-0.5 font-bold text-[14px] text-brand"
                    >
                      {formatIDR(project.remainingAmount)}
                    </Text>
                  )}
                </View>

                <View className="flex-1 pl-2 items-end">
                  <Text className="font-sans text-[11px] text-textMuted">
                    Pengeluaran
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="mt-0.5 font-semibold text-[14px] text-textSecondary"
                  >
                    {formatIDR(totalExpenses)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Two Clean Action Pills */}
          <View className="mt-4 flex-row gap-3">
            <Pressable
              onPress={() => setIsPaymentModalOpen(true)}
              disabled={isPaymentDisabled}
              accessibilityRole="button"
              className={`flex-1 flex-row items-center justify-center rounded-full bg-brand py-3.5 ${
                isPaymentDisabled ? 'opacity-45' : 'active:opacity-90'
              }`}
              style={!isPaymentDisabled ? BRAND_GLOW_SHADOW : undefined}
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

          {/* Segmented Switcher: Timeline | Transaksi | Info */}
          <View className="mt-6 flex-row rounded-full border border-borderSubtle bg-surface p-1">
            {(
              [
                { id: 'timeline', label: 'Timeline' },
                { id: 'transactions', label: 'Transaksi' },
                { id: 'info', label: 'Info' },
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
            {activeTab === 'timeline' ? (
              <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
                {timeline.length === 0 ? (
                  <Text className="py-4 text-center font-sans text-xs text-textSecondary">
                    Belum ada catatan aktivitas untuk proyek ini.
                  </Text>
                ) : (
                  timeline.map((event, idx) => {
                    const isLast = idx === timeline.length - 1;
                    return (
                      <View key={event.id} className="flex-row">
                        <View className="mr-3.5 items-center">
                          <View className="mt-1 h-2.5 w-2.5 rounded-full bg-brand" />
                          {!isLast ? (
                            <View className="my-1 w-[1px] flex-1 bg-borderSubtle" />
                          ) : null}
                        </View>

                        <View className={`flex-1 ${!isLast ? 'pb-4' : ''}`}>
                          <Text className="font-medium text-[13px] leading-[19px] text-textPrimary">
                            {event.description}
                          </Text>
                          <Text className="mt-0.5 font-sans text-[11px] text-textMuted">
                            {formatShortDate(event.eventDate)}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            ) : null}

            {activeTab === 'transactions' ? (
              <View className="gap-3">
                {/* Payments Card */}
                <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
                  <Text className="mb-3 font-semibold text-[14px] text-textPrimary">
                    Riwayat Pembayaran ({payments.length})
                  </Text>

                  {payments.length === 0 ? (
                    <Text className="py-2 font-sans text-xs text-textMuted">
                      Belum ada pembayaran diterima.
                    </Text>
                  ) : (
                    payments.map((pay, idx) => {
                      const isLast = idx === payments.length - 1;
                      return (
                        <View
                          key={pay.id}
                          className={`flex-row items-center justify-between py-3 ${
                            !isLast ? 'border-b border-borderSubtle' : ''
                          }`}
                        >
                          <View className="mr-3 flex-1">
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="font-semibold text-[14px] text-success"
                            >
                              +{formatIDR(pay.amount)}
                            </Text>
                            <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                              {pay.paymentType} • {pay.paymentMethod} •{' '}
                              {formatShortDate(pay.paymentDate)}
                            </Text>
                          </View>

                          <Pressable
                            onPress={() =>
                              confirmAction(
                                'Hapus Pembayaran?',
                                `Pembayaran ${formatIDR(pay.amount)} akan dihapus dan saldo piutang dihitung ulang.`,
                                'Hapus',
                                () => {
                                  void deletePayment.mutateAsync(pay.id);
                                }
                              )
                            }
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Hapus pembayaran"
                            className="p-2 active:opacity-70"
                          >
                            <Trash2 size={16} color={COLORS.textMuted} />
                          </Pressable>
                        </View>
                      );
                    })
                  )}
                </View>

                {/* Expenses Card */}
                <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
                  <Text className="mb-3 font-semibold text-[14px] text-textPrimary">
                    Pengeluaran Proyek ({expenses.length})
                  </Text>

                  {expenses.length === 0 ? (
                    <Text className="py-2 font-sans text-xs text-textMuted">
                      Belum ada pengeluaran tercatat untuk proyek ini.
                    </Text>
                  ) : (
                    expenses.map((exp, idx) => {
                      const isLast = idx === expenses.length - 1;
                      return (
                        <View
                          key={exp.id}
                          className={`flex-row items-center justify-between py-3 ${
                            !isLast ? 'border-b border-borderSubtle' : ''
                          }`}
                        >
                          <View className="mr-3 flex-1">
                            <Text className="font-semibold text-[14px] text-textPrimary">
                              {exp.title}
                            </Text>
                            <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                              {exp.categoryName} •{' '}
                              {formatShortDate(exp.expenseDate)}
                            </Text>
                          </View>

                          <View className="flex-row items-center gap-2">
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="font-semibold text-[13px] text-danger"
                            >
                              -{formatIDR(exp.amount)}
                            </Text>
                            <Pressable
                              onPress={() =>
                                confirmAction(
                                  'Hapus Pengeluaran?',
                                  `Pengeluaran "${exp.title}" akan dihapus.`,
                                  'Hapus',
                                  () => {
                                    void deleteExpense.mutateAsync(exp.id);
                                  }
                                )
                              }
                              hitSlop={10}
                              accessibilityRole="button"
                              accessibilityLabel="Hapus pengeluaran"
                              className="p-2 active:opacity-70"
                            >
                              <Trash2 size={16} color={COLORS.textMuted} />
                            </Pressable>
                          </View>
                        </View>
                      );
                    })
                  )}
                </View>
              </View>
            ) : null}

            {activeTab === 'info' ? (
              <View className="rounded-[24px] border border-borderSubtle bg-surface p-5 gap-4">
                <View className="flex-row justify-between gap-4">
                  <View className="flex-1">
                    <Text className="font-sans text-[11px] text-textMuted">
                      Tanggal Transaksi
                    </Text>
                    <Text className="mt-1 font-medium text-[13px] text-textPrimary">
                      {formatShortDate(project.transactionDate)}
                    </Text>
                  </View>

                  <View className="flex-1 items-end">
                    <Text className="font-sans text-[11px] text-textMuted">
                      Deadline
                    </Text>
                    <Text className="mt-1 font-medium text-[13px] text-textPrimary">
                      {project.deadline
                        ? formatShortDate(project.deadline)
                        : 'Tidak ditentukan'}
                    </Text>
                  </View>
                </View>

                <View className="h-[1px] bg-borderSubtle" />

                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Deskripsi
                  </Text>
                  <Text className="mt-1 font-sans text-[13px] leading-5 text-textSecondary">
                    {project.description || 'Tidak ada deskripsi proyek.'}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>

      <PaymentFormModal
        visible={isPaymentModalOpen}
        remainingAmount={project.remainingAmount}
        isSubmitting={addPayment.isPending}
        onClose={() => setIsPaymentModalOpen(false)}
        onSubmit={async (values) => {
          await addPayment.mutateAsync({
            projectName: project.projectName,
            clientName: project.clientName,
            ...values,
          });
        }}
      />

      <ProjectExpenseModal
        visible={isExpenseModalOpen}
        isSubmitting={addExpense.isPending}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={async (values) => {
          await addExpense.mutateAsync(values);
        }}
      />

      <ProjectStatusModal
        visible={isStatusModalOpen}
        currentStatus={project.status}
        onClose={() => setIsStatusModalOpen(false)}
        onSelectStatus={(nextStatus: ProjectStatus) => {
          void updateStatus.mutateAsync(nextStatus);
        }}
        onRequestDelete={handleDeleteProject}
      />
    </View>
  );
}
