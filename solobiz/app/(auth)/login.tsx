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
  ChevronLeft,
  Lock,
  Mail,
  Sparkles,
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
import { isFirebaseConfigured } from '@/lib/firebase';
import { LoginFormValues, loginSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth-store';

export default function LoginScreen() {
  const router = useRouter();
  const signIn = useAuthStore((state) => state.signIn);
  const signInDemo = useAuthStore((state) => state.signInDemo);
  const { promptGoogleSignIn, isGoogleLoading } = useGoogleAuth();

  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)');
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);

    const { error } = await signIn(values.email, values.password);
    if (error) {
      setAuthError(error);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const { error } = await promptGoogleSignIn();
    if (error) {
      setAuthError(error);
    }
  };

  const handleForgotPassword = () => {
    setAuthError(null);
    const currentEmail = getValues('email').trim();
    router.push({
      pathname: '/(auth)/forgot-password',
      params: currentEmail ? { email: currentEmail } : undefined,
    });
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle obsidian dot matrix & ambient ember top-right glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="emberAmbient" cx="82%" cy="14%" rx="62%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.22} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="dotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotGrid)" />
          <Rect width="100%" height="100%" fill="url(#emberAmbient)" />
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
                accessibilityLabel="Kembali ke pengenalan"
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

            {/* Login Card */}
            <View className="mt-7 rounded-[28px] border border-borderSubtle bg-surface p-6">
              <View className="mb-5">
                <Text className="font-semibold text-[20px] text-textPrimary">
                  Masuk ke Akun
                </Text>
                <Text className="mt-1 font-sans text-[13px] text-textSecondary">
                  Akses pusat kendali bisnis pribadimu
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
                      placeholder="Masukkan password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.password?.message}
                      isPassword
                      autoCapitalize="none"
                      autoComplete="password"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit(onSubmit)}
                      leftIcon={<Lock size={18} color={COLORS.textSecondary} />}
                    />
                  )}
                />
              </View>

              <View className="mt-3 mb-6 items-end">
                <Pressable
                  onPress={handleForgotPassword}
                  hitSlop={8}
                  accessibilityRole="button"
                >
                  <Text className="font-medium text-[13px] text-brand">
                    Lupa password?
                  </Text>
                </Pressable>
              </View>

              <PrimaryButton
                title="Masuk"
                showArrowBadge
                loading={isSubmitting}
                disabled={isGoogleLoading}
                onPress={handleSubmit(onSubmit)}
              />

              {/* Divider */}
              <View className="my-5 flex-row items-center">
                <View className="h-[1px] flex-1 bg-borderSubtle" />
                <Text className="mx-3 font-sans text-[12px] text-textMuted">
                  atau
                </Text>
                <View className="h-[1px] flex-1 bg-borderSubtle" />
              </View>

              <GoogleAuthButton
                label="Lanjutkan dengan Google"
                loading={isGoogleLoading}
                disabled={isSubmitting}
                onPress={() => {
                  void handleGoogleSignIn();
                }}
              />
            </View>

            {/* Register Link */}
            <View className="mt-5 flex-row items-center justify-center">
              <Text className="font-sans text-[13px] text-textSecondary">
                Belum punya akun?{' '}
              </Text>
              <Pressable
                onPress={() => router.push('/(auth)/register')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text className="font-semibold text-[13px] text-brand">
                  Daftar
                </Text>
              </Pressable>
            </View>

            {/* Bottom Demo Preview Helper (only when Firebase .env is not yet configured) */}
            {!isFirebaseConfigured ? (
              <View className="mt-6 items-center pb-2">
                <Pressable
                  onPress={signInDemo}
                  accessibilityRole="button"
                  className="flex-row items-center rounded-full border border-borderSubtle bg-surfaceElevated px-5 py-3 active:opacity-85"
                >
                  <Sparkles size={15} color={COLORS.brand} />
                  <Text className="ml-2 font-medium text-[13px] text-textPrimary">
                    Masuk Mode Demo
                  </Text>
                </Pressable>
                <Text className="mt-2 text-center font-sans text-[11px] text-textMuted">
                  Firebase .env belum dikonfigurasi — coba alur aplikasi dulu
                </Text>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
