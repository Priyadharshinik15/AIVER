import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { auth, db, saveAlertRecord, saveUserProfile, subscribeUser, updateRealtimeStatus } from '../firebase/firebase';
import { buildDispatchPayload, dispatchEmergencyAlert } from '../firebase/emergencyDispatch';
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
import type { AlertRecord, AppSettings, ContactItem, ProfileInfo, RiskStatus, SensorState, EmergencyService } from '../types';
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
  accidentPoint: { lat: number; lng: number } | null;
  emergencyServices: import('../types').EmergencyService[];
  setEmergencyServices: (s: import('../types').EmergencyService[]) => void;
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
  alertDelay: 120, // 2 minutes for MEDIUM countdown
  threshold: 70    // HIGH threshold; MEDIUM starts at 40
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
  status: 'NORMAL',
  riskScore: 0,
  alertActive: false,
  alertCountdown: 120,
  sensor: {
    accelerometer: 0,
    gyroscope: 0,
    speed: 0,
    sound: 0,
    location: { lat: 37.7749, lng: -122.4194 }
  },
  settings: defaultSettings,
  profile: defaultProfile,
  contacts: [],
  alerts: [],
  accidentPoint: null,
  emergencyServices: [],
  setEmergencyServices: () => {},
  startMonitoring: () => {},
  stopMonitoring: () => {},
  cancelAlert: () => {},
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
  const [onboardingComplete, setOnboardingCompleteState] = useState(() =>
    localStorage.getItem('safeSenseOnboarding') === 'true'
  );
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [status, setStatus] = useState<RiskStatus>('NORMAL');
  const [riskScore, setRiskScore] = useState(0);
  const [alertActive, setAlertActive] = useState(false);
  const [alertCountdown, setAlertCountdown] = useState(120);
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [profile, setProfile] = useState<ProfileInfo>(defaultProfile);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [accidentPoint, setAccidentPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [emergencyServices, setEmergencyServices] = useState<EmergencyService[]>([]);
  const [sensor, setSensor] = useState<SensorState>({
    accelerometer: 12,
    gyroscope: 5,
    speed: 6,
    sound: 22,
    location: { lat: 37.7749, lng: -122.4194 }
  });

  // track whether we already escalated from MEDIUM
  const mediumTimerRef = useRef<number | null>(null);
  const alertFiredRef = useRef(false);

  const liveSensor = useMockSensorData(isMonitoring, {
    motion: settings.motionSensitivity,
    sound: settings.soundSensitivity
  });

  // ── Auth ──────────────────────────────────────────────────────────────────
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

  // ── Firestore subscriptions ───────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const settingsRef = doc(db, 'settings', user.uid);
    const contactsRef = query(collection(db, 'contacts'), where('userId', '==', user.uid), orderBy('name', 'asc'));
    const alertsRef = query(collection(db, 'alerts'), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));

    const unsubSettings = onSnapshot(settingsRef, (snap) => {
      if (snap.exists()) setSettingsState((p) => ({ ...p, ...(snap.data() as AppSettings) }));
    });
    const unsubContacts = onSnapshot(contactsRef, (snap) => {
      setContacts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactItem, 'id'>) })));
    });
    const unsubAlerts = onSnapshot(alertsRef, (snap) => {
      setAlerts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AlertRecord, 'id'>) })));
    });
    getDocs(query(collection(db, 'users'), where('uid', '==', user.uid))).then((snap) => {
      if (!snap.empty) setProfile((p) => ({ ...p, ...snap.docs[0].data() }));
    }).catch(() => null);

    return () => { unsubSettings(); unsubContacts(); unsubAlerts(); };
  }, [user]);

  // ── ML risk engine ────────────────────────────────────────────────────────
  const calculateRisk = (s: SensorState): number => {
    const accel  = Math.min(100, s.accelerometer * 3.0) * 0.35;
    const gyro   = Math.min(100, s.gyroscope   * 4.0) * 0.20;
    const spd    = Math.min(100, s.speed       * 5.0) * 0.25;
    const snd    = Math.min(100, s.sound       * 2.2) * 0.20;
    return Math.round(Math.min(100, accel + gyro + spd + snd));
  };

  const classifyStatus = (score: number): RiskStatus => {
    if (score >= 70) return 'HIGH';
    if (score >= 40) return 'MEDIUM';
    return 'NORMAL';
  };

  // ── Sensor → risk pipeline ────────────────────────────────────────────────
  useEffect(() => {
    if (!isMonitoring) return;
    setSensor(liveSensor);
    const score = calculateRisk(liveSensor);
    setRiskScore(score);
    const newStatus = classifyStatus(score);
    setStatus(newStatus);

    if (newStatus === 'HIGH' && !alertFiredRef.current) {
      // clear any medium timer and go straight to HIGH alert
      if (mediumTimerRef.current) {
        clearTimeout(mediumTimerRef.current);
        mediumTimerRef.current = null;
      }
      triggerHighAlert(liveSensor.location);
    } else if (newStatus === 'MEDIUM' && !alertActive && !alertFiredRef.current) {
      if (!mediumTimerRef.current) {
        // start medium countdown — escalate after alertDelay seconds
        setAlertActive(true);
        setAlertCountdown(settings.alertDelay);
      }
    } else if (newStatus === 'NORMAL') {
      // reset medium timer if score drops back
      if (mediumTimerRef.current) {
        clearTimeout(mediumTimerRef.current);
        mediumTimerRef.current = null;
      }
    }
  }, [liveSensor]);

  // ── Countdown tick ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!alertActive || alertCountdown <= 0) return;
    const t = window.setInterval(() => {
      setAlertCountdown((c) => {
        if (c <= 1) {
          clearInterval(t);
          // no user response → escalate
          escalateToHigh();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [alertActive]);

  const triggerHighAlert = (loc: { lat: number; lng: number }) => {
    alertFiredRef.current = true;
    setAlertActive(true);
    setAccidentPoint(loc);
    setAlertCountdown(0);
    completeAlert(loc);
  };

  const escalateToHigh = () => {
    setStatus('HIGH');
    triggerHighAlert(sensor.location);
  };

  const completeAlert = async (loc?: { lat: number; lng: number }) => {
    const location = loc ?? sensor.location;
    if (!user) return;
    const entry: Record<string, unknown> = {
      timestamp: Date.now(),
      location,
      riskScore,
      status: 'HIGH',
      confidence: riskScore
    };
    await saveAlertRecord(user.uid, entry).catch(() => null);
    updateRealtimeStatus(user.uid, 'HIGH').catch(() => null);
    // dispatch SMS to emergency contacts
    const payload = buildDispatchPayload(user.uid, location, riskScore, emergencyServices, contacts);
    dispatchEmergencyAlert(payload).catch(() => null);
  };

  const cancelAlert = () => {
    setAlertActive(false);
    setAlertCountdown(settings.alertDelay);
    alertFiredRef.current = false;
    if (mediumTimerRef.current) {
      clearTimeout(mediumTimerRef.current);
      mediumTimerRef.current = null;
    }
  };

  const startMonitoring = () => {
    alertFiredRef.current = false;
    setIsMonitoring(true);
    setAccidentPoint(null);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    setStatus('NORMAL');
    setRiskScore(0);
    setAlertActive(false);
    setAccidentPoint(null);
    alertFiredRef.current = false;
    if (mediumTimerRef.current) {
      clearTimeout(mediumTimerRef.current);
      mediumTimerRef.current = null;
    }
  };

  const saveProfile = async (data: ProfileInfo) => {
    if (!user) return;
    await saveUserProfile(user.uid, data as unknown as Record<string, unknown>);
    setProfile(data);
  };

  const saveSettings = async (data: AppSettings) => {
    if (!user) return;
    const ref = doc(db, 'settings', user.uid);
    await setDoc(ref, data, { merge: true });
    setSettingsState(data);
  };

  const addContact = async (contact: Omit<ContactItem, 'id'>) => {
    if (!user) return;
    await addDoc(collection(db, 'contacts'), { ...contact, userId: user.uid });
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
      user, authReady, onboardingComplete, isMonitoring, status, riskScore,
      alertActive, alertCountdown, sensor, settings, profile, contacts, alerts,
      accidentPoint, emergencyServices,
      setEmergencyServices,
      startMonitoring, stopMonitoring, cancelAlert, saveProfile,
      saveSettings, addContact, removeContact, signOutUser, setOnboardingComplete
    }),
    [user, authReady, onboardingComplete, isMonitoring, status, riskScore,
     alertActive, alertCountdown, sensor, settings, profile, contacts, alerts,
     accidentPoint, emergencyServices]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
