import { FirebaseError } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { create } from 'zustand';

import { firebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import {
  OtpPurpose,
  confirmOtpPasswordReset,
  sendOtpEmail,
  verifyOtpCode,
} from '@/lib/otp-service';
import { queryClient } from '@/lib/query-client';
import { useDemoDataStore } from '@/stores/demo-data-store';

export interface AuthSession {
  user: {
    id: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    emailVerified: boolean;
  };
}

interface AuthState {
  session: AuthSession | null;
  userEmail: string | null;
  isDemoMode: boolean;
  isInitialized: boolean;
  isPendingEmailOtp: boolean;
  pendingOtpEmail: string | null;
  isPasswordRecovery: boolean;
  initialize: () => Promise<() => void>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{
    error: string | null;
    needsOtpVerification?: boolean;
    isPreviewOtp?: boolean;
  }>;
  verifyRegistrationOtp: (
    email: string,
    code: string
  ) => Promise<{ error: string | null }>;
  resendOtp: (
    email: string,
    purpose: OtpPurpose
  ) => Promise<{ error: string | null; isPreviewMode?: boolean }>;
  requestPasswordResetOtp: (
    email: string
  ) => Promise<{ error: string | null; isPreviewMode?: boolean }>;
  sendFirebasePasswordResetLink: (
    email: string
  ) => Promise<{ error: string | null }>;
  verifyRecoveryOtp: (
    email: string,
    code: string
  ) => Promise<{
    error: string | null;
    resetToken?: string;
    isPreviewOtp?: boolean;
  }>;
  completeOtpPasswordReset: (
    email: string,
    resetToken: string,
    newPassword: string
  ) => Promise<{ error: string | null }>;
  cancelPendingOtp: () => Promise<void>;
  signInWithGoogleWeb: () => Promise<{ error: string | null }>;
  signInWithGoogleIdToken: (idToken: string) => Promise<{ error: string | null }>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

function mapFirebaseUser(user: User | null): AuthSession | null {
  if (!user) {
    return null;
  }

  return {
    user: {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified,
    },
  };
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    error instanceof FirebaseError
      ? error.code
      : typeof (error as { code?: unknown })?.code === 'string'
        ? (error as { code: string }).code
        : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email atau kata sandi salah. Silakan periksa kembali.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet kamu.';
    case 'auth/user-disabled':
      return 'Akun ini telah dinonaktifkan. Hubungi dukungan.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Login Google dibatalkan.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Terjadi kesalahan autentikasi. Silakan coba lagi.';
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  userEmail: null,
  isDemoMode: false,
  isInitialized: false,
  isPendingEmailOtp: false,
  pendingOtpEmail: null,
  isPasswordRecovery: false,

  initialize: async () => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      set({
        session: null,
        userEmail: null,
        isInitialized: true,
      });
      return () => {};
    }

    let resolvedInitial = false;

    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (user) => {
        if (user?.displayName) {
          useDemoDataStore
            .getState()
            .updateProfile({ fullName: user.displayName });
        }

        set({
          session: mapFirebaseUser(user),
          userEmail: user?.email ?? null,
          isDemoMode: false,
          isInitialized: true,
        });
        resolvedInitial = true;
      },
      () => {
        if (!resolvedInitial) {
          set({
            session: null,
            userEmail: null,
            isInitialized: true,
          });
          resolvedInitial = true;
        }
      }
    );

    return unsubscribe;
  },

  signIn: async (email: string, password: string) => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return {
        error:
          'Konfigurasi Firebase (.env) belum diisi. Isi EXPO_PUBLIC_FIREBASE_* atau gunakan Mode Demo di bawah.',
      };
    }

    try {
      const credential = await signInWithEmailAndPassword(
        firebaseAuth,
        email.trim(),
        password
      );
      set({
        session: mapFirebaseUser(credential.user),
        userEmail: credential.user.email ?? email.trim(),
        isDemoMode: false,
        isPendingEmailOtp: false,
        pendingOtpEmail: null,
        isPasswordRecovery: false,
      });
      return { error: null };
    } catch (error) {
      return { error: mapFirebaseAuthError(error) };
    }
  },

  signUp: async (fullName: string, email: string, password: string) => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (isFirebaseConfigured && firebaseAuth) {
      set({
        isPendingEmailOtp: true,
        pendingOtpEmail: trimmedEmail,
      });

      try {
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          trimmedEmail,
          password
        );

        if (trimmedName) {
          await updateProfile(credential.user, { displayName: trimmedName });
        }
        useDemoDataStore.getState().updateProfile({ fullName: trimmedName });

        const otpResult = await sendOtpEmail({
          email: trimmedEmail,
          purpose: 'signup',
          fullName: trimmedName,
        });

        if (otpResult.error) {
          await firebaseSignOut(firebaseAuth).catch(() => {});
          set({
            session: null,
            userEmail: null,
            isPendingEmailOtp: false,
            pendingOtpEmail: null,
          });
          return { error: otpResult.error };
        }

        set({
          session: mapFirebaseUser(credential.user),
          userEmail: credential.user.email ?? trimmedEmail,
          isDemoMode: false,
        });

        return {
          error: null,
          needsOtpVerification: true,
          isPreviewOtp: Boolean(otpResult.isPreviewMode),
        };
      } catch (error) {
        set({
          isPendingEmailOtp: false,
          pendingOtpEmail: null,
        });
        return { error: mapFirebaseAuthError(error) };
      }
    }

    if (__DEV__) {
      useDemoDataStore.getState().updateProfile({ fullName: trimmedName });
      set({
        isPendingEmailOtp: true,
        pendingOtpEmail: trimmedEmail,
      });

      const otpResult = await sendOtpEmail({
        email: trimmedEmail,
        purpose: 'signup',
        fullName: trimmedName,
      });

      if (otpResult.error) {
        set({
          isPendingEmailOtp: false,
          pendingOtpEmail: null,
        });
        return { error: otpResult.error };
      }

      return {
        error: null,
        needsOtpVerification: true,
        isPreviewOtp: true,
      };
    }

    return {
      error:
        'Konfigurasi Firebase (.env) belum diisi. Isi EXPO_PUBLIC_FIREBASE_* atau gunakan Mode Demo.',
    };
  },

  verifyRegistrationOtp: async (email: string, code: string) => {
    const trimmedEmail = email.trim();
    const result = await verifyOtpCode({
      email: trimmedEmail,
      code,
      purpose: 'signup',
    });

    if (result.error) {
      return { error: result.error };
    }

    if (isFirebaseConfigured && firebaseAuth?.currentUser) {
      try {
        await firebaseAuth.currentUser.reload();
      } catch {
        // Ignore reload network hiccups after verified OTP
      }

      set({
        session: mapFirebaseUser(firebaseAuth.currentUser),
        userEmail: firebaseAuth.currentUser.email ?? trimmedEmail,
        isPendingEmailOtp: false,
        pendingOtpEmail: null,
        isDemoMode: false,
      });
      return { error: null };
    }

    if (!isFirebaseConfigured && __DEV__) {
      set({
        session: null,
        userEmail: trimmedEmail,
        isDemoMode: true,
        isPendingEmailOtp: false,
        pendingOtpEmail: null,
      });
      return { error: null };
    }

    set({
      isPendingEmailOtp: false,
      pendingOtpEmail: null,
    });
    return { error: null };
  },

  resendOtp: async (email: string, purpose: OtpPurpose) => {
    const fullName = useDemoDataStore.getState().profile.fullName;
    return sendOtpEmail({
      email: email.trim(),
      purpose,
      fullName: purpose === 'signup' ? fullName : undefined,
    });
  },

  requestPasswordResetOtp: async (email: string) => {
    return sendOtpEmail({
      email: email.trim(),
      purpose: 'recovery',
    });
  },

  sendFirebasePasswordResetLink: async (email: string) => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return {
        error: 'Konfigurasi Firebase (.env) belum diisi.',
      };
    }

    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
      return { error: null };
    } catch (error) {
      return { error: mapFirebaseAuthError(error) };
    }
  },

  verifyRecoveryOtp: async (email: string, code: string) => {
    const result = await verifyOtpCode({
      email: email.trim(),
      code,
      purpose: 'recovery',
    });

    if (result.error) {
      return { error: result.error };
    }

    set({ isPasswordRecovery: true });
    return {
      error: null,
      resetToken: result.resetToken,
      isPreviewOtp: result.isPreviewMode,
    };
  },

  completeOtpPasswordReset: async (
    email: string,
    resetToken: string,
    newPassword: string
  ) => {
    const result = await confirmOtpPasswordReset({
      email: email.trim(),
      resetToken,
      newPassword,
    });

    if (result.error) {
      return { error: result.error };
    }

    set({ isPasswordRecovery: false });
    return { error: null };
  },

  cancelPendingOtp: async () => {
    const { isPendingEmailOtp } = get();
    if (isPendingEmailOtp && isFirebaseConfigured && firebaseAuth?.currentUser) {
      await firebaseSignOut(firebaseAuth).catch(() => {});
    }

    set({
      isPendingEmailOtp: false,
      pendingOtpEmail: null,
      isPasswordRecovery: false,
    });
  },

  signInWithGoogleWeb: async () => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return {
        error:
          'Login Google memerlukan konfigurasi Firebase (.env). Kamu tetap bisa mencoba Mode Demo.',
      };
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(firebaseAuth, provider);
      set({
        session: mapFirebaseUser(credential.user),
        userEmail: credential.user.email ?? null,
        isDemoMode: false,
        isPendingEmailOtp: false,
        pendingOtpEmail: null,
        isPasswordRecovery: false,
      });
      return { error: null };
    } catch (error) {
      return { error: mapFirebaseAuthError(error) };
    }
  },

  signInWithGoogleIdToken: async (idToken: string) => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return {
        error:
          'Login Google memerlukan konfigurasi Firebase (.env). Kamu tetap bisa mencoba Mode Demo.',
      };
    }

    try {
      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(
        firebaseAuth,
        googleCredential
      );
      set({
        session: mapFirebaseUser(userCredential.user),
        userEmail: userCredential.user.email ?? null,
        isDemoMode: false,
        isPendingEmailOtp: false,
        pendingOtpEmail: null,
        isPasswordRecovery: false,
      });
      return { error: null };
    } catch (error) {
      return { error: mapFirebaseAuthError(error) };
    }
  },

  signInDemo: () => {
    set({
      session: null,
      userEmail: 'owner@solobiz.demo',
      isDemoMode: true,
      isPendingEmailOtp: false,
      pendingOtpEmail: null,
      isPasswordRecovery: false,
    });
  },

  signOut: async () => {
    if (isFirebaseConfigured && firebaseAuth) {
      await firebaseSignOut(firebaseAuth).catch(() => {});
    }
    queryClient.clear();
    set({
      session: null,
      userEmail: null,
      isDemoMode: false,
      isPendingEmailOtp: false,
      pendingOtpEmail: null,
      isPasswordRecovery: false,
    });
  },
}));
