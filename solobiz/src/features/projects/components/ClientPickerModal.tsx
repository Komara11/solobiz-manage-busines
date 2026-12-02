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
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Building2, Check, Phone, Plus, Search, User, X } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { QuickClientFormValues, quickClientSchema } from '@/schemas/project';
import { ClientItem } from '@/types/client';

interface ClientPickerModalProps {
  visible: boolean;
  clients: ClientItem[];
  selectedClientId: string;
  isCreatingClient: boolean;
  onClose: () => void;
  onSelectClient: (client: ClientItem) => void;
  onCreateClient: (values: QuickClientFormValues) => Promise<ClientItem>;
}

export function ClientPickerModal({
  visible,
  clients,
  selectedClientId,
  isCreatingClient,
  onClose,
  onSelectClient,
  onCreateClient,
}: ClientPickerModalProps) {
  const [mode, setMode] = useState<'list' | 'create'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuickClientFormValues>({
    resolver: zodResolver(quickClientSchema),
    defaultValues: {
      name: '',
      phone: '',
      companyName: '',
    },
  });

  useEffect(() => {
    if (visible) {
      setMode('list');
      setSearchQuery('');
      setCreateError(null);
      reset({ name: '', phone: '', companyName: '' });
    }
  }, [visible, reset]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.companyName?.toLowerCase().includes(q) ?? false) ||
        (c.phone?.toLowerCase().includes(q) ?? false)
    );
  }, [clients, searchQuery]);

  const handleSaveClient = async (values: QuickClientFormValues) => {
    setCreateError(null);
    try {
      const created = await onCreateClient(values);
      onSelectClient(created);
      onClose();
    } catch {
      setCreateError('Gagal menyimpan klien baru. Coba lagi.');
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
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              {mode === 'create' ? (
                <Pressable
                  onPress={() => setMode('list')}
                  hitSlop={8}
                  accessibilityRole="button"
                  className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
                >
                  <ArrowLeft size={17} color={COLORS.textPrimary} />
                </Pressable>
              ) : null}
              <Text className="font-bold text-[18px] text-textPrimary">
                {mode === 'list' ? 'Pilih Klien' : 'Tambah Klien Baru'}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup pemilih klien"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {mode === 'list' ? (
            <>
              {/* Search + Quick Add */}
              <View className="mt-4 flex-row items-center gap-2.5">
                <View
                  className="flex-1 flex-row items-center rounded-full border border-borderSubtle bg-surfaceElevated px-4"
                  style={{ minHeight: 46 }}
                >
                  <Search size={16} color={COLORS.textMuted} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Cari nama klien..."
                    placeholderTextColor={COLORS.textMuted}
                    selectionColor={COLORS.brand}
                    className="mx-2.5 flex-1 py-2.5 font-sans text-[14px] text-textPrimary"
                  />
                  {searchQuery.length > 0 ? (
                    <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                      <X size={15} color={COLORS.textSecondary} />
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  onPress={() => setMode('create')}
                  accessibilityRole="button"
                  className="flex-row items-center rounded-full bg-brand px-4 py-3 active:opacity-90"
                >
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="ml-1.5 font-semibold text-[13px] text-white">
                    Baru
                  </Text>
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 340 }}
                className="mt-4"
                keyboardShouldPersistTaps="handled"
              >
                {filteredClients.length === 0 ? (
                  <View className="items-center py-8">
                    <Text className="font-medium text-sm text-textSecondary">
                      Klien tidak ditemukan
                    </Text>
                    <Pressable
                      onPress={() => setMode('create')}
                      className="mt-3 rounded-full border border-brand/40 bg-brandMuted px-4 py-2"
                      style={{ backgroundColor: COLORS.brandMuted }}
                    >
                      <Text className="font-semibold text-xs text-brandLight">
                        + Tambah Klien Baru
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View className="gap-2">
                    {filteredClients.map((client) => {
                      const isSelected = client.id === selectedClientId;
                      const subtitleParts = [
                        client.companyName,
                        client.phone,
                      ].filter(Boolean);

                      return (
                        <Pressable
                          key={client.id}
                          onPress={() => {
                            onSelectClient(client);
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
                          <View className="mr-3 flex-1">
                            <Text className="font-semibold text-[14px] text-textPrimary">
                              {client.name}
                            </Text>
                            {subtitleParts.length > 0 ? (
                              <Text className="mt-0.5 font-sans text-[12px] text-textSecondary">
                                {subtitleParts.join(' • ')}
                              </Text>
                            ) : null}
                          </View>

                          {isSelected ? (
                            <View className="h-6 w-6 items-center justify-center rounded-full bg-brand">
                              <Check size={14} color="#FFFFFF" strokeWidth={2.5} />
                            </View>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </ScrollView>
            </>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 400 }}
              className="mt-5"
              keyboardShouldPersistTaps="handled"
            >
              {createError ? (
                <Text className="mb-3 font-medium text-xs text-danger">
                  {createError}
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
                      label="Nomor WhatsApp (Opsional)"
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
                  name="companyName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <InputField
                      label="Nama Perusahaan / Usaha (Opsional)"
                      placeholder="Contoh: PT Nusantara"
                      value={value ?? ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.companyName?.message}
                      autoCapitalize="words"
                      leftIcon={<Building2 size={17} color={COLORS.textSecondary} />}
                    />
                  )}
                />
              </View>

              <View className="mt-6">
                <PrimaryButton
                  title="Simpan & Pilih"
                  loading={isCreatingClient}
                  onPress={handleSubmit(handleSaveClient)}
                />
              </View>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
