import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Mail, MessageCircle, Pencil } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { ClientFormModal } from '@/features/clients/components/ClientFormModal';
import {
  useClientDetail,
  useDeleteClient,
  useUpdateClient,
} from '@/features/clients/hooks/use-client-detail';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { formatCompactIDR, formatIDR } from '@/lib/format';

type ClientDetailTab = 'projects' | 'info';

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function confirmDeleteClient(clientName: string, onConfirm: () => void) {
  const title = 'Hapus Klien?';
  const message = `Data klien "${clientName}" akan dihapus. Histori keuangan dan proyek sebelumnya tetap tersimpan.`;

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

export default function ClientDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = Array.isArray(id) ? id[0] : (id ?? '');

  const { data, isLoading, isRefetching, refetch } = useClientDetail(clientId);
  const updateClient = useUpdateClient(clientId);
  const deleteClient = useDeleteClient();

  const [activeTab, setActiveTab] = useState<ClientDetailTab>('projects');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="large" color={COLORS.brand} />
        <Text className="mt-3 font-sans text-sm text-textSecondary">
          Memuat detail klien...
        </Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas px-6">
        <View className="w-full items-center rounded-[28px] border border-borderSubtle bg-surface p-6">
          <Text className="font-bold text-lg text-textPrimary">
            Klien tidak ditemukan
          </Text>
          <Text className="mt-2 text-center font-sans text-xs leading-5 text-textSecondary">
            Data klien mungkin sudah dihapus atau belum tersedia.
          </Text>
          <Pressable
            onPress={() => router.replace('/clients')}
            accessibilityRole="button"
            className="mt-5 rounded-full bg-brand px-6 py-3 active:opacity-90"
            style={BRAND_GLOW_SHADOW}
          >
            <Text className="font-semibold text-sm text-white">
              Kembali ke Klien
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const {
    client,
    projects,
    projectCount,
    totalTransactionValue,
    totalPaid,
    totalReceivables,
  } = data;

  const handleOpenWhatsApp = () => {
    if (!client.phone) return;
    const normalized = normalizeWhatsAppPhone(client.phone);
    void Linking.openURL(`https://wa.me/${normalized}`);
  };

  const handleOpenEmail = () => {
    if (!client.email) return;
    void Linking.openURL(`mailto:${client.email}`);
  };

  const handleRequestDelete = () => {
    confirmDeleteClient(client.name, () => {
      void deleteClient.mutateAsync(client.id).then(() => {
        router.replace('/clients');
      });
    });
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="clientDetailGlow" cx="88%" cy="6%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#clientDetailGlow)" />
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
            onPress={() => setIsEditModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Edit klien"
            className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
          >
            <Pencil size={18} color={COLORS.textPrimary} />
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
          {/* Hero Header Block */}
          <Text className="font-semibold text-[12px] text-brand">
            {client.companyName || 'Klien Pribadi'}
          </Text>
          <Text className="mt-1.5 font-bold text-[26px] leading-[33px] tracking-tight text-textPrimary">
            {client.name}
          </Text>

          {client.phone || client.email ? (
            <View className="mt-3 flex-row flex-wrap gap-2">
              {client.phone ? (
                <Pressable
                  onPress={handleOpenWhatsApp}
                  accessibilityRole="button"
                  className="flex-row items-center rounded-full border border-borderSubtle bg-surface px-3.5 py-2 active:opacity-80"
                >
                  <MessageCircle size={14} color={COLORS.success} />
                  <Text className="ml-2 font-medium text-[12px] text-textPrimary">
                    WhatsApp
                  </Text>
                </Pressable>
              ) : null}

              {client.email ? (
                <Pressable
                  onPress={handleOpenEmail}
                  accessibilityRole="button"
                  className="flex-row items-center rounded-full border border-borderSubtle bg-surface px-3.5 py-2 active:opacity-80"
                >
                  <Mail size={14} color={COLORS.textSecondary} />
                  <Text className="ml-2 font-medium text-[12px] text-textPrimary">
                    Email
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Financial Summary Card */}
          <View className="mt-5 rounded-[26px] border border-borderSubtle bg-surface p-5">
            <Text className="font-medium text-[12px] text-textSecondary">
              Total Nilai Transaksi
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={{ fontVariant: ['tabular-nums'] }}
              className="mt-1.5 font-bold text-[28px] tracking-tight text-textPrimary"
            >
              {formatIDR(totalTransactionValue)}
            </Text>

            <View className="my-4 h-[1px] bg-borderSubtle" />

            <View className="flex-row items-center">
              <View className="flex-1">
                <Text className="font-sans text-[11px] text-textMuted">
                  Proyek
                </Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="mt-1 font-semibold text-[14px] text-textPrimary"
                >
                  {projectCount}
                </Text>
              </View>

              <View className="mx-2 h-7 w-[1px] bg-borderSubtle" />

              <View className="flex-1 items-center">
                <Text className="font-sans text-[11px] text-textMuted">
                  Dibayar
                </Text>
                <Text
                  numberOfLines={1}
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="mt-1 font-semibold text-[14px] text-success"
                >
                  {formatCompactIDR(totalPaid)}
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
                  className={`mt-1 font-semibold text-[14px] ${
                    totalReceivables > 0 ? 'text-brand' : 'text-textMuted'
                  }`}
                >
                  {formatCompactIDR(totalReceivables)}
                </Text>
              </View>
            </View>
          </View>

          {/* Segmented Switch: Proyek | Info */}
          <View className="mt-6 flex-row items-center justify-between">
            <View className="flex-row items-center rounded-full border border-borderSubtle bg-surface p-1">
              {(
                [
                  { id: 'projects', label: 'Proyek' },
                  { id: 'info', label: 'Info' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    accessibilityRole="button"
                    className={`rounded-full px-4 py-1.5 ${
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

            {activeTab === 'projects' ? (
              <Pressable
                onPress={() => router.push('/projects/create')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text className="font-medium text-[13px] text-brand">
                  + Proyek
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Tab Content */}
          <View className="mt-3">
            {activeTab === 'projects' ? (
              projects.length === 0 ? (
                <View className="items-center rounded-[24px] border border-borderSubtle bg-surface px-6 py-8">
                  <Text className="font-semibold text-sm text-textPrimary">
                    Belum ada riwayat proyek
                  </Text>
                  <Text className="mt-1 text-center font-sans text-xs text-textSecondary">
                    Catat penjualan baru untuk mulai melacak proyek bersama klien ini.
                  </Text>
                  <Pressable
                    onPress={() => router.push('/projects/create')}
                    accessibilityRole="button"
                    className="mt-4 rounded-full bg-brand px-5 py-2.5 active:opacity-90"
                    style={BRAND_GLOW_SHADOW}
                  >
                    <Text className="font-semibold text-xs text-white">
                      Catat Penjualan
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="gap-3">
                  {projects.map((proj) => (
                    <ProjectCard
                      key={proj.id}
                      item={proj}
                      onPress={(p) =>
                        router.push({
                          pathname: '/projects/[id]',
                          params: { id: p.id },
                        })
                      }
                    />
                  ))}
                </View>
              )
            ) : (
              <View className="rounded-[24px] border border-borderSubtle bg-surface p-5 gap-4">
                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Nomor WhatsApp
                  </Text>
                  <Text className="mt-1 font-medium text-[14px] text-textPrimary">
                    {client.phone || 'Belum diisi'}
                  </Text>
                </View>

                <View className="h-[1px] bg-borderSubtle" />

                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Email
                  </Text>
                  <Text className="mt-1 font-medium text-[14px] text-textPrimary">
                    {client.email || 'Belum diisi'}
                  </Text>
                </View>

                <View className="h-[1px] bg-borderSubtle" />

                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Perusahaan / Usaha
                  </Text>
                  <Text className="mt-1 font-medium text-[14px] text-textPrimary">
                    {client.companyName || 'Belum diisi'}
                  </Text>
                </View>

                <View className="h-[1px] bg-borderSubtle" />

                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Alamat
                  </Text>
                  <Text className="mt-1 font-sans text-[13px] leading-5 text-textSecondary">
                    {client.address || 'Belum diisi'}
                  </Text>
                </View>

                <View className="h-[1px] bg-borderSubtle" />

                <View>
                  <Text className="font-sans text-[11px] text-textMuted">
                    Catatan
                  </Text>
                  <Text className="mt-1 font-sans text-[13px] leading-5 text-textSecondary">
                    {client.notes || 'Belum ada catatan.'}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <ClientFormModal
        visible={isEditModalOpen}
        mode="edit"
        initialValues={client}
        isSubmitting={updateClient.isPending}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={async (values) => {
          await updateClient.mutateAsync(values);
        }}
        onRequestDelete={handleRequestDelete}
      />
    </View>
  );
}
