export type RiskStatus = 'SAFE' | 'WARNING' | 'ALERT';

export interface SensorState {
  accelerometer: number;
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
  location: {
    lat: number;
    lng: number;
  };
  riskScore: number;
  status: RiskStatus;
}
