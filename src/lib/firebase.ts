import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBcEAUenrRow3vG6f5luD9EwYv87Gwa9eM',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'badam-sudheer-reddy-bill-pro.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'badam-sudheer-reddy-bill-pro',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'badam-sudheer-reddy-bill-pro.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '26937493870',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:26937493870:web:159d8503d6420f6183997f',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-CCGR0Y2RY0',
};

export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export async function initFirebaseAnalytics() {
  if (typeof window !== 'undefined' && (await isSupported())) {
    return getAnalytics(firebaseApp);
  }
  return null;
}
