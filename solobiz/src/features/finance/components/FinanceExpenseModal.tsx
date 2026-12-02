import React, { useEffect, useMemo, useState } from 'react';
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
import { ProjectItem } from '@/types/project';

interface FinanceExpenseModalProps {
  visible: boolean;
  projects: ProjectItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    categoryName: string;
    amount: number;
    expenseType: 'project' | 'operational';
    projectId: string | null;
    notes?: string;
  }) => Promise<void>;
}

export function FinanceExpenseModal({
  visible,
  projects,
  isSubmitting,
  onClose,
  onSubmit,
}: FinanceExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState(0);
  const [expenseType, setExpenseType] = useState<'operational' | 'project'>(
    'operational'
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [categoryName, setCategoryName] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status !== 'Cancelled'),
    [projects]
  );

  useEffect(() => {
    if (visible) {
      setTitle('');
      setAmount(0);
      setExpenseType('operational');
      setSelectedProjectId(null);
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
      expenseType,
      projectId: expenseType === 'project' ? selectedProjectId : null,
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
              Catat Pengeluaran
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup modal pengeluaran"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 440 }}
            className="mt-5"
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-4">
              {/* Jenis Pengeluaran Toggle */}
              <View>
                <Text className="mb-2 font-medium text-xs text-textSecondary">
                  Jenis Pengeluaran
                </Text>
                <View className="flex-row gap-2.5">
                  {(
                    [
                      { id: 'operational', label: 'Operasional' },
                      { id: 'project', label: 'Biaya Proyek' },
                    ] as const
                  ).map((opt) => {
                    const active = expenseType === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          setExpenseType(opt.id);
                          if (opt.id === 'operational') {
                            setSelectedProjectId(null);
                          } else if (
                            !selectedProjectId &&
                            activeProjects.length > 0
                          ) {
                            setSelectedProjectId(activeProjects[0].id);
                          }
                        }}
                        className={`flex-1 items-center rounded-full border py-2.5 ${
                          active
                            ? 'border-brand bg-brand'
                            : 'border-borderSubtle bg-surfaceElevated'
                        }`}
                      >
                        <Text
                          className={`font-semibold text-[12px] ${
                            active ? 'text-white' : 'text-textSecondary'
                          }`}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Proyek Terkait (when Biaya Proyek) */}
              {expenseType === 'project' ? (
                <View>
                  <Text className="mb-2 font-medium text-xs text-textSecondary">
                    Proyek Terkait (Opsional)
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    <Pressable
                      onPress={() => setSelectedProjectId(null)}
                      className={`rounded-full border px-3.5 py-2 ${
                        selectedProjectId === null
                          ? 'border-brand'
                          : 'border-borderSubtle bg-surfaceElevated'
                      }`}
                      style={
                        selectedProjectId === null
                          ? { backgroundColor: COLORS.brandMuted }
                          : undefined
                      }
                    >
                      <Text
                        className={`font-medium text-[12px] ${
                          selectedProjectId === null
                            ? 'text-brandLight'
                            : 'text-textSecondary'
                        }`}
                      >
                        Tanpa proyek
                      </Text>
                    </Pressable>

                    {activeProjects.map((proj) => {
                      const active = selectedProjectId === proj.id;
                      return (
                        <Pressable
                          key={proj.id}
                          onPress={() => setSelectedProjectId(proj.id)}
                          className={`rounded-full border px-3.5 py-2 ${
                            active
                              ? 'border-brand'
                              : 'border-borderSubtle bg-surfaceElevated'
                          }`}
                          style={
                            active
                              ? { backgroundColor: COLORS.brandMuted }
                              : undefined
                          }
                        >
                          <Text
                            numberOfLines={1}
                            className={`font-medium text-[12px] ${
                              active ? 'text-brandLight' : 'text-textSecondary'
                            }`}
                          >
                            {proj.projectName}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              <InputField
                label="Nama Pengeluaran *"
                placeholder="Contoh: Langganan Domain & Hosting"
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
