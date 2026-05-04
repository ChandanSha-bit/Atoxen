import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import AtoxenLogo from '../components/AtoxenLogo';
import useScanStore from '../store/useScanStore';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/* Password strength bar */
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
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1 h-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 rounded-full bg-surface-variant overflow-hidden">
            <div className={`h-full transition-all duration-300 ${i <= score ? colors[score] : ''}`} />
          </div>
        ))}
      </div>
      {score > 0 && (
        <p className="text-[11px] font-semibold text-on-surface-variant text-right">
          Password Strength: {labels[score]}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const { setUser } = useScanStore();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [form, setForm]       = useState({
    fullName: '', email: '', password: '', terms: false,
  });

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim())    { setError('Please enter your full name.'); return; }
    if (!form.email.trim())       { setError('Please enter your email address.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (!form.terms)              { setError('You must agree to the Terms of Service to continue.'); return; }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (res.data.success) {
        // If backend returns token immediately (no email verify), log in directly
        if (res.data.token) {
          setUser(res.data.user, res.data.token);
          navigate('/dashboard');
        } else {
          // Email verification required — show message
          setError('');
          navigate('/login?registered=1');
        }
      } else {
        setError(res.data.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      const msg = err.response?.data?.error;
      if (err.response?.status === 409) {
        setError('An account with this email already exists.');
      } else if (!err.response) {
        // Backend not running — allow demo access
        setUser(
          { id: 'demo', fullName: form.fullName, email: form.email, role: 'clinician', organization: '' },
          'demo-token'
        );
        navigate('/dashboard');
      } else {
        setError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-surface to-surface-container-low antialiased">

      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full blur-[120px]"
             style={{ background: 'rgba(202,230,255,0.30)' }} />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full blur-[100px]"
             style={{ background: 'rgba(111,251,190,0.20)' }} />
      </div>



      {/* Main */}
      <main className="flex-grow flex items-center justify-center px-4 py-10 relative z-10">
        <div className="w-full max-w-[500px]">

          {/* Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant/40
                          shadow-[0_8px_40px_-12px_rgba(0,0,0,0.10)] overflow-hidden">
            <div className="p-8 sm:p-10 flex flex-col gap-6">

              {/* Heading */}
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <AtoxenLogo size={40} />
                </div>
                <h1 className="text-[26px] font-semibold tracking-tight text-primary mb-1">
                  Create Your Clinical Account
                </h1>
                <p className="text-[13.5px] text-on-surface-variant">
                  Join Atoxen for secure clinical diagnostic analysis.
                </p>
              </div>

              {/* Google */}
              {/* Google OAuth button */}
              <button
                type="button"
                onClick={async () => {
                  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                  try {
                    const r = await fetch(`${apiUrl}/api/auth/google`, { method: 'HEAD' });
                    if (r.status === 503) {
                      alert('Google sign-in is not configured yet. Please use email/password.');
                      return;
                    }
                  } catch { /* ignore */ }
                  window.location.href = `${apiUrl}/api/auth/google`;
                }}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4
                           bg-white border border-outline-variant rounded-lg shadow-sm
                           hover:bg-surface-container-low transition-colors duration-200
                           text-[13.5px] font-medium text-on-surface"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign up with Google
              </button>

              {/* Divider */}
              <div className="flex items-center gap-4">
                <div className="flex-grow h-px bg-surface-container-high" />
                <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Or register with email
                </span>
                <div className="flex-grow h-px bg-surface-container-high" />
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 bg-error-container border border-error/20
                                rounded-lg px-4 py-3 animate-fade-in">
                  <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0">error</span>
                  <p className="text-[13px] text-on-error-container">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-name" className="text-[13px] font-medium text-on-surface">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2
                                     text-on-surface-variant text-[20px]">person</span>
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Dr. Jane Doe"
                      value={form.fullName}
                      onChange={set('fullName')}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant
                                 bg-white text-on-surface text-[14.5px] placeholder-outline
                                 focus:border-primary focus:ring-1 focus:ring-primary
                                 outline-none transition-shadow"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-email" className="text-[13px] font-medium text-on-surface">
                    Clinical / Organization Email
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2
                                     text-on-surface-variant text-[20px]">mail</span>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      placeholder="jane.doe@hospital.org"
                      value={form.email}
                      onChange={set('email')}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant
                                 bg-white text-on-surface text-[14.5px] placeholder-outline
                                 focus:border-primary focus:ring-1 focus:ring-primary
                                 outline-none transition-shadow"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-password" className="text-[13px] font-medium text-on-surface">
                    Password
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2
                                     text-on-surface-variant text-[20px]">lock</span>
                    <input
                      id="reg-password"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      value={form.password}
                      onChange={set('password')}
                      className="w-full pl-10 pr-11 py-3 rounded-lg border border-outline-variant
                                 bg-white text-on-surface text-[14.5px] placeholder-outline
                                 focus:border-primary focus:ring-1 focus:ring-primary
                                 outline-none transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant
                                 hover:text-primary transition-colors"
                      aria-label={showPwd ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPwd ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  <PasswordStrength password={form.password} />
                </div>

                {/* Terms */}
                <div className="flex items-start gap-3">
                  <input
                    id="reg-terms"
                    type="checkbox"
                    checked={form.terms}
                    onChange={set('terms')}
                    className="w-4 h-4 mt-0.5 border-outline-variant rounded accent-primary
                               cursor-pointer flex-shrink-0"
                  />
                  <label htmlFor="reg-terms"
                    className="text-[13px] text-on-surface-variant leading-relaxed cursor-pointer">
                    I agree to the{' '}
                    <Link to="/terms" className="text-primary hover:underline font-medium">Terms of Service</Link>,{' '}
                    <Link to="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>,
                    {' '}and{' '}
                    <Link to="/hipaa" className="text-primary hover:underline font-medium">HIPAA Compliance</Link>{' '}
                    agreements.
                  </label>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4
                             bg-primary text-white text-[14px] font-semibold rounded-lg
                             hover:bg-primary-container transition-colors duration-200
                             focus:outline-none focus:ring-4 focus:ring-primary/20
                             shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </>
                  )}
                </button>
              </form>

              {/* Sign in link */}
              <div className="text-center">
                <p className="text-[13px] text-on-surface-variant">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-primary hover:underline">
                    Sign In
                  </Link>
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-5 border-t border-surface-variant bg-white/60 backdrop-blur-sm
                         flex flex-col sm:flex-row justify-between items-center px-8 gap-3">
        <p className="text-[11px] text-on-surface-variant/60">
          © {new Date().getFullYear()} Atoxen Inc. · Secure Clinical Diagnostic Environment
        </p>
        <div className="flex gap-5">
          {[
            { label: 'Privacy Policy',    to: '/privacy' },
            { label: 'Terms of Service',  to: '/terms' },
            { label: 'HIPAA Compliance',  to: '/hipaa' },
            { label: 'Security',          to: '/security' },
          ].map(({ label, to }) => (
            <Link key={label} to={to}
              className="text-[11px] text-on-surface-variant hover:text-primary transition-colors">
              {label}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}
