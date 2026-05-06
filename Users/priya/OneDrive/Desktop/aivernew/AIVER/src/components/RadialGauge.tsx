import { motion } from 'framer-motion';

interface Props { value: number; }

const RadialGauge = ({ value }: Props) => {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, value));
  const offset = circ - (pct / 100) * circ;

  const color =
    pct >= 70 ? '#ff2d55' :
    pct >= 40 ? '#ffb800' :
                '#00ff88';

  const glow =
    pct >= 70 ? 'drop-shadow(0 0 8px #ff2d55)' :
    pct >= 40 ? 'drop-shadow(0 0 8px #ffb800)' :
                'drop-shadow(0 0 8px #00ff88)';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: 130, height: 130 }}>
        <svg width="130" height="130" className="rotate-[-90deg]">
          {/* track */}
          <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          {/* value arc */}
          <motion.circle
            cx="65" cy="65" r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{ filter: glow }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            animate={{ color }}
            transition={{ duration: 0.4 }}
            className="text-2xl font-bold leading-none"
            style={{ fontFamily: 'JetBrains Mono, monospace', textShadow: `0 0 12px ${color}` }}
          >
            {pct}%
          </motion.span>
          <span className="mt-1 text-[9px] uppercase tracking-widest text-slate-500">risk</span>
        </div>
      </div>
      <div className="flex gap-3 text-[9px] uppercase tracking-widest">
        <span className="text-[#00ff88]">0 SAFE</span>
        <span className="text-[#ffb800]">40 MED</span>
        <span className="text-[#ff2d55]">70 HIGH</span>
      </div>
    </div>
  );
};

export default RadialGauge;
