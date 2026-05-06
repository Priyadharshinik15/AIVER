import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const navItems = [
  { label: 'Control', path: '/home',     icon: '◈' },
  { label: 'Alerts',  path: '/alerts',   icon: '⚡' },
  { label: 'Config',  path: '/settings', icon: '⚙' },
  { label: 'Profile', path: '/profile',  icon: '◉' },
];

const BottomNav = () => {
  const location = useLocation();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t"
      style={{
        background: 'rgba(2,8,23,0.92)',
        backdropFilter: 'blur(20px)',
        borderColor: 'rgba(0,212,255,0.1)',
      }}
    >
      <div className="mx-auto flex max-w-3xl justify-between px-4 py-2">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className="flex-1 px-1">
              <motion.div
                layout
                className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl transition"
                style={{
                  background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
                  border: active ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
                }}
              >
                <span
                  className="text-base leading-none"
                  style={{
                    color: active ? '#00d4ff' : '#334155',
                    textShadow: active ? '0 0 8px #00d4ff' : 'none',
                  }}
                >
                  {item.icon}
                </span>
                <span
                  className="text-[9px] uppercase tracking-widest"
                  style={{ color: active ? '#00d4ff' : '#334155' }}
                >
                  {item.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
