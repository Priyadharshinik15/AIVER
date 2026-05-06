import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiskStatus } from '../types';

interface FeedItem {
  id: number;
  msg: string;
  level: 'info' | 'warn' | 'crit';
  ts: string;
}

const NORMAL_MSGS = [
  'Sensor fusion nominal',
  'GPS signal locked',
  'Motion baseline stable',
  'AI engine active — monitoring',
  'No anomalies detected',
];
const MEDIUM_MSGS = [
  'Sudden deceleration detected',
  'Gyroscope drift anomaly',
  'Sound spike — possible impact',
  'Crash probability rising',
  'Anomaly pattern flagged',
];
const HIGH_MSGS = [
  '⚡ CRITICAL — Accident confirmed',
  'Emergency escalation triggered',
  'Dispatching nearest hospital',
  'Police notification sent',
  'GPS location broadcast',
];

let _id = 0;
const ts = () => new Date().toLocaleTimeString('en-US', { hour12: false });

const IncidentFeed = ({ status, isMonitoring }: { status: RiskStatus; isMonitoring: boolean }) => {
  const [feed, setFeed] = useState<FeedItem[]>([
    { id: _id++, msg: 'System initialized', level: 'info', ts: ts() }
  ]);
  const timerRef = useRef<number>();

  useEffect(() => {
    if (!isMonitoring) return;
    const pool =
      status === 'HIGH'   ? HIGH_MSGS :
      status === 'MEDIUM' ? MEDIUM_MSGS :
                            NORMAL_MSGS;
    const level =
      status === 'HIGH'   ? 'crit' :
      status === 'MEDIUM' ? 'warn' : 'info';

    timerRef.current = window.setInterval(() => {
      const msg = pool[Math.floor(Math.random() * pool.length)];
      setFeed((prev) => [
        { id: _id++, msg, level, ts: ts() },
        ...prev.slice(0, 7)
      ]);
    }, status === 'HIGH' ? 1200 : status === 'MEDIUM' ? 2500 : 4000);

    return () => clearInterval(timerRef.current);
  }, [status, isMonitoring]);

  const colors = { info: '#00d4ff', warn: '#ffb800', crit: '#ff2d55' };

  return (
    <div className="space-y-1 overflow-hidden" style={{ maxHeight: 180 }}>
      <AnimatePresence initial={false}>
        {feed.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-start gap-2 rounded px-2 py-1"
            style={{ background: `${colors[item.level]}08` }}
          >
            <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: colors[item.level], boxShadow: `0 0 6px ${colors[item.level]}` }} />
            <span className="flex-1 text-[10px] leading-tight" style={{ color: colors[item.level] + 'cc' }}>{item.msg}</span>
            <span className="shrink-0 text-[9px] text-slate-600">{item.ts}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default IncidentFeed;
