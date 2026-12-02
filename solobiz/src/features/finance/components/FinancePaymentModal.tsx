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
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { formatCompactIDR, formatIDR } from '@/lib/format';
import { PAYMENT_METHODS, PAYMENT_TYPES } from '@/types/finance';
import { ProjectItem } from '@/types/project';

interface FinancePaymentModalProps {
  visible: boolean;
  receivableProjects: ProjectItem[];
  initialProjectId?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    projectId: string;
    projectName: string;
    clientName: string;
    amount: number;
    paymentMethod: string;
    paymentType: string;
    notes?: string;
  }) => Promise<void>;
}

export function FinancePaymentModal({
  visible,
  receivableProjects,
  initialProjectId,
  isSubmitting,
  onClose,
  onSubmit,
}: FinancePaymentModalProps) {
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [amount, setAmount] = useState(0);
  const [paymentType, setPaymentType] = useState<string>(PAYMENT_TYPES[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      const defaultId =
        initialProjectId &&
        receivableProjects.some((p) => p.id === initialProjectId)
          ? initialProjectId
          : (receivableProjects[0]?.id ?? '');

      setSelectedProjectId(defaultId);
      setAmount(0);
      setPaymentType('DP');
      setPaymentMethod(PAYMENT_METHODS[0]);
      setNotes('');
      setErrorMsg(null);
    }
  }, [visible, initialProjectId, receivableProjects]);

  const selectedProject = useMemo(
    () => receivableProjects.find((p) => p.id === selectedProjectId) ?? null,
    [receivableProjects, selectedProjectId]
  );

  const handleSave = async () => {
    if (!selectedProject) {
      setErrorMsg('Pilih proyek yang menerima pembayaran.');
      return;
    }
    if (amount <= 0) {
      setErrorMsg('Nominal pembayaran harus lebih dari Rp0.');
      return;
    }
    if (amount > selectedProject.remainingAmount) {
      setErrorMsg(
        `Nominal melebihi sisa tagihan (${formatIDR(selectedProject.remainingAmount)}).`
      );
      return;
    }

    setErrorMsg(null);
    await onSubmit({
      projectId: selectedProject.id,
      projectName: selectedProject.projectName,
      clientName: selectedProject.clientName,
      amount,
      paymentMethod,
      paymentType,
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
            <View>
              <Text className="font-bold text-[18px] text-textPrimary">
                Catat Pembayaran
              </Text>
              {selectedProject ? (
                <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                  Sisa tagihan:{' '}
                  <Text className="font-semibold text-brand">
                    {formatIDR(selectedProject.remainingAmount)}
                  </Text>
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup modal pembayaran"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {receivableProjects.length === 0 ? (
            <View className="my-8 items-center">
              <Text className="text-center font-medium text-sm text-textSecondary">
                Semua proyek aktif saat ini sudah lunas.
              </Text>
            </View>
          ) : (
            <>
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 430 }}
                className="mt-5"
                keyboardShouldPersistTaps="handled"
              >
                <Text className="mb-2 font-medium text-xs text-textSecondary">
                  Pilih Proyek *
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="mb-4"
                  contentContainerStyle={{ gap: 8 }}
                >
                  {receivableProjects.map((proj) => {
                    const active = proj.id === selectedProjectId;
                    return (
                      <Pressable
                        key={proj.id}
                        onPress={() => {
                          setSelectedProjectId(proj.id);
                          setErrorMsg(null);
                        }}
                        className={`rounded-2xl border px-3.5 py-2.5 ${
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
                          className={`font-semibold text-[12px] ${
                            active ? 'text-textPrimary' : 'text-textSecondary'
                          }`}
                        >
                          {proj.projectName}
                        </Text>
                        <Text className="mt-0.5 font-sans text-[11px] text-brandLight">
                          Sisa {formatCompactIDR(proj.remainingAmount)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View className="mb-2 flex-row items-center justify-between">
                  <Text className="font-medium text-xs text-textSecondary">
                    Nominal
                  </Text>
                  {selectedProject && selectedProject.remainingAmount > 0 ? (
                    <Pressable
                      onPress={() => {
                        setAmount(selectedProject.remainingAmount);
                        setPaymentType('Pelunasan');
                        setErrorMsg(null);
                      }}
                      className="rounded-full border border-brand/40 px-3 py-1"
                      style={{ backgroundColor: COLORS.brandMuted }}
                    >
                      <Text className="font-semibold text-[11px] text-brandLight">
                        Lunasi Semua
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <CurrencyInput
                  label="Jumlah Diterima *"
                  value={amount}
                  onChangeValue={(val) => {
                    setAmount(val);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  error={errorMsg ?? undefined}
                />

                <Text className="mt-4 mb-2 font-medium text-xs text-textSecondary">
                  Jenis Pembayaran
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {PAYMENT_TYPES.map((type) => {
                    const active = paymentType === type;
                    return (
                      <Pressable
                        key={type}
                        onPress={() => setPaymentType(type)}
                        className={`rounded-full border px-4 py-2 ${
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
                          {type}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text className="mt-4 mb-2 font-medium text-xs text-textSecondary">
                  Metode Pembayaran
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <Pressable
                        key={method}
                        onPress={() => setPaymentMethod(method)}
                        className={`rounded-full border px-4 py-2 ${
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
                          {method}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text className="mt-4 mb-2 font-medium text-xs text-textSecondary">
                  Catatan (Opsional)
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Contoh: Transfer masuk via BCA"
                  placeholderTextColor={COLORS.textMuted}
                  selectionColor={COLORS.brand}
                  className="rounded-2xl border border-borderSubtle bg-surfaceElevated px-4 py-3.5 font-sans text-[14px] text-textPrimary"
                />
              </ScrollView>

              <View className="mt-6">
                <PrimaryButton
                  title="Simpan Pembayaran"
                  loading={isSubmitting}
                  onPress={() => {
                    void handleSave();
                  }}
                />
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
