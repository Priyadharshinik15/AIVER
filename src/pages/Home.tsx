import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import MapPreview from '../components/MapPreview';

const Home = () => {
  const {
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    status,
    riskScore,
    sensor,
    alertActive,
    alertCountdown,
    cancelAlert
  } = useAppContext();

  const statusStyles = {
    SAFE: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    WARNING: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    ALERT: 'bg-red-500/10 text-red-300 border-red-500/20'
  };

  return (
    <div className="pb-24">
      <div className="space-y-6 px-6 pt-8">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Live status</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-100">Safety monitor</h1>
            </div>
            <span className={`rounded-3xl border px-4 py-2 text-sm font-semibold ${statusStyles[status]}`}>{status}</span>
          </div>
          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>Risk score</span>
              <span className="font-semibold text-slate-100">{riskScore}%</span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-slate-900">
              <motion.div
                initial={false}
                animate={{ width: `${riskScore}%` }}
                transition={{ duration: 0.6 }}
                className={`h-full rounded-full ${
                  riskScore >= 75 ? 'bg-red-500' : riskScore >= 45 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={isMonitoring ? stopMonitoring : startMonitoring}
              className={`flex-1 rounded-3xl px-5 py-4 text-base font-semibold transition ${
                isMonitoring ? 'bg-slate-800 text-slate-100 hover:bg-slate-700' : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
              }`}
            >
              {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
            <button className="flex-1 rounded-3xl border border-slate-800 bg-slate-900 px-5 py-4 text-base font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200">
              View sensors
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-soft">
            <p className="text-sm text-slate-400">Accelerometer</p>
            <p className="mt-4 text-3xl font-semibold text-slate-100">{sensor.accelerometer.toFixed(1)}</p>
            <p className="mt-2 text-sm text-slate-500">Motion intensity</p>
          </div>
          <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-soft">
            <p className="text-sm text-slate-400">GPS speed</p>
            <p className="mt-4 text-3xl font-semibold text-slate-100">{sensor.speed.toFixed(1)} km/h</p>
            <p className="mt-2 text-sm text-slate-500">Movement delta</p>
          </div>
          <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-soft">
            <p className="text-sm text-slate-400">Sound level</p>
            <p className="mt-4 text-3xl font-semibold text-slate-100">{sensor.sound.toFixed(0)} dB</p>
            <p className="mt-2 text-sm text-slate-500">Ambient audio</p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Location preview</p>
              <p className="mt-2 text-slate-300">Current simulated position from GPS</p>
            </div>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-slate-400">{sensor.location.lat.toFixed(3)}, {sensor.location.lng.toFixed(3)}</span>
          </div>
          <div className="mt-4">
            <MapPreview lat={sensor.location.lat} lng={sensor.location.lng} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {alertActive && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-red-950/90 px-6 py-10"
          >
            <div className="w-full max-w-lg rounded-[2.5rem] border border-red-500/40 bg-red-950/95 p-6 text-center shadow-soft">
              <div className="mb-5 rounded-full bg-red-500/15 p-4 text-3xl text-red-300">🚨</div>
              <h2 className="text-3xl font-semibold text-white">Alert triggered</h2>
              <p className="mt-3 text-slate-200">Risk score exceeded threshold. Sending emergency message in {alertCountdown} seconds.</p>
              <div className="mt-6 flex items-center justify-center gap-3 text-slate-300">
                <div className="rounded-3xl bg-red-900/80 px-4 py-3 text-sm">Risk: {riskScore}%</div>
                <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm">Location live</div>
              </div>
              <button onClick={cancelAlert} className="mt-8 inline-flex rounded-3xl bg-slate-900 px-6 py-4 text-base font-semibold text-white transition hover:bg-slate-800">
                Cancel Alert
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
