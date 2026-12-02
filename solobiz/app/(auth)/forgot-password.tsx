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
  Mail,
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
import { isFirebaseConfigured } from '@/lib/firebase';
import { isOtpApiConfigured } from '@/lib/otp-service';
import {
  ForgotPasswordFormValues,
  forgotPasswordSchema,
} from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth-store';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  const requestPasswordResetOtp = useAuthStore(
    (s) => s.requestPasswordResetOtp
  );
  const sendFirebasePasswordResetLink = useAuthStore(
    (s) => s.sendFirebasePasswordResetLink
  );

  const [authError, setAuthError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [isSendingLink, setIsSendingLink] = useState(false);

  const initialEmail =
    typeof params.email === 'string' ? params.email.trim() : '';

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: initialEmail,
    },
  });

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setAuthError(null);
    setInfoNotice(null);

    const targetEmail = values.email.trim();
    const { error, isPreviewMode } = await requestPasswordResetOtp(targetEmail);

    if (error) {
      setAuthError(error);
      return;
    }

    router.push({
      pathname: '/(auth)/verify-otp',
      params: {
        email: targetEmail,
        mode: 'recovery',
        preview: isPreviewMode ? '1' : '0',
      },
    });
  };

  const handleSendFirebaseLink = async () => {
    setAuthError(null);
    setInfoNotice(null);

    const currentEmail = getValues('email').trim();
    const parsed = forgotPasswordSchema.safeParse({ email: currentEmail });
    if (!parsed.success) {
      setAuthError(
        parsed.error.issues[0]?.message ?? 'Masukkan email yang valid.'
      );
      return;
    }

    setIsSendingLink(true);
    try {
      const { error } = await sendFirebasePasswordResetLink(currentEmail);
      if (error) {
        setAuthError(error);
      } else {
        setInfoNotice(
          `Tautan reset kata sandi Firebase telah dikirim ke ${currentEmail}. Cek kotak masuk atau folder spam.`
        );
      }
    } finally {
      setIsSendingLink(false);
    }
  };

  return (
    <View className="flex-1 bg-canvas">
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="forgotEmber" cx="82%" cy="14%" rx="62%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.22} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="forgotDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#forgotDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#forgotEmber)" />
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
                accessibilityLabel="Kembali ke masuk"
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

            {/* Forgot Password Card */}
            <View className="mt-7 rounded-[28px] border border-borderSubtle bg-surface p-6">
              <View className="mb-5">
                <Text className="font-semibold text-[20px] text-textPrimary">
                  Lupa Kata Sandi
                </Text>
                <Text className="mt-1 font-sans text-[13px] leading-[19px] text-textSecondary">
                  Masukkan email akunmu untuk menerima kode verifikasi OTP 6
                  digit.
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

              {infoNotice ? (
                <View
                  className="mb-4 flex-row items-start rounded-2xl border border-brand/30 px-3.5 py-3"
                  style={{ backgroundColor: COLORS.brandMuted }}
                >
                  <CheckCircle2
                    size={18}
                    color={COLORS.brandLight}
                    style={{ marginTop: 1 }}
                  />
                  <Text className="ml-2.5 flex-1 font-sans text-[13px] leading-[18px] text-textPrimary">
                    {infoNotice}
                  </Text>
                </View>
              ) : null}

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Email Akun"
                    placeholder="nama@domain.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit(onSubmit)}
                    leftIcon={<Mail size={18} color={COLORS.textSecondary} />}
                  />
                )}
              />

              <View className="mt-6">
                <PrimaryButton
                  title="Kirim Kode OTP"
                  showArrowBadge
                  loading={isSubmitting}
                  disabled={isSendingLink}
                  onPress={handleSubmit(onSubmit)}
                />
              </View>

              {isFirebaseConfigured && !isOtpApiConfigured ? (
                <Pressable
                  onPress={() => {
                    void handleSendFirebaseLink();
                  }}
                  disabled={isSendingLink || isSubmitting}
                  accessibilityRole="button"
                  className="mt-4 items-center py-2 active:opacity-80"
                >
                  <Text className="text-center font-medium text-[13px] text-textSecondary">
                    {isSendingLink
                      ? 'Mengirim tautan...'
                      : 'Atau kirim tautan reset lewat email Firebase'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {/* Login Link */}
            <View className="mt-5 flex-row items-center justify-center">
              <Text className="font-sans text-[13px] text-textSecondary">
                Ingat kata sandi?{' '}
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
