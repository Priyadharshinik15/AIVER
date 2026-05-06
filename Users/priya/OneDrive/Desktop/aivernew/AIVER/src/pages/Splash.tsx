import { motion } from 'framer-motion';

const Splash = () => {
  return (
    <div className="grid min-h-screen place-items-center px-6 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md rounded-3xl border border-slate-800 bg-slate-950/90 p-10 text-center shadow-soft"
      >
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-cyan-500/10 text-4xl text-cyan-300 shadow-xl">
          ⚡
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-100">SafeSense</h1>
        <p className="mt-4 text-slate-400">Every second matters — AI-powered monitoring for camera-free emergencies.</p>
        <div className="mt-8 space-y-3 text-left text-sm text-slate-400">
          <p>• Real-time sensor simulation</p>
          <p>• Risk scoring with alert workflow</p>
          <p>• OTP phone login and emergency history</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Splash;
