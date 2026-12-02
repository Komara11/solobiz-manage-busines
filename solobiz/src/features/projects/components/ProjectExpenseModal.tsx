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
import { X } from 'lucide-react-native';

import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { EXPENSE_CATEGORIES } from '@/types/finance';

interface ProjectExpenseModalProps {
  visible: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    categoryName: string;
    amount: number;
    notes?: string;
  }) => Promise<void>;
}

export function ProjectExpenseModal({
  visible,
  isSubmitting,
  onClose,
  onSubmit,
}: ProjectExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState(0);
  const [categoryName, setCategoryName] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setTitle('');
      setAmount(0);
      setCategoryName(EXPENSE_CATEGORIES[0]);
      setNotes('');
      setTitleError(null);
      setAmountError(null);
    }
  }, [visible]);

  const handleSave = async () => {
    let hasError = false;
    if (title.trim().length < 2) {
      setTitleError('Nama pengeluaran wajib diisi');
      hasError = true;
    } else {
      setTitleError(null);
    }

    if (amount <= 0) {
      setAmountError('Nominal pengeluaran harus lebih dari Rp0');
      hasError = true;
    } else {
      setAmountError(null);
    }

    if (hasError) return;

    await onSubmit({
      title: title.trim(),
      categoryName,
      amount,
      notes: notes.trim() || undefined,
    });
    onClose();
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
              Catat Pengeluaran Proyek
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
            style={{ maxHeight: 420 }}
            className="mt-5"
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-4">
              <InputField
                label="Nama Pengeluaran *"
                placeholder="Contoh: Perpanjangan Domain .com"
                value={title}
                onChangeText={(val) => {
                  setTitle(val);
                  if (titleError) setTitleError(null);
                }}
                error={titleError ?? undefined}
                autoCapitalize="sentences"
              />

              <CurrencyInput
                label="Nominal *"
                value={amount}
                onChangeValue={(val) => {
                  setAmount(val);
                  if (amountError) setAmountError(null);
                }}
                error={amountError ?? undefined}
              />

              <View>
                <Text className="mb-2 font-medium text-xs text-textSecondary">
                  Kategori
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {EXPENSE_CATEGORIES.map((cat) => {
                    const active = categoryName === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setCategoryName(cat)}
                        className={`rounded-full border px-3.5 py-2 ${
                          active
                            ? 'border-brand bg-brand'
                            : 'border-borderSubtle bg-surfaceElevated'
                        }`}
                      >
                        <Text
                          className={`font-medium text-[12px] ${
                            active ? 'text-white' : 'text-textSecondary'
                          }`}
                        >
                          {cat}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View>
                <Text className="mb-2 font-medium text-xs text-textSecondary">
                  Catatan (Opsional)
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Keterangan tambahan..."
                  placeholderTextColor={COLORS.textMuted}
                  selectionColor={COLORS.brand}
                  className="rounded-2xl border border-borderSubtle bg-surfaceElevated px-4 py-3.5 font-sans text-[14px] text-textPrimary"
                />
              </View>
            </View>
          </ScrollView>

          <View className="mt-6">
            <PrimaryButton
              title="Simpan Pengeluaran"
              loading={isSubmitting}
              onPress={() => {
                void handleSave();
              }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
