import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuthModule from 'firebase/auth';
import {
  Auth,
  Persistence,
  getAuth,
  initializeAuth,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export const googleAuthConfig = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ?? '',
  androidClientId:
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() ?? '',
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() ?? '',
};

export const isGoogleAuthConfigured =
  Platform.OS === 'web'
    ? isFirebaseConfigured
    : Boolean(
        googleAuthConfig.webClientId ||
          googleAuthConfig.androidClientId ||
          googleAuthConfig.iosClientId
      );

function createFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) {
    return null;
  }

  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

function createFirebaseAuth(app: FirebaseApp | null): Auth | null {
  if (!app) {
    return null;
  }

  if (Platform.OS !== 'web') {
    const getReactNativePersistence = (
      FirebaseAuthModule as unknown as {
        getReactNativePersistence?: (
          storage: typeof AsyncStorage
        ) => Persistence;
      }
    ).getReactNativePersistence;

    if (typeof getReactNativePersistence === 'function') {
      try {
        return initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        });
      } catch {
        return getAuth(app);
      }
    }
  }

  return getAuth(app);
}

export const firebaseApp: FirebaseApp | null = createFirebaseApp();
export const firebaseAuth: Auth | null = createFirebaseAuth(firebaseApp);
export const firestoreDb: Firestore | null = firebaseApp
  ? getFirestore(firebaseApp)
  : null;
