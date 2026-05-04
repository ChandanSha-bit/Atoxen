import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import AtoxenLogo from '../components/AtoxenLogo';

function PasswordStrength({ password }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8)          score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[0-9]/.test(password))        score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', 'bg-error', 'bg-amber-500', 'bg-secondary', 'bg-secondary'];
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1 h-1">
        {[1,2,3,4].map(i => (
          <div key={i} className="flex-1 rounded-full bg-surface-variant overflow-hidden">
            <div className={`h-full transition-all duration-300 ${i <= score ? colors[score] : ''}`} />
          </div>
        ))}
      </div>
      {score > 0 && <p className="text-[11px] font-semibold text-on-surface-variant text-right">Strength: {labels[score]}</p>}
    </div>
  );
}

export default function ResetPassword() {
  const [searchParams]          = useSearchParams();
  const navigate                = useNavigate();
  const token                   = searchParams.get('token') || '';
  const [form, setForm]         = useState({ password: '', confirm: '' });
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token)                       { setError('Invalid reset link. Please request a new one.'); return; }
    if (!form.password)               { setError('Please enter a new password.'); return; }
    if (form.password.length < 8)     { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/reset-password', { token, password: form.password });
      if (res.data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setError(res.data.error || 'Reset failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired reset link. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-surface to-surface-container-low antialiased">
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full blur-[120px]"
             style={{ background: 'rgba(202,230,255,0.30)' }} />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full blur-[100px]"
             style={{ background: 'rgba(111,251,190,0.20)' }} />
      </div>

      <main className="flex-grow flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-[440px]">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant/40
                          shadow-[0_8px_40px_-12px_rgba(0,0,0,0.10)] p-8 sm:p-10">

            <div className="text-center mb-8">
              <div className="flex justify-center mb-5"><AtoxenLogo size={42} /></div>
              <h1 className="text-[24px] font-semibold tracking-tight text-primary mb-1">
                {success ? 'Password Reset!' : 'Set New Password'}
              </h1>
              <p className="text-[13.5px] text-on-surface-variant">
                {success ? 'Redirecting to sign in...' : 'Choose a strong password for your account'}
              </p>
            </div>

            {success ? (
              <div className="text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-secondary text-[32px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                </div>
                <p className="text-[13px] text-on-surface-variant">
                  Your password has been reset. You'll be redirected to sign in shortly.
                </p>
                <Link to="/login"
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-primary hover:underline">
                  Sign In Now
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            ) : !token ? (
              <div className="text-center space-y-4">
                <span className="material-symbols-outlined text-5xl text-error block">link_off</span>
                <p className="text-[14px] text-on-surface-variant">Invalid reset link.</p>
                <Link to="/forgot-password"
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-primary hover:underline">
                  Request a new link
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="flex items-center gap-2 bg-error-container border border-error/20 rounded-lg px-4 py-3">
                    <span className="material-symbols-outlined text-error text-[18px]">error</span>
                    <p className="text-[13px] text-on-error-container">{error}</p>
                  </div>
                )}

                {/* New password */}
                <div>
                  <label htmlFor="rp-pwd"
                    className="block text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input id="rp-pwd"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      className="w-full px-4 py-3 pr-11 border border-outline-variant/60 rounded-lg
                                 bg-white/60 text-on-surface text-[14.5px] placeholder-outline
                                 focus:ring-2 focus:ring-primary/20 focus:border-primary
                                 outline-none transition-all shadow-sm" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors">
                      <span className="material-symbols-outlined text-[20px]">
                        {showPwd ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  <PasswordStrength password={form.password} />
                </div>

                {/* Confirm */}
                <div>
                  <label htmlFor="rp-confirm"
                    className="block text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <input id="rp-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={form.confirm}
                    onChange={e => setForm({ ...form, confirm: e.target.value })}
                    className="w-full px-4 py-3 border border-outline-variant/60 rounded-lg
                               bg-white/60 text-on-surface text-[14.5px] placeholder-outline
                               focus:ring-2 focus:ring-primary/20 focus:border-primary
                               outline-none transition-all shadow-sm" />
                  {form.confirm && form.password !== form.confirm && (
                    <p className="text-[12px] text-error mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">error</span>
                      Passwords do not match
                    </p>
                  )}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white
                             text-[14px] font-semibold rounded-lg hover:bg-primary-container
                             focus:outline-none focus:ring-4 focus:ring-primary/20
                             transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
                  {loading ? (
                    <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>Resetting...</>
                  ) : (
                    <><span className="material-symbols-outlined text-[18px]">lock_reset</span>Reset Password</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-5 px-4 text-center">
        <p className="text-[11px] tracking-wide text-on-surface-variant/60">
          © {new Date().getFullYear()} Atoxen Inc. · Secure Clinical Diagnostic Environment
        </p>
      </footer>
    </div>
  );
}
