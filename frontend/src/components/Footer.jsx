import { Link } from 'react-router-dom';
import AtoxenLogo from './AtoxenLogo';

const PLATFORM_LINKS = [
  { label: 'Technology',    to: '/technology' },
  { label: 'Clinical Data', to: '/#methodology' },
  { label: 'API Access',    to: '/#methodology' },
  { label: 'Enterprise',    to: '/#methodology' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy',    to: '/privacy' },
  { label: 'Terms of Service',  to: '/terms' },
  { label: 'Security Overview', to: '/security' },
  { label: 'HIPAA Compliance',  to: '/hipaa' },
];

export default function Footer() {
  return (
    <footer className="w-full bg-primary text-white">

      {/* ── Main content ── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

          {/* Brand */}
          <div className="md:col-span-5 lg:col-span-4">
            <AtoxenLogo size={36} light />
            <p className="mt-4 text-[13px] text-primary-fixed-dim/70 leading-[1.7] max-w-[280px]">
              Advancing ingredient transparency through clinical-grade
              artificial intelligence and rigorous peer-reviewed methodology.
            </p>
          </div>

          {/* Spacer on large screens */}
          <div className="hidden lg:block lg:col-span-2" />

          {/* Platform */}
          <div className="md:col-span-3">
            <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-[0.15em] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5">
              {PLATFORM_LINKS.map(({ label, to }) => (
                <li key={label}>
                  {to.startsWith('/') && !to.includes('#') ? (
                    <Link
                      to={to}
                      className="text-[13.5px] text-primary-fixed-dim/70 hover:text-white transition-colors duration-150"
                    >
                      {label}
                    </Link>
                  ) : (
                    <a
                      href={to}
                      className="text-[13.5px] text-primary-fixed-dim/70 hover:text-white transition-colors duration-150"
                    >
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-3">
            <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-[0.15em] mb-4">
              Legal
            </h4>
            <ul className="space-y-2.5">
              {LEGAL_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="text-[13.5px] text-primary-fixed-dim/70 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-[11.5px] text-primary-fixed-dim/40">
            © {new Date().getFullYear()} Atoxen Inc. Pure Ingredients. Smarter Choices. All rights reserved.
          </p>
          <div className="flex items-center gap-1">
            <a
              href="mailto:hello@atoxen.ai"
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Email"
            >
              <span className="material-symbols-outlined text-primary-fixed-dim/50 hover:text-white text-[17px] transition-colors">mail</span>
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Website"
            >
              <span className="material-symbols-outlined text-primary-fixed-dim/50 hover:text-white text-[17px] transition-colors">language</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
