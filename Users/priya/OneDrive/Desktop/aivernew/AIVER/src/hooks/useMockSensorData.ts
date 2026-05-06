import { useEffect, useState } from 'react';
import { SensorState } from '../types';

const randomDelta = (value: number, variance: number) =>
  Math.max(0, value + (Math.random() - 0.5) * variance);

export const useMockSensorData = (
  running: boolean,
  sensitivity: { motion: number; sound: number }
) => {
  const [sensor, setSensor] = useState<SensorState>({
    accelerometer: 10,
    gyroscope: 5,
    speed: 5,
    sound: 20,
    location: { lat: 37.7749, lng: -122.4194 }
  });

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSensor((prev) => ({
        accelerometer: randomDelta(prev.accelerometer, 8 * sensitivity.motion),
        gyroscope: randomDelta(prev.gyroscope, 6 * sensitivity.motion),
        speed: randomDelta(prev.speed, 10 * sensitivity.motion),
        sound: randomDelta(prev.sound, 14 * sensitivity.sound),
        location: {
          lat: prev.location.lat + (Math.random() - 0.5) * 0.0007,
          lng: prev.location.lng + (Math.random() - 0.5) * 0.0007
        }
      }));
    }, 1200);
    return () => window.clearInterval(interval);
  }, [running, sensitivity.motion, sensitivity.sound]);

  return sensor;
};
