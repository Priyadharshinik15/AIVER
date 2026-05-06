import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRecaptchaVerifier, signInWithPhone } from '../firebase/firebase';
import { useAppContext } from '../context/AppContext';
import { RecaptchaVerifier } from 'firebase/auth';

const Auth = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAppContext();
  const recaptchaRef = useRef<any>(null);

  useEffect(() => {
    if (user) {
      navigate('/onboarding');
    }
  }, [user, navigate]);

  const getOrCreateVerifier = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = createRecaptchaVerifier('recaptcha-container');
    }
    return recaptchaRef.current;
  };

  const handlePhoneSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const verifier = getOrCreateVerifier() as RecaptchaVerifier;
      if (!verifier) throw new Error('reCAPTCHA not initialized');
      const confirmation = await signInWithPhone(phone, verifier);
      (window as any).confirmationResult = confirmation;
      setStep('otp');
    } catch (err: any) {
      console.error('Phone sign-in error:', err);
      recaptchaRef.current = null;
      if (err?.code === 'auth/operation-not-allowed') {
        setError('Phone sign-in is not enabled. Please contact support.');
      } else if (err?.code === 'auth/invalid-phone-number') {
        setError('Invalid phone number. Use international format e.g. +91 98765 43210');
      } else if (err?.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later.');
      } else {
        setError(err?.message || 'Unable to send OTP. Check your number or reload.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const confirmation = (window as any).confirmationResult;
      if (!confirmation) throw new Error('No OTP session');
      await confirmation.confirm(otp);
      navigate('/onboarding');
    } catch (err) {
      setError('Invalid OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-slate-950/95 p-6 shadow-soft">
        <div className="mb-6 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/90">Secure access</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-100">Sign in with phone</h1>
          <p className="mt-2 text-slate-400">OTP authentication keeps your emergency data linked to your number.</p>
        </div>
        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-5">
            <label className="block text-sm font-medium text-slate-200">
              Phone number
              <span className="ml-2 text-xs font-normal text-slate-500">include country code, e.g. +91</span>
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-4 text-base text-slate-100 outline-none transition focus:border-cyan-400"
              placeholder="+91 98765 43210"
              inputMode="tel"
              required
            />
            <div id="recaptcha-container" />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-cyan-400 px-5 py-4 text-lg font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-5">
            <label className="block text-sm font-medium text-slate-200">Enter OTP</label>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-4 text-base text-slate-100 outline-none transition focus:border-cyan-400"
              placeholder="123456"
              inputMode="numeric"
              required
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-cyan-400 px-5 py-4 text-lg font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;
