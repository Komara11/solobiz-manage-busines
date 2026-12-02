import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Trash2, X } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';
import { PROJECT_STATUS_META, ProjectStatus } from '@/types/project';

const ALL_PROJECT_STATUSES: ProjectStatus[] = [
  'Lead',
  'Confirmed',
  'Not Started',
  'In Progress',
  'Revision',
  'Completed',
  'Cancelled',
];

interface ProjectStatusModalProps {
  visible: boolean;
  currentStatus: ProjectStatus;
  onClose: () => void;
  onSelectStatus: (status: ProjectStatus) => void;
  onRequestDelete: () => void;
}

export function ProjectStatusModal({
  visible,
  currentStatus,
  onClose,
  onSelectStatus,
  onRequestDelete,
}: ProjectStatusModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/75">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="rounded-t-[28px] border-t border-borderSubtle bg-surface px-6 pt-5 pb-8">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[18px] text-textPrimary">
              Ubah Status Proyek
            </Text>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 360 }}
            className="mt-4"
          >
            <View className="gap-2">
              {ALL_PROJECT_STATUSES.map((status) => {
                const isSelected = status === currentStatus;
                const meta = PROJECT_STATUS_META[status];
                return (
                  <Pressable
                    key={status}
                    onPress={() => {
                      onSelectStatus(status);
                      onClose();
                    }}
                    accessibilityRole="button"
                    className={`flex-row items-center justify-between rounded-2xl border px-4 py-3.5 ${
                      isSelected
                        ? 'border-brand'
                        : 'border-borderSubtle bg-surfaceElevated'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: COLORS.brandMuted }
                        : undefined
                    }
                  >
                    <View className="flex-row items-center gap-3">
                      <View
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <Text
                        className={`font-medium text-[14px] ${
                          isSelected ? 'text-textPrimary' : 'text-textSecondary'
                        }`}
                      >
                        {meta.label}
                      </Text>
                    </View>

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

          <View className="mt-5 border-t border-borderSubtle pt-4">
            <Pressable
              onPress={() => {
                onClose();
                onRequestDelete();
              }}
              accessibilityRole="button"
              className="flex-row items-center justify-center rounded-full border border-danger/30 py-3.5 active:opacity-80"
              style={{ backgroundColor: COLORS.dangerMuted }}
            >
              <Trash2 size={17} color={COLORS.danger} />
              <Text className="ml-2 font-semibold text-[14px] text-danger">
                Hapus Proyek
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
