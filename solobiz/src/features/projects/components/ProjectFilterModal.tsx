import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';
import { PROJECT_SORT_OPTIONS, ProjectSortOption } from '@/types/project';

interface ProjectFilterModalProps {
  visible: boolean;
  categories: string[];
  selectedCategory: string;
  sortBy: ProjectSortOption;
  onClose: () => void;
  onApply: (category: string, sort: ProjectSortOption) => void;
}

export function ProjectFilterModal({
  visible,
  categories,
  selectedCategory,
  sortBy,
  onClose,
  onApply,
}: ProjectFilterModalProps) {
  const [draftCategory, setDraftCategory] = useState(selectedCategory);
  const [draftSort, setDraftSort] = useState<ProjectSortOption>(sortBy);

  useEffect(() => {
    if (visible) {
      setDraftCategory(selectedCategory);
      setDraftSort(sortBy);
    }
  }, [visible, selectedCategory, sortBy]);

  const handleReset = () => {
    setDraftCategory('all');
    setDraftSort('newest');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/70">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="rounded-t-[28px] border-t border-borderSubtle bg-surface px-6 pt-5 pb-8">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[18px] text-textPrimary">
              Filter & Urutkan
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup filter"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 420 }}
            className="mt-5"
          >
            {/* Kategori Jasa */}
            <Text className="mb-2.5 font-semibold text-[13px] text-textSecondary">
              Kategori Jasa
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {['all', ...categories].map((cat) => {
                const isSelected = draftCategory === cat;
                const label = cat === 'all' ? 'Semua Kategori' : cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setDraftCategory(cat)}
                    accessibilityRole="button"
                    className={`rounded-full border px-3.5 py-2 ${
                      isSelected
                        ? 'border-brand bg-brand'
                        : 'border-borderSubtle bg-surfaceElevated'
                    }`}
                  >
                    <Text
                      className={`font-medium text-[12px] ${
                        isSelected ? 'text-white' : 'text-textSecondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Urutkan */}
            <Text className="mt-6 mb-2.5 font-semibold text-[13px] text-textSecondary">
              Urutkan
            </Text>
            <View className="gap-2">
              {PROJECT_SORT_OPTIONS.map((option) => {
                const isSelected = draftSort === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setDraftSort(option.id)}
                    accessibilityRole="button"
                    className={`flex-row items-center justify-between rounded-2xl border px-4 py-3.5 ${
                      isSelected
                        ? 'border-brand bg-brandMuted'
                        : 'border-borderSubtle bg-surfaceElevated'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: COLORS.brandMuted }
                        : undefined
                    }
                  >
                    <Text
                      className={`font-medium text-[14px] ${
                        isSelected ? 'text-textPrimary' : 'text-textSecondary'
                      }`}
                    >
                      {option.label}
                    </Text>

                    <View
                      className={`h-4 w-4 items-center justify-center rounded-full border ${
                        isSelected ? 'border-brand' : 'border-textMuted'
                      }`}
                    >
                      {isSelected ? (
                        <View className="h-2 w-2 rounded-full bg-brand" />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* Bottom Actions */}
          <View className="mt-6 flex-row gap-3">
            <Pressable
              onPress={handleReset}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-full border border-borderSubtle bg-surfaceElevated py-3.5 active:opacity-80"
            >
              <Text className="font-semibold text-[14px] text-textSecondary">
                Reset
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onApply(draftCategory, draftSort);
                onClose();
              }}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-full bg-brand py-3.5 active:opacity-90"
              style={BRAND_GLOW_SHADOW}
            >
              <Text className="font-semibold text-[14px] text-white">
                Terapkan
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
