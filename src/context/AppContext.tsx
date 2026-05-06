import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { auth, db, saveAlertRecord, saveUserProfile, subscribeUser, updateRealtimeStatus } from '../firebase/firebase';
import { useMockSensorData } from '../hooks/useMockSensorData';
import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import type { AlertRecord, AppSettings, ContactItem, ProfileInfo, RiskStatus, SensorState } from '../types';
import { signOut } from 'firebase/auth';

interface AppContextState {
  user: any;
  authReady: boolean;
  onboardingComplete: boolean;
  isMonitoring: boolean;
  status: RiskStatus;
  riskScore: number;
  alertActive: boolean;
  alertCountdown: number;
  sensor: SensorState;
  settings: AppSettings;
  profile: ProfileInfo;
  contacts: ContactItem[];
  alerts: AlertRecord[];
  startMonitoring: () => void;
  stopMonitoring: () => void;
  cancelAlert: () => void;
  saveProfile: (data: ProfileInfo) => Promise<void>;
  saveSettings: (data: AppSettings) => Promise<void>;
  addContact: (contact: Omit<ContactItem, 'id'>) => Promise<void>;
  removeContact: (id: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  setOnboardingComplete: () => void;
}

const defaultSettings: AppSettings = {
  motionSensitivity: 1,
  soundSensitivity: 1,
  alertDelay: 6,
  threshold: 72
};

const defaultProfile: ProfileInfo = {
  name: 'Guardian',
  age: '28',
  medicalNotes: 'No notes yet.'
};

const AppContext = createContext<AppContextState>({
  user: null,
  authReady: false,
  onboardingComplete: false,
  isMonitoring: false,
  status: 'SAFE',
  riskScore: 0,
  alertActive: false,
  alertCountdown: 10,
  sensor: {
    accelerometer: 0,
    speed: 0,
    sound: 0,
    location: { lat: 37.7749, lng: -122.4194 }
  },
  settings: defaultSettings,
  profile: defaultProfile,
  contacts: [],
  alerts: [],
  startMonitoring: async () => {},
  stopMonitoring: async () => {},
  cancelAlert: async () => {},
  saveProfile: async () => {},
  saveSettings: async () => {},
  addContact: async () => {},
  removeContact: async () => {},
  signOutUser: async () => {},
  setOnboardingComplete: () => {}
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingComplete, setOnboardingCompleteState] = useState(() => {
    return localStorage.getItem('safeSenseOnboarding') === 'true';
  });
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [status, setStatus] = useState<RiskStatus>('SAFE');
  const [riskScore, setRiskScore] = useState(0);
  const [alertActive, setAlertActive] = useState(false);
  const [alertCountdown, setAlertCountdown] = useState(10);
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [profile, setProfile] = useState<ProfileInfo>(defaultProfile);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [sensor, setSensor] = useState<SensorState>({
    accelerometer: 12,
    speed: 6,
    sound: 22,
    location: { lat: 37.7749, lng: -122.4194 }
  });

  const liveSensor = useMockSensorData(isMonitoring, {
    motion: settings.motionSensitivity,
    sound: settings.soundSensitivity
  });

  useEffect(() => {
    const unsubscribe = subscribeUser(async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        await setDoc(userRef, { uid: firebaseUser.uid, lastSeen: Date.now() }, { merge: true });
        updateRealtimeStatus(firebaseUser.uid, 'online').catch(() => null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const settingsRef = doc(db, 'settings', user.uid);
    const contactsRef = query(collection(db, 'contacts'), where('userId', '==', user.uid), orderBy('name', 'asc'));
    const alertsRef = query(collection(db, 'alerts'), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));

    const unsubscribeSettings = onSnapshot(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        setSettingsState((prev) => ({ ...prev, ...(snapshot.data() as AppSettings) }));
      }
    });

    const unsubscribeContacts = onSnapshot(contactsRef, (snapshot) => {
      setContacts(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<ContactItem, 'id'>) })));
    });

    const unsubscribeAlerts = onSnapshot(alertsRef, (snapshot) => {
      setAlerts(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<AlertRecord, 'id'>) })));
    });

    const loadProfile = async () => {
      const profileRef = doc(db, 'users', user.uid);
      const profileSnapshot = await getDocs(query(collection(db, 'users'), where('uid', '==', user.uid)));
      if (!profileSnapshot.empty) {
        setProfile((prev) => ({ ...prev, ...profileSnapshot.docs[0].data() }));
      }
    };
    loadProfile().catch(() => null);

    return () => {
      unsubscribeSettings();
      unsubscribeContacts();
      unsubscribeAlerts();
    };
  }, [user]);

  useEffect(() => {
    if (!isMonitoring) return;
    setSensor(liveSensor);
    const score = calculateRisk(liveSensor);
    setRiskScore(score);
    setStatus(classifyStatus(score));
    if (score >= settings.threshold && !alertActive) {
      scheduleAlert();
    }
  }, [liveSensor]);

  useEffect(() => {
    let interval: number | undefined;
    if (alertActive && alertCountdown > 0) {
      interval = window.setInterval(() => {
        setAlertCountdown((current) => current - 1);
      }, 1000);
    }
    if (alertActive && alertCountdown === 0) {
      completeAlert();
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [alertActive, alertCountdown]);

  const calculateRisk = (sensorData: SensorState) => {
    const accelImpact = Math.min(100, sensorData.accelerometer * 3);
    const speedImpact = Math.min(100, sensorData.speed * 5);
    const soundImpact = Math.min(100, sensorData.sound * 2.2);
    const score = accelImpact * 0.4 + speedImpact * 0.3 + soundImpact * 0.3;
    return Math.round(Math.min(100, score));
  };

  const classifyStatus = (score: number): RiskStatus => {
    if (score >= settings.threshold) return 'ALERT';
    if (score >= settings.threshold * 0.75) return 'WARNING';
    return 'SAFE';
  };

  const scheduleAlert = () => {
    setAlertCountdown(settings.alertDelay || 6);
    setAlertActive(true);
  };

  const completeAlert = async () => {
    setAlertActive(false);
    setAlertCountdown(10);
    if (!user) return;
    const alertEntry: Record<string, unknown> = {
      timestamp: Date.now(),
      location: sensor.location,
      riskScore,
      status,
      confidence: Math.min(100, Math.round((riskScore / 100) * 100))
    };
    await saveAlertRecord(user.uid, alertEntry).catch(() => null);
    updateRealtimeStatus(user.uid, status).catch(() => null);
  };

  const cancelAlert = () => {
    setAlertActive(false);
    setAlertCountdown(settings.alertDelay || 6);
  };

  const startMonitoring = () => {
    setIsMonitoring(true);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    setStatus('SAFE');
    setRiskScore(0);
  };

  const saveProfile = async (data: ProfileInfo) => {
    if (!user) return;
    await saveUserProfile(user.uid, data as unknown as Record<string, unknown>);
    setProfile(data);
  };

  const saveSettings = async (data: AppSettings) => {
    if (!user) return;
    const settingsRef = doc(db, 'settings', user.uid);
    await setDoc(settingsRef, data, { merge: true });
    setSettingsState(data);
  };

  const addContact = async (contact: Omit<ContactItem, 'id'>) => {
    if (!user) return;
    const contactsRef = collection(db, 'contacts');
    await addDoc(contactsRef, { ...contact, userId: user.uid });
  };

  const removeContact = async (id: string) => {
    await deleteDoc(doc(db, 'contacts', id));
  };

  const signOutUser = async () => {
    await signOut(auth);
    setUser(null);
    setIsMonitoring(false);
  };

  const setOnboardingComplete = () => {
    localStorage.setItem('safeSenseOnboarding', 'true');
    setOnboardingCompleteState(true);
  };

  const value = useMemo(
    () => ({
      user,
      authReady,
      onboardingComplete,
      isMonitoring,
      status,
      riskScore,
      alertActive,
      alertCountdown,
      sensor,
      settings,
      profile,
      contacts,
      alerts,
      startMonitoring,
      stopMonitoring,
      cancelAlert,
      saveProfile,
      saveSettings,
      addContact,
      removeContact,
      signOutUser,
      setOnboardingComplete
    }),
    [
      user,
      authReady,
      onboardingComplete,
      isMonitoring,
      status,
      riskScore,
      alertActive,
      alertCountdown,
      sensor,
      settings,
      profile,
      contacts,
      alerts
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
