import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const Settings = () => {
  const { contacts, addContact, removeContact, settings, saveSettings } = useAppContext();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [localSettings, setLocalSettings] = useState(settings);
  const [status, setStatus] = useState('Settings saved');

  const handleSave = async () => {
    await saveSettings(localSettings);
    setStatus('Settings saved');
  };

  const handleAdd = async () => {
    if (!name || !phone) return;
    await addContact({ name, phone });
    setName('');
    setPhone('');
  };

  return (
    <div className="pb-28 px-6 pt-8">
      <div className="mb-6 rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/90">Settings</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-100">Guardian controls</h1>
        <p className="mt-3 text-slate-400">Customize sensitivity, contacts, and alert behavior.</p>
      </div>

      <section className="space-y-6">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-100">Sensor Sensitivity</h2>
          <p className="mt-2 text-sm text-slate-400">Tune motion, sound and alert delay to reduce false alarms.</p>
          <div className="mt-6 space-y-5">
            <label className="space-y-2 text-sm text-slate-300">
              <span className="flex items-center justify-between">
                Motion sensitivity
                <span className="text-slate-400">{localSettings.motionSensitivity.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={localSettings.motionSensitivity}
                onChange={(e) => setLocalSettings({ ...localSettings, motionSensitivity: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </label>
            <label className="space-y-2 text-sm text-slate-300">
              <span className="flex items-center justify-between">
                Sound sensitivity
                <span className="text-slate-400">{localSettings.soundSensitivity.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={localSettings.soundSensitivity}
                onChange={(e) => setLocalSettings({ ...localSettings, soundSensitivity: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </label>
            <label className="space-y-2 text-sm text-slate-300">
              <span className="flex items-center justify-between">
                Alert delay (MEDIUM countdown)
                <span className="text-slate-400">{Math.round(localSettings.alertDelay / 60)} min</span>
              </span>
              <input
                type="range"
                min="60"
                max="180"
                step="30"
                value={localSettings.alertDelay}
                onChange={(e) => setLocalSettings({ ...localSettings, alertDelay: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </label>
            <label className="space-y-2 text-sm text-slate-300">
              <span className="flex items-center justify-between">
                Alert threshold
                <span className="text-slate-400">{localSettings.threshold}</span>
              </span>
              <input
                type="range"
                min="50"
                max="100"
                step="1"
                value={localSettings.threshold}
                onChange={(e) => setLocalSettings({ ...localSettings, threshold: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </label>
          </div>
          <button onClick={handleSave} className="mt-6 rounded-3xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300">
            Save preferences
          </button>
          <p className="mt-2 text-sm text-slate-400">{status}</p>
        </div>

        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Emergency contacts</h2>
              <p className="mt-2 text-sm text-slate-400">Manage your guardian list in Firestore.</p>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {contacts.length ? (
              contacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between rounded-3xl border border-slate-800 bg-slate-900 p-4">
                  <div>
                    <p className="font-semibold text-slate-100">{contact.name}</p>
                    <p className="text-sm text-slate-400">{contact.phone}</p>
                  </div>
                  <button onClick={() => removeContact(contact.id)} className="rounded-3xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-red-500/20 hover:text-red-300">
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <p className="text-slate-400">No contacts added yet.</p>
            )}
          </div>
          <div className="mt-6 space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Add a guardian phone number.</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-100 outline-none"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 123 4567"
              className="w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-100 outline-none"
            />
            <button onClick={handleAdd} className="w-full rounded-3xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400">
              Add contact
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;
