import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Lock,
} from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { ResetPasswordFormValues, resetPasswordSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth-store';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    email?: string;
    resetToken?: string;
    preview?: string;
  }>();

  const completeOtpPasswordReset = useAuthStore(
    (s) => s.completeOtpPasswordReset
  );

  const email = typeof params.email === 'string' ? params.email.trim() : '';
  const resetToken =
    typeof params.resetToken === 'string' ? params.resetToken.trim() : '';

  const [authError, setAuthError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setAuthError(null);

    if (!email || !resetToken) {
      setAuthError(
        'Sesi pemulihan tidak valid atau kedaluwarsa. Ulangi dari Lupa Kata Sandi.'
      );
      return;
    }

    const { error } = await completeOtpPasswordReset(
      email,
      resetToken,
      values.password
    );

    if (error) {
      setAuthError(error);
      return;
    }

    setIsSuccess(true);
  };

  return (
    <View className="flex-1 bg-canvas">
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="resetEmber" cx="82%" cy="14%" rx="62%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.22} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="resetDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#resetDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#resetEmber)" />
        </Svg>
      </View>

      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingVertical: 16,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Bar */}
            <View className="flex-row items-center justify-between pt-2">
              <Pressable
                onPress={handleBackPress}
                accessibilityRole="button"
                accessibilityLabel="Kembali"
                className="h-11 w-11 items-center justify-center rounded-full border border-borderSubtle bg-surface active:opacity-80"
              >
                <ChevronLeft size={20} color={COLORS.textPrimary} />
              </Pressable>

              <View className="flex-row items-center gap-2.5">
                <BrandLogo size={36} />
                <Text className="font-bold text-[19px] tracking-tight text-textPrimary">
                  SoloBiz
                </Text>
              </View>

              <View className="h-11 w-11" />
            </View>

            {/* Card */}
            <View className="mt-7 rounded-[28px] border border-borderSubtle bg-surface p-6">
              {isSuccess ? (
                <View className="items-center py-2">
                  <View
                    className="mb-4 h-14 w-14 items-center justify-center rounded-full border border-success/30"
                    style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)' }}
                  >
                    <CheckCircle2 size={28} color={COLORS.success} />
                  </View>

                  <Text className="text-center font-semibold text-[20px] text-textPrimary">
                    Kata Sandi Berhasil Diperbarui
                  </Text>
                  <Text className="mt-2 text-center font-sans text-[13px] leading-[19px] text-textSecondary">
                    Kamu sekarang bisa masuk ke akun SoloBiz menggunakan kata
                    sandi baru.
                  </Text>

                  <View className="mt-6 w-full">
                    <PrimaryButton
                      title="Masuk Sekarang"
                      showArrowBadge
                      onPress={() => router.replace('/(auth)/login')}
                    />
                  </View>
                </View>
              ) : (
                <>
                  <View className="mb-5">
                    <Text className="font-semibold text-[20px] text-textPrimary">
                      Buat Kata Sandi Baru
                    </Text>
                    <Text className="mt-1 font-sans text-[13px] leading-[19px] text-textSecondary">
                      Atur kata sandi baru untuk akun{' '}
                      {email || 'SoloBiz kamu'}.
                    </Text>
                  </View>

                  {authError ? (
                    <View
                      className="mb-4 flex-row items-start rounded-2xl border border-danger/30 px-3.5 py-3"
                      style={{ backgroundColor: COLORS.dangerMuted }}
                    >
                      <AlertCircle
                        size={18}
                        color={COLORS.danger}
                        style={{ marginTop: 1 }}
                      />
                      <Text className="ml-2.5 flex-1 font-sans text-[13px] leading-[18px] text-danger">
                        {authError}
                      </Text>
                    </View>
                  ) : null}

                  <View className="gap-4">
                    <Controller
                      control={control}
                      name="password"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <InputField
                          label="Kata Sandi Baru"
                          placeholder="Minimal 6 karakter"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={errors.password?.message}
                          isPassword
                          autoCapitalize="none"
                          returnKeyType="next"
                          leftIcon={
                            <Lock size={18} color={COLORS.textSecondary} />
                          }
                        />
                      )}
                    />

                    <Controller
                      control={control}
                      name="confirmPassword"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <InputField
                          label="Konfirmasi Kata Sandi Baru"
                          placeholder="Ulangi kata sandi baru"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={errors.confirmPassword?.message}
                          isPassword
                          autoCapitalize="none"
                          returnKeyType="done"
                          onSubmitEditing={handleSubmit(onSubmit)}
                          leftIcon={
                            <Lock size={18} color={COLORS.textSecondary} />
                          }
                        />
                      )}
                    />
                  </View>

                  <View className="mt-6">
                    <PrimaryButton
                      title="Simpan Kata Sandi"
                      showArrowBadge
                      loading={isSubmitting}
                      onPress={handleSubmit(onSubmit)}
                    />
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
