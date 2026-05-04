import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AtoxenLogo from './AtoxenLogo';
import useScanStore from '../store/useScanStore';

const NAV_LINKS = [
  { label: 'Platform',      href: '/#workflow' },
  { label: 'Solutions',     href: '/#methodology' },
  { label: 'Clinical Data', href: '/#methodology' },
];

export default function Header({ onStartScan }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const { clearCurrentScan }        = useScanStore();
  const navigate                    = useNavigate();
  const location                    = useLocation();

  // Only show nav links on the landing page
  const isHome = location.pathname === '/';

  // Shadow on scroll
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleLogoClick = () => {
    clearCurrentScan();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300
        ${scrolled
          ? 'bg-white/98 backdrop-blur-xl shadow-[0_1px_24px_rgba(0,22,36,0.08)]'
          : 'bg-white/90 backdrop-blur-md'
        }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-[68px] flex items-center justify-between">

        {/* ── Logo ── */}
        <button
          onClick={handleLogoClick}
          className="focus:outline-none flex-shrink-0"
          aria-label="Atoxen home"
        >
          <AtoxenLogo size={38} />
        </button>

        {/* ── Desktop nav links (home only) ── */}
        {isHome && (
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="relative px-4 py-2 text-[13.5px] font-medium text-on-surface-variant
                           hover:text-primary transition-colors duration-150 rounded-lg
                           hover:bg-surface-container-low
                           after:absolute after:bottom-1 after:left-4 after:right-4 after:h-[2px]
                           after:bg-secondary after:scale-x-0 hover:after:scale-x-100
                           after:transition-transform after:duration-200 after:rounded-full"
              >
                {label}
              </a>
            ))}
          </nav>
        )}

        {/* ── Desktop actions ── */}
        <div className="hidden md:flex items-center gap-3">
          {/* Sign In */}
          <Link
            to="/login"
            className="px-5 py-2.5 text-[13.5px] font-semibold text-primary/80
                       hover:text-primary hover:bg-surface-container-low
                       rounded-full transition-all duration-200"
          >
            Sign In
          </Link>

          {/* Register */}
          <Link
            to="/register"
            className="px-6 py-2.5 text-[13.5px] font-bold text-white
                       bg-primary rounded-full transition-all duration-200
                       hover:bg-primary-container hover:shadow-md
                       active:scale-[0.98]"
          >
            Register
          </Link>

        </div>

        {/* ── Mobile hamburger ── */}
        <button
          className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg
                     hover:bg-surface-container-low transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          <span className="material-symbols-outlined text-primary text-[22px]">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out
          ${mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="bg-white border-t border-outline-variant/20 px-6 py-5 flex flex-col gap-1">

          {/* Nav links (home only) */}
          {isHome && NAV_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              onClick={closeMobile}
              className="px-3 py-2.5 text-[14px] font-medium text-on-surface-variant
                         hover:text-primary hover:bg-surface-container-low rounded-lg transition-colors"
            >
              {label}
            </a>
          ))}

          {/* Auth buttons */}
          <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-outline-variant/20">
            <Link
              to="/login"
              onClick={closeMobile}
              className="w-full py-3 text-center text-[14px] font-semibold text-primary
                         bg-surface-container-low rounded-full hover:bg-surface-bright
                         transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              onClick={closeMobile}
              className="w-full py-3 text-center text-[14px] font-bold text-white
                         bg-primary rounded-full hover:bg-primary-container
                         transition-all shadow-sm"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
