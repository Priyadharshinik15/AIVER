import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const slides = [
  {
    title: 'Smart Safety Monitoring',
    description: 'A camera-free AI experience that monitors motion, sound, and location in real time.'
  },
  {
    title: 'Emergency Risk Scoring',
    description: 'Get live alerts with confidence scoring and auto-triggered help when danger rises.'
  },
  {
    title: 'Guardian Network',
    description: 'Store emergency contacts, update your profile, and review alert history instantly.'
  }
];

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { setOnboardingComplete } = useAppContext();

  const next = () => {
    if (step >= slides.length - 1) {
      setOnboardingComplete();
      navigate('/home');
    } else {
      setStep((current) => current + 1);
    }
  };

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-slate-950/95 p-6 shadow-soft">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/90">Welcome</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-100">Onboarding</h2>
          </div>
          <button className="rounded-2xl border border-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-cyan-200" onClick={() => navigate('/home')}>
            Skip
          </button>
        </div>
        <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
          <div className="rounded-3xl bg-slate-950 p-6 text-center shadow-xl">
            <p className="text-lg font-semibold text-slate-100">{slides[step].title}</p>
            <p className="mt-3 text-slate-400">{slides[step].description}</p>
          </div>
          <div className="flex items-center justify-between text-sm text-slate-400">
            <p>{step + 1}/{slides.length}</p>
            <div className="flex gap-2">
              {slides.map((_, index) => (
                <span key={index} className={`h-2 w-8 rounded-full ${index === step ? 'bg-cyan-300' : 'bg-slate-700'}`} />
              ))}
            </div>
          </div>
          <button onClick={next} className="w-full rounded-3xl bg-cyan-400 px-5 py-4 text-lg font-semibold text-slate-950 transition hover:bg-cyan-300">
            {step === slides.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
