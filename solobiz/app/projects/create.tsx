import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  User,
} from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { ClientPickerModal } from '@/features/projects/components/ClientPickerModal';
import {
  useClientsList,
  useCreateProject,
  useCreateQuickClient,
} from '@/features/projects/hooks/use-create-project';
import { formatCompactIDR } from '@/lib/format';
import {
  CreateSaleFormValues,
  createSaleSchema,
  QuickClientFormValues,
} from '@/schemas/project';
import { useDemoDataStore } from '@/stores/demo-data-store';
import { ClientItem } from '@/types/client';
import { SERVICE_CATEGORIES } from '@/types/service';

function getIsoDateOffset(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const STATUS_OPTIONS: {
  value: CreateSaleFormValues['status'];
  label: string;
}[] = [
  { value: 'Confirmed', label: 'Disepakati' },
  { value: 'Not Started', label: 'Belum Mulai' },
  { value: 'In Progress', label: 'Dikerjakan' },
  { value: 'Lead', label: 'Penawaran' },
];

export default function CreateProjectScreen() {
  const router = useRouter();
  const services = useDemoDataStore((state) => state.services);
  const { data: clients = [] } = useClientsList();
  const createQuickClient = useCreateQuickClient();
  const createProject = useCreateProject();

  const [isClientPickerOpen, setIsClientPickerOpen] = useState(false);
  const [selectedClientName, setSelectedClientName] = useState('');
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const todayIso = useMemo(() => getIsoDateOffset(0), []);
  const yesterdayIso = useMemo(() => getIsoDateOffset(-1), []);
  const plus7Iso = useMemo(() => getIsoDateOffset(7), []);
  const plus14Iso = useMemo(() => getIsoDateOffset(14), []);
  const plus30Iso = useMemo(() => getIsoDateOffset(30), []);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<CreateSaleFormValues>({
    resolver: zodResolver(createSaleSchema),
    defaultValues: {
      projectName: '',
      clientId: '',
      categoryName: SERVICE_CATEGORIES[0],
      serviceId: undefined,
      agreedPrice: 0,
      transactionDate: todayIso,
      deadline: '',
      status: 'Confirmed',
      description: '',
      notes: '',
    },
  });

  const watchedClientId = watch('clientId');
  const watchedCategory = watch('categoryName');
  const watchedServiceId = watch('serviceId');
  const watchedStatus = watch('status');
  const watchedTransactionDate = watch('transactionDate');
  const watchedDeadline = watch('deadline');

  const matchingServices = useMemo(
    () =>
      services.filter(
        (srv) => srv.isActive && srv.categoryName === watchedCategory
      ),
    [services, watchedCategory]
  );

  const resolvedClientLabel = useMemo(() => {
    if (selectedClientName) return selectedClientName;
    const found = clients.find((c) => c.id === watchedClientId);
    return found?.name ?? '';
  }, [selectedClientName, clients, watchedClientId]);

  const handleBackPress = () => {
    if (!isDirty) {
      router.back();
      return;
    }

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(
              'Perubahan pada form penjualan belum disimpan. Yakin ingin keluar?'
            )
          : true;
      if (confirmed) {
        router.back();
      }
      return;
    }

    Alert.alert(
      'Batalkan Penjualan?',
      'Data yang sudah diisi akan hilang jika kamu kembali.',
      [
        { text: 'Lanjut Isi', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const handleSelectClient = (client: ClientItem) => {
    setValue('clientId', client.id, { shouldValidate: true, shouldDirty: true });
    setSelectedClientName(client.name);
  };

  const handleCreateQuickClient = async (values: QuickClientFormValues) => {
    return createQuickClient.mutateAsync(values);
  };

  const onSubmit = async (values: CreateSaleFormValues) => {
    setSubmitError(null);
    try {
      await createProject.mutateAsync({
        ...values,
        clientName: resolvedClientLabel || 'Klien',
      });
      router.replace('/projects');
    } catch {
      setSubmitError('Gagal menyimpan penjualan. Silakan coba kembali.');
    }
  };

  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        {/* Top Bar */}
        <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
          <Pressable
            onPress={handleBackPress}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
          >
            <ChevronLeft size={20} color={COLORS.textPrimary} />
          </Pressable>

          <Text className="font-bold text-[18px] text-textPrimary">
            Catat Penjualan
          </Text>

          <View className="h-11 w-11" />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 32,
            }}
          >
            {submitError ? (
              <View
                className="mb-4 flex-row items-start rounded-2xl border border-danger/30 px-4 py-3"
                style={{ backgroundColor: COLORS.dangerMuted }}
              >
                <AlertCircle size={17} color={COLORS.danger} style={{ marginTop: 1 }} />
                <Text className="ml-2.5 flex-1 font-sans text-[13px] text-danger">
                  {submitError}
                </Text>
              </View>
            ) : null}

            {/* Card 1: Informasi Proyek */}
            <View className="rounded-[24px] border border-borderSubtle bg-surface p-5 gap-4">
              <Text className="font-semibold text-[15px] text-textPrimary">
                Informasi Proyek
              </Text>

              <Controller
                control={control}
                name="projectName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Nama Proyek *"
                    placeholder="Contoh: Landing Page Kopi Senja"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.projectName?.message}
                    autoCapitalize="sentences"
                  />
                )}
              />

              {/* Client Selector */}
              <View>
                <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                  Klien *
                </Text>
                <Pressable
                  onPress={() => setIsClientPickerOpen(true)}
                  accessibilityRole="button"
                  className={`flex-row items-center justify-between rounded-2xl border bg-surfaceElevated px-4 py-3.5 active:opacity-85 ${
                    errors.clientId ? 'border-danger' : 'border-borderSubtle'
                  }`}
                  style={{ minHeight: 54 }}
                >
                  <View className="flex-1 flex-row items-center pr-3">
                    <User size={18} color={COLORS.textSecondary} />
                    <Text
                      numberOfLines={1}
                      className={`ml-3 font-sans text-[15px] ${
                        resolvedClientLabel
                          ? 'text-textPrimary font-medium'
                          : 'text-textMuted'
                      }`}
                    >
                      {resolvedClientLabel || 'Pilih atau tambah klien'}
                    </Text>
                  </View>
                  <ChevronDown size={18} color={COLORS.textSecondary} />
                </Pressable>
                {errors.clientId?.message ? (
                  <Text className="mt-1.5 font-medium text-xs text-danger">
                    {errors.clientId.message}
                  </Text>
                ) : null}
              </View>

              {/* Kategori Jasa */}
              <View>
                <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                  Kategori Jasa *
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {SERVICE_CATEGORIES.map((category) => {
                    const isSelected = watchedCategory === category;
                    return (
                      <Pressable
                        key={category}
                        onPress={() => {
                          setValue('categoryName', category, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                          setValue('serviceId', undefined);
                        }}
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
                          {category}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Layanan Referensi */}
              {matchingServices.length > 0 ? (
                <View>
                  <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                    Layanan Referensi (Opsional)
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {matchingServices.map((srv) => {
                      const isSelected = watchedServiceId === srv.id;
                      return (
                        <Pressable
                          key={srv.id}
                          onPress={() => {
                            if (isSelected) {
                              setValue('serviceId', undefined);
                              return;
                            }
                            setValue('serviceId', srv.id, { shouldDirty: true });
                            setValue('agreedPrice', srv.standardPrice, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }}
                          accessibilityRole="button"
                          className={`rounded-2xl border px-3.5 py-2 ${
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
                          <Text
                            className={`font-medium text-[12px] ${
                              isSelected ? 'text-brandLight' : 'text-textSecondary'
                            }`}
                          >
                            {srv.name} • {formatCompactIDR(srv.standardPrice)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </View>

            {/* Card 2: Harga & Jadwal */}
            <View className="mt-4 rounded-[24px] border border-borderSubtle bg-surface p-5 gap-4">
              <Text className="font-semibold text-[15px] text-textPrimary">
                Harga & Jadwal
              </Text>

              <Controller
                control={control}
                name="agreedPrice"
                render={({ field: { onChange, onBlur, value } }) => (
                  <CurrencyInput
                    label="Harga Proyek *"
                    value={value}
                    onChangeValue={onChange}
                    onBlur={onBlur}
                    error={errors.agreedPrice?.message}
                  />
                )}
              />

              {/* Status Proyek */}
              <View>
                <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                  Status Proyek
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => {
                    const isSelected = watchedStatus === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() =>
                          setValue('status', opt.value, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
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
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Tanggal Transaksi */}
              <View>
                <View className="mb-2 flex-row items-center justify-between">
                  <Text className="font-medium text-xs tracking-wide text-textSecondary">
                    Tanggal Transaksi *
                  </Text>
                  <View className="flex-row gap-1.5">
                    {[
                      { label: 'Hari Ini', value: todayIso },
                      { label: 'Kemarin', value: yesterdayIso },
                    ].map((preset) => {
                      const active = watchedTransactionDate === preset.value;
                      return (
                        <Pressable
                          key={preset.label}
                          onPress={() =>
                            setValue('transactionDate', preset.value, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 ${
                            active
                              ? 'border-brand bg-brandMuted'
                              : 'border-borderSubtle bg-surfaceElevated'
                          }`}
                          style={
                            active
                              ? { backgroundColor: COLORS.brandMuted }
                              : undefined
                          }
                        >
                          <Text
                            className={`font-medium text-[11px] ${
                              active ? 'text-brandLight' : 'text-textSecondary'
                            }`}
                          >
                            {preset.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <Controller
                  control={control}
                  name="transactionDate"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={COLORS.textMuted}
                      selectionColor={COLORS.brand}
                      className={`rounded-2xl border bg-surfaceElevated px-4 py-3.5 font-sans text-[14px] text-textPrimary ${
                        errors.transactionDate
                          ? 'border-danger'
                          : 'border-borderSubtle'
                      }`}
                    />
                  )}
                />
                {errors.transactionDate?.message ? (
                  <Text className="mt-1.5 font-medium text-xs text-danger">
                    {errors.transactionDate.message}
                  </Text>
                ) : null}
              </View>

              {/* Deadline (Opsional) */}
              <View>
                <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                  Deadline (Opsional)
                </Text>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="mb-2.5"
                  contentContainerStyle={{ gap: 6 }}
                >
                  {[
                    { label: 'Kosong', value: '' },
                    { label: '+7 Hari', value: plus7Iso },
                    { label: '+14 Hari', value: plus14Iso },
                    { label: '+30 Hari', value: plus30Iso },
                  ].map((preset) => {
                    const active = watchedDeadline === preset.value;
                    return (
                      <Pressable
                        key={preset.label}
                        onPress={() =>
                          setValue('deadline', preset.value, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                        className={`rounded-full border px-3 py-1.5 ${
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
                          className={`font-medium text-[11px] ${
                            active ? 'text-brandLight' : 'text-textSecondary'
                          }`}
                        >
                          {preset.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Controller
                  control={control}
                  name="deadline"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="YYYY-MM-DD (opsional)"
                      placeholderTextColor={COLORS.textMuted}
                      selectionColor={COLORS.brand}
                      className={`rounded-2xl border bg-surfaceElevated px-4 py-3.5 font-sans text-[14px] text-textPrimary ${
                        errors.deadline ? 'border-danger' : 'border-borderSubtle'
                      }`}
                    />
                  )}
                />
                {errors.deadline?.message ? (
                  <Text className="mt-1.5 font-medium text-xs text-danger">
                    {errors.deadline.message}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Collapsible Card 3: Detail Tambahan */}
            <View className="mt-4 rounded-[24px] border border-borderSubtle bg-surface p-5">
              <Pressable
                onPress={() => setShowOptionalDetails((prev) => !prev)}
                accessibilityRole="button"
                className="flex-row items-center justify-between"
              >
                <Text className="font-semibold text-[14px] text-textPrimary">
                  Deskripsi & Catatan (Opsional)
                </Text>
                {showOptionalDetails ? (
                  <ChevronUp size={18} color={COLORS.textSecondary} />
                ) : (
                  <ChevronDown size={18} color={COLORS.textSecondary} />
                )}
              </Pressable>

              {showOptionalDetails ? (
                <View className="mt-4 gap-4">
                  <View>
                    <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                      Deskripsi Proyek
                    </Text>
                    <Controller
                      control={control}
                      name="description"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          placeholder="Ringkasan ruang lingkup pekerjaan..."
                          placeholderTextColor={COLORS.textMuted}
                          multiline
                          numberOfLines={3}
                          textAlignVertical="top"
                          selectionColor={COLORS.brand}
                          className="rounded-2xl border border-borderSubtle bg-surfaceElevated px-4 py-3 font-sans text-[14px] text-textPrimary"
                          style={{ minHeight: 84 }}
                        />
                      )}
                    />
                  </View>

                  <View>
                    <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
                      Catatan Internal
                    </Text>
                    <Controller
                      control={control}
                      name="notes"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          placeholder="Catatan tambahan atau kesepakatan..."
                          placeholderTextColor={COLORS.textMuted}
                          multiline
                          numberOfLines={2}
                          textAlignVertical="top"
                          selectionColor={COLORS.brand}
                          className="rounded-2xl border border-borderSubtle bg-surfaceElevated px-4 py-3 font-sans text-[14px] text-textPrimary"
                          style={{ minHeight: 72 }}
                        />
                      )}
                    />
                  </View>
                </View>
              ) : null}
            </View>

            {/* Primary CTA */}
            <View className="mt-6">
              <PrimaryButton
                title="Simpan Penjualan"
                showArrowBadge
                loading={createProject.isPending}
                onPress={handleSubmit(onSubmit)}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <ClientPickerModal
        visible={isClientPickerOpen}
        clients={clients}
        selectedClientId={watchedClientId}
        isCreatingClient={createQuickClient.isPending}
        onClose={() => setIsClientPickerOpen(false)}
        onSelectClient={handleSelectClient}
        onCreateClient={handleCreateQuickClient}
      />
    </View>
  );
}
