import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, ChevronRight, Info, Plus, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { UserAvatar } from '@/components/ui/UserAvatar';
import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { ActiveProjectCard } from '@/features/dashboard/components/ActiveProjectCard';
import { FinancialHeroCard } from '@/features/dashboard/components/FinancialHeroCard';
import { ProjectStatusSection } from '@/features/dashboard/components/ProjectStatusSection';
import { RecentTransactionsSection } from '@/features/dashboard/components/RecentTransactionsSection';
import { RevenueChartCard } from '@/features/dashboard/components/RevenueChartCard';
import { useDashboard } from '@/features/dashboard/hooks/use-dashboard';
import { formatIDR } from '@/lib/format';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { ActiveProjectHighlight, RevenuePeriod } from '@/types/dashboard';

type BottomSectionView = 'transactions' | 'chart';

export default function DashboardScreen() {
  const router = useRouter();
  const userEmail = useAuthStore((state) => state.userEmail);
  const avatarId = useDemoDataStore((state) => state.profile.avatarId);

  const [period, setPeriod] = useState<RevenuePeriod>('6m');
  const [activeView, setActiveView] = useState<BottomSectionView>('transactions');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const { data, isLoading, isRefetching, refetch } = useDashboard(period);

  const handleCreateSalePress = () => {
    router.push('/projects/create');
  };

  const handleNotificationPress = () => {
    const receivables = data?.financial.totalReceivables ?? 0;
    setBannerMessage(
      receivables > 0
        ? `Pengingat tagihan: Total piutang aktif sebesar ${formatIDR(receivables)} menunggu pelunasan klien.`
        : 'Semua tagihan proyek saat ini sudah lunas.'
    );
  };

  const handleDetailPress = (project: ActiveProjectHighlight) => {
    router.push({
      pathname: '/projects/[id]',
      params: { id: project.id },
    });
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="dashEmberGlow" cx="88%" cy="8%" rx="56%" ry="30%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.18} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.04} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dashEmberGlow)" />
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
          {/* 1. Top Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <UserAvatar
                avatarId={avatarId}
                nameOrEmail={data?.ownerName ?? userEmail ?? 'Owner'}
                size={44}
              />

              <View>
                <Text className="font-sans text-[12px] text-textSecondary">
                  Selamat datang,
                </Text>
                <Text className="font-semibold text-[15px] text-brand">
                  {data?.ownerName ?? 'Owner'}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleNotificationPress}
              accessibilityRole="button"
              accessibilityLabel="Notifikasi tagihan"
              className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
            >
              <Bell size={19} color={COLORS.textPrimary} />
              {(data?.financial.totalReceivables ?? 0) > 0 ? (
                <View className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-brand" />
              ) : null}
            </Pressable>
          </View>

          {/* Dismissible Inline Info Banner */}
          {bannerMessage ? (
            <View
              className="mt-4 flex-row items-start justify-between rounded-2xl border border-brand/35 px-4 py-3"
              style={{ backgroundColor: COLORS.brandMuted }}
            >
              <View className="mr-3 flex-1 flex-row items-start">
                <Info size={16} color={COLORS.brandLight} style={{ marginTop: 2 }} />
                <Text className="ml-2.5 flex-1 font-sans text-[12px] leading-[18px] text-textPrimary">
                  {bannerMessage}
                </Text>
              </View>
              <Pressable
                onPress={() => setBannerMessage(null)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Tutup pesan"
              >
                <X size={16} color={COLORS.textSecondary} />
              </Pressable>
            </View>
          ) : null}

          {isLoading || !data ? (
            <View className="mt-16 items-center justify-center py-12">
              <ActivityIndicator size="large" color={COLORS.brand} />
              <Text className="mt-3 font-sans text-sm text-textSecondary">
                Memuat ringkasan bisnis...
              </Text>
            </View>
          ) : (
            <>
              {/* 2. Primary Financial Hero & New Sale CTA Capsule */}
              <FinancialHeroCard financial={data.financial} />

              <Pressable
                onPress={handleCreateSalePress}
                accessibilityRole="button"
                className="mt-4 flex-row items-center justify-between rounded-full border border-borderSubtle bg-surface p-2 pr-3 active:opacity-85"
              >
                <View className="flex-1 flex-row items-center">
                  <View
                    className="h-11 w-11 items-center justify-center rounded-full bg-brand"
                    style={BRAND_GLOW_SHADOW}
                  >
                    <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
                  </View>

                  <View className="ml-3.5 flex-1 pr-2">
                    <Text
                      numberOfLines={1}
                      className="font-semibold text-[14px] text-textPrimary"
                    >
                      Catat Penjualan Baru
                    </Text>
                    <Text
                      numberOfLines={1}
                      className="mt-0.5 font-sans text-[11px] text-textSecondary"
                    >
                      Tambah proyek & transaksi klien
                    </Text>
                  </View>
                </View>

                <View className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated">
                  <ChevronRight size={17} color={COLORS.textSecondary} />
                </View>
              </Pressable>

              {/* 3. Status Proyek (3 Clean Cards) */}
              <ProjectStatusSection
                counts={data.projectCounts}
                onViewAll={() => router.push('/projects')}
              />

              {/* 4. Proyek Aktif */}
              <ActiveProjectCard
                project={data.activeProject}
                onPressDetail={handleDetailPress}
              />

              {/* 5. Segmented Section: Transaksi | Grafik */}
              <View className="mt-6">
                <View className="mb-3 flex-row items-center justify-between">
                  <View className="flex-row items-center rounded-full border border-borderSubtle bg-surface p-1">
                    <Pressable
                      onPress={() => setActiveView('transactions')}
                      accessibilityRole="button"
                      className={`rounded-full px-4 py-1.5 ${
                        activeView === 'transactions'
                          ? 'border border-borderSubtle bg-surfaceElevated'
                          : ''
                      }`}
                    >
                      <Text
                        className={`font-semibold text-[12px] ${
                          activeView === 'transactions'
                            ? 'text-textPrimary'
                            : 'text-textMuted'
                        }`}
                      >
                        Transaksi
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setActiveView('chart')}
                      accessibilityRole="button"
                      className={`rounded-full px-4 py-1.5 ${
                        activeView === 'chart'
                          ? 'border border-borderSubtle bg-surfaceElevated'
                          : ''
                      }`}
                    >
                      <Text
                        className={`font-semibold text-[12px] ${
                          activeView === 'chart'
                            ? 'text-textPrimary'
                            : 'text-textMuted'
                        }`}
                      >
                        Grafik
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => router.push('/finance')}
                    hitSlop={8}
                    accessibilityRole="button"
                  >
                    <Text className="font-medium text-[13px] text-brand">
                      Lihat semua
                    </Text>
                  </Pressable>
                </View>

                {activeView === 'transactions' ? (
                  <RecentTransactionsSection
                    embedded
                    transactions={data.recentTransactions.slice(0, 3)}
                    onViewAll={() => router.push('/finance')}
                  />
                ) : (
                  <RevenueChartCard
                    hideTitle
                    period={period}
                    onChangePeriod={setPeriod}
                    series={data.revenueSeries}
                  />
                )}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
