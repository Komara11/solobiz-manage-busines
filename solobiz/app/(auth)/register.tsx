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
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Mail,
  User,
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
import { GoogleAuthButton } from '@/components/ui/GoogleAuthButton';
import { InputField } from '@/components/ui/InputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { useGoogleAuth } from '@/features/auth/hooks/use-google-auth';
import { RegisterFormValues, registerSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth-store';

export default function RegisterScreen() {
  const router = useRouter();
  const signUp = useAuthStore((state) => state.signUp);
  const { promptGoogleSignIn, isGoogleLoading } = useGoogleAuth();

  const [authError, setAuthError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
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

  const onSubmit = async (values: RegisterFormValues) => {
    setAuthError(null);
    setSuccessNotice(null);

    const { error, needsOtpVerification, isPreviewOtp } = await signUp(
      values.fullName,
      values.email,
      values.password
    );

    if (error) {
      setAuthError(error);
      return;
    }

    if (needsOtpVerification) {
      router.push({
        pathname: '/(auth)/verify-otp',
        params: {
          email: values.email.trim(),
          mode: 'signup',
          preview: isPreviewOtp ? '1' : '0',
        },
      });
    }
  };

  const handleGoogleSignUp = async () => {
    setAuthError(null);
    setSuccessNotice(null);
    const { error } = await promptGoogleSignIn();
    if (error) {
      setAuthError(error);
    }
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle obsidian dot matrix & ambient ember top-right glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="registerEmber" cx="82%" cy="14%" rx="62%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.22} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="registerDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#registerDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#registerEmber)" />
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

            {/* Register Card */}
            <View className="mt-7 rounded-[28px] border border-borderSubtle bg-surface p-6">
              <View className="mb-5">
                <Text className="font-semibold text-[20px] text-textPrimary">
                  Buat Akun Baru
                </Text>
                <Text className="mt-1 font-sans text-[13px] text-textSecondary">
                  Mulai rapikan pencatatan bisnis jasamu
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

              {successNotice ? (
                <View
                  className="mb-4 flex-row items-start rounded-2xl border border-success/30 px-3.5 py-3"
                  style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)' }}
                >
                  <CheckCircle2
                    size={18}
                    color={COLORS.success}
                    style={{ marginTop: 1 }}
                  />
                  <Text className="ml-2.5 flex-1 font-sans text-[13px] leading-[18px] text-textPrimary">
                    {successNotice}
                  </Text>
                </View>
              ) : null}

              <View className="gap-4">
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <InputField
                      label="Nama Lengkap"
                      placeholder="Nama lengkap atau nama usaha"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.fullName?.message}
                      autoCapitalize="words"
                      returnKeyType="next"
                      leftIcon={<User size={18} color={COLORS.textSecondary} />}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <InputField
                      label="Email"
                      placeholder="nama@domain.com"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.email?.message}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      returnKeyType="next"
                      leftIcon={<Mail size={18} color={COLORS.textSecondary} />}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <InputField
                      label="Password"
                      placeholder="Minimal 6 karakter"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.password?.message}
                      isPassword
                      autoCapitalize="none"
                      returnKeyType="next"
                      leftIcon={<Lock size={18} color={COLORS.textSecondary} />}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <InputField
                      label="Konfirmasi Password"
                      placeholder="Ulangi password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.confirmPassword?.message}
                      isPassword
                      autoCapitalize="none"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit(onSubmit)}
                      leftIcon={<Lock size={18} color={COLORS.textSecondary} />}
                    />
                  )}
                />
              </View>

              <View className="mt-6">
                <PrimaryButton
                  title="Daftar"
                  showArrowBadge
                  loading={isSubmitting}
                  disabled={isGoogleLoading}
                  onPress={handleSubmit(onSubmit)}
                />
              </View>

              {/* Divider */}
              <View className="my-5 flex-row items-center">
                <View className="h-[1px] flex-1 bg-borderSubtle" />
                <Text className="mx-3 font-sans text-[12px] text-textMuted">
                  atau
                </Text>
                <View className="h-[1px] flex-1 bg-borderSubtle" />
              </View>

              <GoogleAuthButton
                label="Daftar dengan Google"
                loading={isGoogleLoading}
                disabled={isSubmitting}
                onPress={() => {
                  void handleGoogleSignUp();
                }}
              />
            </View>

            {/* Login Link */}
            <View className="mt-5 mb-2 flex-row items-center justify-center">
              <Text className="font-sans text-[13px] text-textSecondary">
                Sudah punya akun?{' '}
              </Text>
              <Pressable
                onPress={() => router.replace('/(auth)/login')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text className="font-semibold text-[13px] text-brand">
                  Masuk
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
