import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Plus, Trash2, X } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface MasterListModalProps {
  visible: boolean;
  title: string;
  placeholder: string;
  items: string[];
  onClose: () => void;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}

export function MasterListModal({
  visible,
  title,
  placeholder,
  items,
  onClose,
  onAdd,
  onRemove,
}: MasterListModalProps) {
  const [newItem, setNewItem] = useState('');

  useEffect(() => {
    if (visible) {
      setNewItem('');
    }
  }, [visible]);

  const handleAdd = () => {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewItem('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/75"
      >
        <Pressable className="flex-1" onPress={onClose} />

        <View className="rounded-t-[28px] border-t border-borderSubtle bg-surface px-6 pt-5 pb-8">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[18px] text-textPrimary">
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Tutup ${title}`}
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {/* Quick Add Row */}
          <View className="mt-4 flex-row items-center gap-2.5">
            <TextInput
              value={newItem}
              onChangeText={setNewItem}
              placeholder={placeholder}
              placeholderTextColor={COLORS.textMuted}
              selectionColor={COLORS.brand}
              returnKeyType="done"
              onSubmitEditing={handleAdd}
              className="flex-1 rounded-full border border-borderSubtle bg-surfaceElevated px-4 py-3 font-sans text-[14px] text-textPrimary"
            />
            <Pressable
              onPress={handleAdd}
              accessibilityRole="button"
              accessibilityLabel="Tambah item"
              className="h-11 w-11 items-center justify-center rounded-full bg-brand active:opacity-90"
            >
              <Plus size={19} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 340 }}
            className="mt-4"
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-2">
              {items.map((item) => {
                const canDelete = items.length > 1;
                return (
                  <View
                    key={item}
                    className="flex-row items-center justify-between rounded-2xl border border-borderSubtle bg-surfaceElevated px-4 py-3"
                  >
                    <Text className="flex-1 font-medium text-[14px] text-textPrimary">
                      {item}
                    </Text>

                    <Pressable
                      onPress={() => onRemove(item)}
                      disabled={!canDelete}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus ${item}`}
                      className={`p-1 ${canDelete ? 'active:opacity-70' : 'opacity-30'}`}
                    >
                      <Trash2 size={16} color={COLORS.textMuted} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
