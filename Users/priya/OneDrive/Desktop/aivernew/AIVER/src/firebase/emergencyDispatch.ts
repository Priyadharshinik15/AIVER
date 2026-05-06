import { functions } from './firebase';
import { httpsCallable } from 'firebase/functions';
import type { EmergencyService } from '../types';

interface DispatchPayload {
  userId: string;
  location: { lat: number; lng: number };
  riskScore: number;
  status: string;
  nearestHospital?: { name: string };
  nearestPolice?: { name: string };
  contacts: { name: string; phone: string }[];
  timestamp: number;
}

export const dispatchEmergencyAlert = async (payload: DispatchPayload): Promise<void> => {
  if (!functions) {
    console.warn('Firebase Functions unavailable — emergency dispatch skipped');
    return;
  }
  try {
    const fn = httpsCallable(functions, 'sendEmergencyAlert');
    await fn(payload);
  } catch (err) {
    console.error('Emergency dispatch error:', err);
  }
};

export const buildDispatchPayload = (
  userId: string,
  location: { lat: number; lng: number },
  riskScore: number,
  services: EmergencyService[],
  contacts: { name: string; phone: string }[]
): DispatchPayload => {
  const hospital = services.find((s) => s.type === 'hospital');
  const police   = services.find((s) => s.type === 'police');
  return {
    userId,
    location,
    riskScore,
    status: 'HIGH',
    nearestHospital: hospital ? { name: hospital.name } : undefined,
    nearestPolice:   police   ? { name: police.name }   : undefined,
    contacts,
    timestamp: Date.now()
  };
};
