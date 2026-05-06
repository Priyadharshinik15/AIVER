export type RiskStatus = 'NORMAL' | 'MEDIUM' | 'HIGH';

export interface SensorState {
  accelerometer: number;
  gyroscope: number;
  speed: number;
  sound: number;
  location: {
    lat: number;
    lng: number;
  };
}

export interface AppSettings {
  motionSensitivity: number;
  soundSensitivity: number;
  alertDelay: number;
  threshold: number;
}

export interface ContactItem {
  id: string;
  name: string;
  phone: string;
}

export interface ProfileInfo {
  name: string;
  age: string;
  medicalNotes: string;
}

export interface AlertRecord {
  id: string;
  userId: string;
  timestamp: number;
  location: { lat: number; lng: number };
  riskScore: number;
  status: RiskStatus;
}

export interface EmergencyService {
  id: number;
  type: 'hospital' | 'police';
  name: string;
  lat: number;
  lng: number;
  distance?: number;
}
