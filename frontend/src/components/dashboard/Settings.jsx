import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import useScanStore from '../../store/useScanStore';
import { useToast } from '../ui/Toast';

/* ── Reusable field ── */
function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      {hint && <p className="text-[12px] text-slate-400 mb-2">{hint}</p>}
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────
   Tab 1: Profile
───────────────────────────────────────── */
function ProfileTab({ onToast }) {
  const { user, setUser, token } = useScanStore();
  const [form, setForm]   = useState({ fullName: user?.fullName || '', organization: user?.organization || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.fullName.trim()) { onToast('Full name is required.', 'error'); return; }
    setSaving(true);
    try {
      const res = await api.put('/api/user/profile', form);
      if (res.data.success) {
        setUser(res.data.user, token);
        onToast('Profile updated successfully.');
      } else {
        onToast(res.data.error || 'Update failed.', 'error');
      }
    } catch (err) {
      onToast(err.response?.data?.error || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Avatar */}
      <div className="flex items-center gap-5 pb-6 border-b border-slate-100">
        <div className="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
          <span className="text-[22px] font-bold text-white">
            {(user?.fullName || 'U').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-[15px] font-semibold text-primary">{user?.fullName || 'User'}</p>
          <p className="text-[13px] text-on-surface-variant">{user?.email || ''}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-[11px] bg-secondary/10 text-secondary border border-secondary/20 px-2.5 py-0.5 rounded-full font-semibold capitalize">
              {user?.role || 'user'}
            </span>
            {user?.isVerified && (
              <span className="text-[11px] bg-surface-container text-on-surface-variant px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Verified
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Form fields */}
      <Field label="Full Name">
        <input
          type="text"
          value={form.fullName}
          onChange={e => setForm({ ...form, fullName: e.target.value })}
          placeholder="Dr. Jane Doe"
          className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-[14px] text-on-surface
                     placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-container/20
                     focus:border-primary-container/40 bg-white transition-all"
        />
      </Field>

      <Field label="Email Address" hint="Contact support to change your email address.">
        <input
          type="email"
          value={user?.email || ''}
          disabled
          className="w-full border border-slate-100 rounded-lg px-4 py-2.5 text-[14px] text-slate-400
                     bg-slate-50 cursor-not-allowed"
        />
      </Field>

      <Field label="Organization / Clinic">
        <input
          type="text"
          value={form.organization}
          onChange={e => setForm({ ...form, organization: e.target.value })}
          placeholder="e.g. City Hospital, Derma Clinic"
          className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-[14px] text-on-surface
                     placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-container/20
                     focus:border-primary-container/40 bg-white transition-all"
        />
      </Field>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-primary-container text-white text-[14px] font-bold py-3 rounded-lg
                   hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed
                   flex items-center justify-center gap-2"
      >
        {saving ? (
          <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>Saving...</>
        ) : (
          <><span className="material-symbols-outlined text-[18px]">save</span>Save Profile</>
        )}
      </button>
    </div>
  );
}



/* ─────────────────────────────────────────
   Tab 3: Preferences
───────────────────────────────────────── */
function PreferencesTab({ onToast }) {
  const [prefs, setPrefs]   = useState({ openaiKey: '', language: 'English', aiExplanations: true });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);

  // Load current settings
  useEffect(() => {
    api.get('/api/user/settings')
      .then(res => {
        if (res.data.success) {
          setPrefs(p => ({ ...p, ...res.data.settings }));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/api/user/settings', prefs);
      if (res.data.success) {
        onToast('Preferences saved.');
      } else {
        onToast(res.data.error || 'Failed to save.', 'error');
      }
    } catch (err) {
      onToast(err.response?.data?.error || 'Failed to save preferences.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* OpenAI Key */}
      <Field label="OpenAI API Key"
        hint="Used to generate AI explanations for ingredients. Leave blank to use built-in fallback.">
        <div className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={prefs.openaiKey}
            onChange={e => setPrefs({ ...prefs, openaiKey: e.target.value })}
            placeholder="sk-..."
            className="w-full border border-slate-200 rounded-lg px-4 py-2.5 pr-11 text-[14px] text-on-surface
                       placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-container/20
                       focus:border-primary-container/40 bg-white transition-all font-mono"
          />
          <button type="button" onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors">
            <span className="material-symbols-outlined text-[20px]">
              {showKey ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        </div>
        {prefs.openaiKey && (
          <p className="text-[11.5px] text-secondary flex items-center gap-1 mt-1.5">
            <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            API key configured
          </p>
        )}
      </Field>

      {/* Language */}
      <Field label="Default Language">
        <select
          value={prefs.language}
          onChange={e => setPrefs({ ...prefs, language: e.target.value })}
          className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-[14px] text-on-surface
                     bg-white focus:outline-none focus:ring-2 focus:ring-primary-container/20
                     focus:border-primary-container/40 transition-all"
        >
          {['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi', 'Gujarati'].map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </Field>

      {/* AI Explanations toggle */}
      <div className="flex items-center justify-between py-4 border-t border-b border-slate-100">
        <div>
          <p className="text-[14px] font-medium text-on-surface">AI Explanations</p>
          <p className="text-[12px] text-slate-400 mt-0.5">
            Generate ingredient explanations using OpenAI
          </p>
        </div>
        <button
          onClick={() => setPrefs(p => ({ ...p, aiExplanations: !p.aiExplanations }))}
          className={`w-12 h-6 rounded-full relative transition-colors duration-200
            ${prefs.aiExplanations ? 'bg-secondary' : 'bg-slate-200'}`}
          role="switch"
          aria-checked={prefs.aiExplanations}
        >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200
            ${prefs.aiExplanations ? 'right-1' : 'left-1'}`} />
        </button>
      </div>

      <button onClick={handleSave} disabled={saving}
        className="w-full bg-primary-container text-white text-[14px] font-bold py-3 rounded-lg
                   hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed
                   flex items-center justify-center gap-2">
        {saving ? (
          <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>Saving...</>
        ) : (
          <><span className="material-symbols-outlined text-[18px]">save</span>Save Preferences</>
        )}
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main Settings component
───────────────────────────────────────── */
const TABS = [
  { id: 'profile',     label: 'Profile',     icon: 'person'   },
  { id: 'preferences', label: 'Preferences', icon: 'tune'     },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const toast                     = useToast();
  const { clearAuth }             = useScanStore();
  const navigate                  = useNavigate();

  const showToast = (message, type = 'success') => {
    if (type === 'success') toast.success(message);
    else toast.error(message);
  };

  return (
    <>
      <div className="max-w-2xl space-y-6">
        {/* Page header */}
        <div>
          <h2 className="text-[28px] font-semibold text-on-surface tracking-[-0.01em]">Settings</h2>
          <p className="text-[14px] text-on-surface-variant mt-0.5">Manage your account and preferences</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-xl border border-outline-variant shadow-[0px_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-slate-100">
            {TABS.map(({ id, label, icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[13.5px] font-semibold
                            border-b-2 transition-all duration-150
                            ${activeTab === id
                              ? 'border-primary-container text-primary-container bg-surface-bright'
                              : 'border-transparent text-slate-400 hover:text-on-surface hover:bg-slate-50'
                            }`}>
                <span className="material-symbols-outlined text-[18px]">{icon}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-8">
            {activeTab === 'profile'     && <ProfileTab     onToast={showToast} />}
            {activeTab === 'preferences' && <PreferencesTab onToast={showToast} />}
          </div>
        </div>

        {/* Danger zone */}
        <div className="bg-white rounded-xl border border-error/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-error/10 bg-error-container/30">
            <h3 className="text-[14px] font-semibold text-error flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">warning</span>
              Danger Zone
            </h3>
          </div>
          <div className="p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-medium text-on-surface">Sign Out</p>
              <p className="text-[12px] text-slate-400 mt-0.5">Sign out of your account on this device</p>
            </div>
            <button
              onClick={() => { clearAuth(); navigate('/login'); }}
              className="flex items-center gap-2 border border-error/30 text-error text-[13.5px] font-semibold
                         px-5 py-2.5 rounded-lg hover:bg-error-container transition-colors flex-shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
