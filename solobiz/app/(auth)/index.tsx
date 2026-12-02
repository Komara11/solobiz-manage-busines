import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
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
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants/theme';

const VALUE_HIGHLIGHTS = [
  {
    title: 'Kelola Proyek & Klien',
    description:
      'Pantau status pengerjaan, deadline, dan riwayat setiap klien.',
  },
  {
    title: 'Catat Pembayaran & Piutang',
    description: 'Lacak DP, cicilan, dan pelunasan secara otomatis.',
  },
  {
    title: 'Hitung Keuntungan Bersih',
    description:
      'Ketahui profit riil setelah pengeluaran proyek dan operasional.',
  },
] as const;

export default function WelcomeIntroScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle obsidian dot matrix & ambient ember top-right glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="welcomeEmber" cx="84%" cy="16%" rx="64%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.24} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.05} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="welcomeDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#welcomeDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#welcomeEmber)" />
        </Svg>
      </View>

      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingVertical: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <View className="flex-row items-center pt-2">
            <BrandLogo size={42} />
            <Text className="ml-3 font-bold text-[20px] tracking-tight text-textPrimary">
              SoloBiz
            </Text>
          </View>

          {/* Hero Copy Block */}
          <View className="mt-10">
            <Text className="mb-3 max-w-[300px] font-sans text-[14px] leading-5 text-textSecondary">
              Satu ruang kerja untuk mencatat dan memantau bisnis jasa digital
              secara mandiri.
            </Text>
            <Text className="font-bold text-[34px] leading-[42px] tracking-tight text-textPrimary">
              Kendalikan Bisnis{'\n'}Lebih{' '}
              <Text className="text-brand">Terarah</Text>
            </Text>
          </View>

          {/* 3-Highlight Value Card */}
          <View className="mt-8 rounded-[26px] border border-borderSubtle bg-surface p-5">
            {VALUE_HIGHLIGHTS.map((item, idx) => {
              const isLast = idx === VALUE_HIGHLIGHTS.length - 1;
              return (
                <View key={item.title}>
                  <View className="flex-row items-start py-1.5">
                    <View className="mt-1.5 mr-3.5 h-2.5 w-2.5 rounded-full bg-brand" />
                    <View className="flex-1">
                      <Text className="font-semibold text-[15px] text-textPrimary">
                        {item.title}
                      </Text>
                      <Text className="mt-1 font-sans text-[13px] leading-[19px] text-textSecondary">
                        {item.description}
                      </Text>
                    </View>
                  </View>

                  {!isLast ? (
                    <View className="my-3.5 h-[1px] bg-borderSubtle" />
                  ) : null}
                </View>
              );
            })}
          </View>

          {/* Bottom CTA Area */}
          <View className="mt-auto pt-8 pb-3">
            <PrimaryButton
              title="Mulai Sekarang"
              subtitle="Masuk atau buat akun baru"
              showArrowBadge
              onPress={() => router.push('/(auth)/login')}
            />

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
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
