import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import LiveMapDashboard from '../components/LiveMapDashboard';
import SensorWaveform from '../components/SensorWaveform';
import RadialGauge from '../components/RadialGauge';
import IncidentFeed from '../components/IncidentFeed';
import ParticleField from '../components/ParticleField';
import { useEmergencyServices } from '../hooks/useEmergencyServices';
import { useAudioAlert } from '../hooks/useAudioAlert';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ── Top status bar ──────────────────────────────────────────────────────────
const StatusBar = ({ status, riskScore, alertCountdown, isMonitoring }: {
  status: string; riskScore: number; alertCountdown: number; isMonitoring: boolean;
}) => {
  const cfg = {
    NORMAL: { label: '◉  SYSTEM NORMAL',  bg: 'from-emerald-950/80 to-transparent', color: '#00ff88', border: 'rgba(0,255,136,0.25)' },
    MEDIUM: { label: '◈  ANOMALY DETECTED', bg: 'from-amber-950/80 to-transparent',  color: '#ffb800', border: 'rgba(255,184,0,0.35)' },
    HIGH:   { label: '⚠  CRITICAL EMERGENCY', bg: 'from-red-950/80 to-transparent',  color: '#ff2d55', border: 'rgba(255,45,85,0.5)' },
  }[status] ?? { label: '◉  SYSTEM NORMAL', bg: 'from-emerald-950/80 to-transparent', color: '#00ff88', border: 'rgba(0,255,136,0.25)' };

  return (
    <motion.div
      animate={status === 'HIGH' ? { opacity: [1, 0.7, 1] } : { opacity: 1 }}
      transition={{ repeat: Infinity, duration: 0.6 }}
      className={`relative flex items-center justify-between gap-4 bg-gradient-to-r ${cfg.bg} px-5 py-3`}
      style={{ borderBottom: `1px solid ${cfg.border}` }}
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
          transition={{ repeat: Infinity, duration: status === 'HIGH' ? 0.5 : 2 }}
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }}
        />
        <span className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: cfg.color, textShadow: `0 0 10px ${cfg.color}66` }}>
          {cfg.label}
        </span>
      </div>
      <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest text-slate-500">
        {isMonitoring && status === 'MEDIUM' && (
          <span style={{ color: '#ffb800' }}>ESCALATE IN {fmt(alertCountdown)}</span>
        )}
        <span>AI CONFIDENCE <span style={{ color: cfg.color }}>{riskScore}%</span></span>
        <span className="hidden sm:block">◈ AIVER CONTROL CENTER</span>
      </div>
    </motion.div>
  );
};

// ── Left panel — AI Intelligence Core ──────────────────────────────────────
const AIPanel = ({ status, riskScore, sensor, isMonitoring }: {
  status: string; riskScore: number; sensor: any; isMonitoring: boolean;
}) => (
  <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4">
    {/* header */}
    <div className="flex items-center gap-2">
      <motion.div
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="h-2 w-2 rounded-full bg-cyber-blue"
        style={{ boxShadow: '0 0 8px #00d4ff' }}
      />
      <span className="text-[10px] uppercase tracking-[0.3em] text-slate-400">AI Intelligence Core</span>
    </div>

    {/* status badge */}
    <div className="text-center">
      <motion.div
        animate={status === 'HIGH' ? { scale: [1, 1.04, 1] } : {}}
        transition={{ repeat: Infinity, duration: 0.7 }}
        className="inline-block rounded-xl px-4 py-2"
        style={{
          background: status === 'HIGH' ? 'rgba(255,45,85,0.12)' : status === 'MEDIUM' ? 'rgba(255,184,0,0.1)' : 'rgba(0,255,136,0.08)',
          border: `1px solid ${status === 'HIGH' ? '#ff2d5544' : status === 'MEDIUM' ? '#ffb80044' : '#00ff8844'}`,
        }}
      >
        <span
          className="text-lg font-bold tracking-widest"
          style={{
            color: status === 'HIGH' ? '#ff2d55' : status === 'MEDIUM' ? '#ffb800' : '#00ff88',
            textShadow: `0 0 16px ${status === 'HIGH' ? '#ff2d55' : status === 'MEDIUM' ? '#ffb800' : '#00ff88'}`,
          }}
        >
          {status === 'HIGH' ? '⚡ HIGH RISK' : status === 'MEDIUM' ? '⚠ MEDIUM RISK' : '✓ NORMAL'}
        </span>
      </motion.div>
    </div>

    {/* radial gauge */}
    <div className="flex justify-center">
      <RadialGauge value={riskScore} />
    </div>

    {/* waveforms */}
    <div className="space-y-3">
      <SensorWaveform value={sensor.accelerometer} max={30}  color="#00d4ff" label="Accelerometer" />
      <SensorWaveform value={sensor.gyroscope}     max={20}  color="#818cf8" label="Gyroscope" />
      <SensorWaveform value={sensor.sound}         max={100} color="#ff2d55" label="Sound Intensity" />
    </div>

    {/* AI engine indicator */}
    <div className="flex items-center gap-2 rounded-lg border border-cyber-border bg-cyber-panel/50 px-3 py-2">
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="wave-bar rounded-sm"
            style={{
              background: isMonitoring ? '#00d4ff' : '#1e3a5f',
              minHeight: 4,
              animationPlayState: isMonitoring ? 'running' : 'paused',
            }}
          />
        ))}
      </div>
      <span className="text-[9px] uppercase tracking-widest" style={{ color: isMonitoring ? '#00d4ff' : '#334155' }}>
        {isMonitoring ? 'AI Decision Engine Active' : 'Engine Standby'}
      </span>
    </div>

    {/* incident feed */}
    <div>
      <p className="mb-2 text-[9px] uppercase tracking-widest text-slate-600">Incident Feed</p>
      <IncidentFeed status={status as any} isMonitoring={isMonitoring} />
    </div>
  </div>
);

// ── Right panel — Emergency Command Unit ───────────────────────────────────
const CommandPanel = ({
  status, sensor, nearestHospital, nearestPolice, alertActive,
  alertCountdown, cancelAlert, startMonitoring, stopMonitoring, isMonitoring, riskScore
}: any) => {
  const [sirenTest, setSirenTest] = useState(false);
  const [dispatched, setDispatched] = useState({ sms: false, location: false, escalated: false });

  useEffect(() => {
    if (status === 'HIGH') {
      setTimeout(() => setDispatched({ sms: true, location: true, escalated: true }), 1500);
    } else {
      setDispatched({ sms: false, location: false, escalated: false });
    }
  }, [status]);

  const testSiren = () => {
    setSirenTest(true);
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.frequency.value = 1000;
      g.gain.setValueAtTime(0.4, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.start(); osc.stop(ctx.currentTime + 1.2);
    } catch (_) {}
    setTimeout(() => setSirenTest(false), 1500);
  };

  return (
    <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 2 }}
          className="h-2 w-2 rounded-full" style={{ background: '#ff2d55', boxShadow: '0 0 8px #ff2d55' }} />
        <span className="text-[10px] uppercase tracking-[0.3em] text-slate-400">Emergency Command</span>
      </div>

      {/* GPS coords */}
      <div className="rounded-xl border border-cyber-border bg-cyber-panel/60 p-3">
        <p className="text-[9px] uppercase tracking-widest text-slate-600">Live GPS Coordinates</p>
        <p className="mt-1 font-mono text-sm" style={{ color: '#00d4ff' }}>
          {sensor.location.lat.toFixed(5)}, {sensor.location.lng.toFixed(5)}
        </p>
        <p className="mt-0.5 text-[9px] text-slate-600">Speed: {sensor.speed.toFixed(1)} km/h</p>
      </div>

      {/* nearest services */}
      <div className="space-y-2">
        <div className="rounded-xl border p-3" style={{ borderColor: 'rgba(0,255,136,0.2)', background: 'rgba(0,255,136,0.04)' }}>
          <p className="text-[9px] uppercase tracking-widest" style={{ color: '#00ff8888' }}>🏥 Nearest Hospital</p>
          {nearestHospital ? (
            <>
              <p className="mt-1 truncate text-xs font-semibold text-slate-200">{nearestHospital.name}</p>
              <p className="text-[10px]" style={{ color: '#00ff88' }}>{nearestHospital.distance?.toFixed(2)} km away</p>
            </>
          ) : (
            <p className="mt-1 text-[10px] text-slate-600">{isMonitoring ? 'Scanning...' : 'Start monitoring'}</p>
          )}
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'rgba(129,140,248,0.2)', background: 'rgba(129,140,248,0.04)' }}>
          <p className="text-[9px] uppercase tracking-widest" style={{ color: '#818cf888' }}>🚓 Nearest Police</p>
          {nearestPolice ? (
            <>
              <p className="mt-1 truncate text-xs font-semibold text-slate-200">{nearestPolice.name}</p>
              <p className="text-[10px]" style={{ color: '#818cf8' }}>{nearestPolice.distance?.toFixed(2)} km away</p>
            </>
          ) : (
            <p className="mt-1 text-[10px] text-slate-600">{isMonitoring ? 'Scanning...' : 'Start monitoring'}</p>
          )}
        </div>
      </div>

      {/* dispatch status */}
      <div className="rounded-xl border border-cyber-border bg-cyber-panel/60 p-3 space-y-1.5">
        <p className="text-[9px] uppercase tracking-widest text-slate-600">Dispatch Status</p>
        {[
          { key: 'sms',       label: 'SMS Alert Sent',      icon: '📤' },
          { key: 'location',  label: 'Location Shared',     icon: '📍' },
          { key: 'escalated', label: 'Alert Escalated',     icon: '⚡' },
        ].map(({ key, label, icon }) => (
          <div key={key} className="flex items-center gap-2">
            <span className="text-xs">{icon}</span>
            <span className="flex-1 text-[10px] text-slate-400">{label}</span>
            <span className="text-[10px]" style={{ color: dispatched[key as keyof typeof dispatched] ? '#00ff88' : '#334155' }}>
              {dispatched[key as keyof typeof dispatched] ? '✔ SENT' : '— IDLE'}
            </span>
          </div>
        ))}
      </div>

      {/* action buttons */}
      <div className="space-y-2">
        <button
          onClick={isMonitoring ? stopMonitoring : startMonitoring}
          className="btn-cyber w-full rounded-xl py-3 text-xs font-bold uppercase tracking-widest transition"
          style={{
            background: isMonitoring ? 'rgba(255,45,85,0.12)' : 'rgba(0,212,255,0.12)',
            border: `1px solid ${isMonitoring ? '#ff2d5544' : '#00d4ff44'}`,
            color: isMonitoring ? '#ff2d55' : '#00d4ff',
            boxShadow: isMonitoring ? '0 0 16px rgba(255,45,85,0.2)' : '0 0 16px rgba(0,212,255,0.2)',
          }}
        >
          {isMonitoring ? '◼  Stop Monitoring' : '▶  Activate Monitoring'}
        </button>

        {alertActive && (
          <button
            onClick={cancelAlert}
            className="btn-cyber w-full rounded-xl py-3 text-xs font-bold uppercase tracking-widest"
            style={{ background: 'rgba(255,184,0,0.1)', border: '1px solid rgba(255,184,0,0.3)', color: '#ffb800' }}
          >
            ✕  Cancel Alert
          </button>
        )}

        <button
          onClick={testSiren}
          className="btn-cyber w-full rounded-xl py-2.5 text-[10px] font-bold uppercase tracking-widest transition"
          style={{
            background: sirenTest ? 'rgba(255,45,85,0.15)' : 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: sirenTest ? '#ff2d55' : '#475569',
          }}
        >
          🔊  {sirenTest ? 'Siren Active...' : 'Test Siren System'}
        </button>
      </div>

      {/* OSM link */}
      <a
        href={`https://www.openstreetmap.org/?mlat=${sensor.location.lat}&mlon=${sensor.location.lng}&zoom=15`}
        target="_blank" rel="noopener noreferrer"
        className="block rounded-xl border border-cyber-border py-2 text-center text-[10px] uppercase tracking-widest text-slate-600 transition hover:border-cyber-blue/30 hover:text-cyber-blue"
      >
        ↗ Open on OpenStreetMap
      </a>
    </div>
  );
};

// ── MEDIUM alert overlay ────────────────────────────────────────────────────
const MediumAlert = ({ alertCountdown, cancelAlert, riskScore }: any) => (
  <motion.div
    initial={{ y: -80, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: -80, opacity: 0 }}
    className="fixed inset-x-0 top-0 z-50 animate-slide-in-top"
  >
    <div className="glass-panel-amber mx-auto max-w-2xl rounded-b-2xl px-6 py-4">
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="text-2xl"
        >⚠️</motion.div>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#ffb800' }}>
            Anomaly Detected — Possible Accident
          </p>
          <p className="mt-0.5 text-[10px] text-amber-300/70">
            Escalating to CRITICAL in <span className="font-bold text-amber-200">{fmt(alertCountdown)}</span>
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-amber-950">
            <motion.div
              animate={{ width: `${(alertCountdown / 120) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{ background: '#ffb800', boxShadow: '0 0 8px #ffb800' }}
            />
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-amber-600">AI CONFIDENCE</p>
          <p className="text-lg font-bold" style={{ color: '#ffb800' }}>{riskScore}%</p>
        </div>
        <button
          onClick={cancelAlert}
          className="rounded-xl border border-amber-500/30 bg-amber-950/60 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-300 transition hover:bg-amber-900/60"
        >
          I'm OK
        </button>
      </div>
    </div>
  </motion.div>
);

// ── HIGH alert overlay ──────────────────────────────────────────────────────
const HighAlert = ({ riskScore, sensor, nearestHospital, nearestPolice, cancelAlert }: any) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center"
    style={{ background: 'rgba(10,0,4,0.92)', backdropFilter: 'blur(8px)' }}
  >
    {/* cinematic red flash */}
    <motion.div
      animate={{ opacity: [0, 0.3, 0, 0.2, 0] }}
      transition={{ repeat: Infinity, duration: 0.8 }}
      className="pointer-events-none absolute inset-0"
      style={{ background: 'radial-gradient(ellipse at center, #ff2d5544, transparent 70%)' }}
    />

    <motion.div
      animate={{ x: [0, -3, 3, -2, 2, 0] }}
      transition={{ repeat: Infinity, duration: 0.4 }}
      className="glass-panel-red relative w-full max-w-md rounded-2xl p-6 text-center"
      style={{ boxShadow: '0 0 60px rgba(255,45,85,0.4), 0 0 120px rgba(255,45,85,0.15)' }}
    >
      {/* siren icon */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] }}
        transition={{ repeat: Infinity, duration: 0.6 }}
        className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full"
        style={{ background: 'rgba(255,45,85,0.15)', border: '2px solid rgba(255,45,85,0.4)', boxShadow: '0 0 30px rgba(255,45,85,0.5)' }}
      >
        <span className="text-4xl">🚨</span>
      </motion.div>

      <h2 className="text-3xl font-black uppercase tracking-widest neon-text-red" style={{ color: '#ff2d55' }}>
        EMERGENCY
      </h2>
      <p className="mt-1 text-xs uppercase tracking-[0.3em] text-red-400">Accident Confirmed — Services Notified</p>

      <div className="mt-5 grid grid-cols-2 gap-2 text-left text-xs">
        <div className="rounded-xl border border-red-500/20 bg-red-950/40 p-3">
          <p className="text-[9px] uppercase tracking-widest text-red-600">Risk Score</p>
          <p className="mt-1 text-xl font-black" style={{ color: '#ff2d55' }}>{riskScore}%</p>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-950/40 p-3">
          <p className="text-[9px] uppercase tracking-widest text-red-600">GPS</p>
          <p className="mt-1 font-mono text-[10px] text-slate-300">
            {sensor.location.lat.toFixed(4)}<br/>{sensor.location.lng.toFixed(4)}
          </p>
        </div>
        {nearestHospital && (
          <div className="rounded-xl border p-3" style={{ borderColor: 'rgba(0,255,136,0.2)', background: 'rgba(0,255,136,0.05)' }}>
            <p className="text-[9px] uppercase tracking-widest" style={{ color: '#00ff8877' }}>🏥 Hospital</p>
            <p className="mt-1 truncate text-[10px] text-slate-200">{nearestHospital.name}</p>
            <p style={{ color: '#00ff88' }} className="text-[9px]">{nearestHospital.distance?.toFixed(2)} km</p>
          </div>
        )}
        {nearestPolice && (
          <div className="rounded-xl border p-3" style={{ borderColor: 'rgba(129,140,248,0.2)', background: 'rgba(129,140,248,0.05)' }}>
            <p className="text-[9px] uppercase tracking-widest" style={{ color: '#818cf877' }}>🚓 Police</p>
            <p className="mt-1 truncate text-[10px] text-slate-200">{nearestPolice.name}</p>
            <p style={{ color: '#818cf8' }} className="text-[9px]">{nearestPolice.distance?.toFixed(2)} km</p>
          </div>
        )}
      </div>

      {/* dispatch confirmations */}
      <div className="mt-4 flex justify-center gap-4 text-[10px]">
        {['SMS Sent ✔', 'Location Shared ✔', 'Alert Escalated ✔'].map((t) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            style={{ color: '#00ff88' }}
          >{t}</motion.span>
        ))}
      </div>

      <button
        onClick={cancelAlert}
        className="btn-cyber mt-5 w-full rounded-xl py-3 text-xs font-bold uppercase tracking-widest transition"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8' }}
      >
        Cancel / False Alarm
      </button>
    </motion.div>
  </motion.div>
);

// ── Main Control Center ─────────────────────────────────────────────────────
const Home = () => {
  const {
    isMonitoring, startMonitoring, stopMonitoring,
    status, riskScore, sensor, alertActive, alertCountdown,
    cancelAlert, accidentPoint, setEmergencyServices
  } = useAppContext();

  useAudioAlert(status, isMonitoring);

  const { services } = useEmergencyServices(sensor.location.lat, sensor.location.lng, isMonitoring);
  useEffect(() => { setEmergencyServices(services); }, [services]);

  const nearestHospital = services.find((s) => s.type === 'hospital');
  const nearestPolice   = services.find((s) => s.type === 'police');

  return (
    <div className="relative min-h-screen overflow-hidden cyber-grid scanline" style={{ background: '#020817' }}>
      {/* particle field */}
      <ParticleField />

      {/* top status bar */}
      <StatusBar status={status} riskScore={riskScore} alertCountdown={alertCountdown} isMonitoring={isMonitoring} />

      {/* main grid */}
      <div className="relative z-10 grid gap-4 p-4 pb-28 lg:grid-cols-[320px_1fr_320px]">
        {/* LEFT — AI panel */}
        <AIPanel status={status} riskScore={riskScore} sensor={sensor} isMonitoring={isMonitoring} />

        {/* CENTER — Map */}
        <div className="flex flex-col gap-4">
          <LiveMapDashboard
            lat={sensor.location.lat}
            lng={sensor.location.lng}
            accidentLat={accidentPoint?.lat}
            accidentLng={accidentPoint?.lng}
            services={services}
            status={status}
          />
          {/* legend */}
          <div className="glass-panel flex flex-wrap items-center justify-center gap-4 rounded-xl px-4 py-2 text-[9px] uppercase tracking-widest">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: '#00d4ff', boxShadow: '0 0 6px #00d4ff' }} />
              <span className="text-slate-500">Vehicle</span>
            </span>
            {accidentPoint && (
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: '#ff2d55', boxShadow: '0 0 6px #ff2d55' }} />
                <span className="text-slate-500">Accident</span>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: '#00ff88', boxShadow: '0 0 6px #00ff88' }} />
              <span className="text-slate-500">Hospitals ({services.filter(s => s.type === 'hospital').length})</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: '#818cf8', boxShadow: '0 0 6px #818cf8' }} />
              <span className="text-slate-500">Police ({services.filter(s => s.type === 'police').length})</span>
            </span>
          </div>
        </div>

        {/* RIGHT — Command panel */}
        <CommandPanel
          status={status} sensor={sensor}
          nearestHospital={nearestHospital} nearestPolice={nearestPolice}
          alertActive={alertActive} alertCountdown={alertCountdown}
          cancelAlert={cancelAlert} startMonitoring={startMonitoring}
          stopMonitoring={stopMonitoring} isMonitoring={isMonitoring}
          riskScore={riskScore}
        />
      </div>

      {/* MEDIUM alert */}
      <AnimatePresence>
        {alertActive && status === 'MEDIUM' && (
          <MediumAlert alertCountdown={alertCountdown} cancelAlert={cancelAlert} riskScore={riskScore} />
        )}
      </AnimatePresence>

      {/* HIGH alert */}
      <AnimatePresence>
        {alertActive && status === 'HIGH' && (
          <HighAlert
            riskScore={riskScore} sensor={sensor}
            nearestHospital={nearestHospital} nearestPolice={nearestPolice}
            cancelAlert={cancelAlert}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
