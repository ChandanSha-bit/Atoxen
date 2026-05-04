import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import useScanStore from '../../store/useScanStore';

export default function DashboardHeader({ title, subtitle, onTabChange }) {
  const { user, setUser, token, clearAuth } = useScanStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // ── Fetch fresh user data on mount ──
  useEffect(() => {
    if (!token || token === 'demo-token') return;
    api.get('/api/auth/me')
      .then(res => { if (res.data.success) setUser(res.data.user, token); })
      .catch(() => {});
  }, [token, setUser]);

  // ── Close dropdown on outside click ──
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const go = (tab) => {
    setDropdownOpen(false);
    if (onTabChange) onTabChange(tab);
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    clearAuth();
    navigate('/login');
  };

  const displayName  = user?.fullName || 'Guest User';
  const displayRole  = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : user?.organization || 'Clinical User';
  const displayEmail = user?.email || '';
  const isDemoMode   = token === 'demo-token';

  const initials = displayName
    .split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  const MENU_ITEMS = [
    { icon: 'person',   label: 'Profile',  tab: 'settings' },
    { icon: 'settings', label: 'Settings', tab: 'settings' },
    { icon: 'help',     label: 'Support',  tab: null, href: 'mailto:support@atoxen.ai' },
  ];

  return (
    <header className="flex justify-between items-center gap-4">

      {/* ── Left: page title ── */}
      <div className="min-w-0">
        <div className="flex items-center gap-2 sm:gap-3 mb-1 flex-wrap">
          <h1 className="text-[24px] sm:text-[32px] lg:text-[36px] font-semibold leading-tight tracking-[-0.02em] text-on-surface">
            {title}
          </h1>
          <div className="bg-secondary/10 text-secondary px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center gap-1.5 border border-secondary/20 flex-shrink-0">
            <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-pulse" />
            <span className="hidden sm:inline">{isDemoMode ? 'DEMO MODE' : 'SYSTEM LIVE'}</span>
            <span className="sm:hidden">LIVE</span>
          </div>
        </div>
        <p className="hidden sm:block text-[15px] lg:text-[18px] text-on-surface-variant leading-[28px] truncate">
          {subtitle}
        </p>
      </div>

      {/* ── Right: actions + user ── */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">

        {/* Notification bell */}
        <button
          className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center
                     text-on-surface-variant hover:bg-surface-container-high transition-colors relative"
          aria-label="Notifications"
        >
          <span className="material-symbols-outlined text-[22px]">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-white" />
        </button>

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 sm:gap-3 pl-3 sm:pl-4 border-l border-slate-200 hover:opacity-80 transition-opacity"
            aria-label="User menu"
            aria-expanded={dropdownOpen}
          >
            <div className="text-right hidden sm:block">
              <p className="text-[13px] font-bold text-on-surface leading-tight">{displayName}</p>
              <p className="text-[11px] text-on-surface-variant font-medium">{displayRole}</p>
            </div>

            {/* Avatar */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary-container border border-outline-variant
                            shadow-sm flex items-center justify-center flex-shrink-0">
              <span className="text-[12px] sm:text-[13px] font-bold text-white">{initials}</span>
            </div>

            <span className={`material-symbols-outlined text-slate-400 text-[18px] transition-transform duration-200 hidden sm:block
              ${dropdownOpen ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 top-14 w-64 bg-white border border-outline-variant rounded-xl
                            shadow-[0_8px_32px_rgba(0,22,36,0.14)] z-50 overflow-hidden animate-fade-in">

              {/* User info */}
              <div className="px-4 py-4 border-b border-slate-100 bg-surface-bright">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                    <span className="text-[13px] font-bold text-white">{initials}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-primary truncate">{displayName}</p>
                    <p className="text-[11.5px] text-on-surface-variant truncate">{displayEmail}</p>
                  </div>
                </div>
                {isDemoMode && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    <span className="material-symbols-outlined text-[14px]">info</span>
                    Demo mode — data not saved to DB
                  </div>
                )}
              </div>

              {/* Nav items */}
              <div className="py-1.5">
                {MENU_ITEMS.map(({ icon, label, tab, href }) => (
                  <button
                    key={label}
                    onClick={() => {
                      if (href) { window.location.href = href; setDropdownOpen(false); }
                      else go(tab);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[13.5px] text-on-surface-variant
                               hover:bg-surface-bright hover:text-primary transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-[18px]">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>

              {/* Sign out */}
              <div className="border-t border-slate-100 py-1.5">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[13.5px] text-error
                             hover:bg-error-container transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
