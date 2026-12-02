import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Info,
} from 'lucide-react-native';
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
import { OtpInput } from '@/components/ui/OtpInput';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';
import { DEV_PREVIEW_OTP_CODE } from '@/lib/otp-service';
import { otpSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth-store';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    email?: string;
    mode?: string;
    preview?: string;
  }>();

  const pendingOtpEmail = useAuthStore((s) => s.pendingOtpEmail);
  const verifyRegistrationOtp = useAuthStore((s) => s.verifyRegistrationOtp);
  const verifyRecoveryOtp = useAuthStore((s) => s.verifyRecoveryOtp);
  const resendOtp = useAuthStore((s) => s.resendOtp);
  const cancelPendingOtp = useAuthStore((s) => s.cancelPendingOtp);

  const mode: 'signup' | 'recovery' =
    params.mode === 'recovery' ? 'recovery' : 'signup';
  const email =
    (typeof params.email === 'string' ? params.email.trim() : '') ||
    pendingOtpEmail ||
    '';
  const isPreview = params.preview === '1';

  const [code, setCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN_SECONDS);

  const lastAutoSubmittedCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const handleBackPress = async () => {
    if (mode === 'signup') {
      await cancelPendingOtp();
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const submitVerification = useCallback(
    async (rawCode: string) => {
      setAuthError(null);
      setInfoNotice(null);

      const parsed = otpSchema.safeParse({ code: rawCode });
      if (!parsed.success) {
        setAuthError(
          parsed.error.issues[0]?.message ?? 'Masukkan 6 digit kode OTP.'
        );
        return;
      }

      if (!email) {
        setAuthError('Alamat email tidak ditemukan. Silakan ulangi prosesnya.');
        return;
      }

      setIsVerifying(true);
      try {
        if (mode === 'signup') {
          const { error } = await verifyRegistrationOtp(
            email,
            parsed.data.code
          );
          if (error) {
            setAuthError(error);
          }
          return;
        }

        const {
          error,
          resetToken,
          isPreviewOtp: recoveryPreview,
        } = await verifyRecoveryOtp(email, parsed.data.code);

        if (error) {
          setAuthError(error);
          return;
        }

        router.replace({
          pathname: '/(auth)/reset-password',
          params: {
            email,
            resetToken: resetToken ?? '',
            preview: recoveryPreview || isPreview ? '1' : '0',
          },
        });
      } finally {
        setIsVerifying(false);
      }
    },
    [email, isPreview, mode, router, verifyRecoveryOtp, verifyRegistrationOtp]
  );

  useEffect(() => {
    if (
      code.length === 6 &&
      !isVerifying &&
      lastAutoSubmittedCodeRef.current !== code
    ) {
      lastAutoSubmittedCodeRef.current = code;
      void submitVerification(code);
    }
  }, [code, isVerifying, submitVerification]);

  const handleCodeChange = (next: string) => {
    if (next.length < 6) {
      lastAutoSubmittedCodeRef.current = null;
    }
    setAuthError(null);
    setCode(next);
  };

  const handleResend = async () => {
    if (!email || countdown > 0 || isResending) {
      return;
    }

    setAuthError(null);
    setInfoNotice(null);
    setIsResending(true);

    try {
      const { error } = await resendOtp(email, mode);
      if (error) {
        setAuthError(error);
        return;
      }

      setCountdown(RESEND_COOLDOWN_SECONDS);
      setInfoNotice(`Kode OTP baru telah dikirim ulang ke ${email}.`);
    } finally {
      setIsResending(false);
    }
  };

  const titleText =
    mode === 'signup' ? 'Verifikasi Email' : 'Masukkan Kode OTP';
  const subtitleText =
    mode === 'signup'
      ? `Masukkan 6 digit kode verifikasi yang dikirim ke ${email || 'email kamu'} untuk mengaktifkan akun.`
      : `Masukkan 6 digit kode pemulihan yang dikirim ke ${email || 'email kamu'}.`;

  return (
    <View className="flex-1 bg-canvas">
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="otpEmber" cx="82%" cy="14%" rx="62%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.22} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="otpDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#otpDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#otpEmber)" />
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
                onPress={() => {
                  void handleBackPress();
                }}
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

            {/* OTP Card */}
            <View className="mt-7 rounded-[28px] border border-borderSubtle bg-surface p-6">
              <View className="mb-5">
                <Text className="font-semibold text-[20px] text-textPrimary">
                  {titleText}
                </Text>
                <Text className="mt-1 font-sans text-[13px] leading-[19px] text-textSecondary">
                  {subtitleText}
                </Text>
              </View>

              {isPreview ? (
                <View
                  className="mb-4 flex-row items-start rounded-2xl border border-brand/30 px-3.5 py-3"
                  style={{ backgroundColor: COLORS.brandMuted }}
                >
                  <Info
                    size={18}
                    color={COLORS.brandLight}
                    style={{ marginTop: 1 }}
                  />
                  <Text className="ml-2.5 flex-1 font-sans text-[12.5px] leading-[18px] text-textPrimary">
                    Mode Preview OTP aktif (backend email belum diatur).
                    Masukkan kode{' '}
                    <Text className="font-bold text-brandLight">
                      {DEV_PREVIEW_OTP_CODE}
                    </Text>{' '}
                    untuk melanjutkan.
                  </Text>
                </View>
              ) : null}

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
                  className="mb-4 flex-row items-start rounded-2xl border border-success/30 px-3.5 py-3"
                  style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)' }}
                >
                  <CheckCircle2
                    size={18}
                    color={COLORS.success}
                    style={{ marginTop: 1 }}
                  />
                  <Text className="ml-2.5 flex-1 font-sans text-[13px] leading-[18px] text-textPrimary">
                    {infoNotice}
                  </Text>
                </View>
              ) : null}

              <View className="my-2">
                <OtpInput
                  value={code}
                  onChange={handleCodeChange}
                  error={Boolean(authError)}
                  disabled={isVerifying}
                  autoFocus
                />
              </View>

              <View className="mt-6">
                <PrimaryButton
                  title="Verifikasi Kode"
                  showArrowBadge
                  loading={isVerifying}
                  onPress={() => {
                    void submitVerification(code);
                  }}
                />
              </View>

              {/* Resend Countdown */}
              <View className="mt-5 items-center">
                {countdown > 0 ? (
                  <Text className="font-sans text-[13px] text-textMuted">
                    Kirim ulang kode dalam {countdown} dtk
                  </Text>
                ) : (
                  <Pressable
                    onPress={() => {
                      void handleResend();
                    }}
                    disabled={isResending}
                    hitSlop={8}
                    accessibilityRole="button"
                  >
                    <Text className="font-semibold text-[13px] text-brand">
                      {isResending ? 'Mengirim ulang...' : 'Kirim Ulang Kode OTP'}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
