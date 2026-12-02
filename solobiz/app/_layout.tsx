import '../global.css';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplashScreen } from '@/components/common/AnimatedSplashScreen';
import { COLORS } from '@/constants/theme';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/stores/auth-store';

SplashScreen.preventAutoHideAsync().catch(() => {});

if (Platform.OS !== 'web' && typeof SplashScreen.setOptions === 'function') {
  SplashScreen.setOptions({
    duration: 250,
    fade: true,
  });
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const hasHiddenNativeSplash = useRef(false);

  const session = useAuthStore((state) => state.session);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isPendingEmailOtp = useAuthStore((state) => state.isPendingEmailOtp);
  const isPasswordRecovery = useAuthStore((state) => state.isPasswordRecovery);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      SystemUI.setBackgroundColorAsync(COLORS.canvas).catch(() => {});
    }
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let isMounted = true;

    initialize().then((cleanup) => {
      if (isMounted) {
        unsubscribe = cleanup;
      } else {
        cleanup();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [initialize]);

  const isAppReady = (fontsLoaded || Boolean(fontError)) && isInitialized;

  const handleRootLayout = useCallback(() => {
    if (hasHiddenNativeSplash.current) {
      return;
    }
    hasHiddenNativeSplash.current = true;
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleSplashFinish = useCallback(() => {
    setIsSplashVisible(false);
  }, []);

  const isAuthenticated =
    (Boolean(session) && !isPendingEmailOtp && !isPasswordRecovery) ||
    isDemoMode;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <View
          style={{ flex: 1, backgroundColor: COLORS.canvas }}
          onLayout={handleRootLayout}
        >
          <StatusBar style="light" />
          {isAppReady ? (
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.canvas },
              }}
            >
              <Stack.Protected guard={isAuthenticated}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="projects/create" />
                <Stack.Screen name="projects/[id]" />
                <Stack.Screen name="clients/[id]" />
              </Stack.Protected>

              <Stack.Protected guard={!isAuthenticated}>
                <Stack.Screen name="(auth)" />
              </Stack.Protected>
            </Stack>
          ) : null}

          {isSplashVisible ? (
            <AnimatedSplashScreen
              isReady={isAppReady}
              onFinish={handleSplashFinish}
            />
          ) : null}
        </View>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
