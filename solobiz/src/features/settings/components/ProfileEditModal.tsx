import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Phone, User, X } from 'lucide-react-native';

import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import {
  AvatarPresetId,
  DEFAULT_AVATAR_OPTIONS,
  UserAvatar,
} from '@/components/ui/UserAvatar';
import { COLORS } from '@/constants/theme';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useDemoDataStore } from '@/stores/demo-data-store';

interface ProfileEditModalProps {
  visible: boolean;
  initialName: string;
  initialPhone: string;
  initialAvatarId: AvatarPresetId;
  email: string;
  onClose: () => void;
}

export function ProfileEditModal({
  visible,
  initialName,
  initialPhone,
  initialAvatarId,
  email,
  onClose,
}: ProfileEditModalProps) {
  const queryClient = useQueryClient();
  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const updateProfile = useDemoDataStore((state) => state.updateProfile);

  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [selectedAvatar, setSelectedAvatar] =
    useState<AvatarPresetId>(initialAvatarId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setFullName(initialName);
      setPhone(initialPhone);
      setSelectedAvatar(initialAvatarId);
      setErrorMsg(null);
    }
  }, [visible, initialName, initialPhone, initialAvatarId]);

  const handleSave = async () => {
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Nama lengkap minimal 2 karakter');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const trimmedPhone = phone.trim();
      updateProfile({
        fullName: trimmedName,
        phone: trimmedPhone,
        avatarId: selectedAvatar,
      });

      if (!isDemoMode && isSupabaseConfigured && session?.user?.id) {
        await supabase.from('profiles').upsert({
          id: session.user.id,
          full_name: trimmedName,
          email,
          phone: trimmedPhone || null,
          avatar_url: selectedAvatar,
          currency: 'IDR',
          timezone: 'Asia/Jakarta',
        });
      }

      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      onClose();
    } finally {
      setIsSaving(false);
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
              Edit Profil
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup edit profil"
              className="h-9 w-9 items-center justify-center rounded-full bg-surfaceElevated"
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 450 }}
            className="mt-4"
            keyboardShouldPersistTaps="handled"
          >
            {/* Live Avatar Preview & Default Options */}
            <View className="items-center mb-4">
              <UserAvatar
                avatarId={selectedAvatar}
                nameOrEmail={fullName || email}
                size={68}
                highlighted
              />
            </View>

            <Text className="mb-2.5 font-medium text-xs tracking-wide text-textSecondary">
              Pilih Avatar
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-5"
              contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
            >
              {DEFAULT_AVATAR_OPTIONS.map((option) => {
                const isSelected = selectedAvatar === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setSelectedAvatar(option.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Pilih avatar ${option.label}`}
                    className="items-center"
                  >
                    <UserAvatar
                      avatarId={option.id}
                      nameOrEmail={fullName || email}
                      size={48}
                      highlighted={isSelected}
                    />
                    <Text
                      className={`mt-1.5 font-medium text-[11px] ${
                        isSelected ? 'text-brand' : 'text-textMuted'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View className="gap-4">
              <InputField
                label="Nama Lengkap *"
                placeholder="Nama pemilik bisnis"
                value={fullName}
                onChangeText={(val) => {
                  setFullName(val);
                  if (errorMsg) setErrorMsg(null);
                }}
                error={errorMsg ?? undefined}
                autoCapitalize="words"
                leftIcon={<User size={17} color={COLORS.textSecondary} />}
              />

              <InputField
                label="Nomor Telepon"
                placeholder="Contoh: 081234567890"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                leftIcon={<Phone size={17} color={COLORS.textSecondary} />}
              />

              <View className="rounded-2xl border border-borderSubtle bg-surfaceElevated p-4 gap-2">
                <Text className="font-sans text-[12px] text-textSecondary">
                  Email: <Text className="text-textPrimary">{email}</Text>
                </Text>
                <Text className="font-sans text-[12px] text-textSecondary">
                  Mata Uang:{' '}
                  <Text className="text-textPrimary">IDR (Rupiah)</Text>
                </Text>
                <Text className="font-sans text-[12px] text-textSecondary">
                  Zona Waktu:{' '}
                  <Text className="text-textPrimary">Asia/Jakarta</Text>
                </Text>
              </View>
            </View>
          </ScrollView>

          <View className="mt-6">
            <PrimaryButton
              title="Simpan Profil"
              loading={isSaving}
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
