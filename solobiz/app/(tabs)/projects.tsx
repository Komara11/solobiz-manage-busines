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
import { Info, Plus, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { ProjectFilterModal } from '@/features/projects/components/ProjectFilterModal';
import { useProjects } from '@/features/projects/hooks/use-projects';
import {
  PROJECT_STATUS_FILTER_OPTIONS,
  ProjectItem,
  ProjectSortOption,
  ProjectStatusFilter,
} from '@/types/project';

function matchesStatusFilter(
  item: ProjectItem,
  filter: ProjectStatusFilter
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'in_progress':
      return item.status === 'In Progress';
    case 'not_started':
      return item.status === 'Not Started' || item.status === 'Confirmed';
    case 'revision':
      return item.status === 'Revision';
    case 'completed':
      return item.status === 'Completed';
    case 'lead':
      return item.status === 'Lead';
    case 'cancelled':
      return item.status === 'Cancelled';
    default:
      return true;
  }
}

export default function ProjectsTabScreen() {
  const router = useRouter();
  const { data: projects = [], isLoading, isRefetching, refetch } = useProjects();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatusFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('newest');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const project of projects) {
      if (project.categoryName) {
        unique.add(project.categoryName);
      }
    }
    return Array.from(unique);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((item) => {
      if (!matchesStatusFilter(item, statusFilter)) {
        return false;
      }
      if (selectedCategory !== 'all' && item.categoryName !== selectedCategory) {
        return false;
      }
      if (q) {
        const matchesQuery =
          item.projectName.toLowerCase().includes(q) ||
          item.clientName.toLowerCase().includes(q) ||
          item.categoryName.toLowerCase().includes(q);
        if (!matchesQuery) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'highest_value':
          return b.agreedPrice - a.agreedPrice;
        case 'lowest_value':
          return a.agreedPrice - b.agreedPrice;
        case 'deadline': {
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return a.deadline.localeCompare(b.deadline);
        }
        case 'newest':
        default:
          return b.transactionDate.localeCompare(a.transactionDate);
      }
    });

    return sorted;
  }, [projects, searchQuery, statusFilter, selectedCategory, sortBy]);

  const hasAdvancedFilter = selectedCategory !== 'all' || sortBy !== 'newest';
  const hasAnyFilter =
    hasAdvancedFilter || statusFilter !== 'all' || searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSelectedCategory('all');
    setSortBy('newest');
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle top-right ember ambient glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="projectsEmberGlow" cx="88%" cy="8%" rx="56%" ry="28%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.16} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.03} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#projectsEmberGlow)" />
        </Svg>
      </View>

      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="px-5 pt-3 pb-3 flex-row items-center justify-between">
          <View>
            <Text className="font-bold text-[26px] tracking-tight text-textPrimary">
              Proyek
            </Text>
            <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
              {filteredProjects.length} proyek
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/projects/create')}
            accessibilityRole="button"
            accessibilityLabel="Tambah proyek baru"
            className="h-11 w-11 items-center justify-center rounded-full bg-brand active:opacity-90"
            style={BRAND_GLOW_SHADOW}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Search & Filter Row */}
        <View className="px-5 flex-row items-center gap-2.5">
          <View
            className="flex-1 flex-row items-center rounded-full border border-borderSubtle bg-surface px-4"
            style={{ minHeight: 46 }}
          >
            <Search size={17} color={COLORS.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Cari proyek atau klien..."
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

          <Pressable
            onPress={() => setIsFilterOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Filter dan urutkan proyek"
            className={`h-12 w-12 items-center justify-center rounded-full border bg-surface active:opacity-80 ${
              hasAdvancedFilter ? 'border-brand/50' : 'border-borderSubtle'
            }`}
          >
            <SlidersHorizontal
              size={18}
              color={hasAdvancedFilter ? COLORS.brand : COLORS.textPrimary}
            />
            {hasAdvancedFilter ? (
              <View className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-brand" />
            ) : null}
          </Pressable>
        </View>

        {/* Horizontal Status Chips */}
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
            {PROJECT_STATUS_FILTER_OPTIONS.map((option) => {
              const isSelected = statusFilter === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setStatusFilter(option.id)}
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

        {/* Dismissible Info Banner */}
        {bannerMessage ? (
          <View
            className="mx-5 mt-3 flex-row items-start justify-between rounded-2xl border border-brand/35 px-4 py-3"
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

        {/* Project List */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center pb-24">
            <ActivityIndicator size="large" color={COLORS.brand} />
            <Text className="mt-3 font-sans text-sm text-textSecondary">
              Memuat daftar proyek...
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredProjects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ProjectCard
                item={item}
                onPress={(proj) =>
                  router.push({
                    pathname: '/projects/[id]',
                    params: { id: proj.id },
                  })
                }
              />
            )}
            ItemSeparatorComponent={() => <View className="h-3" />}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 116,
              flexGrow: filteredProjects.length === 0 ? 1 : undefined,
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
                  Tidak ada proyek ditemukan
                </Text>
                <Text className="mt-1.5 text-center font-sans text-xs leading-5 text-textSecondary">
                  {hasAnyFilter
                    ? 'Coba ubah kata kunci pencarian atau filter status proyek.'
                    : 'Tekan tombol + di kanan atas untuk mencatat penjualan pertamamu.'}
                </Text>
                {hasAnyFilter ? (
                  <Pressable
                    onPress={resetAllFilters}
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

      <ProjectFilterModal
        visible={isFilterOpen}
        categories={categories}
        selectedCategory={selectedCategory}
        sortBy={sortBy}
        onClose={() => setIsFilterOpen(false)}
        onApply={(category, sort) => {
          setSelectedCategory(category);
          setSortBy(sort);
        }}
      />
    </View>
  );
}
