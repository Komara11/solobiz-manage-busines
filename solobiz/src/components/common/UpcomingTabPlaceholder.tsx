import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LogOut, LucideIcon } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth-store';

interface UpcomingTabPlaceholderProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  showLogout?: boolean;
}

export function UpcomingTabPlaceholder({
  title,
  subtitle,
  icon: Icon,
  showLogout = false,
}: UpcomingTabPlaceholderProps) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <SafeAreaView
      edges={['top']}
      className="flex-1 bg-canvas px-6 justify-center"
      style={{ paddingBottom: 112 }}
    >
      <View className="rounded-[28px] border border-borderSubtle bg-surface p-6 items-center">
        <View
          className="h-14 w-14 items-center justify-center rounded-2xl border border-brand/30"
          style={{ backgroundColor: COLORS.brandMuted }}
        >
          <Icon size={26} color={COLORS.brand} />
        </View>

        <Text className="mt-5 font-bold text-2xl text-textPrimary">{title}</Text>

        <Text className="mt-2 text-center font-sans text-sm leading-5 text-textSecondary">
          {subtitle}
        </Text>

        <View className="mt-5 rounded-full border border-borderSubtle bg-surfaceElevated px-4 py-1.5">
          <Text className="font-medium text-xs text-textSecondary">
            Akan dibangun pada tahap berikutnya
          </Text>
        </View>

        {showLogout ? (
          <View className="mt-6 w-full border-t border-borderSubtle pt-5">
            {userEmail ? (
              <Text className="mb-3 text-center font-sans text-xs text-textMuted">
                Akun aktif: {userEmail} {isDemoMode ? '(Mode Demo)' : ''}
              </Text>
            ) : null}

            <Pressable
              onPress={signOut}
              accessibilityRole="button"
              className="w-full flex-row items-center justify-center rounded-full border border-borderSubtle bg-surfaceElevated py-3.5 active:opacity-85"
            >
              <LogOut size={17} color={COLORS.danger} />
              <Text className="ml-2 font-semibold text-sm text-danger">
                Keluar (Logout)
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
