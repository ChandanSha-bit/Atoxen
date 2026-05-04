import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import AtoxenLogo from '../components/AtoxenLogo';

export default function ForgotPassword() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Please enter your email address.'); return; }

    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email: email.trim().toLowerCase() });
      setSent(true);
    } catch {
      // Always show success to prevent email enumeration
      setSent(true);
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

      <main className="flex-grow flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-[440px]">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant/40
                          shadow-[0_8px_40px_-12px_rgba(0,0,0,0.10)] p-8 sm:p-10">

            <div className="text-center mb-8">
              <div className="flex justify-center mb-5">
                <AtoxenLogo size={42} />
              </div>
              <h1 className="text-[24px] font-semibold tracking-tight text-primary mb-1">
                Forgot Password
              </h1>
              <p className="text-[13.5px] text-on-surface-variant">
                Enter your email and we'll send a reset link
              </p>
            </div>

            {sent ? (
              /* Success state */
              <div className="text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-secondary text-[32px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}>mark_email_read</span>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-primary mb-2">Check your inbox</p>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">
                    If <strong>{email}</strong> is registered, you'll receive a password reset link shortly.
                    Check your spam folder if you don't see it.
                  </p>
                </div>
                <Link to="/login"
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-primary hover:underline">
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  Back to Sign In
                </Link>
              </div>
            ) : (
              /* Form */
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="flex items-center gap-2 bg-error-container border border-error/20 rounded-lg px-4 py-3">
                    <span className="material-symbols-outlined text-error text-[18px]">error</span>
                    <p className="text-[13px] text-on-error-container">{error}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="fp-email"
                    className="block text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="fp-email"
                    type="email"
                    autoComplete="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-outline-variant/60 rounded-lg
                               bg-white/60 text-on-surface text-[14.5px] placeholder-outline
                               focus:ring-2 focus:ring-primary/20 focus:border-primary
                               outline-none transition-all shadow-sm"
                  />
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
                    </svg>Sending...</>
                  ) : (
                    <><span className="material-symbols-outlined text-[18px]">send</span>Send Reset Link</>
                  )}
                </button>

                <div className="text-center">
                  <Link to="/login"
                    className="inline-flex items-center gap-1.5 text-[13px] text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    Back to Sign In
                  </Link>
                </div>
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
