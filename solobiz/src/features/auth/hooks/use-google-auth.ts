import { useState } from 'react';
import { Platform } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

import {
  googleAuthConfig,
  isFirebaseConfigured,
  isGoogleAuthConfigured,
} from '@/lib/firebase';
import { useAuthStore } from '@/stores/auth-store';

WebBrowser.maybeCompleteAuthSession();

export function useGoogleAuth() {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const signInWithGoogleWeb = useAuthStore((s) => s.signInWithGoogleWeb);
  const signInWithGoogleIdToken = useAuthStore(
    (s) => s.signInWithGoogleIdToken
  );

  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleAuthConfig.webClientId || 'unconfigured-web-client-id',
    androidClientId:
      googleAuthConfig.androidClientId || 'unconfigured-android-client-id',
    iosClientId: googleAuthConfig.iosClientId || 'unconfigured-ios-client-id',
  });

  const promptGoogleSignIn = async (): Promise<{ error: string | null }> => {
    if (!isFirebaseConfigured) {
      return {
        error:
          'Login Google memerlukan konfigurasi Firebase (.env). Kamu tetap bisa mencoba Mode Demo.',
      };
    }

    setIsGoogleLoading(true);
    try {
      if (Platform.OS === 'web') {
        return await signInWithGoogleWeb();
      }

      if (!isGoogleAuthConfigured) {
        return {
          error:
            'Login Google memerlukan EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID / Android / iOS Client ID di .env.',
        };
      }

      if (!request) {
        return {
          error: 'Sesi Google belum siap. Silakan coba sesaat lagi.',
        };
      }

      const result = await promptAsync();

      if (result.type === 'cancel' || result.type === 'dismiss') {
        return { error: null };
      }

      if (result.type === 'error') {
        return {
          error: result.error?.message || 'Gagal autentikasi dengan Google.',
        };
      }

      if (result.type !== 'success') {
        return { error: null };
      }

      const idToken =
        result.params?.id_token ?? result.authentication?.idToken ?? null;

      if (!idToken) {
        return {
          error:
            'Token Google tidak diterima. Periksa konfigurasi Google Client ID di .env.',
        };
      }

      return await signInWithGoogleIdToken(idToken);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return {
    promptGoogleSignIn,
    isGoogleLoading,
  };
}
