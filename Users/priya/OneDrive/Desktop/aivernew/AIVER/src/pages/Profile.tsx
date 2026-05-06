import { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';

const Profile = () => {
  const { profile, saveProfile, signOutUser } = useAppContext();
  const [form, setForm] = useState(profile);
  const [status, setStatus] = useState('');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const update = async () => {
    await saveProfile(form);
    setStatus('Profile saved');
    window.setTimeout(() => setStatus(''), 3000);
  };

  return (
    <div className="pb-28 px-6 pt-8">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/90">My profile</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-100">Personal details</h1>
        <p className="mt-2 text-slate-400">Keep your medical and emergency information current.</p>
      </div>
      <div className="mt-6 space-y-5 rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
        <label className="block text-sm text-slate-300">Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-4 text-slate-100 outline-none"
        />
        <label className="block text-sm text-slate-300">Age</label>
        <input
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-4 text-slate-100 outline-none"
        />
        <label className="block text-sm text-slate-300">Medical notes</label>
        <textarea
          value={form.medicalNotes}
          onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
          rows={5}
          className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-4 text-slate-100 outline-none"
        />
        <button onClick={update} className="w-full rounded-3xl bg-cyan-400 px-5 py-4 font-semibold text-slate-950 transition hover:bg-cyan-300">
          Save profile
        </button>
        {status && <p className="text-sm text-emerald-300">{status}</p>}
      </div>
      <div className="mt-6 rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
        <p className="text-sm text-slate-400">Sign out to switch accounts</p>
        <button onClick={signOutUser} className="mt-4 w-full rounded-3xl bg-red-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-red-400">
          Sign out
        </button>
      </div>
    </div>
  );
};

export default Profile;
