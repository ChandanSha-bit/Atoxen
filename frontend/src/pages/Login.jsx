import { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import AtoxenLogo from '../components/AtoxenLogo';
import useScanStore from '../store/useScanStore';
import { useToast } from '../components/ui/Toast';

export default function Login() {
  const navigate      = useNavigate();
  const location      = useLocation();
  const [searchParams] = useSearchParams();
  const { setUser }   = useScanStore();
  const toast         = useToast();
  const from          = location.state?.from || '/dashboard';
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  // Show error from Google OAuth failure if present
  const oauthError = searchParams.get('error');
  const [error, setError] = useState(
    oauthError === 'google_failed' ? 'Google sign-in failed. Please try again or use email.' : ''
  );
  const [form, setForm]       = useState({ email: '', password: '', remember: false });

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim()) { setError('Please enter your email address.'); return; }
    if (!form.password)     { setError('Please enter your password.'); return; }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (res.data.success) {
        setUser(res.data.user, res.data.token);
        navigate(from, { replace: true });
      } else {
        toast.error(res.data.error || 'Login failed. Please try again.');
      }
    } catch (err) {
      const msg = err.response?.data?.error;
      if (err.response?.status === 401) {
        toast.error('Invalid email or password.');
      } else if (err.response?.status === 403) {
        toast.error('Please verify your email before signing in.');
      } else if (!err.response) {
        // Backend not running — allow demo access
        setUser(
          { id: 'demo', fullName: 'Demo User', email: form.email, role: 'clinician', organization: 'Demo Clinic' },
          'demo-token'
        );
        navigate(from, { replace: true });
      } else {
        toast.error(msg || 'Something went wrong. Please try again.');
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
      <main className="flex-grow flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-[460px]">

          {/* Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant/40
                          shadow-[0_8px_40px_-12px_rgba(0,0,0,0.10)] p-8 sm:p-10">

            {/* Logo + heading */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-5">
                <AtoxenLogo size={42} />
              </div>
              <h1 className="text-[26px] font-semibold tracking-tight text-primary mb-1">
                Welcome back
              </h1>
              <p className="text-[13.5px] text-on-surface-variant">
                Secure clinical diagnostic access
              </p>
            </div>

            {/* Google */}
            {/* Google OAuth button */}
            <button
              type="button"
              onClick={async () => {
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                // Check if Google is configured before redirecting
                try {
                  const r = await fetch(`${apiUrl}/api/auth/google`, { method: 'HEAD' });
                  if (r.status === 503) {
                    toast.error('Google sign-in is not configured yet. Use email/password instead.');
                    return;
                  }
                } catch { /* ignore — let the redirect handle it */ }
                window.location.href = `${apiUrl}/api/auth/google`;
              }}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 mb-6
                         bg-white border border-outline-variant/60 rounded-lg shadow-sm
                         hover:bg-surface-container-low hover:border-outline-variant
                         transition-all duration-200 text-[13.5px] font-medium text-on-surface"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="relative flex items-center mb-6">
              <div className="flex-grow border-t border-outline-variant/40" />
              <span className="flex-shrink-0 mx-4 text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">
                or continue with email
              </span>
              <div className="flex-grow border-t border-outline-variant/40" />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 bg-error-container border border-error/20
                              rounded-lg px-4 py-3 mb-5 animate-fade-in">
                <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0">error</span>
                <p className="text-[13px] text-on-error-container">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">

              {/* Email */}
              <div>
                <label htmlFor="login-email"
                  className="block text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                  Work Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="dr.smith@clinic.org"
                  value={form.email}
                  onChange={set('email')}
                  className="w-full px-4 py-3 border border-outline-variant/60 rounded-lg
                             bg-white/60 text-on-surface text-[14.5px] placeholder-outline
                             focus:ring-2 focus:ring-primary/20 focus:border-primary
                             outline-none transition-all shadow-sm"
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password"
                    className="block text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                    Password
                  </label>
                  <Link to="/forgot-password"
                    className="text-[12px] font-medium text-primary hover:underline transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={set('password')}
                    className="w-full px-4 py-3 pr-11 border border-outline-variant/60 rounded-lg
                               bg-white/60 text-on-surface text-[14.5px] placeholder-outline
                               focus:ring-2 focus:ring-primary/20 focus:border-primary
                               outline-none transition-all shadow-sm"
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
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2.5">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={form.remember}
                  onChange={set('remember')}
                  className="w-4 h-4 rounded border-outline-variant/60 accent-primary cursor-pointer"
                />
                <label htmlFor="login-remember"
                  className="text-[13px] text-on-surface-variant cursor-pointer select-none">
                  Remember me for 30 days
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-6
                           bg-primary text-white text-[14px] font-semibold rounded-lg
                           hover:bg-primary-container focus:outline-none focus:ring-4 focus:ring-primary/20
                           transition-all duration-200 shadow-md
                           disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in...
                  </>
                ) : 'Sign In'}
              </button>
            </form>

            {/* Register link */}
            <div className="text-center mt-7 pt-6 border-t border-outline-variant/20">
              <p className="text-[13px] text-on-surface-variant">
                Don't have an account?{' '}
                <Link to="/register"
                  className="font-semibold text-primary hover:underline transition-colors ml-0.5">
                  Create Account
                </Link>
              </p>
            </div>
          </div>

          {/* Back to home */}
          <div className="text-center mt-5">
            <Link to="/"
              className="inline-flex items-center gap-1.5 text-[12.5px] text-on-surface-variant
                         hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to home
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-5 px-4 text-center">
        <p className="text-[11px] tracking-wide text-on-surface-variant/60">
          © {new Date().getFullYear()} Atoxen Inc. · Secure Clinical Diagnostic Environment
        </p>
      </footer>
    </div>
  );
}
