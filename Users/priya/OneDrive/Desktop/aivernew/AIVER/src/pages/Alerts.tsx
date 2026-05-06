import { useAppContext } from '../context/AppContext';
import { motion } from 'framer-motion';

const Alerts = () => {
  const { alerts } = useAppContext();

  return (
    <div className="relative min-h-screen cyber-grid" style={{ background: '#020817' }}>
      <div className="pb-28 px-4 pt-6">
        <div className="glass-panel mb-5 rounded-2xl p-5">
          <p className="text-[9px] uppercase tracking-[0.35em]" style={{ color: '#00d4ff88' }}>◈ Alert History</p>
          <h1 className="mt-2 text-2xl font-black uppercase tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 20px #00d4ff44' }}>
            Incident Log
          </h1>
          <p className="mt-1 text-xs text-slate-600">All emergency events stored in Firestore.</p>
        </div>

        <div className="space-y-3">
          {alerts.length ? (
            alerts.map((alert, i) => {
              const color = alert.status === 'HIGH' ? '#ff2d55' : alert.status === 'MEDIUM' ? '#ffb800' : '#00ff88';
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-panel rounded-2xl p-4"
                  style={{ borderColor: `${color}22` }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
                          {alert.status === 'HIGH' ? '⚡ HIGH RISK' : alert.status === 'MEDIUM' ? '⚠ MEDIUM RISK' : '✓ NORMAL'} Event
                        </p>
                        <p className="text-[10px] text-slate-600">{new Date(alert.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="rounded-lg border px-3 py-1 text-xs font-bold" style={{ borderColor: `${color}33`, color, background: `${color}0d` }}>
                      {alert.riskScore}%
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-cyber-border bg-cyber-panel/50 p-2">
                      <p className="text-[9px] uppercase tracking-widest text-slate-600">Latitude</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-300">{alert.location.lat.toFixed(5)}</p>
                    </div>
                    <div className="rounded-lg border border-cyber-border bg-cyber-panel/50 p-2">
                      <p className="text-[9px] uppercase tracking-widest text-slate-600">Longitude</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-300">{alert.location.lng.toFixed(5)}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="glass-panel rounded-2xl p-10 text-center">
              <p className="text-2xl mb-3" style={{ color: '#00d4ff22' }}>◈</p>
              <p className="text-xs uppercase tracking-widest text-slate-600">No incidents recorded</p>
              <p className="mt-1 text-[10px] text-slate-700">Activate monitoring to begin detection</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
