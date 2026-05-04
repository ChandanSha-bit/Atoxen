import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useScanStore from '../store/useScanStore';
import AtoxenLogo from '../components/AtoxenLogo';

/**
 * Handles the redirect from Google OAuth.
 * URL: /auth/callback?token=...&user=...
 * Reads token + user from query params, stores in Zustand, redirects to dashboard.
 */
export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();
  const { setUser }    = useScanStore();
  const [status, setStatus] = useState('Processing...');

  useEffect(() => {
    const token    = searchParams.get('token');
    const userStr  = searchParams.get('user');
    const error    = searchParams.get('error');

    if (error) {
      setStatus('Google sign-in failed. Redirecting...');
      setTimeout(() => navigate('/login?error=google_failed'), 2000);
      return;
    }

    if (!token || !userStr) {
      setStatus('Invalid callback. Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userStr));
      setUser(user, token);
      setStatus('Signed in! Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard', { replace: true }), 500);
    } catch {
      setStatus('Something went wrong. Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    }
  }, [searchParams, navigate, setUser]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-surface to-surface-container-low">
      <div className="text-center space-y-6">
        <AtoxenLogo size={48} />
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-secondary" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p className="text-[14px] text-on-surface-variant">{status}</p>
        </div>
      </div>
    </div>
  );
}
