import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const navItems = [
  { label: 'Home', path: '/home' },
  { label: 'Alerts', path: '/alerts' },
  { label: 'Settings', path: '/settings' },
  { label: 'Profile', path: '/profile' }
];

const BottomNav = () => {
  const location = useLocation();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-950/95 border-t border-slate-800 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl justify-between px-6 py-3">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className="flex-1 px-1">
              <motion.div
                layout
                className={`group flex h-12 flex-col items-center justify-center rounded-3xl px-3 transition ${
                  active ? 'bg-slate-800 text-cyan-300 shadow-soft' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span className="text-sm font-semibold">{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
