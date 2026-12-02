import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Search, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { ClientCard } from '@/features/clients/components/ClientCard';
import { ClientFormModal } from '@/features/clients/components/ClientFormModal';
import {
  useClientsWithStats,
  useCreateClient,
} from '@/features/clients/hooks/use-clients';
import {
  CLIENT_FILTER_OPTIONS,
  ClientFilter,
  ClientWithStats,
} from '@/types/client';

function matchesClientFilter(
  client: ClientWithStats,
  filter: ClientFilter
): boolean {
  switch (filter) {
    case 'has_receivables':
      return client.totalReceivables > 0;
    case 'settled':
      return client.totalReceivables === 0;
    case 'all':
    default:
      return true;
  }
}

export default function ClientsTabScreen() {
  const router = useRouter();
  const {
    data: clients = [],
    isLoading,
    isRefetching,
    refetch,
  } = useClientsWithStats();
  const createClient = useCreateClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ClientFilter>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return clients.filter((client) => {
      if (!matchesClientFilter(client, filter)) {
        return false;
      }

      if (q) {
        const matchesQuery =
          client.name.toLowerCase().includes(q) ||
          (client.companyName?.toLowerCase().includes(q) ?? false) ||
          (client.phone?.toLowerCase().includes(q) ?? false) ||
          (client.email?.toLowerCase().includes(q) ?? false);
        if (!matchesQuery) {
          return false;
        }
      }

      return true;
    });
  }, [clients, searchQuery, filter]);

  const hasAnyFilter = filter !== 'all' || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSearchQuery('');
    setFilter('all');
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="clientsEmberGlow" cx="88%" cy="8%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#clientsEmberGlow)" />
        </Svg>
      </View>

      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="px-5 pt-3 pb-3 flex-row items-center justify-between">
          <View>
            <Text className="font-bold text-[26px] tracking-tight text-textPrimary">
              Klien
            </Text>
            <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
              {filteredClients.length} klien
            </Text>
          </View>

          <Pressable
            onPress={() => setIsAddModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Tambah klien baru"
            className="h-11 w-11 items-center justify-center rounded-full bg-brand active:opacity-90"
            style={BRAND_GLOW_SHADOW}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Search Bar */}
        <View className="px-5">
          <View
            className="flex-row items-center rounded-full border border-borderSubtle bg-surface px-4"
            style={{ minHeight: 46 }}
          >
            <Search size={17} color={COLORS.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Cari nama klien, perusahaan, atau telepon..."
              placeholderTextColor={COLORS.textMuted}
              selectionColor={COLORS.brand}
              returnKeyType="search"
              className="mx-2.5 flex-1 py-2.5 font-sans text-[14px] text-textPrimary"
            />
            {searchQuery.length > 0 ? (
              <Pressable
                onPress={() => setSearchQuery('')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Hapus pencarian"
              >
                <X size={16} color={COLORS.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Compact Filter Chips */}
        <View style={{ flexShrink: 0 }} className="mt-3.5">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, flexShrink: 0 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingVertical: 4,
              gap: 8,
              alignItems: 'center',
            }}
          >
            {CLIENT_FILTER_OPTIONS.map((option) => {
              const isSelected = filter === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setFilter(option.id)}
                  accessibilityRole="button"
                  style={{
                    height: 36,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 16,
                  }}
                  className={`rounded-full border ${
                    isSelected
                      ? 'border-brand bg-brand'
                      : 'border-borderSubtle bg-surface'
                  }`}
                >
                  <Text
                    style={{ includeFontPadding: false }}
                    className={`font-semibold text-[12px] ${
                      isSelected ? 'text-white' : 'text-textSecondary'
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Clients List */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center pb-24">
            <ActivityIndicator size="large" color={COLORS.brand} />
            <Text className="mt-3 font-sans text-sm text-textSecondary">
              Memuat daftar klien...
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredClients}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ClientCard
                item={item}
                onPress={(client) =>
                  router.push({
                    pathname: '/clients/[id]',
                    params: { id: client.id },
                  })
                }
              />
            )}
            ItemSeparatorComponent={() => <View className="h-3" />}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 116,
              flexGrow: filteredClients.length === 0 ? 1 : undefined,
            }}
            showsVerticalScrollIndicator={false}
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
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center px-4 pb-16">
                <Text className="text-center font-semibold text-base text-textPrimary">
                  Tidak ada klien ditemukan
                </Text>
                <Text className="mt-1.5 text-center font-sans text-xs leading-5 text-textSecondary">
                  {hasAnyFilter
                    ? 'Coba ubah kata kunci pencarian atau filter piutang.'
                    : 'Tekan tombol + di kanan atas untuk menambahkan klien pertamamu.'}
                </Text>
                {hasAnyFilter ? (
                  <Pressable
                    onPress={resetFilters}
                    accessibilityRole="button"
                    className="mt-4 rounded-full border border-borderSubtle bg-surfaceElevated px-5 py-2.5 active:opacity-80"
                  >
                    <Text className="font-semibold text-xs text-brand">
                      Reset Filter
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            }
          />
        )}
      </SafeAreaView>

      <ClientFormModal
        visible={isAddModalOpen}
        isSubmitting={createClient.isPending}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (values) => {
          await createClient.mutateAsync(values);
        }}
      />
    </View>
  );
}
