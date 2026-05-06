import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  onAuthStateChanged,
  signOut,
  User
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  where,
  onSnapshot
} from 'firebase/firestore';
import { getDatabase, ref, set as rtdbSet } from 'firebase/database';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getMessaging, getToken } from 'firebase/messaging';
import { firebaseConfig } from './config';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

let rtdb: ReturnType<typeof getDatabase> | null = null;
try {
  rtdb = getDatabase(app);
} catch (e) {
  console.warn('Firebase RTDB not available', e);
}
export { rtdb };

let functions: ReturnType<typeof getFunctions> | null = null;
try {
  functions = getFunctions(app);
} catch (e) {
  console.warn('Firebase Functions not available', e);
}
export { functions };

let messaging: ReturnType<typeof getMessaging> | null = null;
try {
  messaging = getMessaging(app);
} catch (e) {
  console.warn('Firebase Messaging not available', e);
}
export { messaging };

export const createRecaptchaVerifier = (containerId: string) => {
  if (typeof window === 'undefined') return null;
  const container = document.getElementById(containerId);
  if (!container) {
    console.warn('recaptcha container not found:', containerId);
    return null;
  }
  return new RecaptchaVerifier(auth, container, { size: 'invisible' });
};

export const signInWithPhone = async (phone: string, verifier: RecaptchaVerifier) => {
  return signInWithPhoneNumber(auth, phone, verifier);
};

export const getCallable = <T = any>(name: string) => {
  if (!functions) throw new Error('Firebase Functions not initialized');
  return httpsCallable(functions, name) as (...args: any[]) => Promise<T>;
};

export const subscribeUser = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const saveUserProfile = async (userId: string, data: Record<string, unknown> | null) => {
  const userDoc = doc(db, 'users', userId);
  await setDoc(userDoc, data || {}, { merge: true });
};

export const saveAlertRecord = async (userId: string, alert: Record<string, unknown>) => {
  const alertsCol = collection(db, 'alerts');
  await addDoc(alertsCol, { userId, ...alert });
};

export const updateRealtimeStatus = async (userId: string, status: string) => {
  if (!rtdb) return;
  return rtdbSet(ref(rtdb, `status/${userId}`), { status, updatedAt: Date.now() });
};

export const requestFcmToken = async () => {
  if (!messaging) return null;
  try {
    return await getToken(messaging, { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY });
  } catch (error) {
    console.warn('FCM token error', error);
    return null;
  }
};
