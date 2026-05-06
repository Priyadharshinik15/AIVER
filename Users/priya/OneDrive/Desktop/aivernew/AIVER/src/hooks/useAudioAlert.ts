import { useEffect, useRef } from 'react';
import { RiskStatus } from '../types';

export const useAudioAlert = (status: RiskStatus, isMonitoring: boolean) => {
  const ctxRef = useRef<AudioContext | null>(null);
  const sirenRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getCtx = () => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  };

  const playBeep = (freq = 880, duration = 0.15, gain = 0.3) => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.frequency.value = freq;
      gainNode.gain.setValueAtTime(gain, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  };

  const startSiren = () => {
    if (sirenRef.current) return;
    let toggle = false;
    sirenRef.current = setInterval(() => {
      playBeep(toggle ? 1200 : 800, 0.4, 0.6);
      toggle = !toggle;
    }, 500);
  };

  const stopSiren = () => {
    if (sirenRef.current) {
      clearInterval(sirenRef.current);
      sirenRef.current = null;
    }
  };

  useEffect(() => {
    if (!isMonitoring) {
      stopSiren();
      return;
    }
    if (status === 'HIGH') {
      startSiren();
    } else if (status === 'MEDIUM') {
      stopSiren();
      playBeep(660, 0.2, 0.25);
    } else {
      stopSiren();
    }
    return () => stopSiren();
  }, [status, isMonitoring]);
};
