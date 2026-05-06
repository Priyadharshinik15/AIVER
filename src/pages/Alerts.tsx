import { useAppContext } from '../context/AppContext';
import { motion } from 'framer-motion';

const Alerts = () => {
  const { alerts } = useAppContext();

  return (
    <div className="pb-28 px-6 pt-8">
      <div className="mb-6 rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Alert history</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-100">Past emergency events</h1>
        <p className="mt-3 text-slate-400">Stored securely in Firestore, ready for review.</p>
      </div>
      <div className="space-y-4">
        {alerts.length ? (
          alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-soft"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-100">{alert.status} event</h2>
                  <p className="mt-1 text-slate-400">{new Date(alert.timestamp).toLocaleString()}</p>
                </div>
                <div className="rounded-3xl bg-slate-900 px-4 py-2 text-sm text-slate-300">Risk {alert.riskScore}%</div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-900/80 p-4 text-sm text-slate-300">
                  <p className="text-slate-400">Latitude</p>
                  <p className="mt-1 text-slate-100">{alert.location.lat.toFixed(4)}</p>
                </div>
                <div className="rounded-3xl bg-slate-900/80 p-4 text-sm text-slate-300">
                  <p className="text-slate-400">Longitude</p>
                  <p className="mt-1 text-slate-100">{alert.location.lng.toFixed(4)}</p>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-8 text-center shadow-soft">
            <p className="text-slate-400">No alerts yet. Start monitoring to generate your first risk event.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;
