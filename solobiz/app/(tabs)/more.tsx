import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ChevronRight, Info, LogOut, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { COLORS } from '@/constants/theme';
import { MasterListModal } from '@/features/settings/components/MasterListModal';
import { ProfileEditModal } from '@/features/settings/components/ProfileEditModal';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';

function deriveDisplayName(email: string | null): string {
  if (!email) return 'Owner';
  const local = email.split('@')[0] ?? '';
  const first = local.split(/[._-]/)[0] ?? '';
  if (!first) return 'Owner';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export default function MoreTabScreen() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const signOut = useAuthStore((state) => state.signOut);

  const profile = useDemoDataStore((state) => state.profile);
  const services = useDemoDataStore((state) => state.services);
  const paymentMethods = useDemoDataStore((state) => state.paymentMethods);
  const expenseCategories = useDemoDataStore(
    (state) => state.expenseCategories
  );
  const addPaymentMethod = useDemoDataStore((state) => state.addPaymentMethod);
  const removePaymentMethod = useDemoDataStore(
    (state) => state.removePaymentMethod
  );
  const addExpenseCategory = useDemoDataStore(
    (state) => state.addExpenseCategory
  );
  const removeExpenseCategory = useDemoDataStore(
    (state) => state.removeExpenseCategory
  );

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeMasterModal, setActiveMasterModal] = useState<
    'payment_methods' | 'expense_categories' | null
  >(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      setIsLogoutDialogOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName = useMemo(
    () => profile.fullName.trim() || deriveDisplayName(userEmail),
    [profile.fullName, userEmail]
  );

  const activeServiceCount = useMemo(
    () => services.filter((s) => s.isActive).length,
    [services]
  );

  const emailDisplay = userEmail ?? 'owner@solobiz.demo';

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="moreEmberGlow" cx="88%" cy="8%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#moreEmberGlow)" />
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
        >
          {/* Header */}
          <Text className="font-bold text-[26px] tracking-tight text-textPrimary">
            Lainnya
          </Text>
          <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
            Profil, katalog, & pengaturan
          </Text>

          {/* Dismissible Info Banner */}
          {bannerMessage ? (
            <View
              className="mt-4 flex-row items-start justify-between rounded-2xl border border-brand/35 px-4 py-3"
              style={{ backgroundColor: COLORS.brandMuted }}
            >
              <View className="mr-3 flex-1 flex-row items-start">
                <Info
                  size={16}
                  color={COLORS.brandLight}
                  style={{ marginTop: 2 }}
                />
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

          {/* Profile Summary Card */}
          <View className="mt-4 flex-row items-center justify-between rounded-[26px] border border-borderSubtle bg-surface p-5">
            <View className="mr-3 flex-1 flex-row items-center">
              <UserAvatar
                avatarId={profile.avatarId}
                nameOrEmail={displayName}
                size={48}
              />

              <View className="ml-3.5 flex-1">
                <Text
                  numberOfLines={1}
                  className="font-semibold text-[16px] text-textPrimary"
                >
                  {displayName}
                </Text>
                <Text
                  numberOfLines={1}
                  className="mt-0.5 font-sans text-[12px] text-textSecondary"
                >
                  {emailDisplay}
                </Text>
                <View className="mt-1.5 self-start rounded-full border border-borderSubtle bg-surfaceElevated px-2.5 py-0.5">
                  <Text className="font-medium text-[10px] text-textMuted">
                    {isDemoMode ? 'Mode Demo' : 'Terhubung'}
                  </Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => setIsProfileModalOpen(true)}
              accessibilityRole="button"
              className="rounded-full border border-borderSubtle bg-surfaceElevated px-4 py-2 active:opacity-80"
            >
              <Text className="font-semibold text-[12px] text-textPrimary">
                Edit
              </Text>
            </Pressable>
          </View>

          {/* Bisnis Section */}
          <View className="mt-6">
            <Text className="mb-2.5 font-semibold text-[12px] uppercase tracking-wider text-textMuted">
              Bisnis
            </Text>

            <View className="rounded-[24px] border border-borderSubtle bg-surface px-4">
              <Pressable
                onPress={() =>
                  setBannerMessage(
                    'Halaman Katalog Jasa (services/index) akan dibangun pada tahap berikutnya.'
                  )
                }
                accessibilityRole="button"
                className="flex-row items-center justify-between py-4 active:opacity-75"
              >
                <View className="mr-3 flex-1">
                  <Text className="font-semibold text-[14px] text-textPrimary">
                    Katalog Jasa
                  </Text>
                  <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                    Kategori & daftar harga standar layanan
                  </Text>
                </View>

                <View className="flex-row items-center gap-2">
                  <View className="rounded-full border border-borderSubtle bg-surfaceElevated px-2.5 py-1">
                    <Text className="font-medium text-[11px] text-textSecondary">
                      {activeServiceCount} layanan
                    </Text>
                  </View>
                  <ChevronRight size={17} color={COLORS.textMuted} />
                </View>
              </Pressable>

              <View className="h-[1px] bg-borderSubtle" />

              <Pressable
                onPress={() =>
                  setBannerMessage(
                    'Halaman Laporan & Analitik (reports/index) akan dibangun pada tahap berikutnya.'
                  )
                }
                accessibilityRole="button"
                className="flex-row items-center justify-between py-4 active:opacity-75"
              >
                <View className="mr-3 flex-1">
                  <Text className="font-semibold text-[14px] text-textPrimary">
                    Laporan & Analitik
                  </Text>
                  <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                    Pendapatan, profit, piutang & performa jasa
                  </Text>
                </View>

                <ChevronRight size={17} color={COLORS.textMuted} />
              </Pressable>
            </View>
          </View>

          {/* Pengaturan Section */}
          <View className="mt-6">
            <Text className="mb-2.5 font-semibold text-[12px] uppercase tracking-wider text-textMuted">
              Pengaturan
            </Text>

            <View className="rounded-[24px] border border-borderSubtle bg-surface px-4">
              <View className="flex-row items-center justify-between py-4">
                <Text className="font-medium text-[14px] text-textPrimary">
                  Mata Uang
                </Text>
                <Text className="font-sans text-[13px] text-textSecondary">
                  IDR (Rupiah)
                </Text>
              </View>

              <View className="h-[1px] bg-borderSubtle" />

              <View className="flex-row items-center justify-between py-4">
                <Text className="font-medium text-[14px] text-textPrimary">
                  Zona Waktu
                </Text>
                <Text className="font-sans text-[13px] text-textSecondary">
                  Asia/Jakarta
                </Text>
              </View>

              <View className="h-[1px] bg-borderSubtle" />

              <Pressable
                onPress={() => setActiveMasterModal('payment_methods')}
                accessibilityRole="button"
                className="flex-row items-center justify-between py-4 active:opacity-75"
              >
                <Text className="font-medium text-[14px] text-textPrimary">
                  Metode Pembayaran
                </Text>
                <View className="flex-row items-center gap-2">
                  <Text className="font-sans text-[13px] text-textSecondary">
                    {paymentMethods.length} metode
                  </Text>
                  <ChevronRight size={17} color={COLORS.textMuted} />
                </View>
              </Pressable>

              <View className="h-[1px] bg-borderSubtle" />

              <Pressable
                onPress={() => setActiveMasterModal('expense_categories')}
                accessibilityRole="button"
                className="flex-row items-center justify-between py-4 active:opacity-75"
              >
                <Text className="font-medium text-[14px] text-textPrimary">
                  Kategori Pengeluaran
                </Text>
                <View className="flex-row items-center gap-2">
                  <Text className="font-sans text-[13px] text-textSecondary">
                    {expenseCategories.length} kategori
                  </Text>
                  <ChevronRight size={17} color={COLORS.textMuted} />
                </View>
              </Pressable>
            </View>
          </View>

          {/* Logout Button */}
          <Pressable
            onPress={() => setIsLogoutDialogOpen(true)}
            accessibilityRole="button"
            className="mt-6 flex-row items-center justify-center rounded-full border border-danger/30 py-3.5 active:opacity-80"
            style={{ backgroundColor: COLORS.dangerMuted }}
          >
            <LogOut size={17} color={COLORS.danger} />
            <Text className="ml-2 font-semibold text-[14px] text-danger">
              Keluar dari Akun
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      <ProfileEditModal
        visible={isProfileModalOpen}
        initialName={displayName}
        initialPhone={profile.phone}
        initialAvatarId={profile.avatarId}
        email={emailDisplay}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <MasterListModal
        visible={activeMasterModal === 'payment_methods'}
        title="Metode Pembayaran"
        placeholder="Tambah metode baru..."
        items={paymentMethods}
        onClose={() => setActiveMasterModal(null)}
        onAdd={addPaymentMethod}
        onRemove={removePaymentMethod}
      />

      <MasterListModal
        visible={activeMasterModal === 'expense_categories'}
        title="Kategori Pengeluaran"
        placeholder="Tambah kategori baru..."
        items={expenseCategories}
        onClose={() => setActiveMasterModal(null)}
        onAdd={addExpenseCategory}
        onRemove={removeExpenseCategory}
      />

      <ConfirmDialog
        visible={isLogoutDialogOpen}
        title="Keluar dari Akun?"
        message="Kamu perlu masuk kembali untuk mengakses data bisnismu."
        confirmLabel="Keluar"
        cancelLabel="Batal"
        tone="danger"
        icon={<LogOut size={22} color={COLORS.danger} />}
        loading={isLoggingOut}
        onCancel={() => setIsLogoutDialogOpen(false)}
        onConfirm={() => {
          void handleConfirmLogout();
        }}
      />
    </View>
  );
}
