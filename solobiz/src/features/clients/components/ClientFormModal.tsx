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
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { CreateClientFormValues, createClientSchema } from '@/schemas/client';
import { ClientItem } from '@/types/client';

interface ClientFormModalProps {
  visible: boolean;
  isSubmitting: boolean;
  mode?: 'create' | 'edit';
  initialValues?: ClientItem;
  onClose: () => void;
  onSubmit: (values: CreateClientFormValues) => Promise<void>;
  onRequestDelete?: () => void;
}

export function ClientFormModal({
  visible,
  isSubmitting,
  mode = 'create',
  initialValues,
  onClose,
  onSubmit,
  onRequestDelete,
}: ClientFormModalProps) {
  const [showOptional, setShowOptional] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateClientFormValues>({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      companyName: '',
      address: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (visible) {
      const hasOptional = Boolean(
        initialValues?.address?.trim() || initialValues?.notes?.trim()
      );
      setShowOptional(hasOptional);
      setSubmitError(null);
      reset({
        name: initialValues?.name ?? '',
        phone: initialValues?.phone ?? '',
        email: initialValues?.email ?? '',
        companyName: initialValues?.companyName ?? '',
        address: initialValues?.address ?? '',
        notes: initialValues?.notes ?? '',
      });
    }
  }, [visible, initialValues, reset]);

  const handleSave = async (values: CreateClientFormValues) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch {
      setSubmitError('Gagal menyimpan data klien. Coba lagi.');
    }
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
              {mode === 'edit' ? 'Edit Klien' : 'Tambah Klien'}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup form klien"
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
            {submitError ? (
              <Text className="mb-3 font-medium text-xs text-danger">
                {submitError}
              </Text>
            ) : null}

            <View className="gap-4">
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Nama Klien *"
                    placeholder="Contoh: Budi Santoso"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.name?.message}
                    autoCapitalize="words"
                    leftIcon={<User size={17} color={COLORS.textSecondary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Nomor WhatsApp"
                    placeholder="Contoh: 081234567890"
                    value={value ?? ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.phone?.message}
                    keyboardType="phone-pad"
                    leftIcon={<Phone size={17} color={COLORS.textSecondary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Email"
                    placeholder="nama@perusahaan.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    leftIcon={<Mail size={17} color={COLORS.textSecondary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="companyName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Nama Perusahaan"
                    placeholder="Contoh: PT Nusantara"
                    value={value ?? ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.companyName?.message}
                    autoCapitalize="words"
                    leftIcon={
                      <Building2 size={17} color={COLORS.textSecondary} />
                    }
                  />
                )}
              />

              {/* Collapsible Alamat & Catatan */}
              <View className="rounded-2xl border border-borderSubtle bg-surfaceElevated p-4">
                <Pressable
                  onPress={() => setShowOptional((prev) => !prev)}
                  accessibilityRole="button"
                  className="flex-row items-center justify-between"
                >
                  <Text className="font-medium text-[13px] text-textPrimary">
                    Alamat & Catatan (Opsional)
                  </Text>
                  {showOptional ? (
                    <ChevronUp size={17} color={COLORS.textSecondary} />
                  ) : (
                    <ChevronDown size={17} color={COLORS.textSecondary} />
                  )}
                </Pressable>

                {showOptional ? (
                  <View className="mt-3.5 gap-3.5">
                    <View>
                      <Text className="mb-1.5 font-medium text-xs text-textSecondary">
                        Alamat
                      </Text>
                      <Controller
                        control={control}
                        name="address"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <TextInput
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            placeholder="Alamat klien atau kantor..."
                            placeholderTextColor={COLORS.textMuted}
                            multiline
                            numberOfLines={2}
                            textAlignVertical="top"
                            selectionColor={COLORS.brand}
                            className="rounded-xl border border-borderSubtle bg-surface px-3.5 py-2.5 font-sans text-[13px] text-textPrimary"
                            style={{ minHeight: 68 }}
                          />
                        )}
                      />
                    </View>

                    <View>
                      <Text className="mb-1.5 font-medium text-xs text-textSecondary">
                        Catatan
                      </Text>
                      <Controller
                        control={control}
                        name="notes"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <TextInput
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            placeholder="Preferensi komunikasi atau catatan lain..."
                            placeholderTextColor={COLORS.textMuted}
                            multiline
                            numberOfLines={2}
                            textAlignVertical="top"
                            selectionColor={COLORS.brand}
                            className="rounded-xl border border-borderSubtle bg-surface px-3.5 py-2.5 font-sans text-[13px] text-textPrimary"
                            style={{ minHeight: 68 }}
                          />
                        )}
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            </View>
          </ScrollView>

          <View className="mt-6">
            <PrimaryButton
              title={mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Klien'}
              loading={isSubmitting}
              onPress={handleSubmit(handleSave)}
            />

            {mode === 'edit' && onRequestDelete ? (
              <View className="mt-4 border-t border-borderSubtle pt-4">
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
                    Hapus Klien
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
